
(function () {
  'use strict';
  var KEY = 'v3_budget', mem = null;
  var cats = ['Food', 'Travel', 'Study', 'Fun', 'Other'];
  var state = { budget: 12000, expenses: [], category: 'Food' };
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
    if (document.getElementById('v3-budget-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-budget-css';
    s.textContent =
      '.v3budget-card{padding:16px;margin:12px 0;min-width:0}' +
      '.v3budget-field{width:100%;box-sizing:border-box;min-height:46px;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font-size:14px;margin:6px 0}' +
      '.v3budget-chips{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}' +
      '.v3budget-chips button{min-height:44px}' +
      '.v3budget-bar{height:10px;background:var(--surf-mint);border-radius:10px;overflow:hidden;margin:12px 0}' +
      '.v3budget-fill{height:100%;background:var(--accent-bottle);transition:width .3s}' +
      '.v3budget-fill.warn{background:var(--accent-cherry)}' +
      '.v3budget-cat{margin:14px 0}' +
      '.v3budget-expense{padding:12px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3budget-expense:last-child{border:0}' +
      '.v3budget-expense button{min-height:44px;flex-shrink:0}' +
      '.v3budget-red{color:var(--accent-cherry);font-weight:700}';
    document.head.appendChild(s);
  }
  function total() {
    return state.expenses.reduce(function (n, e) { return n + e.amount; }, 0);
  }
  function monthExpenses() {
    var month = new Date().getMonth(), year = new Date().getFullYear();
    return state.expenses.filter(function (e) {
      var d = new Date(e.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });
  }
  function breakdown() {
    var list = monthExpenses(), spent = list.reduce(function (n, e) { return n + e.amount; }, 0);
    return cats.map(function (c) {
      var n = list.filter(function (e) { return e.category === c; }).reduce(function (a, e) { return a + e.amount; }, 0);
      return '<div class="v3budget-cat"><div class="rowline"><strong>' + c + '</strong><span class="small muted">₹' + n.toLocaleString('en-IN') + '</span></div><div class="v3budget-bar"><div class="v3budget-fill" style="width:' + (spent ? n / spent * 100 : 0) + '%"></div></div></div>';
    }).join('');
  }
  function render() {
    load(); css();
    var list = monthExpenses(), spent = list.reduce(function (n, e) { return n + e.amount; }, 0);
    var remaining = state.budget - spent, pct = state.budget > 0 ? spent / state.budget * 100 : 100;
    return '<div class="v3budget-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Budget Buddy</h2><span class="pill on">Monthly tracker</span></div><p class="small muted">' + new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) + '</p>' +
      '<section class="ed-card v3budget-card"><div class="rowline"><strong>Monthly budget</strong><strong>₹' + state.budget.toLocaleString('en-IN') + '</strong></div><input class="v3budget-field" type="number" min="1" max="10000000" value="' + state.budget + '" data-action="lab-budget-limit"><div class="rowline"><span class="small muted">Spent</span><strong>₹' + spent.toLocaleString('en-IN') + '</strong></div><div class="v3budget-bar"><div class="v3budget-fill ' + (pct >= 80 ? 'warn' : '') + '" style="width:' + Math.min(100, pct) + '%"></div></div><div class="rowline"><strong class="' + (remaining < 0 ? 'v3budget-red' : '') + '">₹' + remaining.toLocaleString('en-IN') + ' remaining</strong><span class="small muted">' + Math.round(pct) + '% used</span></div>' +
      (pct >= 80 ? '<p class="small v3budget-red">You have used at least 80% of your monthly budget.</p>' : '') + '</section>' +
      '<section class="ed-card v3budget-card"><h3 style="font-family:var(--font-serif)">Add expense</h3><label class="small" for="v3budget-amount">Amount in rupees</label><input id="v3budget-amount" class="v3budget-field" type="number" min="1" max="1000000" placeholder="Enter amount"><p class="small muted">Choose a category</p><div class="v3budget-chips">' + cats.map(function (c) { return '<button class="chip-btn ' + (state.category === c ? 'on' : '') + '" data-action="lab-budget-cat" data-cat="' + c + '">' + c + '</button>'; }).join('') + '</div><input id="v3budget-note" class="v3budget-field" maxlength="80" placeholder="Expense note (optional)"><button class="btn-primary" style="width:100%;min-height:48px" data-action="lab-budget-add">Save expense</button></section>' +
      '<section class="ed-card v3budget-card"><h3 style="font-family:var(--font-serif)">Category breakdown</h3>' + breakdown() + '</section>' +
      '<section class="ed-card v3budget-card"><h3 style="font-family:var(--font-serif)">Recent expenses</h3>' +
      (list.length ? list.slice().sort(function (a, b) { return b.date - a.date; }).slice(0, 8).map(function (e) {
        return '<div class="v3budget-expense"><div class="rowline"><strong>' + esc(e.category) + '</strong><strong>₹' + e.amount.toLocaleString('en-IN') + '</strong></div><div class="rowline"><span class="small muted">' + esc(e.note || 'No note') + ' · ' + new Date(e.date).toLocaleDateString('en-IN') + '</span><button class="btn-secondary" data-action="lab-budget-delete" data-id="' + esc(e.id) + '">Delete</button></div></div>';
      }).join('') : '<p class="small muted">No expenses recorded this month.</p>') + '</section></div>';
  }
  function handleInput(el) {
    if (el.dataset.action !== 'lab-budget-limit') return false;
    var n = Number(el.value);
    if (Number.isFinite(n) && n > 0 && n <= 10000000) {
      state.budget = Math.round(n); save();
      var card = el.closest('.v3budget-card');
      if (card) {
        var spent = monthExpenses().reduce(function (a, e) { return a + e.amount; }, 0);
        var rem = state.budget - spent, pct = spent / state.budget * 100;
        card.querySelector('.rowline strong').textContent = '₹' + state.budget.toLocaleString('en-IN');
        card.querySelector('.v3budget-bar + .rowline strong').textContent = '₹' + rem.toLocaleString('en-IN') + ' remaining';
      }
    }
    return true;
  }
  function handleAction(act, el) {
    if (act === 'lab-budget-cat') {
      state.category = el.dataset.cat;
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-budget-add') {
      var amount = Number(document.getElementById('v3budget-amount').value);
      var note = document.getElementById('v3budget-note').value.trim();
      if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
        toast('Invalid amount', 'Enter an amount between ₹1 and ₹10,00,000.'); return true;
      }
      state.expenses.push({ id: 'EX' + Date.now(), amount: Math.round(amount), category: state.category, note: note, date: Date.now() });
      save(); toast('Expense saved', '₹' + Math.round(amount).toLocaleString('en-IN') + ' added.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-budget-delete') {
      state.expenses = state.expenses.filter(function (e) { return e.id !== el.dataset.id; });
      save(); toast('Expense deleted', 'Your budget has been updated.');
      window.LabsRerender(); return true;
    }
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.budget = {
    title: 'Budget Buddy',
    blurb: 'Track monthly spending, expenses and category totals.',
    cat: 'money',
    render: render,
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

