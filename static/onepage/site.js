const language = document.getElementById("language");
const thai = document.getElementById("abstract-th");
const english = document.getElementById("abstract-en");
language.addEventListener("click", () => {
  const showEnglish = english.hidden;
  thai.hidden = showEnglish;
  english.hidden = !showEnglish;
  language.lang = showEnglish ? "th" : "en";
  language.textContent = showEnglish ? "ภาษาไทย" : "English";
});

const viewer = document.getElementById("photo-view");
const viewport = viewer.querySelector(".photo-scroll");
const zoom = document.getElementById("zoom");
function setZoom(active) {
  viewport.classList.toggle("enlarged", active);
  zoom.textContent = active ? "ย่อภาพ" : "ขยาย 2×";
  viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
}
for (const trigger of document.querySelectorAll(".camera-screen")) {
  trigger.addEventListener("click", () => {
    viewer.showModal();
    setZoom(false);
  });
}
zoom.addEventListener("click", () => setZoom(!viewport.classList.contains("enlarged")));

(() => {
const $ = id => document.getElementById(id);
const names=['Input','Detection','Crop','Mask','Background','CLAHE','Padding','Model input'];
const notes=['ภาพเอกซเรย์ที่ถ่ายจากจอด้วยสมาร์ทโฟน สังเกตแถบสีที่พาดผ่านกระดูก','ตรวจหามือและข้อมือด้วยกรอบสีเขียว','ตัดภาพให้เหลือเฉพาะบริเวณในกรอบ','สร้างหน้ากากสีขาวแทนพื้นที่มือและข้อมือ','ใช้หน้ากากแยกมือออกจากพื้นหลัง','แปลงเป็นภาพระดับเทาและปรับคอนทราสต์เฉพาะบริเวณ','เติมขอบเพื่อให้ได้ภาพจัตุรัสโดยคงสัดส่วนมือ','จัดรูปแบบภาพขนาด 600 × 600 พิกเซล จำนวน 3 ช่องสัญญาณ'];
let current=0;
function selectStep(j){
 current=j;
 $('frame').style.backgroundPosition=(100*(37+434*(j%4))/1376)+'% '+(100*(30+528*Math.floor(j/4))/676)+'%';
 $('frame').setAttribute('aria-label',notes[j]);
 $('title').textContent='0'+(j+1)+' / '+names[j];
 $('note').textContent=notes[j];
 $('next').textContent=j==7?'เริ่มใหม่ ↺':'ขั้นตอนถัดไป →';
 [...$('choices').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));
}
names.forEach((name,j)=>{let b=document.createElement('button');b.innerHTML='<b>0'+(j+1)+'</b>'+(["รับภาพจากสมาร์ทโฟน","ตรวจหาตำแหน่งมือและข้อมือ","ตัดภาพเฉพาะส่วนที่สนใจ","แยกบริเวณมือ","ลบพื้นหลัง","ปรับความเปรียบต่างด้วย CLAHE","เติมขอบภาพ","เตรียมภาพสำหรับแบบจำลอง"])[j]+'<span>›</span>';b.onclick=()=>{selectStep(j);if(innerWidth<=850)document.querySelector('.framebox').scrollIntoView({block:'nearest'})};$('choices').append(b)});
$('next').onclick=()=>selectStep((current+1)%8);
selectStep(0);

})();
const q=s=>document.querySelector(s);
const menu=q('.menu'),links=q('.links');
function toggle(show){links.classList.toggle('opened',show);menu.setAttribute('aria-expanded',show)}
menu.onclick=()=>toggle(!links.classList.contains('opened'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
q('.link').onclick=()=>{q('#paper').showModal();q('#paper').scrollTop=0};
q('.flow button').onclick=()=>q('#diagram').showModal();
const nav=[...links.querySelectorAll('a[href^="#"]'),q('.mast .gantt')].sort((a,b)=>q(a.hash).offsetTop-q(b.hash).offsetTop);
function highlight(){
 const current=scrollY+innerHeight>=document.documentElement.scrollHeight-2?nav.at(-1):nav.filter(a=>q(a.hash).getBoundingClientRect().top<145).at(-1);
 nav.forEach(a=>a.classList.toggle('current',current===a))
}
window.addEventListener('scroll',highlight,{passive:true});highlight();


;
(()=>{
const $=s=>document.querySelector(s);
const input=$('#sliderView input');
input.oninput=()=>$('#sliderView').style.setProperty('--cut',input.value+'%');
for(const btn of document.querySelectorAll('.mode button'))btn.onclick=()=>{
const synth=btn.id==='synth';
$('#sliderView img').style.left=-(synth?772:393)*100/365+'%';
$('#rightName').textContent=synth?'ภาพสังเคราะห์':'ภาพถ่ายหน้าจอ';
$('#sliderView img').alt=$('#rightName').textContent;
$('#imageNote').textContent=synth?'ภาพด้านขวาเป็นภาพที่เพิ่มลายด้วยวิธีสังเคราะห์ เพื่อศึกษาผลของการเพิ่มความหลากหลายของข้อมูลฝึก':'ภาพด้านขวาเป็นภาพที่ถ่ายจากหน้าจอด้วยสมาร์ทโฟน';
$('#real').setAttribute('aria-pressed',!synth);$('#synth').setAttribute('aria-pressed',synth);
};
const viewer=$('#diagram img'),original=viewer.src;

$('.flow button').onclick=()=>{viewer.src=original;viewer.alt='BAA-Aware Model';$('#diagram').showModal()};
})();
