"use strict";
const $=id=>document.getElementById(id),cv=$('c');
const VW=()=>cv.clientWidth,VH=()=>cv.clientHeight;
let ink,sw=0,sh=0,tc=[0,0];
const LANG={English:'LOVE|FOREVER|ALWAYS|DARLING|BELOVED|SWEETHEART|PASSION|DEVOTION|CHERISH|SOULMATE|ENDLESS LOVE|MY WORLD|MY HEART|MY EVERYTHING|ETERNAL LOVE|I LOVE YOU|KISS|MOHABBAT|HEART|ROMANCE|BE MINE|MY LOVE|TRUE LOVE|ISHQ|PYAR|MERI JAAN|you & me',
Hindi:'प्यार|मोहब्बत|इश्क|जान|दिल|सुकून|चाहत|वफ़ा|हमसफ़र|एहसास|मेरी जान|मेरा प्यार',
Spanish:'amor|te amo|te quiero|mi vida',Italian:'amore|ti amo',French:"mon amour|je t’aime",Korean:'사랑|사랑해',Japanese:'愛してる|大好き',Chinese:'愛|我爱你',German:'Ich liebe dich|Liebe',Polish:'Kocham cię',Czech:'Miluji tě',Albanian:'Të dua',Portuguese:'eu te amo',Indonesian:'aku cinta kamu',Marathi:'प्रेम',Arabic:'حب|أحبك',Russian:'люблю',Greek:'αγάπη',Turkish:'seni seviyorum',Swahili:'nakupenda'};
const WORDS=[];for(const l in LANG)for(const t of LANG[l].split('|'))for(const it of[0,1])WORDS.push({t,l,it});
const font=(w,s)=>`${w.it?'italic ':''}700 ${s}px Georgia,"Noto Serif",serif`;
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
let prog,buf,atlasT,photoT,photo,items=[],W=1,H=1,n=0;
let view={s:1,x:0,y:0},fit=1,intro=0,busy=false;
let isVid=false,bot=124,vurl='',vt=-1,lvT=0,lo=0,rg=1,rec=null,lite=false,slow=0,last=0,bwOn=true,bw=1,rgb,hbuf,sel=new Set(),lv=new Map(),cur=-1,glowAt=-1,saving=false,shareFile;
const ZOOM=2;let holding=false,hg=0,finger=[0,0],pivot=[0,0],tw=[0,0],cam={s:1,x:0,y:0};
const rnd=(a,b)=>a+Math.random()*(b-a),sleep=()=>new Promise(r=>setTimeout(r,16));
const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

function tex(src,mip){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 for(const p of['WRAP_S','WRAP_T'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+p],gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t}

function init(){
 const S=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)),fs=S/58,rh=fs*1.45,a=mk(S,S),x=a.getContext('2d');
 x.fillStyle=x.strokeStyle='#fff';x.lineWidth=fs*.045;x.textBaseline='middle';let px=4,py=0;
 for(const w of WORDS){x.font=font(w,fs);const tw=x.measureText(w.t).width+fs*.18;if(px+tw>S){px=4;py+=rh}
  x.fillText(w.t,px,py+rh/2);x.strokeText(w.t,px,py+rh/2);w.uv=[px/S,py/S,(px+tw)/S,(py+rh)/S];w.r=tw/fs;w.h=rh/fs;px+=tw+10}
 WORDS.sort((a,b)=>a.r-b.r);atlasT=tex(a,true);
 const m=mk(1024,1024).getContext('2d');m.drawImage(a,0,0,1024,1024);ink=m.getImageData(0,0,1024,1024).data.filter((v,i)=>i%4===3);
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s};
 prog=gl.createProgram();
 gl.attachShader(prog,sh(gl.VERTEX_SHADER,`attribute vec2 c,o,u;attribute float k,h;varying float vh;uniform vec2 res,world,pan;uniform float s,t,amp;uniform vec2 off;varying vec2 vu,vp;uniform vec2 T;uniform float g,R;varying vec2 vf;
 void main(){vec2 m=vec2(sin(t*(1.3+fract(k*7.)*1.8)+k*40.)*2.4,sin(t*(1.1+fract(k*13.)*1.6)+k*90.)*.9)*amp;
 vec2 p=(c+m+o+off)*s+pan;vh=h*(1.-step(.1,dot(off,off)));vf=vec2(g*(1.-smoothstep(0.,R,length(c-T))),1.-.38*g*smoothstep(R*1.2,R*4.,length(c+o-T)));gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);vu=u;vp=(c+o+off)/world;}`));
 gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D A,P;uniform float al;uniform vec3 V;float Y(vec3 c){return dot(c,vec3(.3,.59,.11));}uniform float mixv,bw;varying vec2 vu,vp;varying float vh;varying vec2 vf;
 void main(){float a=min(1.,texture2D(A,vu,-.6).a*1.3);vec3 col=texture2D(P,vp).rgb;
 if(V.x>.5){vec2 d=vec2(.012,.016);float y=Y(col),m=(Y(texture2D(P,vp+d).rgb)+Y(texture2D(P,vp-d).rgb)+Y(texture2D(P,vp+vec2(d.x,-d.y)).rgb)+Y(texture2D(P,vp-vec2(d.x,-d.y)).rgb))*.25;
 float v=pow(clamp((y-V.y)/V.z+(y-m)*1.1,0.,1.),.9);col*=min(v*1.32/max(y,.03),1./max(max(col.r,col.g),max(col.b,.004)));}
 float l=dot(col,vec3(.299,.587,.114));col=mix(col,vec3(l),bw);
 col=mix(col,vec3(.93,.6,.72)*(.5+.6*l),vf.x*.85*bw);col=mix(col,vec3(1.,.72,.84)*(.78+.22*l),vh*bw);
 col=min(col*(1.+(.28*vf.x+.45*vh)*(1.-bw))+.08*vh*(1.-bw),1.);
 gl_FragColor=vec4(mix(vec3(.85),col,mixv)*vf.y,a*al);}`));
 gl.linkProgram(prog);gl.useProgram(prog);buf=gl.createBuffer();
 gl.uniform1i(U('A'),0);gl.uniform1i(U('P'),1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
}
const U=k=>gl.getUniformLocation(prog,k);

// Auto levels, local contrast and a warm tone, so faces stay readable through the letters
function enhance(img){
 const ar=img.naturalWidth/img.naturalHeight;W=Math.round(Math.sqrt(1.2e6*ar));H=Math.round(W/ar);
 const k=Math.min(1,2000/Math.max(W,H));W=Math.round(W*k);H=Math.round(H*k);
 const c=mk(W,H),x=c.getContext('2d');x.drawImage(img,0,0,W,H);
 const small=mk(Math.ceil(W/14),Math.ceil(H/14));small.getContext('2d').drawImage(c,0,0,small.width,small.height);
 const b=mk(W,H).getContext('2d');b.drawImage(small,0,0,W,H);
 const id=x.getImageData(0,0,W,H),d=id.data,bd=b.getImageData(0,0,W,H).data,hist=new Uint32Array(256),L=new Float32Array(W*H);
 const lum=(a,i)=>a[i]*.3+a[i+1]*.59+a[i+2]*.11;
 for(let i=0;i<d.length;i+=4)hist[lum(d,i)|0]++;
 const pct=p=>{let s=0,v=0;while(v<255&&(s+=hist[v])<W*H*p)v++;return v};
 const lo=pct(.01),hi=Math.max(pct(.99),lo+40);
 for(let i=0,j=0;i<d.length;i+=4,j++){
  const l=lum(d,i);L[j]=l;
  let v=(l-lo)/(hi-lo)+(l-lum(bd,i))/255*1.3;v=Math.pow(Math.min(1,Math.max(0,v)),.9);
  const gain=Math.min(v*255*1.32/Math.max(l,6),255/Math.max(d[i],d[i+1],d[i+2],1));
  for(let q=0;q<3;q++)d[i+q]*=gain;
 }
 x.putImageData(id,0,0);rgb=d;return{c,L}
}

;(window.parts=window.parts||[]).push('app1.js'); // END OF app1.js
