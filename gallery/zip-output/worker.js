// This scope contains only ephemeral ZIP responses. Do not control gallery
// pages, store photos, or pass share credentials through the download URL.
const jobs=new Map();
self.addEventListener('message',event=>{
 const {id,size,pin}=event.data||{};
 const port=event.ports[0];
 if(!port||!event.source?.url||!/^\/gallery\/(index\.html)?$/.test(new URL(event.source.url).pathname))return;
 if(!/^[a-f0-9-]{36}$/.test(id)||!Number.isSafeInteger(size)||size<1||jobs.has(id))return;
 const timer=setTimeout(()=>{jobs.delete(id);port.postMessage('error');port.close()},30000);
 jobs.set(id,{port,size,pin,timer});
 port.onmessage=()=>{clearTimeout(timer);jobs.delete(id);port.close()};
 port.postMessage('ready')
});

self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(url.origin!==location.origin||url.pathname!=='/gallery/zip-output/'||event.request.method!=='GET')return;
 const id=url.searchParams.get('id'),job=jobs.get(id);
 if(!job)return;
 jobs.delete(id);
 clearTimeout(job.timer);
 const {size,port,pin}=job;
 const {readable,writable}=new TransformStream();
 const writer=writable.getWriter();
 let written=0,ended=false;
 function end(result){
  if(ended)return;
  ended=true;
  port.postMessage(result);
  port.close()
 }
 const done=writer.closed.then(()=>end('closed'),()=>end('error'));
 // Keep the WebKit fetch alive until its download finishes. Other engines
 // impose a time limit on long waitUntil tasks.
 if(pin)event.waitUntil(done);
 port.onmessage=async({data})=>{
  try{
   if(data==='finish'&&written===size){await writer.close();return}
   if(!(data instanceof Uint8Array)||!data.length||data.length>262144||written+data.length>size)throw Error('Invalid ZIP block');
   written+=data.length;
   await writer.write(data);
   port.postMessage('ack')
  }catch{
   end('error');await writer.abort().catch(()=>{})
  }
 };
 port.onmessageerror=()=>writer.abort().catch(()=>{});
 event.respondWith(new Response(readable,{headers:{
  'Content-Type':'application/zip',
  'Content-Length':String(size),
  'Content-Disposition':'attachment; filename="Jean-Sedov-'+id.slice(0,8)+'.zip"',
  'Cache-Control':'private, no-store',
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff'
 }}));
 port.postMessage('started')
});
