/* ==========================================================
   stepper.js — slow, step-by-step diagram player
   Defaults: does NOT autoplay; when played, ~7 s per step at 1x.
   Controls: Prev / Next / Play-Pause / Restart / speed (0.5x–2x).
   Keyboard: ← → to step, space to play/pause (when focused).
   Markup:
   <div class="stepper panel" data-stepper tabindex="0">
     <svg> … elements carrying data-step="1", data-step="2" … </svg>
     <ol class="stepper-captions"><li>Caption for step 1</li> …</ol>
   </div>
   Elements with data-step <= current are shown; == current is highlighted.
   ========================================================== */
(function () {
  const BASE_MS = 7000;
  function initStepper(root) {
    const parts = Array.from(root.querySelectorAll('[data-step]'));
    const captions = Array.from(root.querySelectorAll('.stepper-captions > li')).map((li) => li.innerHTML);
    const total = captions.length || Math.max(...parts.map((p) => +p.dataset.step));
    let cur = 1, timer = null, speed = 1;

    const cap = document.createElement('div'); cap.className = 'stepper-caption';
    const controls = document.createElement('div'); controls.className = 'controls';
    const mk = (label, title) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title; return b; };
    const prev = mk('◀ Prev', 'Previous step (←)');
    const next = mk('Next ▶', 'Next step (→)');
    const play = mk('▶ Play', 'Play / pause (space)');
    const restart = mk('↺ Restart', 'Back to step 1');
    const sp = document.createElement('select'); sp.title = 'Playback speed';
    [['0.5', '0.5x (slowest)'], ['0.75', '0.75x'], ['1', '1x'], ['1.5', '1.5x'], ['2', '2x']].forEach(([v, t]) => {
      const o = document.createElement('option'); o.value = v; o.textContent = t; if (v === '1') o.selected = true; sp.appendChild(o);
    });
    const count = document.createElement('span'); count.className = 'count';
    controls.append(prev, next, play, restart, sp, count);
    const prog = document.createElement('div'); prog.className = 'progress'; const bar = document.createElement('div'); prog.appendChild(bar);
    root.append(cap, controls, prog);

    const render = () => {
      parts.forEach((p) => {
        const s = +p.dataset.step;
        p.classList.toggle('hidden', s > cur);
        p.classList.toggle('current', s === cur);
      });
      cap.innerHTML = captions[cur - 1] || '';
      count.textContent = `Step ${cur} / ${total}`;
      bar.style.width = (cur / total) * 100 + '%';
      prev.disabled = cur === 1; next.disabled = cur === total;
    };
    const stop = () => { clearInterval(timer); timer = null; play.textContent = '▶ Play'; };
    const start = () => {
      if (cur === total) cur = 1;
      render();
      play.textContent = '❚❚ Pause';
      timer = setInterval(() => { if (cur < total) { cur++; render(); } else stop(); }, BASE_MS / speed);
    };
    prev.onclick = () => { stop(); if (cur > 1) cur--; render(); };
    next.onclick = () => { stop(); if (cur < total) cur++; render(); };
    play.onclick = () => (timer ? stop() : start());
    restart.onclick = () => { stop(); cur = 1; render(); };
    sp.onchange = () => { speed = parseFloat(sp.value); if (timer) { stop(); start(); } };
    root.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'SELECT') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next.onclick(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.onclick(); }
      if (e.key === ' ') { e.preventDefault(); play.onclick(); }
    });
    render();
  }
  document.querySelectorAll('[data-stepper]').forEach(initStepper);
})();
