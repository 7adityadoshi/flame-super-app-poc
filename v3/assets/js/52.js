
(function () {
  'use strict';
  var KEY = 'v3_quiz', mem = null;
  var pool = [
    ['What does EBITDA measure?', ['Operating performance before interest, tax, depreciation and amortisation', 'Net cash balance', 'Shareholder equity', 'Gross sales'], 0, 'EBITDA helps compare operating performance before financing and certain accounting costs.'],
    ['What is the current ratio?', ['Current assets divided by current liabilities', 'Revenue divided by assets', 'Debt divided by equity', 'Profit divided by sales'], 0, 'The current ratio measures short-term liquidity.'],
    ['What is a balance sheet?', ['A record of cash sales', 'A snapshot of assets, liabilities and equity', 'A marketing plan', 'A forecast of demand'], 1, 'It shows a company financial position at a particular date.'],
    ['What is market segmentation?', ['Setting product prices', 'Dividing customers into meaningful groups', 'Increasing production', 'Measuring profit'], 1, 'Segmentation groups customers with similar needs or characteristics.'],
    ['Which are the 4 Ps of marketing?', ['People, Process, Profit, Planning', 'Product, Price, Place, Promotion', 'Position, Purpose, Plan, Performance', 'Product, People, Profit, Place'], 1, 'The marketing mix consists of Product, Price, Place and Promotion.'],
    ['What is customer retention?', ['Acquiring new customers', 'Keeping existing customers over time', 'Reducing product quality', 'Increasing advertising spend'], 1, 'Retention measures how effectively a business maintains customer relationships.'],
    ['What does the median represent?', ['The most frequent value', 'The middle value in ordered data', 'The arithmetic average', 'The largest observation'], 1, 'The median divides ordered observations into two equal halves.'],
    ['What does standard deviation measure?', ['Data dispersion', 'Market share', 'Total revenue', 'Sample size'], 0, 'Standard deviation measures how spread out observations are around their mean.'],
    ['What is a null hypothesis?', ['A confirmed result', 'A default claim tested using evidence', 'A guaranteed prediction', 'A sample average'], 1, 'Statistical tests evaluate evidence against a null hypothesis.'],
    ['What does a p-value help assess?', ['Company valuation', 'Evidence against a null hypothesis', 'Annual revenue', 'Customer satisfaction'], 1, 'A smaller p-value indicates greater incompatibility with the null hypothesis.'],
    ['FLAME University is located in which city?', ['Mumbai', 'Pune', 'Bengaluru', 'Delhi'], 1, 'FLAME University is located in Pune, Maharashtra.'],
    ['What does MBA stand for?', ['Master of Business Administration', 'Management of Business Analytics', 'Master of Banking Accounts', 'Management and Business Assessment'], 0, 'MBA stands for Master of Business Administration.'],
    ['What is a case study primarily used for?', ['Memorising definitions', 'Applying concepts to a practical situation', 'Avoiding analysis', 'Recording attendance'], 1, 'Case studies develop analytical and decision-making skills.'],
    ['What is working capital?', ['Current assets minus current liabilities', 'Total assets plus equity', 'Revenue minus expenses', 'Cash minus inventory'], 0, 'Working capital indicates resources available for day-to-day operations.'],
    ['What is opportunity cost?', ['The original purchase price', 'The value of the next best alternative given up', 'Total accounting profit', 'A fixed operating expense'], 1, 'Opportunity cost captures the benefit sacrificed by choosing an alternative.']
  ];
  var state = { history: {}, streak: 0, best: 0, lastDay: '' };
  var today = new Date();
  var day = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  var seed = Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(today.getFullYear(), 0, 0)) / 86400000);
  var questions = pool.map(function (_, i) { return (i + seed * 7) % pool.length; });
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load() {
    try {
      var x = JSON.parse(localStorage.getItem(KEY));
      if (x) state = Object.assign(state, x);
    } catch (e) { if (mem) state = mem; }
    mem = state;
  }
  function save() {
    mem = state;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function toast(a, b) {
    if (typeof window.showToast === 'function') window.showToast(a, b);
  }
  function css() {
    if (document.getElementById('v3-quiz-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-quiz-css';
    s.textContent =
      '.v3quiz-card{padding:16px;margin:12px 0;min-width:0}' +
      '.v3quiz-option{display:block;width:100%;min-height:48px;text-align:left;padding:12px;margin:8px 0;white-space:normal;overflow-wrap:anywhere;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px}' +
      '.v3quiz-option.correct{background:var(--surf-mint);border-color:var(--accent-bottle)}' +
      '.v3quiz-option.wrong{background:var(--surf-blush);border-color:var(--accent-cherry)}' +
      '.v3quiz-track{height:8px;border-radius:8px;background:var(--surf-mint);overflow:hidden;margin:12px 0}' +
      '.v3quiz-fill{height:100%;background:var(--accent-bottle);transition:width .3s}' +
      '.v3quiz-feedback{padding:12px;border-radius:10px;margin-top:12px;background:var(--surf-mint);font-size:14px}' +
      '.v3quiz-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
      '.v3quiz-stat{padding:12px;background:var(--bg-app);border-radius:10px;min-width:0}';
    document.head.appendChild(s);
  }
  function result() { return state.history[day]; }
  function render() {
    load(); css();
    var h = result();
    var answered = h ? h.answers.length : 0;
    var score = h ? h.score : 0;
    var complete = h && answered === 5;
    var html = '<div class="v3quiz-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Daily Quiz</h2><span class="pill on">5 questions</span></div><p class="small muted">A fresh daily challenge in business and campus knowledge.</p>';
    html += '<section class="ed-card v3quiz-card"><div class="v3quiz-stats"><div class="v3quiz-stat"><span class="small muted">Current streak</span><h2>' + state.streak + ' days</h2></div><div class="v3quiz-stat"><span class="small muted">Best score</span><h2>' + state.best + '/5</h2></div></div></section>';
    if (complete) {
      html += '<section class="ed-card v3quiz-card"><h2 style="font-family:var(--font-serif)">Quiz complete</h2><h1>' + score + '/5</h1><p>' + Math.round(score / 5 * 100) + '% correct</p><p class="small muted">You have completed today\'s quiz. Your next challenge arrives tomorrow.</p></section>';
    } else {
      html += '<section class="ed-card v3quiz-card"><div class="rowline"><strong>Question ' + (answered + 1) + ' of 5</strong><span class="small muted">' + score + ' correct</span></div><div class="v3quiz-track"><div class="v3quiz-fill" style="width:' + (answered / 5 * 100) + '%"></div></div>';
      var q = pool[questions[answered]];
      html += '<h3 style="font-family:var(--font-serif);margin:18px 0">' + esc(q[0]) + '</h3>';
      if (!h || answered === 0 || !h.answers[answered - 1] || h.answers.length === answered) {
        var previous = h && h.feedback;
        if (previous) html += '<div class="v3quiz-feedback"><strong>' + (previous.correct ? 'Correct' : 'Not quite') + '</strong><p>' + esc(previous.explanation) + '</p></div>';
        html += q[1].map(function (option, i) {
          return '<button class="v3quiz-option" data-action="lab-quiz-answer" data-answer="' + i + '">' + String.fromCharCode(65 + i) + '. ' + esc(option) + '</button>';
        }).join('');
      }
      html += '</section>';
    }
    return html + '</div>';
  }
  function handleAction(act, el) {
    if (act !== 'lab-quiz-answer') return false;
    load();
    if (state.history[day] && state.history[day].answers.length >= 5) return true;
    var h = state.history[day] || { answers: [], score: 0, feedback: null };
    var index = h.answers.length;
    if (index >= 5) return true;
    var q = pool[questions[index]], answer = Number(el.dataset.answer);
    if (!Number.isInteger(answer) || answer < 0 || answer > 3) return true;
    var correct = answer === q[2];
    h.answers.push({ answer: answer, correct: correct });
    if (correct) h.score++;
    h.feedback = { correct: correct, explanation: q[3] };
    state.history[day] = h;
    if (h.answers.length === 5) {
      state.best = Math.max(state.best, h.score);
      if (state.lastDay !== day) {
        var yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        var y = yesterday.getFullYear() + '-' + String(yesterday.getMonth() + 1).padStart(2, '0') + '-' + String(yesterday.getDate()).padStart(2, '0');
        state.streak = state.lastDay === y ? state.streak + 1 : 1;
        state.lastDay = day;
      }
      toast('Quiz completed', 'Your score: ' + h.score + ' out of 5.');
    }
    save();
    window.LabsRerender();
    return true;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.quiz = {
    title: 'Daily Quiz',
    blurb: 'Five daily questions covering business and campus knowledge.',
    cat: 'study',
    render: render,
    handleAction: handleAction
  };
  load();
})();

