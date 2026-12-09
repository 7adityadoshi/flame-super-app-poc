
(function () {
  'use strict';
  var KEY = 'v3_flash', mem = null;
  var decks = {
    Accounting: [
      ['What is the accounting equation?', 'Assets = Liabilities + Equity'],
      ['What is a debit?', 'An entry on the left side of an account'],
      ['What is depreciation?', 'Allocation of an asset cost over its useful life'],
      ['What is working capital?', 'Current Assets minus Current Liabilities'],
      ['What is gross profit?', 'Revenue minus Cost of Goods Sold'],
      ['What is a balance sheet?', 'A statement of assets, liabilities and equity']
    ],
    Statistics: [
      ['What is the mean?', 'The arithmetic average of observations'],
      ['What is the median?', 'The middle value in ordered data'],
      ['What is standard deviation?', 'A measure of dispersion around the mean'],
      ['What is a p-value?', 'The probability of results at least as extreme under the null hypothesis'],
      ['What is correlation?', 'A measure of association between two variables'],
      ['What is a confidence interval?', 'A range of plausible values for a population parameter']
    ],
    Marketing: [
      ['What are the 4 Ps?', 'Product, Price, Place and Promotion'],
      ['What is market segmentation?', 'Dividing a market into distinct customer groups'],
      ['What is positioning?', 'Creating a distinct place for a brand in customers minds'],
      ['What is customer lifetime value?', 'The predicted value of a customer relationship'],
      ['What is a conversion rate?', 'Conversions divided by total visitors, multiplied by 100'],
      ['What is brand equity?', 'The value created by brand recognition and associations']
    ]
  };
  var state = { deck: 'Accounting', index: 0, flipped: false, run: [], results: {}, mastery: {}, custom: {} };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function cards() { return decks[state.deck].concat(state.custom[state.deck] || []); }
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
    if (document.getElementById('v3-flash-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-flash-css';
    s.textContent =
      '.v3flash-card{padding:18px;margin:12px 0}' +
      '.v3flash-decks{display:flex;gap:8px;overflow-x:auto;margin:12px 0}' +
      '.v3flash-decks button{min-height:44px;white-space:nowrap}' +
      '.v3flash-study{min-height:190px;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;border:1px solid var(--border-soft);border-radius:14px;background:var(--bg-ivory);font-family:var(--font-serif);font-size:19px;cursor:pointer}' +
      '.v3flash-actions{display:flex;gap:8px;margin-top:12px}' +
      '.v3flash-actions button{flex:1;min-height:48px}' +
      '.v3flash-track{height:9px;background:var(--surf-mint);border-radius:8px;overflow:hidden;margin:12px 0}' +
      '.v3flash-fill{height:100%;background:var(--accent-bottle);transition:width .3s}' +
      '.v3flash-field{width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font-size:14px;margin:6px 0;min-height:46px}';
    document.head.appendChild(s);
  }
  function begin() {
    state.index = 0; state.flipped = false; state.run = [];
    save();
  }
  function summary() {
    var total = state.run.length, known = state.run.filter(function (x) { return x.known; }).length;
    var weak = state.run.filter(function (x) { return !x.known; });
    return '<section class="ed-card v3flash-card"><h3 style="font-family:var(--font-serif)">Study summary</h3><h2>' + (total ? Math.round(known / total * 100) : 0) + '% known</h2><p class="small muted">' + known + ' of ' + total + ' cards marked Knew it</p><div class="v3flash-track"><div class="v3flash-fill" style="width:' + (total ? known / total * 100 : 0) + '%"></div></div><strong>Cards to review</strong>' +
      (weak.length ? weak.map(function (x) { return '<p class="small">' + esc(x.q) + '</p>'; }).join('') : '<p class="small muted">Excellent work. All cards known.</p>') +
      '<button class="btn-primary" style="width:100%;margin-top:12px" data-action="lab-flash-restart">Study again</button></section>';
  }
  function render() {
    load(); css();
    var deckCards = cards(), total = deckCards.length;
    var done = state.run.length, finished = done >= total;
    var mastery = state.mastery[state.deck] || {};
    var known = Object.keys(mastery).filter(function (k) { return mastery[k]; }).length;
    return '<div class="v3flash-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Flashcards</h2><span class="pill on">Study mode</span></div><p class="small muted">Build knowledge through active recall.</p><div class="v3flash-decks">' +
      Object.keys(decks).map(function (d) { return '<button class="chip-btn ' + (state.deck === d ? 'on' : '') + '" data-action="lab-flash-deck" data-deck="' + d + '">' + d + '</button>'; }).join('') +
      '</div><section class="ed-card v3flash-card"><div class="rowline"><strong>' + esc(state.deck) + '</strong><span class="small muted">' + known + '/' + total + ' mastered</span></div>' +
      '<div class="v3flash-track"><div class="v3flash-fill" style="width:' + (done / total * 100) + '%"></div></div>' +
      (finished ? summary() : '<p class="small muted">Card ' + (state.index + 1) + ' of ' + total + '</p><div class="v3flash-study" data-action="lab-flash-flip">' + esc(state.flipped ? deckCards[state.index][1] : deckCards[state.index][0]) + '</div><p class="small muted" style="text-align:center">Tap the card to reveal the answer</p>' +
      (state.flipped ? '<div class="v3flash-actions"><button class="btn-secondary" data-action="lab-flash-again">Review again</button><button class="btn-primary" data-action="lab-flash-known">Knew it</button></div>' : '')) +
      '</section><section class="ed-card v3flash-card"><h3 style="font-family:var(--font-serif)">Add a card</h3><input class="v3flash-field" id="v3flash-q" maxlength="180" placeholder="Question"><textarea class="v3flash-field" id="v3flash-a" rows="3" maxlength="400" placeholder="Answer"></textarea><button class="btn-primary" style="width:100%;min-height:46px" data-action="lab-flash-add">Add to ' + esc(state.deck) + '</button></section></div>';
  }
  function record(known) {
    var q = cards()[state.index][0], mastery = state.mastery[state.deck] || {};
    state.run.push({ q: q, known: known });
    mastery[q] = known;
    state.mastery[state.deck] = mastery;
    state.index++; state.flipped = false;
    save(); window.LabsRerender();
  }
  function handleAction(act, el) {
    if (act === 'lab-flash-deck') {
      state.deck = el.dataset.deck; begin(); window.LabsRerender(); return true;
    }
    if (act === 'lab-flash-flip') {
      state.flipped = !state.flipped; window.LabsRerender(); return true;
    }
    if (act === 'lab-flash-known' || act === 'lab-flash-again') {
      record(act === 'lab-flash-known'); return true;
    }
    if (act === 'lab-flash-restart') {
      begin(); window.LabsRerender(); return true;
    }
    if (act === 'lab-flash-add') {
      var q = document.getElementById('v3flash-q').value.trim();
      var a = document.getElementById('v3flash-a').value.trim();
      if (!q || !a) { toast('Complete both fields', 'Add a question and answer.'); return true; }
      state.custom[state.deck] = state.custom[state.deck] || [];
      state.custom[state.deck].push([q, a]);
      begin(); save(); toast('Card added', 'Your new card is ready to study.');
      window.LabsRerender(); return true;
    }
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.flash = {
    title: 'Flashcards',
    blurb: 'Study Accounting, Statistics and Marketing with active recall.',
    cat: 'study',
    render: render,
    handleAction: handleAction
  };
  load();
})();

