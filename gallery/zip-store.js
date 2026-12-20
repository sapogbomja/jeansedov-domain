// Store each original verbatim. Only keep the directory and one source file in memory.
const table=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
 return n
});
function record(size,fields){
 const bytes=new Uint8Array(size),v=new DataView(bytes.buffer);
 for(const [at,x,len] of fields){
  if(len===8)v.setBigUint64(at,BigInt(x),true);
  else if(len===4)v.setUint32(at,x,true);
  else v.setUint16(at,x,true)
 }
 return bytes
}
const max=0xffffffff,localSize=30,centralSize=46,encoder=new TextEncoder();
function extra(values){
 return values.length?record(4+8*values.length,[[0,1],[2,8*values.length],...values.map((x,i)=>[4+i*8,x,8])]):new Uint8Array()
}
function layout(filename,folder,number,bytes,offset){
 if(!Number.isSafeInteger(bytes)||bytes<0)throw new RangeError('Invalid ZIP entry size');
 const name=encoder.encode((folder&&!/^(\.|\.\.)$|[\\/\x00-\x1f]/.test(folder)?folder+'/':'')+String(number).padStart(3,'0')+'-'+filename.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_'));
 if(name.length>65535)throw new RangeError('ZIP entry name too long');
 const size=Math.min(max,bytes),sizes=size===max?[bytes,bytes]:[];
 return {name,size,local:extra(sizes),central:extra(offset>=max?[...sizes,offset]:sizes)}
}
function footer(offset,bytes,count){
 const parts=[];
 if(offset>=max||bytes>=max||count>=65535){
  parts.push(record(56,[[0,0x06064b50,4],[4,44,8],[12,45],[14,45],[24,count,8],[32,count,8],[40,bytes,8],[48,offset,8]]),
   record(20,[[0,0x07064b50,4],[8,offset+bytes,8],[16,1,4]]))
 }
 const n=Math.min(count,65535);
 parts.push(record(22,[[0,0x06054b50,4],[8,n],[10,n],[12,Math.min(bytes,max),4],[16,Math.min(offset,max),4]]));
 return parts
}
export function zipLength(entries){
 if(!Array.isArray(entries))throw new TypeError('Expected ZIP entries');
 let offset=0,bytes=0;
 for(const [index,entry] of entries.entries()){
  const {name,local,central}=layout(entry.filename,entry.folder,index+1,entry.size,offset);
  offset+=localSize+name.length+local.length+entry.size;
  bytes+=centralSize+name.length+central.length;
  if(!Number.isSafeInteger(offset+bytes))throw new RangeError('ZIP too large')
 }
 const total=footer(offset,bytes,entries.length).reduce((n,part)=>n+part.length,offset+bytes);
 if(!Number.isSafeInteger(total))throw new RangeError('ZIP too large');
 return total
}
export class ZipStore{
 constructor(sink){this.sink=sink;this.offset=0;this.directory=[]}
 async add(filename,blob,signal,folder=""){
  const {name,size,local,central}=layout(filename,folder,this.directory.length+1,blob.size,this.offset);
  let crc=0xffffffff;
  for(let j=0;j<blob.size;j+=4194304){
   signal.throwIfAborted();
   const data=new Uint8Array(await blob.slice(j,j+4194304).arrayBuffer());
   for(let k=0;k<data.length;k++)crc=table[(crc^data[k])&255]^(crc>>>8)
  }
  signal.throwIfAborted();
  crc=(crc^0xffffffff)>>>0;
  const common=[[6,2048],[12,33],[14,crc,4],[18,size,4],[22,size,4],[26,name.length]];
  const header=record(localSize,[[0,0x04034b50,4],[4,local.length?45:20],...common,[28,local.length]]);
  const dir=record(centralSize,[[0,0x02014b50,4],[4,45],[6,central.length?45:20],...common.map(([a,b,c])=>[a+2,b,c]),[30,central.length],[42,Math.min(max,this.offset),4]]);
  await this.sink.write(new Blob([header,name,local,blob]));
  this.directory.push(new Blob([dir,name,central]));
  this.offset+=header.length+name.length+local.length+blob.size
 }
 async finish(){
  const count=this.directory.length,bytes=this.directory.reduce((s,b)=>s+b.size,0);
  await this.sink.write(new Blob([...this.directory,...footer(this.offset,bytes,count)]));
  await this.sink.close()
 }
}
