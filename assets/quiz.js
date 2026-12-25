/* ==========================================================
   quiz.js — multiple-choice retrieval quiz with instant feedback
   Markup:
   <div class="quiz panel" data-quiz>
     <div class="q" data-answer="2">            (1-based index of the correct option)
       <p class="q-text">Question?</p>
       <ol class="q-options"><li>…</li><li>…</li></ol>
       <div class="q-explain">Why the answer is right.</div>
     </div>
     <p class="score-line"></p>                (optional; filled in automatically)
   </div>
   ========================================================== */
(function () {
  function initQuiz(quiz) {
    const qs = Array.from(quiz.querySelectorAll('.q'));
    let answered = 0, correct = 0;
    let scoreLine = quiz.querySelector('.score-line');
    if (!scoreLine) { scoreLine = document.createElement('p'); scoreLine.className = 'score-line'; quiz.appendChild(scoreLine); }
    const render = () => {
      scoreLine.innerHTML = answered === qs.length
        ? `<span class="score">${correct} / ${qs.length}</span> first-try correct. ` +
          (correct === qs.length ? 'Solid. Come back in 2–3 days and try again cold.' : 'Re-read the sections behind the misses, then retry tomorrow.')
        : `<span class="muted">${answered} of ${qs.length} answered</span>`;
    };
    qs.forEach((q) => {
      const answer = parseInt(q.dataset.answer, 10);
      const items = Array.from(q.querySelectorAll('.q-options > li'));
      items.forEach((li, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.innerHTML = `<span class="letter">${String.fromCharCode(65 + i)}</span><span>${li.innerHTML}</span>`;
        li.innerHTML = '';
        li.appendChild(btn);
        btn.addEventListener('click', () => {
          if (q.classList.contains('answered')) return;
          q.classList.add('answered');
          answered++;
          const right = i + 1 === answer;
          if (right) correct++;
          btn.classList.add(right ? 'correct' : 'wrong');
          items[answer - 1].querySelector('button').classList.add('correct');
          items.forEach((x) => (x.querySelector('button').disabled = true));
          render();
        });
      });
    });
    const reset = document.createElement('button');
    reset.type = 'button'; reset.textContent = 'Reset quiz'; reset.className = 'no-print';
    reset.addEventListener('click', () => {
      qs.forEach((q) => {
        q.classList.remove('answered');
        q.querySelectorAll('button').forEach((b) => { b.disabled = false; b.classList.remove('correct', 'wrong'); });
      });
      answered = 0; correct = 0; render();
    });
    quiz.appendChild(reset);
    render();
  }
  document.querySelectorAll('[data-quiz]').forEach(initQuiz);
})();
