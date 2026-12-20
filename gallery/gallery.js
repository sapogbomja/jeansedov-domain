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
const allowed=['es','en','ru','pt'],pick=n=>document.querySelector(n),fragment=new URLSearchParams(location.hash.slice(1)),token=fragment.get('s');
const branded=location.origin==='https://jeansedov.com';
const service=branded?'https://jean-gallery-security-test.sapogbomja.chatgpt.site':'';
const preferred=navigator.language.slice(0,2).toLowerCase();
let lang=allowed.includes(localStorage.getItem('gallery-language'))?localStorage.getItem('gallery-language'):allowed.includes(preferred)?preferred:'es';
window.addEventListener('hashchange',()=>location.reload());
const partsTitle={ru:'Скачать по частям',es:'Descargar por partes',en:'Download in parts',pt:'Baixar em partes'};
let photos=[];
const t=key=>strings[lang][key];
function ui(){document.documentElement.lang=lang;pick('#language').value=lang;document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 pick('#closeSave').setAttribute('aria-label',t('close'));
 pick('#archives h2').textContent=partsTitle[lang];
 pick('#closeParts').setAttribute('aria-label',t('close'));}
async function api(path){const response=await fetch(service+path,{credentials:'omit',headers:{'x-gallery-token':token},cache:'no-store',referrerPolicy:'no-referrer'});if(!response.ok)throw new Error('unavailable');if(response.headers.get('content-type')?.startsWith('image/'))return {blob:await response.blob()};return response.json()}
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
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
 return n
});
function record(size,fields){
 const bytes=new Uint8Array(size),v=new DataView(bytes.buffer);
 for(const [at,x,len] of fields)if(len===4)v.setUint32(at,x,true);else v.setUint16(at,x,true);
 return bytes
}
// Standard ZIP, stored data, known sizes and CRC before writing any header.
async function pack(files,signal,progress,variant,done){
 const entries=[],directory=[];let offset=0;
 for(const [i,p] of files.entries()){
  let blob=done[i];
  if(!blob)for(let attempt=0;attempt<3;attempt++){
   signal.throwIfAborted();
   progress(i+1,attempt);
   const task=new AbortController(),abort=()=>task.abort();
   signal.addEventListener('abort',abort,{once:true});
   const timer=setTimeout(abort,120000);
   try{
    let res=await fetch(service+'/api/share/photos/'+encodeURIComponent(p.id)+'/download?variant='+variant,{
     headers:{'x-gallery-token':token},signal:task.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error'});
    if(res.ok&&res.headers.get('content-type')?.startsWith('application/json'))
     res=await fetch(service+'/gallery/archive',{method:'POST',signal:task.signal,credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',
     body:new URLSearchParams({share:token,photoIds:JSON.stringify([p.id]),variant})});
    if(!res.ok||!res.headers.get('content-type')?.startsWith('image/'))throw Error('unavailable');
    blob=await res.blob();
    if(variant==='original'){
     if(blob.size!==Number(p.byteSize))throw Error('incomplete');
    }else{
     const tail=new Uint8Array(await blob.slice(-2).arrayBuffer());
     if(blob.type!=='image/jpeg'||tail[0]!==255||tail[1]!==217)throw Error('incomplete');
    }
    done[i]=blob;
    break
   }catch(e){
    if(signal.aborted||attempt===2)throw e;
    await new Promise(r=>setTimeout(r,1500*(attempt+1)))
   }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
  }
  let crc=0xffffffff;
  for(let j=0;j<blob.size;j+=4194304){
   signal.throwIfAborted();
   const data=new Uint8Array(await blob.slice(j,j+4194304).arrayBuffer());
   for(let k=0;k<data.length;k++)crc=crcTable[(crc^data[k])&255]^(crc>>>8)
  }
  crc=(crc^0xffffffff)>>>0;
  const name=new TextEncoder().encode(String(i+1).padStart(3,'0')+'-'+(variant==='social'?p.displayName.replace(/\.[^.]+$/,'.jpg'):p.displayName).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_'));
  const fields=[[4,20],[6,2048],[12,33],[14,crc,4],[18,blob.size,4],[22,blob.size,4],[26,name.length]];
  entries.push(record(30,[[0,0x04034b50,4],...fields]),name,blob);
  directory.push(record(46,[[0,0x02014b50,4],[4,20],...fields.map(([a,b,c])=>[a+2,b,c]),[42,offset,4]]),name);
  offset+=30+name.length+blob.size
 }
 const end=record(22,[[0,0x06054b50,4],[8,files.length],[10,files.length],[12,directory.reduce((n,x)=>n+x.length,0),4],[16,offset,4]]);
 return new Blob([...entries,...directory,end],{type:'application/zip'})
}
function formDownload(ids){
 if(!ids.length)return;
 const byId=new Map(photos.map(p=>[p.id,p])),files=ids.map(id=>byId.get(id));
 if(files.length===1)return savePhoto(files[0]);
 const variant=pick('#quality').value,original=variant==='original';
 const limit=appleMobile?280e6:500e6;
 const groups=[];let size=0;
 for(const p of files){
  const n=original?Number(p.byteSize):0;
  if(!groups.length||groups.at(-1).length>=40||size+n>limit){groups.push([]);size=0}
  groups.at(-1).push(p);size+=n
 }
 if(groups.length===1&&files.some(p=>p.mimeType))return submitDownload(ids,variant);
 const dialog=pick('#archives'),parts=pick('#parts');
 const words={ru:['Подготовка','Сохранить ZIP','Повторить','Оставьте страницу открытой. Скачивайте части по очереди.'],es:['Preparando','Guardar ZIP','Reintentar','Mantén la página abierta y descarga las partes una por una.'],en:['Preparing','Save ZIP','Retry','Keep this page open and download one part at a time.'],pt:['Preparando','Salvar ZIP','Tentar novamente','Mantenha a página aberta e baixe uma parte por vez.']}[lang];
 parts.replaceChildren();let start=1,controller,url,last;
 const reset=()=>{if(url)URL.revokeObjectURL(url);url=null;if(last)last.textContent=(last.dataset.saved?'✓ ':'')+last.dataset.label};
 dialog.onclose=()=>{controller?.abort();done=[];reset()};
 parts.append(words[3]);let done=[];
 for(const [index,chunk] of groups.entries()){
  const b=document.createElement('button'),num=String(index+1).padStart(2,'0');
  b.className='action';
  const label=(chunk.length===1?t('saveImage')+' · '+start:'↓ ZIP '+num+' · '+start+' – '+(start+chunk.length-1))+(original?' · '+Math.ceil(chunk.reduce((s,p)=>s+Number(p.byteSize),0)/1e6)+' MB':'');
  start+=chunk.length;b.dataset.label=b.textContent=label;
  b.onclick=async()=>{
   if(chunk.length===1){dialog.close();return savePhoto(chunk[0])}
   if(chunk.some(p=>p.mimeType))return submitDownload(chunk.map(p=>p.id),variant);
   if(last===b&&url){
    const a=document.createElement('a');a.href=url;a.download='Jean-Sedov-'+num+'.zip';document.body.append(a);a.click();a.remove();b.dataset.saved='1';b.textContent='✓ '+label;return
   }
   if(last!==b)done=[];
   reset();last=b;controller=new AbortController();
   const {signal}=controller,buttons=[...parts.querySelectorAll('button')];
   buttons.forEach(btn=>btn.disabled=true);
   try{
    const zip=await pack(chunk,signal,(i,retry)=>{b.textContent=(retry?words[2]:words[0])+' · '+i+' / '+chunk.length},variant,done);
    if(signal.aborted)return;
    done=[];url=URL.createObjectURL(zip);b.textContent=words[1]+' '+num+' · '+Math.ceil(zip.size/1e6)+' MB';
    if(!appleMobile){b.disabled=false;b.click()}
   }catch{if(!signal.aborted)b.textContent=words[2]+' · '+done.length+' / '+chunk.length+' · ZIP '+num}
   finally{buttons.forEach(btn=>btn.disabled=false)}
  };
  parts.append(b)
 }
 dialog.showModal();dialog.scrollTop=0;
 if(groups.length===1)parts.querySelector('button').click()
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
const {album}=await import('./mobile.js?v=15');
await album({watch,clearGrid,pick,api,token,service,fragment,lang,t,preview,release,savePhoto,formDownload,setStatus,
 setPhotos:items=>{photos=items},desktop:!phone.matches,ui});
