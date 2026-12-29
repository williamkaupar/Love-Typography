async function build(img){
 const {c,L}=enhance(img);photo=c;await sleep();
 let face=null;try{if(window.FaceDetector){const f=await new FaceDetector().detect(c);if(f[0])face=f[0].boundingBox}}catch(e){}
 const big=Math.max(img.naturalWidth,img.naturalHeight),band=Math.sqrt(W*H/1.2e6)*(isVid?4.7:big<700?6.2:5.2);
 const detail=(x,y,w,h)=>{let lo=255,hi=0;for(let j=0;j<4;j++)for(let i=0;i<6;i++){const v=L[Math.min(H-1,y+h*j/3|0)*W+Math.min(W-1,x+w*i/5|0)];if(v<lo)lo=v;if(v>hi)hi=v}
  const inFace=face&&x>face.x&&x<face.x+face.width&&y>face.y&&y<face.y+face.height;return !isVid&&hi-lo>(inFace?24:45)};
 items=[];
 const add=(x,y,h,max)=>{let lim=0;while(lim<WORDS.length&&WORDS[lim].r*h<=max)lim++;
  const w=WORDS[Math.random()*Math.max(8,lim)|0],s=h*rnd(1.2,1.32);items.push({w,s,x:x+w.r*s/2,y:y+h/2,k:Math.random()});return w.r*s*.94};
 for(let layer=0,row=0;layer<1;layer++){
  for(let y=-layer*band*.5;y<H;y+=band){
   for(let x=-rnd(0,30);x<W;){
    if(detail(Math.max(0,x),Math.max(0,y),band*3,band)){const h=band*.52,a=add(x,y,h,band*2.6);add(x+rnd(-2,2),y+band*.5,h,band*2.6);x+=a}
    else x+=add(x,y,band,band*rnd(2.5,7));
   }
   if(++row%40===0)await sleep();
  }
 }
 n=items.length;const data=new Float32Array(n*42);let p=0;
 for(const it of items){const w=it.w,hw=w.r*it.s/2,hh=w.h*it.s/2,[u0,v0,u1,v1]=w.uv;
  for(const[a,b]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){data.set([it.x,it.y,a?hw:-hw,b?hh:-hh,a?u1:u0,b?v1:v0,it.k],p);p+=7}}
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 [['c',2,0],['o',2,8],['u',2,16],['k',1,24]].forEach(([nm,sz,off])=>{const l=gl.getAttribLocation(prog,nm);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,28,off)});
 sel.clear();lv.clear();cur=glowAt=-1;
 if(!hbuf)hbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,hbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(n*6),gl.DYNAMIC_DRAW);
 const hl=gl.getAttribLocation(prog,'h');gl.enableVertexAttribArray(hl);gl.vertexAttribPointer(hl,1,gl.FLOAT,false,0,0);
 if(photoT)gl.deleteTexture(photoT);gl.activeTexture(gl.TEXTURE1);photoT=tex(c,false);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasT);
}

function resize(){if(rec)return;const d=Math.min(devicePixelRatio||1,2.5),r=view.s/fit,wx=(sw/2-view.x)/view.s,wy=((sh-bot)/2-view.y)/view.s;
 sw=VW();sh=VH();cv.width=sw*d;cv.height=sh*d;gl.viewport(0,0,cv.width,cv.height);
 if(n){release();reset();view.s=fit*r;view.x=sw/2-wx*view.s;view.y=(sh-bot)/2-wy*view.s;clamp()}}
function reset(){fit=Math.min(VW()/W,(VH()-bot-16)/H);view={s:fit,x:(VW()-W*fit)/2,y:(VH()-bot-H*fit)/2}}
function clamp(){view.s=Math.min(fit*9,Math.max(fit,view.s));
 for(const[a,size,scr]of[['x',W,VW()],['y',H,VH()-bot]]){const z=size*view.s;view[a]=z<=scr?(scr-z)/2:Math.min(0,Math.max(scr-z,view[a]))}}
function zoom(f,x,y){const old=view.s;view.s=Math.min(fit*9,Math.max(fit,old*f));const r=view.s/old;view.x=x-(x-view.x)*r;view.y=y-(y-view.y)*r;clamp()}

function frame(now){
 requestAnimationFrame(frame);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);if(!n||busy)return;
 const e=(now-intro)/1000,q=Math.min(1,e/5),z=1+5*Math.pow(1-q,3);
 const cx=VW()/2,cy=(VH()-bot)/2;
 hg+=((holding?1:0)-hg)*.11;if(hg<.001)hg=0;for(const i of[0,1])pivot[i]+=(finger[i]-pivot[i])*.3;
 const m=1+(ZOOM-1)*hg,bx=cx-(cx-view.x)*z,by=cy-(cy-view.y)*z;
 cam={s:view.s*z*m,x:pivot[0]-(pivot[0]-bx)*m,y:pivot[1]-(pivot[1]-by)*m};const s=cam.s;
 if(holding&&Math.hypot(finger[0]-pivot[0],finger[1]-pivot[1])>.5)select(...finger);
 for(const i of[0,1])tc[i]+=(tw[i]-tc[i])*.3;
 bw+=((bwOn?1:0)-bw)*.12;highlight(now);popup();
 gl.uniform2f(U('res'),VW(),VH());gl.uniform2f(U('world'),W,H);
 gl.uniform2f(U('pan'),cam.x,cam.y);gl.uniform2f(U('T'),tc[0],tc[1]);gl.uniform1f(U('g'),hg);gl.uniform1f(U('R'),60/(view.s*ZOOM));gl.uniform1f(U('bw'),bw);
 if(isVid)videoFrame(now);gl.uniform3f(U('V'),isVid?1:0,lo,rg);gl.uniform1f(U('s'),s);gl.uniform1f(U('t'),now/1000);
 gl.uniform1f(U('amp'),Math.sqrt(W*H/1.2e6));gl.uniform1f(U('mixv'),Math.min(1,Math.max(0,(e-1.2)/2.3)));
 if(rec){gl.uniform2f(U('res'),W,H);gl.uniform2f(U('pan'),0,0);gl.uniform1f(U('s'),1);gl.uniform1f(U('g'),0);$('cap').textContent='Exporting… '+Math.round(vid.currentTime/vid.duration*100||0)+'% (keep this screen open)'}
 // faint offset copy fills the gaps; the crisp layer on top is the one you read and touch
 const b=Math.sqrt(W*H/1.2e6)*5.2;gl.uniform2f(U('off'),b*1.7,b*.5);gl.uniform1f(U('al'),.6);if(!lite)gl.drawArrays(gl.TRIANGLES,0,n*6);
 gl.uniform2f(U('off'),0,0);gl.uniform1f(U('al'),1);gl.drawArrays(gl.TRIANGLES,0,n*6);
 for(const i of lv.keys())if(i!==cur)gl.drawArrays(gl.TRIANGLES,i*6,6);if(cur>=0)gl.drawArrays(gl.TRIANGLES,cur*6,6); // selected word on top, same size and place
 if(rec){}else if(e<6){const cap=e<2.4?'one love, every language':e<5.5?'until it became you':'';
 if(cap)$('cap').textContent=cap;$('cap').className=cap?'':'hide';}else if(!saving)$('cap').className='hide';
}

// Same motion as the vertex shader, so hit tests and glow follow the moving word
function pos(i,t){const it=items[i],k=it.k,a=Math.sqrt(W*H/1.2e6),fr=v=>v-Math.floor(v);
 return[it.x+Math.sin(t*(1.3+fr(k*7)*1.8)+k*40)*2.4*a,it.y+Math.sin(t*(1.1+fr(k*13)*1.6)+k*90)*.9*a]}
// 0..1 means the point is inside the word's box
function score(i,x,y,t){const it=items[i],[cx,cy]=pos(i,t),hw=(it.w.r-.25)*it.s/2;
 return Math.max(Math.abs(x-(cx-it.s*.09))/hw,Math.abs(y-cy)/(it.s*.5))}
// True when a visible letter of word i is under the point
function inkAt(i,x,y,t){const it=items[i],w=it.w;if(Math.abs(it.y-y)>it.s*2+3)return false;
 const[cx,cy]=pos(i,t),u=(x-cx)/(w.r*it.s)+.5,v=(y-cy)/(w.h*it.s)+.5;if(u<0||u>=1||v<0||v>=1)return false;
 return ink[((w.uv[1]+(w.uv[3]-w.uv[1])*v)*1024|0)*1024+((w.uv[0]+(w.uv[2]-w.uv[0])*u)*1024|0)]>60}
function select(px,py){const t=performance.now()/1000,x=(px-cam.x)/cam.s,y=(py-cam.y)/cam.s;tw=[x,y];finger=[px,py];
 let best=cur>=0&&inkAt(cur,x,y,t)?cur:-1;
 for(let i=n-1;best<0&&i>=0;i--)if(inkAt(i,x,y,t))best=i;
 // finger in a gap between letters: keep the current word, else take the closest box
 if(best<0&&cur>=0&&score(cur,x,y,t)<=1)best=cur;
 for(let i=n-1;best<0&&i>=0;i--)if(Math.abs(items[i].y-y)<=40&&score(i,x,y,t)<=1)best=i;
 cur=best;sel=new Set(best<0?[]:[best])}
let popI=-1,popBw,pl=0,pp=[0,0],pw=0,ph=0;
function popup(){const el=$('pop');pl+=((cur>=0?1:0)-pl)*.3;if(pl<.01){el.style.opacity=0;popI=-1;return}
 if(cur>=0){if(popI<0)pp=[...finger];
  if(cur!==popI||bwOn!==popBw){if(isVid&&!bwOn)photo=enhance(snapshot()).c;popI=cur;popBw=bwOn;const it=items[cur];el.textContent=it.w.t;el.style.fontStyle=it.w.it?'italic':'normal';
   // average photo colour along the word, lifted only if too dark to read
   let c=[0,0,0];for(let k=-2;k<=2;k++){const j=(Math.min(H-1,Math.max(0,it.y|0))*W+Math.min(W-1,Math.max(0,it.x+k*it.w.r*it.s/6|0)))*4;for(let q=0;q<3;q++)c[q]+=rgb[j+q]/5}
   const lift=Math.max(1,190/Math.max(...c,1)),col=bwOn?'#f4abc3':`rgb(${c.map(v=>Math.min(255,v*lift+12)|0)})`;
   el.style.color=col;el.style.textShadow=`0 0 14px ${col}`;pw=el.offsetWidth;ph=el.offsetHeight}
  for(const i of[0,1])pp[i]+=(finger[i]-pp[i])*.55}
 const x=Math.max(8,Math.min(VW()-pw-8,pp[0]-pw/2));let y=pp[1]-ph-56;if(y<8)y=pp[1]+56;
 el.style.opacity=pl;el.style.transform=`translate(${x}px,${y}px) scale(${.8+.2*pl})`}
function highlight(now){
 for(const i of sel)if(!lv.has(i))lv.set(i,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,hbuf);
 for(const[i,v]of lv){const to=sel.has(i)?1:0;if(v===to){if(!to)lv.delete(i);continue}
  let u=v+(to-v)*.2;if(Math.abs(to-u)<.02)u=to;lv.set(i,u);gl.bufferSubData(gl.ARRAY_BUFFER,i*24,new Float32Array(6).fill(u))}
 const g=$('glow');if(cur>=0&&!bwOn)glowAt=cur;const v=lv.get(glowAt)||0;g.style.opacity=(holding?Math.max(v,hg):v)*(1-bw);if(!v||bwOn)return;
 drawGlow(g,glowAt,now/1000)}
let glowKey='';
;(window.parts=window.parts||[]).push('app2.js'); // END OF app2.js
