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
      status.textContent='เชื่อมต่อชีตไม่ได้ · '+(lastSuccess?'แสดงข้อมูลจากเวลา '+lastSuccess+' น.':'แสดงข้อมูลสำรอง');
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
