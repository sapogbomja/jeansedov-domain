const feedRows = [
  [["photos/zhenih-obeschal-ne-sbezhat-28.jpg",1600,1067],["photos/zhenih-obeschal-ne-sbezhat-24.jpg",1067,1600]],
  [["photos/davay-bez-nezhnostey-25.jpg",1067,1600],["photos/album-1-43.jpg",1600,1067]],
  [["photos/feed/editorial-65.jpg",1440,1800],["photos/feed/editorial-0.jpg",1440,1800],["photos/feed/editorial-43.jpg",1440,1800]],
  [["photos/tortes-43.jpg",1600,1066],["photos/davay-bez-nezhnostey-24.jpg",1059,1600]],
  [["photos/tortes-46.jpg",1066,1600],["photos/feed/editorial-20.jpg",1440,1800]],
  [["photos/feed/editorial-18.jpg",1440,1800],["photos/tortes-63.jpg",1600,1066]]
];
const feedPaths = feedRows.flat().map(([src]) => src);
function feedLabel(index) {
  const label = {es:'Fotografía de boda',en:'Wedding photograph',ru:'Свадебная фотография',zh:'婚礼摄影',pt:'Fotografia de casamento'};
  return label[lang] + ' ' + (index+1);
}
function renderFeed() {
  const root = document.getElementById('feed-rows');
  if (root.childElementCount) return;
  let index = 0;
  for (const photos of feedRows) {
    const row = document.createElement('div');
    row.className = 'feed-row';
    row.style.setProperty('--columns',photos.map(([,w,h])=>w/h+'fr').join(' '));
    photos.forEach(([src,width,height],position)=>{
      const n = index++;
      const button = document.createElement('button');
      button.type = 'button';
      if (photos.length !== 3 || position === 0) button.className='wide';
      const image = new Image(width,height);
      image.alt = feedLabel(n);
      image.loading = 'lazy';
      image.decoding = 'async';
      image.src = src;
      button.append(image);
      button.onclick = ()=>{
        viewerFeed = true;
        viewerReturnFocus = button;
        showViewerPhoto(n);
        viewer.hidden = false;
        viewer.querySelector('.viewer-close').focus({preventScroll:true});
      };
      row.append(button);
    });
    root.append(row);
  }
}
document.querySelector('#language').addEventListener('change',()=>{
  document.querySelectorAll('#feed img').forEach((image,n)=>image.alt=feedLabel(n));
});
let swipeStart;
viewer.addEventListener('touchstart',e=>{
  swipeStart=e.touches.length===1?e.touches[0]:null;
},{passive:true});
viewer.addEventListener('touchend',e=>{
  if(!swipeStart || window.visualViewport?.scale>1) return;
  const dx=e.changedTouches[0].clientX-swipeStart.clientX;
  const dy=e.changedTouches[0].clientY-swipeStart.clientY;
  swipeStart=null;
  if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5)) showViewerPhoto(viewerIndex+(dx<0?1:-1));
},{passive:true});
