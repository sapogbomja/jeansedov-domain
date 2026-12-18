(()=>{
 'use strict';
 if(!['jeansedov.com','www.jeansedov.com'].includes(location.hostname)||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const gallery=location.pathname.startsWith('/gallery/');
 const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});
 let memory,previous;
 function visitor(){
  const day=calendar.format(Date.now());
  if(memory?.day===day)return memory.id;
  const shared=document.cookie.split('; ').find(s=>s.startsWith('__Secure-jsDay='+day+'.'))?.split('.')[1];
  if(shared&&/^[0-9a-f-]{36}$/.test(shared))return (memory={day,id:shared}).id;
  try{
   const saved=JSON.parse(localStorage.getItem('js.daily'));
   if(saved?.day===day&&typeof saved.id==='string')memory=saved;
  }catch{}
  if(memory?.day!==day)memory={day,id:crypto.randomUUID()};
  try{
   const expires=new Date(day+'T06:00:00Z').getTime()+86400000;
   document.cookie='__Secure-jsDay='+day+'.'+memory.id+'; Domain=jeansedov.com; Path=/; Secure; SameSite=Lax; Expires='+new Date(expires).toUTCString();
  }catch{}
  try{localStorage.setItem('js.daily',JSON.stringify(memory))}catch{}
  return memory.id;
 }
 const tag=new URLSearchParams(location.search).get('utm_source')?.trim().toLowerCase();
 let source='direct';
 if(tag&&/^[\p{L}\p{N} ._-]{1,80}$/u.test(tag))source=tag;
 else if(document.referrer){
  try{
   const host=new URL(document.referrer).hostname.replace(/^www\./,'');
   if(host!=='jeansedov.com'&&/^[a-z0-9.-]{1,80}$/.test(host))source=host;
  }catch{}
 }
 const test=tag==='jean_test';
 try{
  const key='js.origin.'+(test?'test':'live');
  const saved=JSON.parse(sessionStorage.getItem(key));
  if(source==='direct'&&!tag&&saved?.until>Date.now())source=saved.source;
  sessionStorage.setItem(key,JSON.stringify({source,until:Date.now()+1800000}));
 }catch{}
 function pageName(){
  if(gallery)return 'Клиентская галерея';
  const path=location.hash.slice(1).split('?')[0];
  const story=path.match(/^\/story\/([a-z0-9-]+)$/);
  if(story&&typeof portfolio!=='undefined'){
   const album=/^\d+$/.test(story[1])?portfolio[Number(story[1])]:portfolio.find(a=>a.id===story[1]);
   if(album)return 'Серия · '+album.title;
  }
  if(/^\/page\/page-[a-z0-9-]+$/.test(path))return document.querySelector('a[href="#'+path+'"]')?.textContent.trim()||'Страница сайта';
  return ({'/stories':'Фотосерии','/services':'Свадебные пакеты','/sessions':'Фотосессии','/reviews':'Отзывы'})[path]||'Главная';
 }
 function track(){
  try{
   const page=pageName().replace(/[?#=&\u0000-\u001f]/g,' ').slice(0,120);
   if(page===previous)return;
   previous=page;
   send(page);
  }catch{}
 }
 function send(page){
  try{
   fetch('https://jean-gallery-security-test.sapogbomja.chatgpt.site/api/visit',{
    method:'POST',credentials:'omit',keepalive:true,referrerPolicy:'strict-origin',
    body:JSON.stringify({visitor:visitor(),source,page,test})
   }).catch(()=>{});
  }catch{}
 }
 document.addEventListener('click',event=>{
  const a=event.target.closest?.('a');
  if(!a)return;
  if(a.hostname==='wa.me')send('!contact:WhatsApp');
  if(a.hostname==='www.instagram.com')send('!contact:Instagram');
 },true);
 if(gallery){
  window.addEventListener('gallery-ready',track,{once:true});
  return;
 }
 if(document.prerendering)document.addEventListener('prerenderingchange',track,{once:true});
 else track();
 if(!gallery)addEventListener('hashchange',track);
 addEventListener('pageshow',event=>{if(event.persisted){previous=null;track()}});
})();
