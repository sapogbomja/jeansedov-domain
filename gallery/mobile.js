import {bytes,weight} from './sizes.js?v=19';
import {qr} from './qr.js?v=6';

const labels={
 ru:['Отзыв','Поделиться','Скачать','Избранное','Контакты','Фотограф Жан','Оставьте отзыв','Пожалуйста, напишите ваш отзыв, это очень очень важно для моей работы)','Ваше имя','Ссылка на соцсеть (необязательно)','Ваш отзыв','Минимальная длина отзыва — 30 символов','Отправить','Спасибо за отзыв!','Скопировать ссылку','Отправить ссылку','Открыть на другом устройстве','Скопировано','Весь проект','Все файлы и папки','Отбор фотографий','Продолжить','Жан','Фотограф','Instagram','Сохранить контакт','Перейти на сайт','Все фотографии','Отмечайте фотографии сердечком','Попробуйте ещё раз через 30 секунд','Наверх','К фотографиям'],
 es:['Reseña','Compartir','Descargar','Favoritas','Contacto','Fotógrafo Jean','Deja tu reseña','Tu opinión es muy importante para mi trabajo.','Tu nombre','Red social (opcional)','Tu reseña','Mínimo 30 caracteres','Enviar','¡Gracias por tu reseña!','Copiar enlace','Enviar enlace','Abrir en otro dispositivo','Copiado','Todo el proyecto','Todos los archivos y carpetas','Selección de fotos','Continuar','Jean','Fotógrafo','Instagram','Guardar contacto','Visitar sitio web','Todas las fotos','Marca las fotos con el corazón','Inténtalo de nuevo en 30 segundos','Inicio','Ver fotos'],
 en:['Review','Share','Download','Favorites','Contact','Photographer Jean','Leave a review','Your feedback means a lot to me.','Your name','Social link (optional)','Your review','At least 30 characters','Send','Thank you for your review!','Copy link','Send link','Open on another device','Copied','Entire project','All files and folders','Photo selection','Continue','Jean','Photographer','Instagram','Save contact','Visit website','All photos','Tap the heart to mark favorites','Please try again in 30 seconds','Back to top','View photos'],
 pt:['Avaliar','Compartilhar','Baixar','Favoritas','Contato','Fotógrafo Jean','Deixe uma avaliação','Sua opinião é muito importante para o meu trabalho.','Seu nome','Rede social (opcional)','Seu comentário','Mínimo de 30 caracteres','Enviar','Obrigado pela avaliação!','Copiar link','Enviar link','Abrir em outro dispositivo','Copiado','Projeto inteiro','Todos os arquivos e pastas','Seleção de fotos','Continuar','Jean','Fotógrafo','Instagram','Salvar contato','Visitar o site','Todas as fotos','Marque as fotos com o coração','Tente novamente em 30 segundos','Início','Ver fotos']
};
const paths={
 prev:'M16 5L9 12L16 19', zoom:'M16 16L22 22M10 6V14M6 10H14M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 check:'M4 12L10 18L20 6',
 review:'M5 17C-2 11 4 3 12 3S26 11 19 17Q14 21 8 19L2 21Z',
 share:'M3 19Q0 16 2 11Q4 6 13 6V2L22 10L13 18V13Q2 12 5 21Z',
 down:'M12 2V17M6 11L12 17L18 11M4 21H20',
 heart:'M12 21L3 12C-3 5 6 -1 12 6C18 -1 27 5 21 12Z',
 chat:'M5 2H19Q22 2 22 5V15Q22 18 19 18H14L8 22V18H5Q2 18 2 15V5Q2 2 5 2ZM7 10h.4M12 10h.4M17 10h.4',
 x:'M5 5L19 19M19 5L5 19',next:'M8 5L15 12L8 19',go:'M2 7L12 17L22 7',up:'M12 22V2M6 8L12 2L18 8',
 copy:'M10 16V2H21V16ZM7 8H3V22H15V19',
 box:'M12 2V16M6 10L12 16L18 10M5 14H2V22H22V14H19',
 wa:'M4 17A9 9 0 1 1 8 20L3 21ZM8 7Q7 14 16 16L17 14L14 13L13 14L10 11L11 10L9 7Z',
 link:'M3 3H21V21H3ZM8 16L16 8M10 8H16V14'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
const action=(id,k,label,style='')=>'<button class="'+style+'" id="'+id+'" aria-label="'+label+'">'+icon(k)+'</button>';
export async function album({watch,clearGrid,pick,api,token,service,fragment,lang,locale,t,photoURL,preview,savePhoto,formDownload,setStatus,recover,setPhotos,release,desktop,ui}){
 const L=labels[lang],main=pick('main'),status=pick('#status'),language=pick('#language');
 ui();
 const quality=pick("#quality");quality.hidden=true;document.body.append(quality);main.replaceChildren(status);
 const chooser=document.createElement('label');
 const prompt={ru:'Выберите язык',es:'Elige tu idioma',en:'Choose language',pt:'Escolha o idioma'}[lang];
 chooser.id='chooseLanguage';language.ariaLabel=prompt;
 chooser.append(prompt,language);document.body.append(chooser);
 language.onchange=()=>{
  const next=new URL(location.href),params=new URLSearchParams(next.hash.slice(1));
  params.set('ui',language.value);next.hash=params.toString();
  history.replaceState({...history.state,galleryLanguage:language.value},'',next);
  location.reload()
 };
 const standard=[
  {en:'Photos',es:'Fotografías',pt:'Fotos',ru:'Фотографии'},
  {en:'Videos',es:'Videos',pt:'Vídeos',ru:'Видео'},
  {en:'All photos',es:'Todas las fotos',pt:'Todas as fotos',ru:'Все фотографии'}
 ];
 function localTitle(value){
  const name=value?.trim().toLowerCase();
  if(['фото','fotos','fotografias'].includes(name))return standard[0][lang];
  return standard.find(row=>Object.values(row).some(v=>v.toLowerCase()===name))?.[lang]||value
 }
 setStatus(t('loading'));
 let info,groups=[],items=[];
 try{
  info=await api('/api/share');
  if(!info.folders.length)return setStatus(t('noFolders'));
  groups=await Promise.all(info.folders.map(async f=>{
   const {photos}=await api('/api/share/folders/'+encodeURIComponent(f.id));
   photos.sort((a,b)=>a.displayName.localeCompare(b.displayName,lang,{numeric:true}));
   return {...f,title:localTitle(f.title),photos}
  }));
  const used=new Set();
  for(const g of groups){
   const base=g.title.normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').trim().replace(/^[.]+|[. ]+$/g,'')||'Photos';
   let name=base,n=1;
   while(used.has(name.toLowerCase()))name=base+' ('+(++n)+')';
   used.add(name.toLowerCase());
   for(const p of g.photos)p.archiveFolder=name
  }
  items=groups.flatMap(g=>g.photos)
 }catch(e){return recover(e.status===404?'denied':'network')}
 if(!items.length)return setStatus(t('empty'));
 setPhotos(items);
 window.dispatchEvent(new Event('gallery-ready'));
 const title=localTitle(info.title)||groups[0].title;
 const base='https://jeansedov.com/gallery/#s='+token;
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 const key='album:'+Array.from(new Uint8Array(hash).slice(0,16)).join('.');
 let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const favorites=new Set(items.filter(p=>saved.ids?.includes(p.id)).map(p=>p.id));
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify({name:saved.name,ids:[...favorites]}))}catch{}};
 let active=0,only=false,visible=items,revision=0;
 const words={
  ru:['Скачать файлы','Предыдущая','Следующая','Масштаб','На весь экран'],
  es:['Descargar archivos','Anterior','Siguiente','Zoom','Pantalla completa'],
  en:['Download files','Previous','Next','Zoom','Full screen'],
  pt:['Baixar arquivos','Anterior','Próxima','Zoom','Tela cheia']
 }[lang];
 const icons=['review','share','down','heart','chat'];
 main.innerHTML=`
 <section id="hero"><div id="cover"><img alt=""></div><h1></h1><div class="by">${L[5]}<a href="/">jeansedov.com</a></div>${action('go',desktop?'up':'go',L[31])}</section>
 <div id="only" hidden><button>${icon('x')}${L[27]}</button></div>
 <section id="tiles"></section>
 <footer id="end">${action('top','up',L[30])}<a href="/">jeansedov.com</a></footer>
 <nav id="dock" hidden>${icons.map((k,i)=>'<button>'+icon(k)+'<span>'+L[i]+'</span></button>').join('')}</nav>
 <dialog id="light"><div id="stage"><img alt=""></div><header><span></span><div></div>${action('leave','x',t('close'))}</header>
 <nav>${action('send','share',L[1])}${action('like','heart',L[3])}${action('get','down',L[2])}</nav></dialog>
 <dialog id="sheet">${action('dismiss','x',t('close'),'dismiss')}<section></section><div id="notice" role="status"></div></dialog>`;
 const design=info.design?JSON.parse(info.design):{};
 const mode=desktop?design.computer:design.phone;
 const columns=desktop&&design.layout===1,continuous=design.folders===1&&groups.length>1;
 const gap=[desktop?2:4,10,20][design.gap??0];
 document.body.style.setProperty('--spacing',gap+'px');
 document.body.classList.toggle('bright',design.theme===1);
 document.body.classList.toggle('descriptions',design.labels===0);
 document.body.classList.toggle('iconsOnly',design.labels===1);
 const hero=pick('#hero'),tiles=pick('#tiles'),dock=pick('#dock'),light=pick('#light'),sheet=pick('#sheet'),body=pick('#sheet section'),notice=pick('#notice');
 hero.dataset.mode=mode??(desktop?0:1);
 hero.dataset.font=design.font??2;
 hero.dataset.heading=design.heading??2;
 for(const [i,b] of [...dock.children].entries())b.ariaLabel=L[i];
 const copy={
  ru:['Доступно до','Файлов','Для печати','Для телефона и соцсетей','Подключитесь к Wi-Fi и проверьте свободное место.'],
  es:['Disponible hasta el','Archivos','Para imprimir','Para celular y redes','Usa Wi-Fi y comprueba el espacio disponible.'],
  en:['Available until','Files','For printing','For phones and social media','Use Wi-Fi and check available storage.'],
  pt:['Disponível até','Arquivos','Para impressão','Para celular e redes sociais','Use Wi-Fi e confira o espaço disponível.']
 }[lang];
 if(info.availableUntil){
  const date=document.createElement('time');date.dateTime=new Date(info.availableUntil).toISOString();
  date.textContent=copy[0]+' '+new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'America/Mexico_City'}).format(new Date(info.availableUntil));
  pick('#hero h1').after(date)
 }
 pick('#hero h1').textContent=title;
 if(desktop){
  hero.after(dock);
  dock.children[2].querySelector('span').textContent=words[0];
  dock.children[2].insertAdjacentHTML('beforeend',icon('go'));
  for(const [i,b] of [...dock.children].entries())b.title=b.ariaLabel=L[i];
  dock.children[2].ariaLabel=words[0];
  light.insertAdjacentHTML('beforeend',action('prev','prev',words[1])+action('next','next',words[2]));
  pick('#light nav').insertAdjacentHTML('beforeend',action('zoom','zoom',words[3])+action('full','full',words[4]));
  pick('#get').append(L[2]);
 }
 for(const b of light.querySelectorAll('button'))b.title=b.getAttribute('aria-label');
 const settings=document.createElement('label');
 settings.append(quality);quality.hidden=false;quality.setAttribute('aria-label',t('quality'));
 hero.append(chooser);pick('#end').append(settings);
 // Detect only centered white mats on all four sides. Work on a small,
 // disposable copy in this browser. The download and source URL stay intact.
 const frames=new Map();
 function measure(img){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=320;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(img,0,0,320,320);
  const data=ctx.getImageData(0,0,320,320).data;
  function edge(start,line,step){
   for(let i=0;i<115;i++){
    let dark=0;
    for(let j=0;j<320;j++){
     const q=(start+i*line+j*step)*4;
     if(Math.min(data[q],data[q+1],data[q+2])<247&&++dark>=6)return i
    }
   }
   return 0
  }
  const l=edge(0,1,320),r=edge(319,-1,320),u=edge(0,320,1),d=edge(319*320,-320,1);
  if(Math.min(l,r,u,d)<3||Math.abs(l-r)>3||Math.abs(u-d)>3)return null;
  const x=1-(Math.max(l,r)+1)/160,y=1-(Math.max(u,d)+1)/160;
  return {x,y,aspect:img.naturalWidth*x/(img.naturalHeight*y)}
 }
 function fit(img,id){
  if(!frames.has(id)){
   try{frames.set(id,measure(img))}catch{return}
  }
  const frame=frames.get(id);
  if(!frame)return;
  img.style.setProperty('--x',frame.x);
  img.style.setProperty('--y',frame.y);
  img.style.setProperty('--ratio',frame.aspect);
  img.classList.add('trimmed');
  return frame.aspect
 }
 const cover=pick('#hero img');
 function centerFocus(img,x,y){
 if(!img.naturalWidth||!img.clientWidth)return;
 const w=img.clientWidth,h=img.clientHeight,k=Math.max(w/img.naturalWidth,h/img.naturalHeight);
 const offset=(size,total,p)=>Math.min(0,Math.max(size-total,size/2-total*p/100))+'px';
 img.style.objectPosition=offset(w,img.naturalWidth*k,x)+' '+offset(h,img.naturalHeight*k,y)
}
 if(info.coverId&&Number.isFinite(info.focusX)&&Number.isFinite(info.focusY)){
  cover.onload=()=>centerFocus(cover,info.focusX,info.focusY);
  new ResizeObserver(cover.onload).observe(cover)
 }else cover.onload=()=>fit(cover,cover.dataset.id);
 const coverItem=items.find(p=>p.id===info.coverId)||items[0];
 if(mode!==2)watch(cover,coverItem.id);
 if(mode!==2&&info.coverId&&coverItem.mimeType?.startsWith('video/')&&coverItem.byteSize<=500000000){
  const video=document.createElement('video');
  video.muted=true;video.playsInline=true;video.loop=true;video.autoplay=true;
  video.style.objectPosition=(info.focusX??50)+'% '+(info.focusY??50)+'%';
  video.onplaying=()=>{video.hidden=false};video.hidden=true;
  video.onerror=()=>video.remove();
  if(video.canPlayType(coverItem.mimeType)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
   cover.after(video);
   photoURL(coverItem.id,'cover').then(url=>{video.src=url}).catch(()=>video.remove())
  }
 }
 const scrollGrid=()=>{pick('#only button').lastChild.textContent=L[27];pick('#only').hidden=!only;window.scrollTo(0,hero.offsetHeight)};
 pick('#go').onclick=scrollGrid;
 pick('#top').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
 function sync(){if(desktop){dock.hidden=false;dock.lastElementChild.hidden=scrollY<70;return}dock.hidden=scrollY<Math.min(70,hero.offsetHeight/4);pick('#go').style.opacity=dock.hidden?'1':'0'}
 addEventListener('scroll',sync,{passive:true});sync();
 const ratio=p=>frames.get(p.id)?.aspect||Math.max(.45,Math.min(2.4,p.width/p.height||.75));
 const nodes=new Map(),indices=new Map(items.map((item,i)=>[item,i]));
 const selection=new Set();
 const bar=document.createElement('aside');
 bar.id='selection';bar.hidden=true;
 bar.innerHTML=action('clear','x',t('clear'))+'<span></span><button id="batch">'+icon('down')+L[2]+'</button>';
 if(desktop)main.append(bar);
 function updateBar(){
  bar.hidden=!selection.size;
  bar.querySelector('span').textContent=t('count')(selection.size);
 }
 bar.querySelector('#clear').onclick=()=>{
  selection.clear();updateBar();
  tiles.querySelectorAll('.check').forEach(b=>b.setAttribute('aria-pressed',false))
 };
 bar.querySelector('#batch').onclick=()=>sizeMenu(items.filter(p=>selection.has(p.id)),()=>formDownload([...selection]));
 function rowSize(list,i){
  const left=list.length-i;
  if(!desktop&&design.mobile===1)return 1;
  if(!desktop)return left===3&&list.slice(i).every(p=>ratio(p)<1)?3:
   (left===1||ratio(list[i])>=1.35&&left!==3&&ratio(list[i+1])<1?1:2);
  let sum=0,n=0;
  while(n<left){
   const r=ratio(list[i+n]);
   if(n>=2&&sum+r/2>3.25)break;
   sum+=r;n++;
  }
  if(n===left-1)return n>3?n-1:n+1;
  return n
 }
 const folders=document.createElement('div');folders.id='albums';
 const target=fragment.get('p');
 let current=groups.find(g=>target?.length===16&&g.photos.some(p=>p.id.startsWith(target)))||groups.find(g=>g.id===fragment.get('folder'))||groups.find(g=>g.photos.length);
 function enter(g){
  current=g;only=false;selection.clear();updateBar();
  history.replaceState(history.state,'',base+'&folder='+encodeURIComponent(g.id));
  draw();scrollGrid();
  if(continuous)tiles.querySelectorAll('h2')[groups.filter(v=>v.photos.length).indexOf(g)]?.scrollIntoView()
 }
 function draw(){
  folders.replaceChildren();
  clearGrid(tiles);nodes.clear();tiles.replaceChildren();
  visible=only?items.filter(p=>favorites.has(p.id)):continuous?items:current.photos;
  if(!visible.length)tiles.textContent=L[28];
  for(const g of groups){
   if(groups.length>1){
    const tab=document.createElement('button');tab.textContent=g.title;
    tab.setAttribute('aria-pressed',!only&&current===g);tab.onclick=()=>enter(g);folders.append(tab)
   }
   if(!only&&!continuous&&current!==g)continue;
   const list=only?g.photos.filter(p=>favorites.has(p.id)):g.photos;
   if(!list.length)continue;
   if((only||continuous)&&groups.length>1){const h=document.createElement('h2');h.textContent=g.title;tiles.append(h)}
   const parent=columns?document.createElement('div'):tiles;
   if(columns){parent.className='columnGrid';tiles.append(parent)}
   for(let i=0;i<list.length;){
    const count=columns?1:rowSize(list,i);
    const row=list.slice(i,i+count),strip=document.createElement('div');
    strip.className='strip';parent.append(strip);
    function resizeRow(){
     const total=row.reduce((n,p)=>n+ratio(p),0);
     if(columns){strip.style.aspectRatio=String(total);return}
     strip.style.height='calc((100cqw - '+(gap*(count-1))+'px) / '+total+')';
    }
    resizeRow();
    for(const p of row){
     const cell=document.createElement('article'),n=indices.get(p);
     cell.className='cell';cell.style.flex=String(10*ratio(p));
     cell.innerHTML='<button class="openImage"><img alt=""></button><button class="mini get">'+icon('down')+'</button><button class="mini heart">'+icon('heart')+'</button>';
     const [open,get,heart]=cell.children,img=open.firstChild;
     if(p.mimeType?.startsWith('video/')){
      const badge=document.createElement('span');badge.textContent='▶  '+p.displayName.split('.').pop().toUpperCase();
      badge.style.cssText='position:absolute;top:10px;left:10px;color:white;background:#0009;padding:5px 9px;border-radius:6px;font:12px system-ui;pointer-events:none';
      open.append(badge)
     }
     img.dataset.index=n;img.alt=p.displayName;img.decoding='async';
     open.onclick=()=>view(p);get.onclick=()=>single(p);heart.onclick=()=>toggle(p);
     get.setAttribute('aria-label',L[2]);heart.setAttribute('aria-label',L[3]);
     heart.setAttribute('aria-pressed',favorites.has(p.id));nodes.set(p,heart);
     if(desktop){
      const send=document.createElement('button'),check=document.createElement('button');
      send.className='mini share';send.innerHTML=icon('share');send.ariaLabel=L[1];
      send.onclick=()=>share(base+'&p='+p.id.slice(0,16));
      check.className='check';check.innerHTML=icon('check');check.ariaLabel=t('select');
      check.setAttribute('aria-pressed',selection.has(p.id));
      check.onclick=()=>{
       if(selection.has(p.id))selection.delete(p.id);else selection.add(p.id);
       check.setAttribute('aria-pressed',selection.has(p.id));updateBar()
      };
      cell.append(send,check);
      for(const b of [send,get,heart,check])b.title=b.getAttribute('aria-label')
     }
     img.onload=()=>{
      const aspect=fit(img,p.id);
      if(aspect){cell.style.flex=String(10*aspect);resizeRow()}
     };
     strip.append(cell);watch(img,p.id)
    }
    i+=count
   }
  }
 }
 function toggle(p){
  favorites.has(p.id)?favorites.delete(p.id):favorites.add(p.id);persist();
  nodes.get(p)?.setAttribute('aria-pressed',favorites.has(p.id));pick('#like').setAttribute('aria-pressed',favorites.has(p.id));
  if(only&&!light.open)draw()
 }
 draw();
 const large=pick('#light img'),stage=pick('#stage');
 large.onload=()=>fit(large,items[active].id);
 let owned,fullscreen=false;
 function resetView(){
  release(owned);owned=null;
  stage.classList.remove('magnified');large.classList.remove('trimmed');
  if(desktop)pick('#zoom').setAttribute('aria-pressed',false)
 }
 const neighbors=new Map();
 function discardOutside(keep){
  for(const [p,entry] of neighbors)if(!keep.has(p)){
   neighbors.delete(p);entry.ready.then(img=>{if(img)release(img.src)})
  }
 }
 function warm(p){
  const thumb=nodes.get(p)?.parentNode.querySelector('img');
  if(thumb?.naturalWidth||neighbors.has(p))return;
  const entry={};
  entry.ready=(async()=>{
   const img=new Image();img.decoding='async';img.fetchPriority='low';
   try{
    const url=await preview(p.id);
    if(neighbors.get(p)!==entry){release(url);return null}img.src=url;
    await img.decode();return img
   }catch{release(img.src);if(neighbors.get(p)===entry)neighbors.delete(p);return null}
  })();
  neighbors.set(p,entry)
 }
 async function view(p){
  const seq=++revision;active=items.indexOf(p);resetView();
  pick('#light header span').textContent=(visible.indexOf(p)+1)+' / '+visible.length;
  pick('#light header div').textContent=p.displayName;
  pick('#like').setAttribute('aria-pressed',favorites.has(p.id));
  const thumb=nodes.get(p)?.parentNode.querySelector('img');
  large.removeAttribute('src');large.alt=p.displayName;
  if(!light.open)light.showModal();
  const i=visible.indexOf(p),near=new Set();
  if(!navigator.connection?.saveData)for(const d of [1,-1,2]){
   const item=visible[(i+d+visible.length)%visible.length];
   if(item&&item!==p)near.add(item)
  }
  const cached=neighbors.get(p);
  if(cached)neighbors.delete(p);
  discardOutside(near);
  try{
   if(cached){
    const img=await cached.ready;
    if(seq!==revision){if(img)release(img.src);return}
    if(img)owned=img.src
   }
   if(!owned&&!thumb?.naturalWidth){
    const url=await preview(p.id);
    if(seq!==revision){release(url);return}
    owned=url
   }
   large.src=owned||thumb.src;
   await large.decode();
   if(seq===revision&&light.open)near.forEach(warm)
  }catch{if(seq===revision)large.alt=t('error')}
 }
 const step=d=>view(visible[(visible.indexOf(items[active])+d+visible.length)%visible.length]);
 pick('#leave').onclick=()=>light.close();
 light.onclose=()=>{revision++;discardOutside(new Set());resetView();if(fullscreen&&document.fullscreenElement)document.exitFullscreen();large.removeAttribute('src');if(only)draw()};
 pick('#like').onclick=()=>toggle(items[active]);
 pick('#get').onclick=()=>single(items[active]);
 pick('#send').onclick=()=>share(base+'&p='+items[active].id.slice(0,16));
 if(desktop){
  pick('#prev').onclick=()=>step(-1);pick('#next').onclick=()=>step(1);
  pick('#zoom').onclick=()=>{
   stage.style.transformOrigin='center';
   pick('#zoom').setAttribute('aria-pressed',stage.classList.toggle('magnified'))
  };
  stage.onmousemove=e=>{
   if(stage.classList.contains('magnified'))stage.style.transformOrigin=e.clientX+'px '+e.clientY+'px'
  };
  const full=pick('#full');full.hidden=!document.fullscreenEnabled;
  document.addEventListener('fullscreenchange',()=>fullscreen=document.fullscreenElement===document.documentElement);
  full.onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
   catch{full.hidden=true}
  }
 }
 let touch;
 stage.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
 stage.addEventListener('touchend',e=>{
  if(!touch||window.visualViewport?.scale>1)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.max(Math.abs(dx),Math.abs(dy))<36)return;
  e.preventDefault();if(Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1);else if(dy>60)light.close()
 },{passive:false});
 stage.onclick=e=>stage.classList.contains("magnified")?pick("#zoom").click():step(e.clientX<innerWidth/2?-1:1);
 light.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
 if(target&&target.length===16){const p=items.find(p=>p.id.startsWith(target));if(p){scrollGrid();view(p)}}
 const wide=(id,text,solid=false,k='')=>'<button id="'+id+'" class="wide '+(solid?'solid':'')+'">'+(k?icon(k):'')+text+'</button>';
 const field=(id,label,max,required=true)=>'<input id="'+id+'" aria-label="'+label+'" placeholder="'+label+'" maxlength="'+max+'" '+(required?'required':'')+'>';
 function panel(title,html,style=''){
  notice.textContent='';sheet.className=style;body.innerHTML=(title?'<h2>'+title+'</h2>':'')+html;
  if(!sheet.open)sheet.showModal();sheet.scrollTop=0
 }
 pick('#dismiss').onclick=()=>sheet.close();
 sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()};
 function review(){
  panel(L[6],'<p>'+L[7]+'</p><form>'+field('author',L[8],100)+field('social',L[9],300,false)+'<textarea required minlength="30" maxlength="3000" aria-label="'+L[10]+'" placeholder="'+L[10]+'"></textarea><small>'+L[11]+'</small>'+wide('submitReview',L[12],true)+'</form>');
  pick('#sheet form').onsubmit=async e=>{
   e.preventDefault();const btn=pick('#submitReview'),author=pick('#author').value.trim(),message=pick('#sheet textarea').value.trim();
   if(!author)return pick('#author').focus();
   if(message.length<30)return pick('#sheet textarea').focus();
   btn.disabled=true;
   try{
    const r=await fetch(service+'/api/share/review',{method:'POST',headers:{'x-gallery-token':token},credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({author,message,contact:pick('#social').value.trim()})});
    if(!btn.isConnected)return;
    if(r.ok&&(await r.json()).ok)panel(L[13],'');else notice.textContent=L[29]
   }catch{if(btn.isConnected)notice.textContent=L[29]}finally{btn.disabled=false}
  }
 }
 function share(url){
  panel(L[1],wide('copy',L[14],true,'copy')+wide('forward',L[15],false,'share')+'<div class="qrTitle">'+L[16]+'</div>');
  if(url!==base){
   const scope=document.createElement('p');scope.className='scope';
   scope.textContent={ru:'Ссылка откроет этот кадр и даст доступ ко всей галерее по вашей ссылке.',es:'El enlace abre esta foto y permite ver toda tu galería.',en:'This link opens the photo and gives access to your entire gallery.',pt:'O link abre esta foto e dá acesso a toda a sua galeria.'}[lang];
   body.querySelector('h2').after(scope)
  }
  body.append(qr(url));
  pick('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);notice.textContent=L[17]}catch{notice.textContent=url}};
  pick('#forward').onclick=async()=>{try{
   if(navigator.share)await navigator.share({url,title});else location.href='mailto:?body='+encodeURIComponent(url)
  }catch(e){if(e.name!=='AbortError')notice.textContent=url}}
 }
 function detail(btn,text){
  const line=document.createElement('small');line.textContent=text;btn.classList.add('withSize');btn.append(line)
 }
 function summary(list){return copy[1]+' '+list.length+' · '+weight(bytes(list),lang)}
 function sizeMenu(list,run){
  panel(t('quality'),wide('originalSize',t('original'),true)+wide('socialSize',t('social')));
  for(const v of ['original','social']){
   const social=v==='social',btn=pick('#'+v+'Size');
   detail(btn,copy[social?3:2]+' · '+weight(bytes(list,social),lang));
   btn.disabled=social&&list.some(p=>p.mimeType);
   btn.onclick=()=>{quality.value=v;sheet.close();run()}
  }
  const line=document.createElement('p');
  line.textContent=copy[1]+' '+list.length+(bytes(list)>200000000?' · '+copy[4]:'');
  body.append(line)
 }
 function single(p){if(p.mimeType)return savePhoto(p);sizeMenu([p],()=>savePhoto(p))}
 function download(){
  const multiple=groups.length>1;
  panel(L[2],(multiple?wide('everything',L[18],true):'')+groups.map((g,i)=>wide(g===current?'thisFolder':'folder'+i,'',!multiple)).join('')+(favorites.size?wide('chosen',L[3]):'')+(desktop?wide('mark',t('selectAll')):''));
  function option(btn,list,whole=false){
   detail(btn,summary(list));btn.disabled=!list.length;
   btn.onclick=()=>sizeMenu(list,()=>formDownload(list.map(p=>p.id),whole))
  }
  groups.forEach((g,i)=>{
   const btn=pick(g===current?'#thisFolder':'#folder'+i);
   btn.textContent=g.title;option(btn,g.photos)
  });
  if(multiple)option(pick('#everything'),items,true);
  if(desktop)pick('#mark').onclick=()=>{visible.forEach(p=>selection.add(p.id));draw();updateBar();sheet.close()};
  if(favorites.size)option(pick('#chosen'),items.filter(p=>favorites.has(p.id)))
 }
 function choose(){
  if(only){allPhotos();return}
  panel(L[20],'<form>'+field('person',L[8],100)+wide('continue',L[21],true)+'</form>');
  pick('#person').value=saved.name||'';
  pick('#sheet form').onsubmit=e=>{
   e.preventDefault();const person=pick('#person').value.trim();if(!person)return;
   saved.name=person;persist();sheet.close();only=favorites.size>0;draw();scrollGrid();
   if(!only){pick('#only').hidden=false;pick('#only button').lastChild.textContent=L[28]}
  }
 }
 function allPhotos(){only=false;draw();scrollGrid()}
 pick('#only button').onclick=allPhotos;
 function contact(){
  panel('',`<div id="identity"><img alt="Jean Sedov" src="/photos/wfolio-about.jpg"><strong>${L[22]}</strong>${L[23]}
  <a class="number" href="tel:+525664220543">+525664220543</a>
  <a class="wide" href="https://wa.me/525664220543?text=${encodeURIComponent({en:'Hi Jean, I have a question about my gallery.',es:'Hola, Jean. Tengo una pregunta sobre mi galería.',ru:'Жан, здравствуйте! У меня вопрос по галерее.',pt:'Olá, Jean. Tenho uma pergunta sobre a minha galeria.'}[lang])}" rel="noreferrer">${icon('wa')}WhatsApp</a>
  <a class="wide" href="https://www.instagram.com/sedov55/" rel="noreferrer">${icon('link')}${L[24]}</a>
  ${wide('vcard',L[25],true)}<a class="site" href="/">${L[26]}</a></div>`,'contact');
  pick('#vcard').onclick=()=>{
   const card=['BEGIN:VCARD','VERSION:3.0','N:Sedov;Jean;;;','FN:Jean Sedov','TEL;TYPE=CELL:+525664220543','URL:https://jeansedov.com/','END:VCARD',''].join('\r\n');
   const a=document.createElement('a');a.download='Jean-Sedov.vcf';a.href=URL.createObjectURL(new Blob([card],{type:'text/vcard'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
 }
 ;[review,()=>share(base),download,choose,contact].forEach((fn,i)=>dock.children[i].onclick=fn);
 if(desktop)dock.prepend(folders);else if(groups.length>1)hero.after(folders);
 const refresh=pick('#end').appendChild(document.createElement('button'));
 refresh.hidden=true;refresh.textContent={ru:'Показать новые фотографии',en:'Show new photos',es:'Ver fotos nuevas',pt:'Ver novas fotos'}[lang];
 refresh.onclick=()=>location.reload();
 let checks=0;
 const timer=setInterval(async()=>{
  if(++checks>40||!refresh.hidden)return clearInterval(timer);
  if(document.hidden)return;
  try{for(const g of groups)if((await api('/api/share/folders/'+encodeURIComponent(g.id))).photos.length>g.photos.length){refresh.hidden=false;break}}catch{}
 },60000);
}
