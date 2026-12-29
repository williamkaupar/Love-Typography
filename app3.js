function drawGlow(g,i,t){const it=items[i],fs=it.s*view.s*ZOOM,k=cam.s/(view.s*ZOOM),pad=24,w=it.w.r*fs+pad*2,h=it.w.h*fs+pad*2,d=Math.min(devicePixelRatio||1,2),key=i+':'+fs.toFixed(1);
 if(key!==glowKey){glowKey=key;g.width=w*d;g.height=h*d;g.style.width=w+'px';g.style.height=h+'px';
  const x=g.getContext('2d'),j=(Math.min(H-1,Math.max(0,it.y|0))*W+Math.min(W-1,Math.max(0,it.x|0)))*4;
  const col=`rgb(${[0,1,2].map(q=>rgb[j+q]*.65+90|0)})`,far=4000;
  x.scale(d,d);x.font=font(it.w,fs);x.textBaseline='middle';x.fillStyle=x.shadowColor=col;x.shadowOffsetX=far*d;
  // Draw the text off-canvas so only its halo lands here; the word itself stays untouched
  for(const b of[4,4,10,18]){x.shadowBlur=b*d;x.fillText(it.w.t,pad-far,h/2)}}
 const[cx,cy]=pos(i,t);g.style.transform=`translate(${cx*cam.s+cam.x-w/2}px,${cy*cam.s+cam.y-h/2}px) scale(${k})`}
const pts=new Map();let mode='',sx=0,sy=0,hold;
function release(){clearTimeout(hold);holding=false;sel=new Set();cur=-1}
cv.addEventListener('pointerdown',e=>{if(!n||rec)return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);intro=-1e9;release();
 if(pts.size>1){release();mode='pinch';return}
 sx=e.clientX;sy=e.clientY;mode='wait';
 hold=setTimeout(()=>{mode='sel';finger=[sx,sy];pivot=[sx,sy];holding=true;select(sx,sy);tc=[...tw]},180)});
cv.addEventListener('pointermove',e=>{const old=pts.get(e.pointerId);if(!old)return;const now=[e.clientX,e.clientY];
 if(pts.size>1){const o=[...pts.values()];pts.set(e.pointerId,now);const m=[...pts.values()];
  const mid=a=>[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],len=a=>Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);
  const a=mid(o),b=mid(m);view.x+=b[0]-a[0];view.y+=b[1]-a[1];zoom(len(m)/(len(o)||1),...b);return}
 pts.set(e.pointerId,now);
 if(mode==='wait'&&Math.hypot(now[0]-sx,now[1]-sy)>10){clearTimeout(hold);mode='pan'}
 if(mode==='sel')select(...now);else if(mode==='pan'){view.x+=now[0]-old[0];view.y+=now[1]-old[1];clamp()}});
for(const ev of['pointerup','pointercancel'])cv.addEventListener(ev,e=>{if(!pts.delete(e.pointerId))return;const tap=ev==='pointerup'&&mode==='wait'&&!pts.size;release();mode=pts.size?'pan':'';
 if(tap){select(sx,sy);hold=setTimeout(release,1200)}});
cv.addEventListener('wheel',e=>{e.preventDefault();if(n)zoom(e.deltaY<0?1.15:.87,e.clientX,e.clientY)},{passive:false});

async function savePNG(){
 if(isVid){vid.pause();photo=enhance(snapshot()).c}
 $('out').hidden=false;$('outv').hidden=$('dl').hidden=true;
 busy=false;$('cap').textContent='Preparing your PNG…';$('cap').className='';await sleep();
 let k=4096/Math.max(W,H),c=mk(Math.round(W*k),Math.round(H*k)),x=c.getContext('2d');
 x.textBaseline='middle';x.fillStyle=x.strokeStyle='#fff';
 const off=Math.sqrt(W*H/1.2e6)*5.2;
 for(const[ox,oy,al]of[[off*1.7,off*.5,.6],[0,0,1]]){x.globalAlpha=al;
 for(let i=0;i<n;i++){const it=items[i];x.font=font(it.w,it.s*k);x.lineWidth=it.s*k*.045;const tx=(it.x-it.w.r*it.s/2)*k;x.fillText(it.w.t,tx+ox*k,(it.y+oy)*k);x.strokeText(it.w.t,tx+ox*k,(it.y+oy)*k);if(i%2500===2499)await sleep()}}
 x.globalAlpha=1;
 let src=photo;if(bwOn){src=mk(W,H);const g=src.getContext('2d'),id=new ImageData(new Uint8ClampedArray(rgb),W,H),d=id.data;
  for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=d[i]*.299+d[i+1]*.587+d[i+2]*.114;g.putImageData(id,0,0)}
 x.globalCompositeOperation='source-in';x.drawImage(src,0,0,c.width,c.height);
 x.globalCompositeOperation='destination-over';x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);
 c.toBlob(b=>{$('cap').className='hide';if(!b)return alert('This phone ran out of memory while saving.');
  if($('out').src)URL.revokeObjectURL($('out').src);const url=URL.createObjectURL(b);
  $('out').src=url;shareFile=new File([b],'love-portrait.png',{type:'image/png'});$('share').hidden=!(navigator.canShare&&navigator.canShare({files:[shareFile]}));$('save').style.display='flex';
  const a=Object.assign(document.createElement('a'),{href:url,download:'love-portrait.png'});document.body.append(a);a.click();a.remove();
  c.width=c.height=1},'image/png');
}

let kind='full',landmarker;
const vid=Object.assign(document.createElement('video'),{playsInline:true,preload:'auto'});
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
async function loadDetector(){if(landmarker)return landmarker;const v=await import(CDN+'/vision_bundle.mjs');
 return landmarker=await v.FaceLandmarker.createFromOptions(await v.FilesetResolver.forVisionTasks(CDN+'/wasm'),{runningMode:'IMAGE',numFaces:5,
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'}})}
// Search the whole photo, then smaller overlapping pieces so distant faces are large enough to detect
async function findFace(img){const lm=await loadDetector(),iw=img.naturalWidth,ih=img.naturalHeight;
 for(const part of[1,.6,.4,.25,.16]){let best=null,area=0;const size=Math.max(iw,ih)*part,cw=Math.min(iw,size),ch=Math.min(ih,size),
   nx=Math.ceil((iw-cw)/(cw*.6))+1,ny=Math.ceil((ih-ch)/(ch*.6))+1;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=nx>1?(iw-cw)*i/(nx-1):0,y=ny>1?(ih-ch)*j/(ny-1):0,k=Math.min(2,1024/Math.max(cw,ch)),c=mk(Math.round(cw*k),Math.round(ch*k));
   c.getContext('2d').drawImage(img,x,y,cw,ch,0,0,c.width,c.height);
   for(const f of lm.detect(c).faceLandmarks){const pts=f.map(q=>[x+q.x*cw,y+q.y*ch]),a=Math.hypot(pts[263][0]-pts[33][0],pts[263][1]-pts[33][1]);if(a>area){area=a;best=pts}}
   await sleep()}
  if(best)return best}
 return null}
// Level the eyes, then crop around both eyes and eyebrows from the original pixels
async function eyeCrop(img){const f=await findFace(img);if(!f)return null;
 const ang=Math.atan2(f[263][1]-f[33][1],f[263][0]-f[33][0]),co=Math.cos(ang),si=Math.sin(ang);
 const r=[33,133,159,145,362,263,386,374,70,105,107,336,334,300,46,276].map(i=>[f[i][0]*co+f[i][1]*si,f[i][1]*co-f[i][0]*si]);
 const xs=r.map(q=>q[0]),ys=r.map(q=>q[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const px=(x1-x0)*.13,py=(y1-y0)*.3;x0-=px;x1+=px;y0-=py;y1+=py;
 const k=1600/(x1-x0),c=mk(1600,Math.round((y1-y0)*k)),g=c.getContext('2d');g.scale(k,k);g.translate(-x0,-y0);g.rotate(-ang);g.drawImage(img,0,0);
 c.naturalWidth=c.width;c.naturalHeight=c.height;return c}
function snapshot(){const c=mk(vid.videoWidth,vid.videoHeight);c.getContext('2d').drawImage(vid,0,0);c.naturalWidth=c.width;c.naturalHeight=c.height;return c}
const once=ev=>new Promise((ok,no)=>{vid.addEventListener(ev,ok,{once:true});vid.addEventListener('error',no,{once:true})});
;(window.parts=window.parts||[]).push('app3.js'); // END OF app3.js
