const el = id => document.getElementById(id);
const form = el('upload'), image = el('view'), tabs = [...document.querySelectorAll('.tabs button')];
const panel=document.querySelector('.panel'), screenArea=document.querySelector('.screen');
const result=document.querySelector('.result');
let zoom=1, dx=0, dy=0, drag=null;
function renderFilm(){
  const limitX=screenArea.clientWidth*(zoom-1)/2;
  const limitY=screenArea.clientHeight*(zoom-1)/2;
  dx=Math.min(limitX,Math.max(-limitX,dx));
  dy=Math.min(limitY,Math.max(-limitY,dy));
  el('film').style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
  el('scale').textContent=Math.round(zoom*100)+'%';
  el('minus').disabled=zoom===1;
  el('plus').disabled=zoom===4;
  screenArea.classList.toggle('zoomed',zoom>1);
}
function setScale(value){
  zoom=Math.min(4,Math.max(1,value));
  if(zoom===1){dx=dy=0;drag=null;}
  renderFilm();
}
el('minus').onclick=()=>setScale(zoom-.5);
el('plus').onclick=()=>setScale(zoom+.5);
el('scale').onclick=()=>setScale(1);
screenArea.onpointerdown=e=>{
  if(zoom===1 || !e.isPrimary)return;
  screenArea.setPointerCapture(e.pointerId);
  drag=[e.clientX-dx,e.clientY-dy];
};
screenArea.onpointermove=e=>{
  if(!drag || !e.isPrimary)return;
  dx=e.clientX-drag[0];dy=e.clientY-drag[1];renderFilm();
};
screenArea.onlostpointercapture=()=>{drag=null;};
function expand(){
  const active=panel.classList.toggle('expanded');
  const label=active?'ย่อพื้นที่ดูภาพ':'ขยายพื้นที่ดูภาพ';
  el('enlarge').title=label;
  el('enlarge').setAttribute('aria-label',label);
  el('enlarge').setAttribute('aria-pressed',String(active));
  for(const node of document.querySelectorAll('header,.intro,#upload,.result,footer'))node.inert=active;
  setScale(1);
}
el('enlarge').onclick=expand;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && panel.classList.contains('expanded'))expand();
});
window.addEventListener('resize',renderFilm);
el('help').onclick=()=>el('instructions').showModal();
let file, url, scores = [], sources = [], busy = false, allowed = false;
const say = text => el('message').textContent = text;
const update = () => {
  el('submit').disabled = busy || !file || !form.elements.sex.value || !allowed || (!el('access').hidden && !el('key').value);
};
function show(idx) {
  image.src = sources[idx];
  image.hidden = false;
  image.alt = tabs[idx].textContent;
  el('sample').hidden = true;
  const label = ['ภาพที่เลือก','Detection','Segmentation','ภาพเข้าโมเดล · 600 × 600'][idx];
  const score = scores[idx];
  el('caption').textContent = Number.isFinite(score)
    ? label + ' · ' + (score * 100).toFixed(1) + '%' : label;
  setScale(1);
  tabs.forEach((b,i) => {
    b.disabled = !sources[i];
    b.setAttribute('aria-pressed',String(i === idx));
  });
}
function resetResult() {
  result.classList.remove('ready');
  scores = [];
  sources = url ? [url] : [];
  if (url) show(0);
  else {
    image.hidden = true;
    image.removeAttribute('src');
    el('sample').hidden = false;
    el('caption').textContent = 'ภาพตัวอย่าง';
    setScale(1);
    tabs.forEach((b,i) => {b.disabled = true; b.setAttribute('aria-pressed',String(i===0));});
  }
  el('age').textContent = 'รอผลประเมิน';
  el('detail').textContent = 'เลือกภาพและเพศเพื่อเริ่มต้น';
  update();
}
function clearFile(){
  if (url) URL.revokeObjectURL(url);
  url = file = null;

  el('choose').textContent = 'เลือกภาพเอกซเรย์หรือลากไฟล์มาวาง';
  el('info').textContent = 'JPG, PNG · ไม่เกิน 12 MB';
  resetResult();
}
function select(f){
  if (!f || busy) return;
  clearFile();
  if (!['image/jpeg','image/png'].includes(f.type) || !f.size || f.size > 12*1024*1024)
    return say('เลือกไฟล์ JPG หรือ PNG ไม่เกิน 12 MB');
  file = f;
  url = URL.createObjectURL(f);
  el('choose').textContent = 'เปลี่ยนภาพ';
  el('info').textContent = f.type.split('/')[1].toUpperCase()+' · '+(f.size/1048576).toFixed(2)+' MB';
  if (allowed) say('');
  resetResult();
}
el('file').onchange = e => select(e.target.files[0]);
el('drop').ondragover = e => {e.preventDefault(); el('drop').classList.add('over');};
el('drop').ondragleave = () => el('drop').classList.remove('over');
el('drop').ondrop = e => {e.preventDefault();el('drop').classList.remove('over');select(e.dataTransfer.files[0]);};
form.onreset = () => {clearFile();if(allowed) say('');};
form.elements.sex.forEach(b => b.onchange=resetResult);
el('key').oninput=update;
tabs.forEach((b,i)=>b.onclick=()=>show(i));
form.onsubmit=async e=>{
  e.preventDefault();
  if(el('submit').disabled) return;
  const sex=form.elements.sex.value;
  resetResult();
  busy=true;
  form.querySelectorAll('input,button').forEach(b=>b.disabled=true);
  el('submit').textContent='กำลังประเมิน…';
  el('age').textContent='กำลังประเมิน…';
  el('detail').textContent='การโหลดโมเดลครั้งแรกอาจใช้เวลา';
  say('');
  try {
    const response=await fetch('/api/predict',{method:'POST',body:file,headers:{
      'Content-Type':file.type,'X-Moire-Sex':sex,'X-Moire-Key':encodeURIComponent(el('key').value)
    }});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error || 'ประมวลผลไม่สำเร็จ');
    sources=[url,...data.previews];
    scores = [null, data.detection_confidence ?? data.confidence, data.segmentation_confidence];
    show(1);
    const age=Math.round(data.months);
    el('age').textContent=Math.floor(age/12)+' ปี '+(age%12)+' เดือน';
    el('detail').textContent=data.months.toFixed(2)+' เดือน · '+(sex==='M'?'ชาย':'หญิง');
    result.classList.add('ready');
    if(innerWidth<=900 && !panel.classList.contains('expanded')) panel.scrollIntoView({block:'start'});
  } catch(err){
    resetResult();
    say(err.name==='Error'?err.message:'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจการเชื่อมต่อ');
  } finally {
    el('submit').textContent='ประเมินอายุกระดูก';
    busy=false;
    form.querySelectorAll('input,button').forEach(b=>b.disabled=false);
    update();
  }
};
resetResult();
async function init(){
  if(location.protocol==='file:' || location.hostname.endsWith('.github.io'))return say('ตัวอย่างหน้าเว็บ · เปิดผ่าน Flask เพื่อประเมินด้วยโมเดล');
  if(!window.isSecureContext)return say('กรุณาเปิดผ่าน HTTPS หรือ localhost เพื่อปกป้องข้อมูลภาพ');
  try{
    const status=await (await fetch('/api/status')).json();
    if(!status.installed)return say('ยังไม่ได้ติดตั้งไฟล์โมเดลครบทั้งสามไฟล์');
    el('access').hidden=!status.locked;
    allowed=true; update();
  }catch{say('ยังเชื่อมต่อระบบประเมินไม่ได้');}
}
init();

// Camera frames remain on the device until the user submits the form.
const camera = el('camera'), live = el('live'), still = el('still');
let sequence = 0, facing = 'environment', photo, objectURL, nextCamera;
function stopCamera(){
  ++sequence;
  live.srcObject?.getTracks().forEach(track=>track.stop());
  live.srcObject=null;
}
function forgetPhoto(){
  if(objectURL) URL.revokeObjectURL(objectURL);
  objectURL=photo=null;
  still.removeAttribute('src');
  el('captureFile').value='';
}
function mode(state,note){
  el('cameraNote').textContent=note;
  live.hidden=state!=='live' && state!=='starting';
  still.hidden=state!=='review';
  el('snap').hidden=live.hidden;
  el('snap').disabled=state!=='live';
  el('retry').hidden=state!=='review' && state!=='error';
  el('accept').hidden=state!=='review';
  el('flip').hidden=true;
  el('native').hidden=state!=='error' || !matchMedia('(pointer:coarse)').matches;
}
function review(blob){
  stopCamera();
  if(!blob || !['image/jpeg','image/png'].includes(blob.type) || blob.size>12582912){
    mode('error','ใช้ภาพ JPEG หรือ PNG ไม่เกิน 12 MB กรุณาถ่ายใหม่');
    return;
  }
  photo=blob;
  still.src=objectURL=URL.createObjectURL(blob);
  mode('review','ตรวจว่าภาพชัดและไม่มีข้อมูลระบุตัวบุคคลก่อนเลือกใช้ภาพ');
}
async function startCamera(deviceId){
  stopCamera();
  forgetPhoto();
  const current=sequence;
  mode('starting','กรุณาอนุญาตให้ใช้กล้องในเบราว์เซอร์');
  if(!window.isSecureContext)return mode('error','ต้องเปิดเว็บผ่าน HTTPS หรือ localhost จึงจะใช้กล้องได้');
  if(!navigator.mediaDevices?.getUserMedia)return mode('error','เบราว์เซอร์นี้ไม่รองรับกล้อง ลองเปิดผ่าน Chrome หรือ Safari');
  try{
    const stream=await navigator.mediaDevices.getUserMedia({
      video:{...(deviceId ? {deviceId:{exact:deviceId}} : {facingMode:{ideal:facing}}),width:{ideal:3840},height:{ideal:2160}},audio:false
    });
    if(current!==sequence || !camera.open){
      stream.getTracks().forEach(t=>t.stop());
      return;
    }
    live.srcObject=stream;
    const track=stream.getVideoTracks()[0];
    track.onended=()=>{
      if(current===sequence){stopCamera();mode('error','กล้องหยุดทำงาน กรุณาลองอีกครั้ง');}
    };
    await live.play();
    if(current!==sequence)return;
    mode('live','ให้เห็นตั้งแต่ปลายนิ้วถึงข้อมือ หลีกเลี่ยงแสงสะท้อนและข้อมูลผู้ป่วย');
    const devices=await navigator.mediaDevices.enumerateDevices().catch(()=>[]);
    if(current!==sequence)return;
    const cameras=devices.filter(d=>d.kind==='videoinput');
    const index=cameras.findIndex(d=>d.deviceId===track.getSettings().deviceId);
    nextCamera=cameras[(index+1)%cameras.length]?.deviceId;
    el('flip').hidden=cameras.length<2;
  }catch(err){
    if(current!==sequence)return;
    stopCamera();
    const messages={NotAllowedError:'โปรดอนุญาตสิทธิ์กล้องในเบราว์เซอร์และการตั้งค่าระบบ แล้วลองอีกครั้ง',NotFoundError:'ไม่พบกล้อง ลองเชื่อมต่อกล้องหรือเลือกไฟล์ภาพ',NotReadableError:'เปิดกล้องไม่ได้ ลองปิดแอปอื่นที่กำลังใช้กล้อง'};
    mode('error',messages[err.name] || 'เปิดกล้องไม่ได้ ลองใช้ Chrome หรือ Safari หรือเลือกไฟล์แทน');
  }
}
el('openCamera').onclick=()=>{if(!busy){camera.showModal();startCamera();}};
el('flip').onclick=()=>{
  const actual=live.srcObject?.getVideoTracks()[0]?.getSettings()?.facingMode || facing;
  facing=actual==='environment'?'user':'environment';
  startCamera(nextCamera);
};
el('snap').onclick=()=>{
  const w=live.videoWidth,h=live.videoHeight;
  if(!w || !h){el('cameraNote').textContent='รอภาพจากกล้องสักครู่แล้วลองอีกครั้ง';return;}
  const scale=Math.min(1,4096/Math.max(w,h));
  const frame=document.createElement('canvas');
  frame.width=Math.round(w*scale);
  frame.height=Math.round(h*scale);
  frame.getContext('2d').drawImage(live,0,0,frame.width,frame.height);
  const current=sequence;
  el('snap').disabled=true;
  frame.toBlob(blob=>{
    frame.width=frame.height=0;
    if(current===sequence && camera.open)review(blob);
  },'image/jpeg',.97);
};
el('captureFile').onchange=e=>{if(e.target.files[0])review(e.target.files[0]);};
el('retry').onclick=()=>startCamera();
el('accept').onclick=()=>{
  if(!photo)return;
  el('file').value='';
  select(photo);
  camera.close();
  el('choose').textContent='เลือกไฟล์อื่นแทนภาพถ่าย';
  el('caption').textContent='ภาพถ่ายจากกล้อง';
};
el('exitCamera').onclick=()=>camera.close();
camera.onclose=()=>{stopCamera();forgetPhoto();};
function hideCamera(){
  if(camera.open){stopCamera();forgetPhoto();camera.close();}
}
window.addEventListener('pagehide',hideCamera);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && live.srcObject)hideCamera();
});
