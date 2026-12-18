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
names.forEach((name,j)=>{let b=document.createElement('button');b.textContent='0'+(j+1)+'  '+name;b.onclick=()=>selectStep(j);$('choices').append(b)});
$('next').onclick=()=>selectStep((current+1)%8);
selectStep(0);

})();