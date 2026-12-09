
(function () {
  'use strict';
  var KEY = 'v3_fees', mem = null;
  var state = { paid: [], scholarship: 'Under review', receipts: {} };
  var fees = [
    { id: 'F1', name: 'Programme Fee - Installment 1', amount: 175000, date: 0 },
    { id: 'F2', name: 'Programme Fee - Installment 2', amount: 175000, date: 14 },
    { id: 'F3', name: 'Campus and Facilities Fee', amount: 25000, date: 35 },
    { id: 'F4', name: 'Library and Student Services', amount: 8500, date: 55 }
  ];
  var deadlines = [
    { name: 'Course Registration Form', type: 'Form', days: 5 },
    { name: 'Scholarship Document Submission', type: 'Scholarship', days: 12 },
    { name: 'Hostel Information Update', type: 'Form', days: 20 }
  ];
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function date(n) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return d;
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
    if (document.getElementById('v3-fees-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-fees-css';
    s.textContent =
      '.v3fees-card{padding:16px;margin:12px 0}' +
      '.v3fees-item{padding:12px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3fees-item:last-child{border:0}' +
      '.v3fees-item button{min-height:44px;margin-top:8px}' +
      '.v3fees-steps{display:flex;gap:5px;margin:14px 0}' +
      '.v3fees-step{height:7px;flex:1;border-radius:8px;background:var(--border-soft)}' +
      '.v3fees-step.on{background:var(--accent-bottle)}' +
      '.v3fees-chip{font-size:14px;white-space:nowrap}' +
      '.v3fees-red{color:var(--accent-cherry);font-weight:700}';
    document.head.appendChild(s);
  }
  function feeStatus(f) {
    if (state.paid.includes(f.id)) return 'Paid';
    var days = Math.ceil((date(f.date) - new Date()) / 86400000);
    return days <= 7 ? 'Due soon' : 'Upcoming';
  }
  function feeHtml() {
    return fees.map(function (f) {
      var status = feeStatus(f);
      var receipt = state.receipts[f.id];
      return '<div class="v3fees-item"><div class="rowline"><strong>' + esc(f.name) + '</strong><span class="pill ' + (status === 'Paid' ? 'on' : '') + '">' + status + '</span></div><div class="rowline"><span class="small muted">₹' + f.amount.toLocaleString('en-IN') + '</span><span class="small muted">' + date(f.date).toLocaleDateString('en-IN') + '</span></div>' +
        (receipt ? '<p class="small muted">Receipt: ' + esc(receipt) + '</p>' : '<button class="btn-primary" data-action="lab-fees-pay" data-id="' + f.id + '" style="width:100%" >Pay now</button>') + '</div>';
    }).join('');
  }
  function scholarshipHtml() {
    var steps = ['Application started', 'Documents submitted', 'Under review', 'Decision issued'];
    var index = steps.indexOf(state.scholarship);
    if (index < 0) index = 2;
    return '<div class="v3fees-steps">' + steps.map(function (s, i) {
      return '<span class="v3fees-step ' + (i <= index ? 'on' : '') + '"></span>';
    }).join('') + '</div><p><strong>' + esc(state.scholarship) + '</strong></p><p class="small muted">Track your scholarship application progress. Contact the student finance office for document queries.</p>';
  }
  function deadlineHtml() {
    var all = fees.filter(function (f) { return !state.paid.includes(f.id); }).map(function (f) {
      return { name: f.name, type: 'Fee', days: Math.ceil((date(f.date) - new Date()) / 86400000) };
    }).concat(deadlines);
    all.sort(function (a, b) { return a.days - b.days; });
    return all.map(function (d) {
      var label = d.days < 0 ? Math.abs(d.days) + ' days overdue' : d.days === 0 ? 'Due today' : d.days + ' days left';
      return '<div class="v3fees-item"><div class="rowline"><strong>' + esc(d.name) + '</strong><span class="tag">' + esc(d.type) + '</span></div><div class="rowline"><span class="small muted">' + date(d.days).toLocaleDateString('en-IN') + '</span><span class="v3fees-chip ' + (d.days < 0 ? 'v3fees-red' : 'muted') + '">' + label + '</span></div></div>';
    }).join('');
  }
  function render() {
    load(); css();
    return '<div class="v3fees-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Fees and Deadlines</h2><span class="pill on">Finance</span></div><p class="small muted">Manage programme payments and important dates.</p>' +
      '<section class="ed-card v3fees-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">Fee schedule</h3><span class="tag">' + state.paid.length + '/' + fees.length + ' paid</span></div>' + feeHtml() + '</section>' +
      '<section class="ed-card v3fees-card"><h3 style="font-family:var(--font-serif)">Scholarship tracker</h3>' + scholarshipHtml() + '</section>' +
      '<section class="ed-card v3fees-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">Upcoming deadlines</h3><span class="tag">' + (fees.filter(function (f) { return !state.paid.includes(f.id); }).length + deadlines.length) + ' items</span></div>' + deadlineHtml() + '</section></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-fees-pay') {
      var f = fees.find(function (x) { return x.id === el.dataset.id; });
      if (!f || state.paid.includes(f.id)) return true;
      state.paid.push(f.id);
      state.receipts[f.id] = 'FLM' + Date.now().toString().slice(-9);
      save();
      toast('Payment recorded', 'Receipt ' + state.receipts[f.id] + ' issued.');
      window.LabsRerender();
      return true;
    }
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.fees = {
    title: 'Fees and Deadlines',
    blurb: 'Track instalments, scholarships and important deadlines.',
    cat: 'money',
    render: render,
    handleAction: handleAction
  };
  load();
})();

