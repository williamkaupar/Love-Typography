async function loadVideo(f){goHome();busy=true;$('start').hidden=true;$('cap').textContent='Preparing your video…';$('cap').className='';
 try{vurl=URL.createObjectURL(f);vid.src=vurl;const ready=once('loadeddata');vid.load();await ready;if(!vid.videoWidth)throw 0;
  isVid=true;bot=236;lite=false;slow=0;vt=-1;lvT=0;await build(snapshot());reset();intro=-1e9;$('bar').hidden=$('vbar').hidden=false;vid.play().catch(()=>{})}
 catch(e){goHome('This browser couldn’t play that video. Try an MP4 (H.264) or WebM file.')}busy=false}
// Send each new video frame to the word colours; word positions never change
function videoFrame(now){
 if(last&&!vid.paused&&!rec){slow=now-last>45?slow+1:0;if(slow>40)lite=true}last=now;
 if(vid.readyState>1&&vid.currentTime!==vt){vt=vid.currentTime;gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,vid);gl.activeTexture(gl.TEXTURE0);
  if(now-lvT>400){const x=mk(32,32).getContext('2d');x.drawImage(vid,0,0,32,32);const d=x.getImageData(0,0,32,32).data,a=[];for(let i=0;i<d.length;i+=4)a.push((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255);a.sort((p,q)=>p-q);
   const l=a[10],r=Math.max(.16,a[1013]-l),e=lvT?.25:1;lo+=(l-lo)*e;rg+=(r-rg)*e;lvT=now}}
 const fm=t=>`${t/60|0}:${String(t%60|0).padStart(2,'0')}`,dur=vid.duration||0;$('time').textContent=fm(vid.currentTime)+' / '+fm(isFinite(dur)?dur:0);
 if(dur&&!vid.seeking)$('seek').value=vid.currentTime/dur*1000;document.querySelector('[data-a=play]').textContent=vid.paused?'Play':'Pause'}
$('seek').oninput=e=>{if(!rec&&isFinite(vid.duration))vid.currentTime=e.target.value/1000*vid.duration};
async function exportVideo(){
 const type=window.MediaRecorder&&cv.captureStream&&['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
 if(!type)return alert('This browser can’t record video, so nothing was exported. Try the latest Chrome.');
 release();vid.pause();if(vid.currentTime){const sk=once('seeked');vid.currentTime=0;await sk}
 const k=Math.min(1,1280/Math.max(W,H))*(Math.max(W,H)<1280?1280/Math.max(W,H):1),job=rec={chunks:[],cancel:false};
 cv.width=Math.round(W*k/2)*2;cv.height=Math.round(H*k/2)*2;gl.viewport(0,0,cv.width,cv.height);
 $('bar').hidden=true;$('cap').className='';document.querySelector('[data-a=rec]').textContent='Cancel export';
 const finish=msg=>{rec=null;vid.pause();document.querySelector('[data-a=rec]').textContent='Export video';$('bar').hidden=!isVid;$('cap').className='hide';if(isVid)resize();if(msg)alert(msg)};
 try{const stream=cv.captureStream(30);let noAudio=false;
  if($('audio').checked){const a=vid.captureStream?vid.captureStream().getAudioTracks():[];a.length?a.forEach(t=>stream.addTrack(t)):noAudio=true}
  const r=job.r=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8e6});
  r.ondataavailable=e=>e.data.size&&job.chunks.push(e.data);
  r.onerror=()=>{job.cancel=true;r.state!=='inactive'&&r.stop()};
  r.onstop=()=>{const b=new Blob(job.chunks,{type});if(job.cancel||!b.size)return finish('Export stopped. No video was saved.');
   finish();const ext=type.includes('mp4')?'mp4':'webm';shareFile=new File([b],'love-typography.'+ext,{type:b.type});const u=URL.createObjectURL(b);
   $('out').hidden=true;$('outv').hidden=$('dl').hidden=false;$('outv').src=$('dl').href=u;$('dl').download=shareFile.name;$('dl').textContent='Download '+ext.toUpperCase()+(noAudio?' (no audio found or supported)':'');
   $('share').hidden=!(navigator.canShare&&navigator.canShare({files:[shareFile]}));$('save').style.display='flex'};
  r.start(1000);vid.onended=()=>{vid.onended=null;setTimeout(()=>r.state!=='inactive'&&r.stop(),150)};await vid.play()}
 catch(e){finish('Export failed on this browser. No video was saved.')}}
function stopExport(){if(rec&&rec.r&&rec.r.state!=='inactive'){rec.cancel=true;rec.r.stop()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopExport();vid.pause()}});
function goHome(msg=''){stopExport();if(vurl){vid.pause();vid.removeAttribute('src');vid.load();URL.revokeObjectURL(vurl);vurl=''}isVid=false;bot=124;$('vbar').hidden=true;release();n=0;items=[];pts.clear();pl=0;popI=-1;$('pop').style.opacity=$('glow').style.opacity=0;$('bar').hidden=true;$('cap').className='hide';$('start').hidden=false;$('msg').textContent=msg}
function onPick(k,input){const f=input.files[0];input.value='';if(!f||busy)return; // cancelled
 const video=k==='video',ext=video?/\.(mp4|webm|mov|m4v|3gp|mkv)$/i:/\.(jpe?g|png|webp)$/i,okType=video?f.type.startsWith('video/'):/^image\/(jpeg|png|webp)$/.test(f.type);
 // some Android pickers give no type or no extension, so reject only a clear mismatch
 if(!okType&&!ext.test(f.name)&&(f.type||/\.\w{2,4}$/.test(f.name))){const m=video?'Unsupported file. Choose an MP4 or WebM video.':'Unsupported file. Choose a JPG, PNG or WebP image.';if(n)alert(m);else $('msg').textContent=m;return}
 kind=k;if(video)return loadVideo(f);
 const img=new Image(),url=URL.createObjectURL(f);
 img.onload=async()=>{goHome();busy=true;$('start').hidden=true;$('cap').textContent=k==='eyes'?'Finding your eyes…':'Writing your portrait…';$('cap').className='';
  await sleep();try{const src=k==='eyes'?await eyeCrop(img):img;
   if(!src)goHome('No face or eyes found. Try a clearer photo where both eyes are visible.');
   else{await build(src);reset();intro=performance.now();$('bar').hidden=false}}
  catch(err){console.error(err);goHome(k==='eyes'&&!landmarker?'The eye detector couldn’t load. Connect to the internet and try again.':'Couldn’t process this photo. Try another one.')}
  busy=false;URL.revokeObjectURL(url)};
 img.onerror=()=>alert('This file could not be opened. Choose a JPG or PNG photo.');img.src=url};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||busy)return;const a=el.dataset.a;if(rec){if(a==='rec')stopExport();return}
 if(a==='play')vid.paused?vid.play():vid.pause();
 if(a==='restart'){vid.currentTime=0;vid.play()}
 if(a==='rec')exportVideo();
 if(a==='pick')$('f-'+kind).click();
 if(a==='home')goHome();
 if(a==='in'||a==='out'){intro=-1e9;zoom(a==='in'?1.5:1/1.5,VW()/2,VH()/2)}
 if(a==='png'&&!saving){saving=true;savePNG().finally(()=>saving=false)}
 if(a==='bw'){bwOn=!bwOn;release();el.setAttribute('aria-pressed',bwOn);el.textContent='Black & White: '+(bwOn?'On':'Off')}
 if(a==='share')navigator.share({files:[shareFile]}).catch(()=>{});
 if(a==='close'){$('save').style.display='none';$('outv').pause()}
 if(a==='full'){const d=document;if(d.fullscreenElement)d.exitFullscreen();else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen().catch(()=>{})}});
for(const k of['eyes','full','video']){const input=$('f-'+k);input.onchange=()=>onPick(k,input);
 document.querySelector(`.mode[data-a=${k}]`).onclick=()=>{if(!busy)input.click()}}
cv.addEventListener('webglcontextlost',()=>alert('Graphics memory was reset. Please reload the page.'));
if(gl){init();addEventListener('resize',resize);resize();requestAnimationFrame(frame)}else alert('This browser does not support WebGL.');
window.appReady=true;
;(window.parts=window.parts||[]).push('app4.js'); // END OF app4.js
