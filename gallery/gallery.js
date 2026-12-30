import {parseEntry} from './entry.js?v=27';
import {bytes,weight} from './sizes.js?v=19';
import {ZipStore,zipLength} from './zip-store.js?v=22';
import {streamDestination} from './stream-save.js?v=22';
const strings={
 es:{quality:'Elige el tamaño',original:'Tamaño original',social:'Para redes sociales',eyebrow:'Tu galería privada',title:'Su historia',intro:'Revivan cada momento, elijan sus fotos favoritas y descárguenlas.',selectAll:'Seleccionar todas',clear:'Quitar selección',downloadSelected:'Descargar selección',downloadAll:'Descargar carpeta',select:'Elegir',selected:'Elegida ✓',loading:'Cargando fotografías…',invalid:'Esta galería no está disponible. Comprueba el enlace o contacta con tu fotógrafo.',empty:'Esta carpeta todavía no tiene fotografías.',noFolders:'Esta galería todavía no tiene carpetas disponibles.',error:'No se pudieron cargar las fotografías. Inténtalo de nuevo.',count:n=>`${n} seleccionadas`,close:'Cerrar',open:'Abrir fotografía',name:'Foto'},
 en:{quality:'Choose size',original:'Original size',social:'For social media',eyebrow:'Your private gallery',title:'Your story',intro:'Relive each moment, choose your favorites and download your photographs.',selectAll:'Select all',clear:'Clear selection',downloadSelected:'Download selected',downloadAll:'Download folder',select:'Select',selected:'Selected ✓',loading:'Loading photographs…',invalid:'This gallery is unavailable. Check your link or contact your photographer.',empty:'There are no photographs in this folder yet.',noFolders:'This gallery has no available folders yet.',error:'Photos could not be loaded. Please try again.',count:n=>`${n} selected`,close:'Close',open:'Open photograph',name:'Photo'},
 ru:{quality:'Выберите размер',original:'Оригинальный размер',social:'Для соцсетей',eyebrow:'Ваша персональная галерея',title:'Ваша история',intro:'Пересматривайте моменты, выбирайте любимые фотографии и скачивайте их.',selectAll:'Выбрать все',clear:'Снять выделение',downloadSelected:'Скачать выбранные',downloadAll:'Скачать папку',select:'Выбрать',selected:'Выбрано ✓',loading:'Загружаем фотографии…',invalid:'Галерея недоступна. Проверьте ссылку или свяжитесь с фотографом.',empty:'В этой папке пока нет фотографий.',noFolders:'В этой галерее пока нет доступных папок.',error:'Не удалось загрузить фотографии. Попробуйте ещё раз.',count:n=>`Выбрано: ${n}`,close:'Закрыть',open:'Открыть фотографию',name:'Фотография'},
 pt:{quality:'Escolha o tamanho',original:'Tamanho original',social:'Para redes sociais',eyebrow:'Sua galeria privada',title:'Sua história',intro:'Reviva cada momento, escolha suas favoritas e baixe suas fotografias.',selectAll:'Selecionar todas',clear:'Limpar seleção',downloadSelected:'Baixar selecionadas',downloadAll:'Baixar pasta',select:'Selecionar',selected:'Selecionada ✓',loading:'Carregando fotografias…',invalid:'Esta galeria está indisponível. Verifique o link ou entre em contato com seu fotógrafo.',empty:'Esta pasta ainda não tem fotografias.',noFolders:'Esta galeria ainda não tem pastas disponíveis.',error:'Não foi possível carregar as fotos. Tente novamente.',count:n=>`${n} selecionadas`,close:'Fechar',open:'Abrir fotografia',name:'Foto'}
};
const appleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const saveLabels={
 ru:['Сохранить фото','Нажмите «Поделиться», затем «Сохранить изображение».','Удерживайте фото и выберите «Сохранить в Фото» или «Сохранить изображение».','Поделиться','Сохранить файл','Удерживайте фото или нажмите на него правой кнопкой, чтобы сохранить.'],
 es:['Guardar foto','Toca Compartir y luego Guardar imagen.','Mantén pulsada la foto y elige Guardar en Fotos.','Compartir','Guardar archivo','Mantén pulsada la foto o haz clic derecho para guardarla.'],
 en:['Save photo','Tap Share, then Save Image.','Touch and hold the photo and choose Save to Photos.','Share','Save file','Touch and hold or right-click the photo to save it.'],
 pt:['Salvar foto','Toque em Compartilhar e depois em Salvar Imagem.','Toque e segure a foto e escolha Salvar em Fotos.','Compartilhar','Salvar arquivo','Toque e segure a foto ou clique com o botão direito para salvar.']
};
for(const [key,labels] of Object.entries(saveLabels))strings[key].saveImage=labels[0];
const allowed=['es','en','ru','pt'],pick=n=>document.querySelector(n);
let token;
const branded=location.origin==='https://jeansedov.com';
const service=branded?'https://jean-gallery-security-test.sapogbomja.chatgpt.site':'';
// The switch passes the choice once through the fragment, even in webviews
// that drop history.state on reload. openGallery strips it before sharing.
const reloading=performance.getEntriesByType('navigation')[0]?.type==='reload';
const choice=reloading && (new URLSearchParams(location.hash.slice(1)).get('ui')||history.state?.galleryLanguage);
const lang=allowed.includes(choice)?choice:'en';
const locale={en:'en-US',es:'es-MX',pt:'pt-BR',ru:'ru-RU'}[lang];
document.documentElement.lang=locale;
document.title={en:'Private gallery',es:'Galería privada',pt:'Galeria privada',ru:'Персональная галерея'}[lang]+' — Jean Sedov';
const partsTitle={ru:'Скачать ZIP',es:'Descargar ZIP',en:'Download ZIP',pt:'Baixar ZIP'};
let photos=[];
const t=key=>strings[lang][key];
function ui(){pick('#language').value=lang;document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 pick('#closeSave').setAttribute('aria-label',t('close'));
 pick('#archives h2').textContent=partsTitle[lang];
 pick('#closeParts').setAttribute('aria-label',t('close'));}
async function api(path){const response=await fetch(service+path,{credentials:'omit',headers:{'x-gallery-token':token},cache:'no-store',referrerPolicy:'no-referrer'});if(!response.ok)throw Object.assign(new Error('unavailable'),{status:response.status});if(/^(image|video)\//.test(response.headers.get('content-type')))return {blob:await response.blob()};return response.json()}
const saveDialog=pick('#saveDialog'),exportPhoto=pick('#exportPhoto'),hint=pick('#saveHint'),fullPhoto=pick('#fullPhoto');
let requestController,objectURL;
function clearSave(){
 requestController?.abort();
 fullPhoto.replaceChildren();
 exportPhoto.hidden=true;
 exportPhoto.onclick=null;
 if(objectURL)URL.revokeObjectURL(objectURL);
 objectURL=null;
}
pick('#closeSave').onclick=()=>saveDialog.close();
saveDialog.onclose=clearSave;
async function savePhoto(photo){
 if(!photo||saveDialog.open)return;
 if(photo.mimeType)return submitDownload([photo.id],'original');
 clearSave();
 requestController=new AbortController();
 const {signal}=requestController,labels=saveLabels[lang],variant=pick('#quality').value;
 const fallback=labels[appleMobile?2:5];
 hint.textContent=t('loading');
 saveDialog.showModal();
 try{

  const image=new Image();
  image.alt=photo.displayName;
  image.referrerPolicy='no-referrer';
  image.onload=()=>{if(!signal.aborted&&exportPhoto.hidden)hint.textContent=fallback};
  image.onerror=()=>{if(!signal.aborted){hint.textContent=t('error');exportPhoto.hidden=true}};
  fullPhoto.append(image);
  // A signed image still supports the native long-press menu without CORS.
  let file;
  try{
   // Request only the chosen image. The share stays in the body, never the URL.
   const res=await fetch(service+'/gallery/archive',{
    method:'POST',signal,credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',
    body:new URLSearchParams({share:token,photoIds:JSON.stringify([photo.id]),variant})
   });
   if(!res.ok)throw new Error();
   const blob=await res.blob();
   const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[blob.type];
   if(!ext||!blob.size)throw new Error();
   file=new File([blob],(photo.displayName||'photo').replace(/\.[^.]+$/,'')+'.'+ext,{type:blob.type});
  }catch{
   if(signal.aborted)return;
   const url=await photoURL(photo.id,variant);
   if(!signal.aborted)image.src=url;
   return
  }
  if(signal.aborted)return;
  objectURL=URL.createObjectURL(file);
  image.src=objectURL;
  if(appleMobile){
   if(!navigator.share||!navigator.canShare?.({files:[file]}))return;
   hint.textContent=labels[1];
   exportPhoto.textContent=labels[3];
   exportPhoto.onclick=async()=>{
    try{await navigator.share({files:[file]})}
    catch(err){if(!signal.aborted&&err.name!=='AbortError'){hint.textContent=fallback;exportPhoto.hidden=true}}
   };
  }else{
   hint.textContent=file.name;
   exportPhoto.textContent=labels[4];
   exportPhoto.onclick=()=>{
    const a=document.createElement('a');a.href=objectURL;a.download=file.name;a.click();
   };
   exportPhoto.onclick();
  }
  exportPhoto.hidden=false;
 }catch{if(!signal.aborted)hint.textContent=t('error')}
}
async function fetchEntry(p,signal,progress,variant){
  for(let attempt=0;attempt<3;attempt++){
   signal.throwIfAborted();
   progress(attempt);
   const task=new AbortController(),abort=()=>task.abort();
   signal.addEventListener('abort',abort,{once:true});
   const timer=setTimeout(abort,120000);
   try{
    let res=await fetch(service+'/api/share/photos/'+encodeURIComponent(p.id)+'/download?variant='+variant,{
     headers:{'x-gallery-token':token},signal:task.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error'});
    if(res.ok&&res.headers.get('content-type')?.startsWith('application/json'))
     res=await fetch(service+'/gallery/archive',{method:'POST',signal:task.signal,credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',
     body:new URLSearchParams({share:token,photoIds:JSON.stringify([p.id]),variant})});
    if(!res.ok||!/^(image|video)\//.test(res.headers.get('content-type')||''))throw Error('unavailable');
    const reader=res.body.getReader(),chunks=[];
    let count=0;
    for(;;){
     const {done,value}=await reader.read();
     if(done)break;
     chunks.push(value);count+=value.byteLength;progress(attempt,count)
    }
    const blob=new Blob(chunks,{type:res.headers.get('content-type').split(';')[0]});
    if(variant==='original'){
     if(blob.size!==Number(p.byteSize))throw Error('incomplete');
    }else{
     const tail=new Uint8Array(await blob.slice(-2).arrayBuffer());
     if(blob.type!=='image/jpeg'||tail[0]!==255||tail[1]!==217)throw Error('incomplete');
    }
    return blob
   }catch(e){
    if(signal.aborted||attempt===2)throw e;
    await new Promise(r=>setTimeout(r,1500*(attempt+1)))
   }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
  }
}
const zipLabels={
 ru:['Подготовка','Сохранить ZIP','Продолжить','Оставьте вкладку открытой до завершения загрузки.','Проверьте свободное место или выберите другую папку для сохранения.','Архив сохранён','Готово','Загрузка прервалась. Нажмите «Продолжить».'],
 es:['Preparando','Guardar ZIP','Continuar','Mantén la pestaña abierta hasta que termine la descarga.','Comprueba el espacio disponible o elige otra carpeta.','Archivo guardado','Listo','Se interrumpió la descarga. Pulsa Continuar.'],
 en:['Preparing','Save ZIP','Resume','Keep this tab open until the download finishes.','Check available storage or choose another folder.','Archive saved','Ready','Download interrupted. Tap Resume.'],
 pt:['Preparando','Salvar ZIP','Continuar','Mantenha a aba aberta até terminar o download.','Verifique o espaço disponível ou escolha outra pasta.','Arquivo salvo','Pronto','Download interrompido. Toque em Continuar.']
};
async function privateWriter(file,key){
 if(file.createWritable)return file.createWritable();
 const worker=new Worker('./zip-disk.js?v=23');
 const send=data=>new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(new Error('Storage worker timed out')),60000);
  function finish(error){
   clearTimeout(timer);
   worker.onmessage=worker.onerror=worker.onmessageerror=null;
   if(error)reject(error);else resolve()
  }
  worker.onmessage=e=>finish(e.data?new DOMException(e.data,e.data):null);
  worker.onerror=worker.onmessageerror=()=>finish(new Error('Storage worker unavailable'));
  try{worker.postMessage(data)}catch(e){finish(e)}
 });
 try{await send({key})}catch(e){worker.terminate();throw e}
 return {write:blob=>send({blob}),abort:async()=>worker.terminate(),close:async()=>{try{await send({close:true})}finally{worker.terminate()}}}
}
async function diskDestination(required){
 const root=await navigator.storage.getDirectory();
 const dir=await root.getDirectoryHandle('jean-zip',{create:true});
 const key=crypto.randomUUID()+'.zip';
 // Cleanup is best effort: some browsers can write files but cannot list them.
 try{
  for await(const [id,entry] of dir.entries()){
   if(entry.kind==='file'&&/^[a-f0-9-]{36}\.zip$/.test(id)){
    try{if(Date.now()-(await entry.getFile()).lastModified>86400000)await dir.removeEntry(id)}catch{}
   }
  }
 }catch{}
 const space=await navigator.storage.estimate?.().catch(()=>null);
 if(required&&space?.quota&&space.quota-space.usage<required)throw new DOMException('storage','QuotaExceededError');
 const file=await dir.getFileHandle(key,{create:true});
 const remove=()=>dir.removeEntry(key).catch(()=>{});
 try{return {sink:await privateWriter(file,key),result:()=>file.getFile(),remove}}
 catch(e){await remove();throw e}
}
function memoryDestination(){
 const data=[];
 return {sink:{write:b=>data.push(b),close:()=>{},abort:()=>{data.length=0}},result:()=>new Blob(data,{type:'application/zip'})}
}
function destinations(big,total){
 if(!big)return ['memory'];
 const routes=[];
 if(typeof window.showSaveFilePicker==='function')routes.push('picker');
 // Send large desktop ZIPs straight to Downloads when no native picker exists.
 // Keep the disk-backed approach available for browsers without streaming.
 try{if(total&&navigator.serviceWorker&&window.TransformStream)routes.push('stream')}catch{}
 try{if(navigator.storage?.getDirectory)routes.push('disk')}catch{}
 // A bounded last resort for small desktop selections when storage APIs fail.
 if(!phone.matches&&!appleMobile&&total&&total<=384*1024*1024)routes.push('memory');
 return routes
}
const directLabels={
 ru:['Скачать ZIP напрямую','Подтвердите скачивание ZIP и оставьте вкладку открытой.','Загрузка остановлена. Проверьте свободное место и попробуйте снова в Safari или Chrome.','ZIP передан браузеру. Проверьте загрузки.','Браузер не смог сохранить ZIP. Откройте галерею в обычном окне Chrome на компьютере.'],
 es:['Descargar ZIP directamente','Confirma la descarga del ZIP y mantén la pestaña abierta.','Se detuvo la descarga. Comprueba el espacio disponible y vuelve a intentarlo en Safari o Chrome.','ZIP enviado al navegador. Revisa las descargas.','El navegador no pudo guardar el ZIP. Usa una ventana normal de Chrome en una computadora.'],
 en:['Download ZIP directly','Confirm the ZIP download and keep this tab open.','Download stopped. Check free space and try again in Safari or Chrome.','ZIP sent to the browser. Check your downloads.','This browser could not save the ZIP. Open the gallery in a regular Chrome window on a computer.'],
 pt:['Baixar ZIP diretamente','Confirme o download do ZIP e mantenha a aba aberta.','Download interrompido. Confira o espaço livre e tente de novo no Safari ou Chrome.','ZIP enviado ao navegador. Confira os downloads.','O navegador não conseguiu salvar o ZIP. Use uma janela normal do Chrome no computador.']
};
function formDownload(ids,whole=false,variant=pick('#quality').value,preferred=null){
 if(!ids.length)return;
 const byId=new Map(photos.map(p=>[p.id,p])),files=ids.map(id=>byId.get(id));
 if(files.length===1&&!whole)return savePhoto(files[0]);
 const words=zipLabels[lang],direct=directLabels[lang];
 const original=variant==='original';
 const total=bytes(files,!original);
 const big=(total||files.length*2000000)>200000000;
 const routes=destinations(big,total);
 if(preferred&&routes.includes(preferred))routes.unshift(...routes.splice(routes.indexOf(preferred),1));
 const name='Jean-Sedov-'+files.length+'.zip';
 const entries=files.map(p=>({
  filename:original?p.displayName:p.displayName.replace(/\.[^.]+$/,'.jpg'),
  folder:whole?p.archiveFolder:'',
  size:Number(original?p.byteSize:p.socialByteSize)
 }));
 const dialog=pick('#archives'),parts=pick('#parts'),note=document.createElement('p'),b=document.createElement('button');
 b.className='action';note.setAttribute('role','status');const meter=document.createElement('progress'),stats=document.createElement('p');
 meter.max=100;parts.replaceChildren(note,meter,stats,b);
 let completed=0;
 function show(count,elapsed,transferred){
  const pct=total?Math.min(99,Math.floor(count*100/total)):0;
  if(total)meter.value=pct;
  stats.textContent=(total?pct+'% · ':'')+weight(count,lang)+(total?' / '+weight(total,lang):'');
  if(transferred>0&&elapsed>2&&count<total){
   const sec=elapsed*(total-count)/transferred;
   stats.textContent+=' · ≈ '+new Intl.NumberFormat(lang,{style:'unit',unit:sec>=60?'minute':'second',unitDisplay:'short'}).format(Math.ceil(sec>=60?sec/60:sec))
  }
 }
 const controller=new AbortController(),signal=controller.signal;
 let dest,zip,url,finished=false,saving=false;
 async function openDestination(){
  // A failed setup cannot have consumed any photos. Try the next method
  // automatically, regardless of the browser-specific exception name.
  while(routes.length){
   signal.throwIfAborted();
   const mode=routes.shift();
   try{
    if(mode==='picker'){
     let handle;
     try{handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'ZIP',accept:{'application/zip':['.zip']}}]})}
     catch(e){if(e.name==='AbortError')return null;throw e}
     return {sink:await handle.createWritable(),direct:true}
    }
    if(mode==='stream')return await streamDestination(zipLength(entries),signal,streamStopped);
    if(mode==='disk')return await diskDestination(total);
    return memoryDestination()
   }catch(e){
    if(signal.aborted||!routes.length)throw e
   }
  }
  throw new Error('No available download destination')
 }
 const lighter=document.createElement('button');
 lighter.className='action';lighter.hidden=true;parts.append(lighter);
 const socialSize=bytes(files,true);
 function restart(quality,next){
  dialog.addEventListener('close',()=>formDownload(ids,whole,quality,next),{once:true});
  dialog.close()
 }
 function alternative(message){
  meter.hidden=true;stats.textContent='';
  const next=routes[0]||destinations(big,total)[0];
  note.textContent=next?message:direct[4];
  b.disabled=false;
  const retry={ru:'Скачать ZIP заново',es:'Volver a descargar el ZIP',en:'Restart ZIP download',pt:'Baixar ZIP novamente'}[lang];
  b.textContent=next?(next==='stream'?direct[0]:retry)+(total?' · '+weight(total,lang):''):t('close');
  b.onclick=next?()=>restart(variant,next):()=>dialog.close();
  if(original&&socialSize&&socialSize<total&&!files.some(p=>p.mimeType)){
   lighter.textContent=t('social')+' · '+weight(socialSize,lang);
   lighter.hidden=false;lighter.onclick=()=>restart('social',null)
  }
 }
 function streamStopped(){
  if(signal.aborted||finished)return;
  controller.abort();alternative(direct[2])
 }
 function save(){
  const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();saving=true
 }
 async function cleanup(){
  controller.abort();
  if(!finished)try{await dest?.sink.abort()}catch{}
  const oldURL=url,oldDest=dest;
  const free=()=>{if(oldURL)URL.revokeObjectURL(oldURL);oldDest?.remove?.()};
  if(saving)setTimeout(free,60000);else free();
  zip=null;dest=null;b.onclick=null;lighter.onclick=null
 }
 dialog.addEventListener('close',cleanup,{once:true});
 b.onclick=async()=>{
  if(url)return save();
  if(finished)return dialog.close();
  b.disabled=true;note.textContent=words[3];b.textContent=words[0]+'…';
  let network=false,wake;
  const stayAwake=async()=>{
   if(!navigator.wakeLock||document.hidden||wake&&!wake.released)return;
   try{
    wake=await navigator.wakeLock.request('screen');
    if(signal.aborted||!b.disabled)await wake.release()
   }catch{}
  };
  try{
   if(!dest){
    meter.value=0;stats.textContent=total?weight(total,lang):'';
    dest=await openDestination();
    if(!dest){if(!signal.aborted)dialog.close();return}
    if(signal.aborted){try{await dest.sink.abort()}finally{await dest.remove?.()}return}
    completed=0;zip=new ZipStore(dest.sink)
   }
   if(dest.streaming)note.textContent=direct[1];
   const start=performance.now(),base=completed;
   stayAwake();
   document.addEventListener('visibilitychange',stayAwake);
   for(let i=zip.directory.length;i<files.length;i++){
    const p=files[i];
    let last=0;
    const report=(retry,n=0)=>{
     const now=performance.now();
     if(n&&now-last<150)return;
     last=now;
     const elapsed=(now-start)/1000;
     show(completed+n,elapsed,completed+n-base);
     b.textContent=(retry?words[2]:words[0])+' · '+(i+1)+' / '+files.length};
    network=true;
    const blob=await fetchEntry(p,signal,report,variant);
    network=false;
    const entry=entries[i];
    if(entry.size&&blob.size!==entry.size){network=true;throw Error('Unexpected size')}
    await zip.add(entry.filename,blob,signal,entry.folder);
    completed+=blob.size
   }
   signal.throwIfAborted();
   await zip.finish();
   if(signal.aborted)return;
   if(!dest.direct)url=URL.createObjectURL(await dest.result());
   finished=true;zip=null;meter.value=100;stats.textContent='100% · '+weight(completed,lang);
   note.textContent=(dest.streaming?direct[3]:words[dest.direct?5:6])+' · '+files.length;
   b.textContent=dest.direct?'OK':words[1];
   if(url&&!appleMobile)save()
  }catch(e){
   if(signal.aborted)return;
   if(!network){
    try{await dest?.sink.abort()}catch{}
    await dest?.remove?.();dest=null;zip=null;
    return alternative(direct[2])
   }
   note.textContent=words[7];
   b.textContent=words[2]+' · '+zip.directory.length+' / '+files.length
  }finally{
   b.disabled=false;
   document.removeEventListener('visibilitychange',stayAwake);
   wake?.release().catch(()=>{})
  }
 };
 dialog.showModal();dialog.scrollTop=0;b.click()
}
function submitDownload(ids,variant){
 const f=document.createElement('form');f.method='POST';f.action=service+'/gallery/archive';f.style.display='none';for(const [name,value] of [['share',token],['photoIds',JSON.stringify(ids)],['variant',variant]]){const el=document.createElement('input');el.type='hidden';el.name=name;el.value=value;f.append(el)}document.body.append(f);f.submit();setTimeout(()=>f.remove(),60000)}
function setStatus(value){pick('#status').textContent=value;pick('#status').hidden=!value}
// Keep only nearby previews in memory. A failed image must request a fresh URL.
const pending=new Set(), tracked=new Map();
let active=0;
function release(src){if(src?.startsWith('blob:'))URL.revokeObjectURL(src)}
function forget(img){
 const item=tracked.get(img);if(!item)return;
 clearTimeout(item.timer);pending.delete(img);tracked.delete(img);
 img.onerror=null;release(img.src);img.removeAttribute('src');
}
const imageObserver=new IntersectionObserver(entries=>{
 for(const {target:img,isIntersecting} of entries){
  if(!isIntersecting||!img.isConnected){forget(img);continue}
  if(!tracked.has(img)){tracked.set(img,{attempt:0});pending.add(img)}
 }
 pump()
},{rootMargin:'720px'});
function watch(img,id){img.dataset.id=id;imageObserver.observe(img)}
function clearGrid(root){for(const img of root.querySelectorAll('img')){imageObserver.unobserve(img);forget(img)}}
function pump(){
 while(active<5&&pending.size){
  let img;
  for(const next of pending){
   img??=next;
   const r=next.getBoundingClientRect();
   if(r.bottom>0&&r.top<innerHeight){img=next;break}
  }
  pending.delete(img);
  if(!img.isConnected){forget(img);continue}
  const state=tracked.get(img);active++;
  async function load(){
   const src=await preview(img.dataset.id);
   if(tracked.get(img)!==state||!img.isConnected){release(src);return}
   img.loading='eager';img.src=src;await img.decode();
  }
  load().catch(()=>{
   if(tracked.get(img)!==state)return;
   recent.delete(img.dataset.id);release(img.src);img.removeAttribute('src');
   const retry=()=>{
    if(tracked.get(img)!==state||!img.isConnected)return;
    if(document.hidden){state.timer=setTimeout(retry,5000);return}
    pending.add(img);pump()
   };
   state.timer=setTimeout(retry,[1800,6500,18000,45000][Math.min(3,state.attempt++)]);
  }).finally(()=>{active--;pump()})
 }
}
async function photoURL(id,variant){const result=await api(`/api/share/photos/${encodeURIComponent(id)}/download?variant=${encodeURIComponent(variant)}`);if(result.blob instanceof Blob)return URL.createObjectURL(result.blob);const u=new URL(result.url);if(u.protocol!=='https:'||u.hostname!=='s3.us-west-004.backblazeb2.com')throw new Error('invalid');return u.href}
const recent=new Map();
async function preview(id){
 let entry=recent.get(id);
 if(!entry||Date.now()-entry.time>60000){
  entry={time:Date.now(),request:api('/api/share/photos/'+encodeURIComponent(id)+'/download?variant=preview')};
  recent.set(id,entry);
  if(recent.size>16)recent.delete(recent.keys().next().value)
 }
 try{
  const result=await entry.request;
  if(result.blob instanceof Blob)return URL.createObjectURL(result.blob);
  const u=new URL(result.url);
  if(u.protocol!=='https:'||u.hostname!=='s3.us-west-004.backblazeb2.com')throw new Error('invalid');
  return u.href
 }catch(e){recent.delete(id);throw e}
}
pick('#closeParts').onclick=()=>pick('#archives').close();
const phone=matchMedia('(max-width:760px), (pointer:coarse) and (max-height:540px)');
phone.addEventListener('change',()=>location.reload());
document.body.classList.toggle('desktop',!phone.matches);
const {album}=await import('./mobile.js?v=28');
function recover(reason){
 if(reason!=='network'){
  document.title='404 · Jean Sedov';
  pick('main').innerHTML='<section id="entry"><h1>404</h1><a href="/">Jean Sedov</a></section>';
  return
 }
 const [message,label]={
  es:['No se pudieron cargar las fotos. Revisa tu conexión.','Volver a intentar'],
  ru:['Не удалось загрузить фотографии. Проверьте интернет.','Попробовать снова'],
  en:['Could not load photos. Check your connection.','Try again'],
  pt:['Não foi possível carregar as fotos. Verifique sua conexão.','Tentar novamente']
 }[lang];
 const retry=document.createElement('button');
 retry.textContent=label;retry.onclick=()=>location.reload();
 pick('#status').textContent=message;pick('#status').append(retry)
}
async function openGallery(fragment){
 token=fragment.get('s');
 const clean=new URL(location.href);
 if(clean.searchParams.has('s'))clean.search='';
 clean.hash=fragment.toString();
 history.replaceState({...history.state,galleryLanguage:lang},'',clean);
 await album({watch,clearGrid,pick,api,token,service,fragment,lang,locale,t,photoURL,preview,release,savePhoto,formDownload,setStatus,recover,
  setPhotos:items=>{photos=items},desktop:!phone.matches,ui})
}
function addressEntry(){
 return parseEntry(location.hash||(new URLSearchParams(location.search).has('s')?location.search:''))
}
// A messenger may append the fragment after the first page load.
window.addEventListener('hashchange',()=>location.reload());
const initial=addressEntry();
if(initial)await openGallery(initial);
else if(!location.hash && !location.search){
 // An empty gallery URL can be a shortcut to the photographer's workspace.
 // Never forward a share fragment, including a malformed or late-arriving one.
 let editorBrowser=false;
 try{editorBrowser=localStorage.getItem('jean.editorEntry')==='pages'}catch{}
 if(editorBrowser){
  setTimeout(()=>{
   if(!location.hash && !location.search)location.replace('/editor/');
  },1200);
 }else recover('missing');
}else recover('missing');
