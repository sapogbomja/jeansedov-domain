(()=>{
 const instagram='https://www.instagram.com/sedov55/';
 const wa='https://wa.me/525664220543?text=';
 const wedding='¡Hola, Jean! Nos casamos el [fecha] en [ciudad]. ¿Tienes disponible esa fecha para fotografiar nuestra boda?';
 const session='¡Hola, Jean! Me gustaría agendar una sesión de fotos el [fecha] en [ciudad]. ¿Tienes disponibilidad?';
 const photos=document.getElementById('session-grid');
 const end=document.createElement('div');
 end.className='booking';
 photos.append(end);
 for(const group of document.querySelectorAll('.booking')){
  const button=document.createElement('a'),ig=document.createElement('a');
  button.className='inquiry';
  ig.href=instagram;
  ig.textContent='Instagram';
  ig.className='ig-link';
  ig.target='_blank';
  ig.rel='noopener noreferrer';
  group.append(button,ig);
 }
 const work=document.querySelector('.show-work');
 work.onclick=e=>{
  e.preventDefault();
  document.querySelector('#stories').scrollIntoView({behavior:'smooth'});
 };
 function refresh(){
  const t=T[lang],sessions=currentPage==='sessions';
  document.querySelector('#home-contact h2').textContent=sessions?t.sessionContact:t.homeContactTitle;
  for(const link of document.querySelectorAll('.inquiry')){
   const item=link.closest('.package');
   const individual=sessions&&link.closest('#session-grid,#home-contact');
   let msg=individual?session:wedding;
   if(item&&lang==='es')msg+=' Me interesa la opción de '+item.querySelector('[data-i^="pkgHours"]').textContent+'.';
   link.href=wa+encodeURIComponent(msg);
   link.target='_blank';
   link.rel='noopener noreferrer';
   link.textContent=individual?t.sessionWA:link.closest('.booking')?t.waLabel:t.dateLabel+' · WhatsApp';
  }
 }
 document.querySelector('#language').addEventListener('change',refresh);
 addEventListener('hashchange',refresh);
 refresh();
})();
