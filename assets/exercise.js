/* ==========================================================
   exercise.js — type-an-answer practice with automatic checks
   Good for dorks, payloads, curl commands, Burp filters...
   Markup:
   <div class="exercise panel" data-exercise>
     <div class="task" data-model="site:example.com filetype:pdf">
       <p class="task-text">Scenario…</p>
       <script type="application/json" class="checks">
         [ {"re": "site:\\s*example\\.com", "ok": "Scoped to the target", "miss": "Scope it with site:"} ]
       </script>
       <p class="model-note">Optional text shown with the model answer.</p>
     </div>
   </div>
   Every check is a case-insensitive regex tested against the answer.
   Add "not": true to a check to require that the regex does NOT match.
   ========================================================== */
(function () {
  function esc(s) { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function initTask(task) {
    const checks = JSON.parse(task.querySelector('script.checks').textContent);
    const note = task.querySelector('.model-note');
    const input = document.createElement('input');
    input.type = 'text'; input.placeholder = 'Type your answer, then press Enter or Check';
    input.spellcheck = false; input.autocomplete = 'off';
    const row = document.createElement('div'); row.className = 'row no-print';
    const check = document.createElement('button'); check.type = 'button'; check.className = 'primary'; check.textContent = 'Check';
    const show = document.createElement('button'); show.type = 'button'; show.textContent = 'Show model answer';
    row.append(check, show);
    const fb = document.createElement('div'); fb.className = 'feedback';
    const model = document.createElement('div'); model.className = 'model';
    model.innerHTML = `<b>One good answer:</b><pre><code>${esc(task.dataset.model)}</code></pre>` + (note ? note.outerHTML : '');
    if (note) note.remove();
    task.append(input, row, fb, model);

    const run = () => {
      const v = input.value.trim();
      if (!v) { fb.innerHTML = '<span class="muted">Type something first.</span>'; return; }
      let passed = 0;
      const lines = checks.map((c) => {
        const hit = new RegExp(c.re, 'i').test(v);
        const good = c.not ? !hit : hit;
        if (good) passed++;
        return `<li class="${good ? 'pass' : 'miss'}">${good ? '✓ ' + c.ok : '✗ ' + c.miss}</li>`;
      });
      const all = passed === checks.length;
      fb.innerHTML = `<b>${all ? 'All checks pass.' : passed + ' of ' + checks.length + ' checks pass.'}</b><ul>${lines.join('')}</ul>` +
        (all ? '<span class="muted">Compare with the model answer: there is usually more than one right dork.</span>' : '');
    };
    check.addEventListener('click', run);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
    show.addEventListener('click', () => model.classList.toggle('show'));
  }
  document.querySelectorAll('[data-exercise] .task').forEach(initTask);
})();
