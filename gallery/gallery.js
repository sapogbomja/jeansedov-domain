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
function formDownload(ids){
 if(ids.length===1)return savePhoto(photos.find(p=>p.id===ids[0]));
 if(!ids.length)return;
 if(ids.length>40){
  const dialog=pick('#archives'),parts=pick('#parts');
  parts.replaceChildren();
  for(let i=0;i<ids.length;i+=40){
   const chunk=ids.slice(i,i+40),button=document.createElement('button');
   button.className='action';
   button.textContent=chunk.length===1?t('saveImage')+' · '+(i+1):'↓ ZIP '+String(i/40+1).padStart(2,'0')+'    ·    '+(i+1)+' – '+(i+chunk.length);
   if(pick('#quality').value==='original'){
    const sizes=new Map(photos.map(p=>[p.id,p.byteSize]));
    const mb=chunk.reduce((sum,id)=>sum+sizes.get(id),0)/1e6;
    button.textContent+='    ·    '+Math.ceil(mb)+' MB';
   }
   button.onclick=()=>{
    if(chunk.length===1)dialog.close();
    formDownload(chunk)
   };
   parts.append(button);
  }
  dialog.showModal();return;
 }
 submitDownload(ids,pick('#quality').value)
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
