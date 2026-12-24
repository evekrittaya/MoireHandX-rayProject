(()=>{const root=document.getElementById("scheduleBox").attachShadow({mode:"open"});root.innerHTML="<style>*{box-sizing:border-box}\n:host{--ink:#092958;--blue:#0559c6;--line:#cedff3;--left:clamp(310px,30vw,396px)}\nbody{margin:0 auto 48px;width:min(1240px,92%);color:var(--ink);font:16px Arial,Tahoma,sans-serif;background:radial-gradient(ellipse 75% 750px at 100% 6%,#dceeff,transparent 84%),radial-gradient(ellipse 60% 540px at 0 42%,#eaf5ff,transparent 85%),#fff}\na{color:inherit;text-decoration:none}\nbutton,select{font:inherit;color:inherit;background:white;border:0;padding:0;cursor:pointer}\nheader,nav,.brand,.tools,.switch,.arrows,.note,.name,.eyebrow{display:flex;align-items:center}\nheader{justify-content:space-between;padding:24px 0;border-bottom:1px solid #cedff3}\n.brand{border:1px solid var(--blue);color:var(--blue);border-radius:9px;padding:6px 13px;gap:9px;font-weight:bold}\nnav{gap:32px;font-size:14px}\nnav a:hover,nav [aria-current]{color:var(--blue);text-decoration:underline;text-underline-offset:7px}\n.intro{padding:38px 0 32px;position:relative;overflow:hidden}\n.intro:after,.intro:before{content:\"\";position:absolute;width:370px;height:370px;top:-80px;right:1%;border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 5px,#337ad74a 5.5px 6.4px,transparent 7px);mask-image:radial-gradient(black 34%,transparent 70%);pointer-events:none}\n.intro:after{right:8%}\n.eyebrow{color:var(--blue);letter-spacing:2px;font-size:12px;font-weight:700;gap:10px}\n.eyebrow i{width:14px;height:4px;background:currentColor;box-shadow:6px 6px,13px 12px;margin:-12px 15px 0 0}\nh1{font-size:clamp(30px,4vw,46px);margin:12px 0 6px;line-height:1.35}\np{margin:0;color:#476081}\n#stats{border-left:1px solid #b9ccdf;margin-left:18px;padding-left:18px}\n.panel,dialog{background:white;border-radius:18px;border:1px solid var(--line);overflow:hidden;box-shadow:0 12px 40px #1648830c}\n.tools,.note{padding:16px 20px;gap:14px;font-size:14px}\n.switch{padding:4px;border-radius:10px;background:#edf3fa}\n.switch button,select,.arrows button{padding:7px 15px;border-radius:7px}\n.switch button{background:transparent}\n.switch [aria-pressed=true]{background:var(--blue);color:white}\nselect,.arrows button{border:1px solid #cbdced;height:38px}\nselect{width:220px;text-overflow:ellipsis}\n.arrows{margin-left:auto;gap:6px}\n.arrows button{font:24px/1 Arial;padding:0;width:38px}\nbutton:disabled{opacity:.35;cursor:default}\n.arrows button:enabled:hover,.activity:hover{background:#eff7ff}\n#chart{overflow:auto;max-height:68vh;border-block:1px solid var(--line);scroll-padding:74px 0 0 var(--left)}\n.grid{width:max(100%,calc(var(--left) + 814px))}\n.row{display:grid;grid-template-columns:var(--left) 1fr;width:100%;text-align:left;min-height:54px;border-bottom:1px solid #e4edf6;font-size:14px}\n.row:focus-visible{outline:2px solid var(--blue);outline-offset:-3px}\n.name{position:sticky;left:0;z-index:1;background:inherit;gap:11px;padding:11px 16px;line-height:1.55;border-right:1px solid #cbdced}\n.track{position:relative;display:grid;grid-template-columns:repeat(37,1fr);align-items:center;background:linear-gradient(to right,#cddceb 1px,transparent 1px) calc(100% * 2 / 33) 0 / calc(400% / 37) 100%,linear-gradient(to right,#edf2f9 1px,transparent 1px) 0 0 / calc(100% / 37) 100%}\n.head{position:sticky;top:0;z-index:3;background:#103568;color:white;font-weight:bold}\n.head .track{background:none;align-items:stretch}\n.head .name{border-color:#45648d}\n.month{text-align:center;border-left:1px solid #45648d;font-size:13px}\n.month div{padding:9px 0}\n.month span{display:inline-block;width:calc(100% / 4);font:12px Arial;color:#d8ebff;background:#1d4478;padding:6px 0}\n.month:first-child span{width:50%}.month:last-child span{width:33.333%}\n.num{color:var(--tone);font:bold 13px Arial;min-width:26px;text-align:center}\n.group{background:color-mix(in srgb,var(--tone) 7%,white);font-weight:bold}\n.group .num{background:var(--tone);color:white;border-radius:7px;padding:6px 0}\n.chevron{margin-left:auto;color:var(--tone);font-size:18px}\n.bar{background:var(--tone);border-radius:5px;height:21px;margin:0 2px;box-shadow:inset 0 -3px #0001}\n.group .bar{height:8px;border-radius:2px;opacity:.8}\n.note{justify-content:space-between;color:#526c8a;font-size:13px;flex-wrap:wrap}\ndialog{width:min(440px,92%);padding:28px;color:var(--ink);overflow:auto}\ndialog::backdrop{background:#061e42a6}\ndialog button{float:right;font-size:25px;width:34px;background:#eef4fc;border-radius:50%}\ndialog b,dialog strong{color:var(--tone)}\ndialog h2{font-size:21px;line-height:1.6;margin:18px 0}\ndialog p{margin-bottom:12px}\n@media(max-width:900px){.intro:after,.intro:before{opacity:.36;right:-140px}.intro:after{right:-90px}}\n@media(max-width:650px){\n:host{--left:44vw}\nbody{width:94%}\nheader{flex-direction:column;gap:16px;padding:16px 0}\nnav{font-size:12px;gap:16px}\n.intro{padding:26px 6px;font-size:14px}\n#stats{display:block;border:0;padding:0;margin:5px 0 0}\n.tools,.note{flex-wrap:wrap;gap:8px;padding:10px;font-size:13px}\n.switch{width:100%}.switch button{flex:1}\nselect{width:calc(100% - 92px)}\n.name{padding:9px 7px;gap:5px;display:block;overflow-wrap:anywhere}\n.num{display:inline-block;margin-right:4px}.chevron{float:right}\n.label{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}\n.group .label{display:block}\n.row{font-size:12px}\n.head .name{display:flex}\n.grid{width:calc(var(--left) + 888px)}\n}\r\n.arrows:has(button:disabled + button:disabled){visibility:hidden}\n@media(max-width:650px){.group .chevron{position:absolute;right:10px;top:5px}.group .num{margin-bottom:4px}}\r\n\n.sync{margin-left:auto;display:flex;gap:10px;align-items:center;font-size:13px;color:#476081}\n#retry{color:var(--blue);text-decoration:underline;text-underline-offset:3px;padding:6px}\n.arrows{margin-left:0}\n.arrows:has(button:disabled + button:disabled){display:none}\n.bar{grid-row:1}\n@media(max-width:970px){.tools{flex-wrap:wrap}.sync{order:4;width:100%;justify-content:space-between}.arrows{margin-left:auto}}\n.legend{display:flex;gap:8px;padding:18px 20px 0;flex-wrap:wrap}\r\n.legend button{display:flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid #dbe6f3;border-radius:9px;font-size:14px}\r\n.legend button[aria-pressed=true]{background:#eaf5ff;color:var(--blue);border-color:var(--blue)}\r\n.legend b{font-size:13px;font-variant-numeric:tabular-nums}\r\n.done{--tone:var(--blue);--paint:linear-gradient(105deg,#093976,var(--blue))}\r\n.active{--tone:#075ba8}.active .bar{--paint:linear-gradient(to right,#65bcff var(--fill),#dceeff var(--fill))}\r\n.pending{--tone:#486482;--paint:#dce7f3}\r\n.unknown{--tone:#5e6a81;--paint:repeating-linear-gradient(125deg,#f2f6fb 0 5px,#e0e9f4 5px 8px)}\r\n.symbol{display:inline-block;flex:none;width:10px;height:10px;border-radius:50%;background:var(--tone)}\r\n.active .symbol{background:linear-gradient(90deg,#2183da 50%,#dceeff 50%);outline:1px solid #2183da}.pending .symbol{background:#aebed1}.done .symbol{background:var(--blue)}\r\n.unknown .symbol{background:white;border:1.5px dashed #8298ad}\r\n.all .symbol{display:none}\r\n.name{gap:8px}\r\n.activity .num{min-width:20px}\r\n.progress{margin-left:auto;color:var(--tone);font-size:12px;white-space:nowrap;font-weight:600}\r\n.activity .bar{background:var(--paint);border-radius:6px;box-shadow:none;height:27px;display:flex;align-items:center;justify-content:center;color:#465a72;font:bold 12px Arial}\r\n.done .bar{color:white;font-size:17px}\r\n.active .bar{color:var(--ink);box-shadow:inset 0 0 0 1px #4399de}\r\n.unknown .bar{border:1px dashed #a5b8d0}\r\n.group{--tone:var(--ink);background:#edf5ff}\r\n.group .bar{height:11px;background:linear-gradient(to right,var(--blue),#468fe8 var(--fill),#cbdff4 var(--fill));opacity:1;border:0;border-radius:10px;box-shadow:none}\r\n.group .chevron{margin-left:2px}\r\n.today .track:after{content:\"\";position:absolute;left:var(--now);width:2px;top:0;bottom:-1px;background:repeating-linear-gradient(var(--ink) 0 5px,transparent 5px 9px);box-shadow:0 0 0 1px #ffffff70;pointer-events:none}\r\n.today .head .track:after{background:repeating-linear-gradient(#bde5ff 0 5px,transparent 5px 9px);box-shadow:none}\r\n.head{background:var(--ink);color:white}\r\n.head .name,.month{border-color:#355582}\r\n.month span{background:#163e76;color:#eaf5ff}\r\n#detailProgress{color:var(--tone);font-weight:bold;margin-bottom:12px}\r\n.empty{padding:24px;width:var(--left);position:sticky;left:0}\r\n@media(max-width:650px){\r\n.legend{padding:12px 10px 0;gap:5px}\r\n.legend button{font-size:12px;padding:5px 8px;gap:5px}\r\n.name .symbol{margin-right:5px}\r\n.progress{display:block;font-size:11px;margin-top:3px}\r\n.group .chevron{float:none}\r\n}\r\n\r\n\n#stats[hidden]{display:none}:host{display:block;text-align:left;line-height:1.5;font-family:\"Noto Sans Thai\",sans-serif}.panel{width:100%;padding:0;background:#fff}.row{font-size:15px}#chart{max-height:61dvh}.legend{padding-top:15px}@media(max-width:650px){.row{font-size:13px}.legend{padding-top:10px}}</style><span hidden id=\"stats\"></span><section class=\"panel\" aria-label=\"ตารางการดำเนินงานรายสัปดาห์\">\n<div class=\"legend\" id=\"legend\" aria-label=\"กรองตามสถานะ\"></div>\n<div class=\"tools\">\n<div class=\"switch\"><button id=\"all\" aria-pressed=\"true\">รายกิจกรรม</button><button id=\"summary\" aria-pressed=\"false\">ภาพรวม</button></div>\n<select id=\"filter\" aria-label=\"เลือกหมวดงาน\"><option value=\"-1\">ทุกหมวดงาน</option></select>\n<div class=\"sync\"><span role=\"status\" id=\"syncStatus\"></span><button id=\"retry\">รีเฟรช</button></div>\n<div class=\"arrows\"><button id=\"prev\" aria-label=\"เลื่อนไปเดือนก่อนหน้า\">‹</button><button id=\"next\" aria-label=\"เลื่อนไปเดือนถัดไป\">›</button></div>\n</div>\n<div id=\"chart\" tabindex=\"0\" role=\"region\" aria-label=\"แผนภูมิแกนต์ เลื่อนเพื่อดูสัปดาห์อื่น\"></div>\n<noscript>กรุณาเปิด JavaScript เพื่อดูแผนการดำเนินงาน</noscript>\n<div class=\"note\"><span>แถบสีฟ้าแสดงสัดส่วนที่ทำแล้ว · เส้นประแนวตั้งแสดงวันนี้</span><span>เลือกกิจกรรมเพื่อดูรายละเอียด</span></div>\n</section>\n<dialog aria-labelledby=\"title\"><form method=\"dialog\"><button aria-label=\"ปิด\">×</button></form><b id=\"code\"></b><h2 id=\"title\"></h2><div id=\"detailProgress\"></div><p id=\"dates\"></p><strong id=\"duration\"></strong></dialog>";
// Tab ใช้, C3:AM3. Week numbers below are inclusive, starting at 1 (June week 3).
const phases = [
  {
    "name": "กำหนดหัวข้อและเตรียมโครงงาน",
    "tasks": [
      ["1.1", "ทบทวนวรรณกรรมและงานวิจัยที่เกี่ยวข้อง", 1, 2],
      ["1.2", "กำหนดวัตถุประสงค์ สมมติฐาน ขอบเขต ตัวแปร และเกณฑ์ประเมินผล", 2, 3],
      ["1.3", "วางแผนการทดลองและออกแบบ Pipeline ของงานวิจัย", 2, 4],
      ["1.4", "ยื่นขอรับรองจริยธรรมการวิจัยในมนุษย์", 2, 4]
    ]
  },
  {
    "name": "เตรียมข้อมูลและสร้างข้อมูลสำหรับการทดลอง",
    "tasks": [
      ["2.1", "เตรียมและตรวจสอบชุดข้อมูลภาพเอกซเรย์ต้นฉบับ", 3, 4],
      ["2.2", "ถ่ายภาพเอกซเรย์จากหน้าจอด้วยสมาร์ทโฟนเพื่อสร้างภาพที่มี Moiré Pattern พร้อมจัดระเบียบไฟล์ ตั้งชื่อภาพ และตรวจสอบความครบถ้วนของข้อมูล", 3, 8],
      ["2.3", "คัดเลือกภาพสำหรับงาน Detection และ Segmentation", 8, 9],
      ["2.4", "จัดทำ Label / Mask บริเวณมือและตรวจสอบคุณภาพ Label", 9, 10],
      ["2.5", "ทดลอง Preprocessing เบื้องต้น เช่น Resize, Normalization และ CLAHE", 10, 12]
    ]
  },
  {
    "name": "พัฒนา Detection และ Segmentation",
    "tasks": [
      ["3.1", "พัฒนาและฝึกโมเดล Detection เพื่อระบุตำแหน่งบริเวณมือ", 13, 15],
      ["3.2", "ประเมิน Detection ด้วย IoU / mAP และวิเคราะห์กรณีตรวจจับผิด", 14, 15],
      ["3.3", "พัฒนาและฝึกโมเดล Segmentation เพื่อแยกบริเวณมือ", 15, 17],
      ["3.4", "ประเมิน Segmentation ด้วย Dice / IoU และวิเคราะห์ผล", 16, 17]
    ]
  },
  {
    "name": "การพัฒนาแบบจำลองประเมินอายุกระดูกที่ทนต่อลายมัวเร",
    "tasks": [
      ["4.1", "ศึกษาวิธีการพัฒนาแบบจำลองประเมินอายุกระดูกที่ทนต่อลายมัวเร", 18, 21],
      ["4.2", "เตรียมภาพเอกซเรย์จากหน้าจอที่ถ่ายด้วยสมาร์ทโฟนที่ผ่านการ Detection และ Segmentation", 21, 22],
      ["4.3", "พัฒนาและฝึกแบบจำลองประเมินอายุกระดูก", 21, 26],
      ["4.4", "ประเมินประสิทธิภาพของแบบจำลองด้วย MAE และ RMSE", 26, 27],
      ["4.5", "เปรียบเทียบผลการทำนายระหว่างภาพต้นฉบับและภาพที่มีลายมัวเร", 28, 29]
    ]
  },
  {
    "name": "บูรณาการ วิเคราะห์ผล และจัดทำรายงาน",
    "tasks": [
      ["5.1", "เปรียบเทียบความแม่นยำและค่าความคลาดเคลื่อนระหว่างภาพต้นฉบับและภาพที่มีลายมัวเร", 31, 32],
      ["5.2", "ประเมินผลกระทบของลายมัวเรและความทนทานของแบบจำลอง", 32, 34]
    ]
  }
];

const $ = id => root.getElementById(id);
const months = ['มิ.ย. 69','ก.ค. 69','ส.ค. 69','ก.ย. 69','ต.ค. 69','พ.ย. 69','ธ.ค. 69','ม.ค. 70','ก.พ. 70','มี.ค. 70'];
// Reported progress. A value from the sheet takes priority over this baseline.
const baseline = new Map('1.1 1.2 1.3 1.4 2.1 2.2 2.3 2.4 2.5 3.1 3.2 3.3 3.4 4.1 4.2'.split(' ').map(id=>[id,100]));
for(const [id,p] of Object.entries({"1.1":100,"1.2":100,"1.3":100,"1.4":100,"2.1":100,"2.2":100,"2.3":100,"2.4":100,"2.5":100,"3.1":100,"3.2":100,"3.3":100,"3.4":100,"4.1":100,"4.2":100,"4.3":50,"4.4":0,"4.5":0,"5.1":0,"5.2":0}))baseline.set(id,p);
const originalLabels=new Map(phases.flatMap(p=>p.tasks.map(t=>[t[0],t[1]])));
function initialProgress(id,label){
  return originalLabels.get(id)===label ? baseline.get(id)??null : null;
}
for(const p of phases)for(const t of p.tasks)t[5]=initialProgress(t[0],t[1]);
const states={done:'เสร็จแล้ว',active:'กำลังดำเนินการ',pending:'ยังไม่เริ่ม',unknown:'ยังไม่ระบุ'};
let filterState='';
const stateOf=v=>v==null?'unknown':v===100?'done':v===0?'pending':'active';
const describe=v=>states[stateOf(v)]+(typeof v==='number'?' · '+v+'%':'');
function legend(tasks){
  $('legend').replaceChildren();
  for(const [key,text] of Object.entries({all:'ทั้งหมด',...states})){
    const n=key==='all'?tasks.length:tasks.filter(t=>stateOf(t[5])===key).length;
    const button=node($('legend'),'button',key);
    node(button,'span','symbol');
    node(button,'span','',text);
    node(button,'b','',n);
    button.setAttribute('aria-pressed',(filterState||'all')===key);
    button.onclick=()=>{
      filterState=key==='all'||filterState===key?'':key;
      draw();
      chart.scrollTop=0;
      $('legend').querySelector('.'+key).focus({preventScroll:true});
    };
  }
}
function markToday(){
  const [y,m,d]=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Bangkok'}).format(new Date()).split('-').map(Number);
  const offset=(y-2026)*12+m-6;
  const week=Math.min(3,Math.floor((d-1)/7));
  const index=offset*4+week-2;
  grid.classList.toggle('today',index>=0 && index<37);
  const days=week===3?new Date(y,m,0).getDate()-21:7;
  grid.style.setProperty('--now',100*(index+(d-1-week*7+0.5)/days)/37+'%');
}
const weeks = [];
const chart = $('chart');
const dialog = root.querySelector('dialog');
const folded = new Set();
const grid = document.createElement('div');
grid.className = 'grid';
chart.append(grid);
const node = (parent,tag,cls,label='') => {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = label;
  parent.append(el);
  return el;
};
const head = node(grid,'div','row head');
node(head,'div','name','กิจกรรม / สัปดาห์');
const topTrack = node(head,'div','track');
months.forEach((month,i)=>{
  const first = i===0 ? 3 : 1;
  const last = i===9 ? 3 : 4;
  const block = node(topTrack,'div','month');
  block.style.gridColumn = 'span '+(last-first+1);
  node(block,'div','',month);
  for(let w=first;w<=last;w++){
    weeks.push('สัปดาห์ที่ '+w+' ของ '+month);
    node(block,'span','',w);
  }
});
markToday();
setInterval(markToday,60000);
function populate(selected=-1){
$('filter').options.length=1;
phases.forEach((phase,i)=>$('filter').add(new Option((i+1)+'. '+phase.name,i)));
$('stats').textContent = phases.length+' หมวดงาน  ·  '+phases.flatMap(p=>p.tasks).length+' กิจกรรม';
$('filter').value=selected<phases.length?selected:-1;
}
populate();
const range = (a,b) => weeks[a-1]+(a===b?'':' ถึง '+weeks[b-1]);
function addRow(index,task,group){
  const [id,label,start,end] = task;
  const row = node(grid,'button','row '+(group?'group':'activity'));
  const value=task[5];
  row.classList.add(stateOf(value));
  const status=group?task[6]:describe(value);
  const spans=task[4] || (start?[[start,end]]:[]);
  const dates=spans.map(([a,b])=>range(a,b)).join(' • ') || 'ยังไม่กำหนดช่วงเวลา';
  row.setAttribute('aria-label',id+' '+label+' '+status+' '+dates);
  const left = node(row,'span','name');
  if(!group)node(left,'span','symbol');
  node(left,'span','num',id);
  node(left,'span','label',label);
  node(left,'span','progress',group?status:typeof value==='number'?value+'%':states[stateOf(value)]);
  const track = node(row,'span','track');
  let remaining=typeof value==='number'?spans.reduce((s,[a,b])=>s+b-a+1,0)*value/100:0;
  for(const [a,b] of spans){
    const bar = node(track,'span','bar');
    bar.style.gridColumn = a+' / '+(b+1);
    bar.title = status+' · '+range(a,b);
    const size=b-a+1;
    bar.style.setProperty('--fill',Math.min(100,remaining*100/size)+'%');
    if(group && value==null){
      bar.style.setProperty('--fill',task[7]+'%');
    }
    remaining=Math.max(0,remaining-size);
    if(!group)bar.textContent=value===100?'✓':typeof value==='number'?value+'%':'';
    if(size===1 && value!==100)bar.textContent='';
  }
  if(group){
    row.dataset.phase=index;
    row.setAttribute('aria-expanded',!folded.has(index));
    node(left,'span','chevron',folded.has(index)?'+':'−');
    row.onclick = ()=>{
      folded.has(index)?folded.delete(index):folded.add(index);
      draw();
      grid.querySelector('[data-phase="'+index+'"]').focus({preventScroll:true});
    };
  }else{
    row.onclick = ()=>{
      $('code').textContent='กิจกรรม '+id;
      $('title').textContent=label;
      $('dates').textContent=dates;
      $('duration').textContent=spans.length?spans.reduce((sum,[a,b])=>sum+b-a+1,0)+' สัปดาห์':'';
      $('detailProgress').textContent=status;
      dialog.className=stateOf(value);
      dialog.showModal();
    };
  }
}
function draw(){
  const y = chart.scrollTop;
  const x = chart.scrollLeft;
  grid.replaceChildren(head);
  let count=0, closed=0;
  legend(phases.flatMap((p,i)=>+$('filter').value===-1||+$('filter').value===i?p.tasks:[]));
  phases.forEach(({name,tasks},i)=>{
    if(filterState)tasks=tasks.filter(t=>stateOf(t[5])===filterState);
    if(!tasks.length)return;
    if(+$('filter').value!==-1 && +$('filter').value!==i)return;
    count++;
    const complete=tasks.filter(t=>t[5]===100).length;
    const avg=tasks.every(t=>typeof t[5]==='number')?Number((tasks.reduce((s,t)=>s+t[5],0)/tasks.length).toFixed(2)):null;
    addRow(i,[String(i+1).padStart(2,'0'),name,tasks.some(t=>t[2])?Math.min(...tasks.map(t=>t[2]||Infinity)):0,Math.max(...tasks.map(t=>t[3])),null,avg,avg==null?complete+'/'+tasks.length+' เสร็จ':avg+'%',100*complete/tasks.length],true);
    if(folded.has(i)) closed++;
    else tasks.forEach(t=>addRow(i,t,false));
  });
  if(!count)node(grid,'div','empty','ไม่พบกิจกรรมในสถานะนี้');
  $('summary').setAttribute('aria-pressed',count>0&&closed===count);
  $('all').setAttribute('aria-pressed',closed===0);
  chart.scrollTop=y;
  chart.scrollLeft=x;
  arrows();
}
function arrows(){
  $('prev').disabled=chart.scrollLeft<=1;
  $('next').disabled=chart.scrollLeft+chart.clientWidth>=chart.scrollWidth-1;
}
function slide(direction){
  const stops=[...topTrack.children].map(m=>m.offsetLeft);
  const next=direction>0?stops.find(x=>x>chart.scrollLeft+2):stops.reverse().find(x=>x<chart.scrollLeft-2);
  chart.scrollTo({left:next??(direction>0?chart.scrollWidth:0),behavior:'smooth'});
}
$('prev').onclick=()=>slide(-1);
$('next').onclick=()=>slide(1);
chart.onscroll=arrows;
window.addEventListener('resize',arrows);
$('all').onclick=()=>{folded.clear();draw()};
$('summary').onclick=()=>{phases.forEach((p,i)=>folded.add(i));draw()};
$('filter').onchange=()=>{
  const i=+$('filter').value;
  if($('summary').getAttribute('aria-pressed')==='true')phases.forEach((p,j)=>folded.add(j));
  else folded.clear();
  draw();
  chart.scrollTop=0;
  chart.scrollLeft=i<0?0:(phases[i].tasks[0][2]-1)*topTrack.clientWidth/weeks.length;
};
draw();



// XLSX keeps the fills that mark planned weeks. Read only the worksheet, strings and styles.
(() => {
  const source = 'https://docs.google.com/spreadsheets/d/1YayNMo47163HfLjoIvzatqXpLvln71Ugf-iEI3IIwZA/export?format=xlsx&gid=1044447134';
  const interval = 300000;
  const status = $('syncStatus');
  let lastAttempt = 0, lastSuccess = '', busy = false;

  // Locate ZIP entries via the central directory, then inflate the selected XML files.
  async function unpack(buffer) {
    const view = new DataView(buffer);
    const u16 = i => view.getUint16(i,true);
    const u32 = i => view.getUint32(i,true);
    let end = buffer.byteLength - 22;
    while(end >= 0 && u32(end)!==0x06054b50) end--;
    if(end<0) throw Error('Invalid workbook');
    const files = {};
    const decoder = new TextDecoder();
    let pos = u32(end+16);
    for(let i=0;i<u16(end+10);i++){
      if(u32(pos)!==0x02014b50) throw Error('Invalid archive');
      const name = decoder.decode(new Uint8Array(buffer,pos+46,u16(pos+28)));
      if(['xl/worksheets/sheet1.xml','xl/styles.xml','xl/sharedStrings.xml'].includes(name)){
        const local = u32(pos+42);
        const start = local+30+u16(local+26)+u16(local+28);
        let bytes = new Uint8Array(buffer,start,u32(pos+20));
        if(u32(pos+24)>10000000) throw Error('Worksheet too large');
        if(u16(pos+10)===8){
          const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
          bytes = new Uint8Array(await new Response(stream).arrayBuffer());
        }
        if(bytes.length!==u32(pos+24)) throw Error('Invalid size');
        const xml = new DOMParser().parseFromString(decoder.decode(bytes),'application/xml');
        if(xml.querySelector('parsererror')) throw Error('Invalid XML');
        files[name] = xml;
      }
      pos+=46+u16(pos+28)+u16(pos+30)+u16(pos+32);
    }
    return files;
  }

  function progress(cell){
    if(!cell?.text?.trim()) return null;
    const raw=cell.text.trim();
    if(['เสร็จแล้ว','เสร็จ','✓'].includes(raw)) return 100;
    if(['กำลังทำ','กำลังดำเนินการ'].includes(raw)) return 'active';
    if(raw==='ยังไม่เริ่ม') return 0;
    if(!/^\d+(?:\.\d+)?%?$/.test(raw))return null;
    const value=Number(raw.replace('%',''))*(cell.percent&&!raw.endsWith('%')?100:1);
    return value<=100?Math.round(value*100)/100:null;
  }
  function readPlan(files){
    const strings = Array.from(files['xl/sharedStrings.xml'].querySelectorAll('si'),s=>s.textContent.trim());
    const styles = files['xl/styles.xml'];
    const fills = Array.from(styles.querySelectorAll('fills > fill'),f=>{
      const color = f.querySelector('fgColor')?.getAttribute('rgb')?.slice(-6).toUpperCase();
      return !!color && color!=='FFFFFF';
    });
    const active = Array.from(styles.querySelectorAll('cellXfs > xf'),x=>fills[Number(x.getAttribute('fillId'))]);
    const pctIds=new Set(['9','10']);
    styles.querySelectorAll('numFmt').forEach(f=>{
      if(f.getAttribute('formatCode')?.includes('%'))pctIds.add(f.getAttribute('numFmtId'));
    });
    const percent=Array.from(styles.querySelectorAll('cellXfs > xf'),x=>pctIds.has(x.getAttribute('numFmtId')));
    const result = [];
    for(const row of files['xl/worksheets/sheet1.xml'].querySelectorAll('sheetData > row')){
      const n = Number(row.getAttribute('r'));
      const cells = [];
      for(const cell of row.querySelectorAll('c')){
        const ref = cell.getAttribute('r').replace(/\d/g,'');
        const col = [...ref].reduce((v,c)=>v*26+c.charCodeAt(0)-64,0);
        const value = cell.querySelector('v')?.textContent || '';
        cells[col] = {text:cell.getAttribute('t')==='s'?strings[Number(value)]:value,
                      percent:percent[Number(cell.getAttribute('s'))],on:active[Number(cell.getAttribute('s'))]};
      }
      if(n===3){
        if(weeks.some((_,j)=>Number(cells[j+3]?.text)!==(j+2)%4+1))throw Error('Week layout changed');
      }
      if(n<4) continue;
      const id = cells[1]?.text?.trim() || '';
      const label = cells[2]?.text?.trim();
      if(!label && /^\d+\.\s*\D/.test(id)){
        result.push({name:id.replace(/^\d+\.\s*/,''),tasks:[]});
      }else if(label && /^\d+(\.\d+)?$/.test(id) && result.length){
        const spans = [];
        for(let j=1;j<=weeks.length;j++){
          if(!cells[j+2]?.on) continue;
          if(spans.at(-1)?.[1]===j-1) spans.at(-1)[1]=j;
          else spans.push([j,j]);
        }
        result.at(-1).tasks.push([id,label,spans[0]?.[0]||0,spans.at(-1)?.[1]||0,spans,
          progress(cells[40]) ?? progress(cells.slice(3,40).find(c=>c?.on && c.text?.trim())) ?? initialProgress(id,label)]);
      }
    }
    const plan = result.filter(p=>p.tasks.length);
    if(!plan.some(p=>p.tasks.some(t=>t[2]))) throw Error('No schedule found');
    return plan;
  }

  async function refresh(){
    if(busy) return;
    busy=true;
    lastAttempt=Date.now();
    $('retry').disabled=true;
    status.textContent='กำลังตรวจสอบ Google Sheets…';
    try{
      const response=await fetch(source,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
      if(!response.ok) throw Error('HTTP '+response.status);
      const plan=readPlan(await unpack(await response.arrayBuffer()));
      if(JSON.stringify(plan)!==JSON.stringify(phases)){
        const selected=+$('filter').value;
        const collapsed=$('summary').getAttribute('aria-pressed')==='true';
        phases.splice(0,phases.length,...plan);
        if(collapsed) phases.forEach((_,i)=>folded.add(i));
        populate(selected);
        draw();
      }
      lastSuccess=new Date().toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'});
      status.textContent='Google Sheets · ตรวจล่าสุด '+lastSuccess+' น.';
    }catch(err){
      console.warn('Gantt sync',err);
      status.textContent=''+(lastSuccess?'แสดงข้อมูลจากเวลา '+lastSuccess+' น.':'ออฟไลน์ · แสดงข้อมูลสำรอง');
    }finally{
      busy=false;
      $('retry').disabled=false;
    }
  }
  $('retry').onclick=refresh;
  const check=()=>{if(!document.hidden && Date.now()-lastAttempt>=interval)refresh()};
  document.addEventListener('visibilitychange',check);
  window.addEventListener('online',refresh);
  setInterval(check,15000);
  refresh();
})();

})();
