const feedRows = [
  [["photos/feed/01.jpg",1440,1800],["photos/feed/02.jpg",1440,1800],["photos/feed/03.jpg",1440,1800]],
  [["photos/feed/04.jpg",1440,1800],["photos/feed/05.jpg",1440,960]],
  [["photos/feed/06.jpg",1440,1920],["photos/feed/07.jpg",1440,1920],["photos/feed/08.jpg",1440,1798]],
  [["photos/feed/09.jpg",1440,1796],["photos/feed/10.jpg",1440,1797]],
  [["photos/feed/11.jpg",1440,1800],["photos/feed/12.jpg",1440,1800],["photos/feed/13.jpg",1440,1798]],
  [["photos/feed/14.jpg",1440,960],["photos/feed/15.jpg",1440,1800]],
  [["photos/feed/16.jpg",1440,1800],["photos/feed/17.jpg",1440,1800],["photos/feed/18.jpg",1440,1800]],
  [["photos/feed/19.jpg",1440,1800],["photos/feed/20.jpg",1440,1800]],
  [["photos/feed/21.jpg",1440,1800],["photos/feed/22.jpg",1440,1797],["photos/feed/23.jpg",1440,1800]],
  [["photos/feed/24.jpg",1440,960],["photos/feed/25.jpg",1440,1920]]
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
  for (const [r,photos] of feedRows.entries()) {
    const row = document.createElement('div');
    row.className = 'feed-row';
    row.style.setProperty('--columns',photos.map(([,w,h])=>w/h+'fr').join(' '));
    photos.forEach(([src,width,height],position)=>{
      const n = index++;
      const button = document.createElement('button');
      button.type = 'button';
      if (photos.length===3 ? position===(r%4===0?0:2) : photos.some(([,w,h])=>w>h)) button.className='wide';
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
