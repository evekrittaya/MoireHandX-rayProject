const $ = id => document.getElementById(id);
const months = ['มิ.ย. 69','ก.ค. 69','ส.ค. 69','ก.ย. 69','ต.ค. 69','พ.ย. 69','ธ.ค. 69','ม.ค. 70','ก.พ. 70','มี.ค. 70'];
// Reported progress. A value from the sheet takes priority over this baseline.
const baseline = new Map('1.1 1.2 1.3 1.4 2.1 2.2 2.3 2.4 2.5 3.1 3.2 3.3 3.4 4.1 4.2'.split(' ').map(id=>[id,100]));
baseline.set('4.3',50);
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
const dialog = document.querySelector('dialog');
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


