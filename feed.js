const feedRows = [
  [["photos/home113/001.webp",1080,721],["photos/home113/002.webp",900,1350]],
  [["photos/home113/003.webp",900,1350],["photos/home113/004.webp",1000,1500],["photos/home113/005.webp",1066,1600]],
  [["photos/home113/006.webp",1000,1500],["photos/home113/007.webp",1066,1600],["photos/home113/008.webp",1066,1600]],
  [["photos/home113/009.webp",1134,1418],["photos/home113/010.webp",1280,1600],["photos/home113/011.webp",900,1350]],
  [["photos/home113/012.webp",1600,1599],["photos/home113/013.webp",1066,1600],["photos/home113/014.webp",1200,1600]],
  [["photos/home113/015.webp",1600,1067],["photos/home113/016.webp",1280,1600]],
  [["photos/home113/017.webp",1200,1600],["photos/home113/018.webp",1200,1600],["photos/home113/019.webp",1080,1349]],
  [["photos/home113/020.webp",1440,1800],["photos/home113/021.webp",1600,1067]],
  [["photos/home113/022.webp",1066,1600],["photos/home113/023.webp",1280,1600],["photos/home113/024.webp",1200,1600]],
  [["photos/home113/025.webp",1066,1600],["photos/home113/026.webp",1013,1350],["photos/home113/027.webp",1066,1600]],
  [["photos/home113/028.webp",1000,1500],["photos/home113/029.webp",1080,1350],["photos/home113/030.webp",1080,1347]],
  [["photos/home113/031.webp",1600,1066],["photos/home113/032.webp",1066,1600]],
  [["photos/home113/033.webp",1600,1067],["photos/home113/034.webp",1066,1600]],
  [["photos/home113/035.webp",1080,1349],["photos/home113/036.webp",1080,1350],["photos/home113/037.webp",1066,1600]],
  [["photos/home113/038.webp",1066,1600],["photos/home113/039.webp",1066,1600],["photos/home113/040.webp",1066,1600]],
  [["photos/home113/041.webp",1066,1600],["photos/home113/042.webp",1066,1600],["photos/home113/043.webp",1280,1600]],
  [["photos/home113/044.webp",1600,1067],["photos/home113/045.webp",1067,1600]],
  [["photos/home113/046.webp",1067,1600],["photos/home113/047.webp",1067,1600],["photos/home113/048.webp",1066,1600]],
  [["photos/home113/049.webp",1066,1600],["photos/home113/050.webp",1066,1600],["photos/home113/051.webp",1066,1600]],
  [["photos/home113/052.webp",1064,1608],["photos/home113/053.webp",1440,1799],["photos/home113/054.webp",1080,1350]],
  [["photos/home113/055.webp",1200,1600],["photos/home113/056.webp",1080,1350],["photos/home113/057.webp",1280,1600]],
  [["photos/home113/058.webp",1067,1600],["photos/home113/059.webp",1067,1600],["photos/home113/060.webp",1325,1600]],
  [["photos/home113/061.webp",1080,1350],["photos/home113/062.webp",1080,1350],["photos/home113/063.webp",1067,1600]],
  [["photos/home113/064.webp",1600,1067],["photos/home113/065.webp",1280,1600]],
  [["photos/home113/066.webp",1066,1600],["photos/home113/067.webp",1200,1600],["photos/home113/068.webp",1080,1350]],
  [["photos/home113/069.webp",1080,1308],["photos/home113/070.webp",1080,1350],["photos/home113/071.webp",1080,1350]],
  [["photos/home113/072.webp",1080,1350],["photos/home113/073.webp",1080,1350],["photos/home113/074.webp",1080,1350]],
  [["photos/home113/075.webp",1080,1350],["photos/home113/076.webp",1080,1350],["photos/home113/077.webp",1080,1350]],
  [["photos/home113/078.webp",1440,1800],["photos/home113/079.webp",1440,1920],["photos/home113/080.webp",1080,1348]],
  [["photos/home113/081.webp",1440,1800],["photos/home113/082.webp",1440,1800],["photos/home113/083.webp",1080,1350]],
  [["photos/home113/084.webp",1080,1348],["photos/home113/085.webp",1600,1066]],
  [["photos/home113/086.webp",1458,1600],["photos/home113/087.webp",1280,1600],["photos/home113/088.webp",1080,1350]],
  [["photos/home113/089.webp",1280,1600],["photos/home113/090.webp",1440,1800],["photos/home113/091.webp",1066,1600]],
  [["photos/home113/092.webp",1600,1067],["photos/home113/093.webp",1066,1600]],
  [["photos/home113/094.webp",1066,1600],["photos/home113/095.webp",1066,1600],["photos/home113/096.webp",1200,1600]],
  [["photos/home113/097.webp",1200,1600],["photos/home113/098.webp",1200,1600],["photos/home113/099.webp",1200,1600]],
  [["photos/home113/100.webp",1440,1800],["photos/home113/101.webp",1067,1600],["photos/home113/102.webp",1206,1600]],
  [["photos/home113/103.webp",1280,1920],["photos/home113/104.webp",1066,1600],["photos/home113/105.webp",1200,1600]],
  [["photos/home113/106.webp",1066,1600],["photos/home113/107.webp",1066,1600],["photos/home113/108.webp",1067,1600]],
  [["photos/home113/109.webp",1067,1600],["photos/home113/110.webp",1600,1067]],
  [["photos/home113/111.webp",1440,1800],["photos/home113/112.webp",1067,1600],["photos/home113/113.webp",1161,1600]]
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
      if (photos.length === 3 && position === 1) row.style.setProperty('--pair', photos.slice(1).map(([,w,h])=>w/h+'fr').join(' '));
      const image = new Image(width,height);
      image.alt = feedLabel(n);
      image.loading = 'lazy';
      image.decoding = 'async';
      image.sizes = button.className === 'wide'
        ? '(max-width:700px) 100vw, (min-width:1400px) 880px, 65vw'
        : '(max-width:700px) 50vw, (min-width:1400px) 460px, 33vw';
      image.srcset = src.replace('.webp','-small.webp') + ' 640w, ' + src + ' ' + width + 'w';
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
