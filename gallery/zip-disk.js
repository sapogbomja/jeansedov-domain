// Safari versions with synchronous private file access only.
let stream;
onmessage=async({data})=>{
 try{
  if(data.key){
   const root=await navigator.storage.getDirectory();
   const dir=await root.getDirectoryHandle('jean-zip');
   const file=await dir.getFileHandle(data.key);
   stream=await file.createSyncAccessHandle()
  }
  else if(data.close){stream.flush();stream.close()}
  else{
   for(let i=0;i<data.blob.size;i+=4194304){
    const bytes=new Uint8Array(await data.blob.slice(i,i+4194304).arrayBuffer());
    if(stream.write(bytes)!==bytes.length)throw Error('short write')
   }
  }
  postMessage(null)
 }catch(e){postMessage(e.name||'Error')}
}
