(async()=>{
 const res=await fetch('https://jean-gallery-security-test.sapogbomja.chatgpt.site/api/share/site-menu',{credentials:'omit',cache:'no-store'});
 if(!res.ok)return;
 const {config:c,revision}=await res.json();
 if(!revision)return;
 const hidden=new Set(c.hidden);
 for(const id of c.order.filter(k=>k.startsWith('page-'))){
  const title={},text={};
  for(const [l,v] of Object.entries(c.pages[id]||{})){title[l]=v.title;text[l]=v.body}
  const page={id,title,blocks:[{type:'text',text}]};
  customPages.push(page);mountMenuPage(page);
  document.getElementById('custom-'+id).style.whiteSpace='pre-line';
 }
 const node=k=>menuNodes[k.startsWith('page-')?'custom:'+k:k];
 for(const k of new Set([...c.order,...navOrder])){
  const link=node(k);if(!link)continue;
  link.classList.toggle('route-hidden',hidden.has(k));siteNav.append(link);
 }
 siteNav.append(document.querySelector('#language'));
 for(const [id,fields] of Object.entries(c.pages)){
  const i=portfolio.findIndex(a=>a.id===id);
  for(const [l,f] of Object.entries(fields)){
   if(i>=0&&titles[l]&&f.title)titles[l][i]=f.title;
   for(const [key,value] of Object.entries(f)){
    if(key==='title'||key==='body')continue;
    if(T[l]&&Object.hasOwn(T[l],key))T[l][key]=value;
    if(pageCopy[l]&&Object.hasOwn(pageCopy[l],key))pageCopy[l][key]=value;
   }
  }
 }
 window.refreshSiteMenu=()=>{
  for(const k of c.order){
   const title=c.pages[k]?.[lang]?.title;
   if(title&&node(k))node(k).textContent=title;
  }
  const grid=document.querySelector('#albums');
  for(const id of new Set([...c.albums,...portfolio.map(a=>a.id)])){
   const i=portfolio.findIndex(a=>a.id===id);
   const card=grid.querySelector('[data-index="'+i+'"]');
   if(card){card.style.display=hidden.has(id)?'none':'';grid.append(card)}
  }
  document.querySelectorAll('#wedding-packages .package strong').forEach((el,i)=>{
   const price=c.pages.services?.ru?.['price'+i];if(price)el.textContent=price;
  });
 };
 render();localizePages();
 if(location.hash.startsWith('#/page/'))drawPage();else setVisibleSections(currentPage);
})().catch(e=>console.warn('Menu unavailable',e));
