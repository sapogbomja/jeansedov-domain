// Called by a user gesture when private browser storage is too small.
// One pending block per download keeps memory bounded on slow devices.
async function getWorker(){
 const registration=await navigator.serviceWorker.register('./zip-output/worker.js?v=22',{scope:'./zip-output/'});
 if(registration.active?.state==='activated')return registration.active;
 const sw=registration.installing||registration.waiting||registration.active;
 if(!sw)throw Error('No download worker');
 return new Promise((resolve,reject)=>{
  function check(){
   if(sw.state==='activated')finish(sw);
   if(sw.state==='redundant')finish()
  }
  function finish(worker){
   clearTimeout(timer);sw.removeEventListener('statechange',check);
   if(worker)resolve(worker);else reject(Error('Worker unavailable'))
  }
  const timer=setTimeout(finish,15000);
  sw.addEventListener('statechange',check);
  check()
 })
}
export async function streamDestination(size,signal,onStop){
 const worker=await getWorker();
 signal.throwIfAborted();
 const id=crypto.randomUUID();
 const {port1:port,port2}=new MessageChannel();
 const pin=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/AppleWebKit/.test(navigator.userAgent)&&!/(Chrome|Chromium|Android)/.test(navigator.userAgent));
 let stopped=false,waiting,started=false;
 const alive=setInterval(()=>worker.postMessage('alive'),15000);
 const cancel=()=>stop(false);
 function stop(failed){
  if(stopped)return;
  stopped=true;
  clearInterval(alive);
  signal.removeEventListener('abort',cancel);
  if(waiting){
   clearTimeout(waiting.timer);waiting.reject(Error('Download stopped'));waiting=null
  }
  port.postMessage('abort');port.close();
  if(failed&&started&&!signal.aborted)onStop()
 }
 function expect(type,ms){
  return new Promise((resolve,reject)=>{
   if(stopped)return reject(Error('Download stopped'));
   waiting={type,resolve,reject,timer:setTimeout(()=>stop(true),ms)}
  })
 }
 signal.addEventListener('abort',cancel,{once:true});
 port.onmessageerror=()=>stop(true);
 port.onmessage=({data})=>{
  if(!waiting||waiting.type!==data)return stop(true);
  const current=waiting;waiting=null;
  clearTimeout(current.timer);current.resolve()
 };
 async function send(data,expected){
  const reply=expect(expected,120000);
  port.postMessage(data);
  await reply
 }
 try{
  const ready=expect('ready',10000);
  worker.postMessage({id,size,pin},[port2]);
  await ready;
  const opening=expect('started',20000);
  location.assign('./zip-output/?id='+id);
  await opening;
  started=true
 }catch(error){stop(false);throw error}
 return {direct:true,streaming:true,sink:{
  async write(blob){
   for(let pos=0;pos<blob.size;pos+=4194304){
    const buf=new Uint8Array(await blob.slice(pos,pos+4194304).arrayBuffer());
    for(let i=0;i<buf.length;i+=262144){
     signal.throwIfAborted();
     await send(buf.slice(i,i+262144),'ack')
    }
   }
  },
  async close(){await send('finish','closed');stop(false)},
  abort:cancel
 }}
}
