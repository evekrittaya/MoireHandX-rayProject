(() => {
  const groups = [
    ['Detect', 'ตรวจจับตำแหน่งมือ', [
      ['detect-training', 'ขั้นตอนการฝึกโมเดล'],
      ['detect-architecture', 'โครงสร้าง YOLO11s']
    ]],
    ['Segment', 'แยกบริเวณมือออกจากพื้นหลัง', [
      ['segment-training', 'ขั้นตอนการฝึกโมเดล'],
      ['segment-architecture', 'โครงสร้าง YOLO11s']
    ]],
    ['Bone Age Assessment', 'ประเมินอายุกระดูก', [
      ['baa-training', 'ขั้นตอนการฝึกโมเดล'],
      ['baa-user', 'ขั้นตอนการใช้งาน'],
      ['baa-summary', 'โครงสร้างโมเดลโดยสรุป'],
      ['baa-architecture', 'โครงสร้างโมเดลแบบละเอียด']
    ]]
  ];
  const grid = document.querySelector('.wf-grid');
  const viewer = document.querySelector('#wf-viewer');
  const canvas = viewer.querySelector('.wf-canvas');
  const zoom = viewer.querySelector('[data-zoom]');
  let active;
  function setZoom(on) {
    canvas.classList.toggle('enlarged', on);
    zoom.textContent = on ? '−' : '＋';
    zoom.setAttribute('aria-label', on ? 'ย่อภาพ' : 'ขยายภาพ');
    canvas.scrollTop = 0;
    canvas.scrollLeft = 0;
  }
  zoom.onclick = canvas.onclick = () => setZoom(!canvas.classList.contains('enlarged'));
  viewer.querySelector('[data-close]').onclick = () => viewer.close();
  viewer.onclose = () => { active = null; setZoom(false); };
  function controls(box, move) {
    box.innerHTML = '<button type="button" aria-label="ภาพก่อนหน้า">‹</button><span aria-live="polite"></span><button type="button" aria-label="ภาพถัดไป">›</button>';
    box.firstChild.onclick = () => move(-1);
    box.lastChild.onclick = () => move(1);
  }
  function navigation(element, move) {
    element.addEventListener('keydown', e => {
      if (element === viewer && canvas.classList.contains('enlarged')) return;
      if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        move(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
    let start;
    element.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    element.addEventListener('touchend', e => {
      if (!start || canvas.classList.contains('enlarged')) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        if (e.cancelable) e.preventDefault();
        move(dx < 0 ? 1 : -1);
      }
    }, {passive:false});
  }
  controls(viewer.querySelector('.wf-controls'), d => active.move(d));
  navigation(viewer, d => active.move(d));
  for (const [title, subtitle, slides] of groups) {
    const card = document.createElement('article');
    card.className = 'wf-card';
    card.setAttribute('aria-label', title);
    card.innerHTML = '<h4></h4><div class="wf-sub"></div><button type="button" class="wf-open"><img loading="lazy" alt=""><span>⤢ ขยาย</span></button><div class="wf-caption"></div><div class="wf-controls"></div>';
    card.querySelector('h4').textContent = title;
    card.querySelector('.wf-sub').textContent = subtitle;
    const open = card.querySelector('.wf-open');
    let index = 0;
    function render() {
      const [file, caption] = slides[index];
      const label = title + ' · ' + caption;
      const position = (index + 1) + ' / ' + slides.length;
      const src = 'static/workflow/' + file + '.png';
      open.querySelector('img').src = src;
      open.querySelector('img').alt = label;
      open.setAttribute('aria-label', 'ขยายภาพ ' + label);
      card.querySelector('.wf-caption').textContent = caption;
      card.querySelector('.wf-controls span').textContent = position;
      if (active?.move === move) {
        setZoom(false);
        viewer.querySelector('#wf-label').textContent = label;
        viewer.querySelector('img').src = src;
        viewer.querySelector('img').alt = label;
        viewer.querySelector('.wf-controls span').textContent = position;
      }
    }
    function move(delta) {
      index = (index + delta + slides.length) % slides.length;
      render();
    }
    open.onclick = () => { active = {move}; render(); viewer.showModal(); };
    controls(card.querySelector('.wf-controls'), move);
    navigation(card, move);
    grid.append(card);
    render();
  }
})();
