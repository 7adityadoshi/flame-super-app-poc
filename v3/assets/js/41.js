
(function () {
  'use strict';
  var KEY = 'v3_library', mem = null;
  var state = { borrowed: [], reserved: [], query: '' };
  var books = [
    { id: 'B01', title: 'Atomic Habits', author: 'James Clear' },
    { id: 'B02', title: 'Deep Work', author: 'Cal Newport' },
    { id: 'B03', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman' },
    { id: 'B04', title: 'The Psychology of Money', author: 'Morgan Housel' },
    { id: 'B05', title: 'The Lean Startup', author: 'Eric Ries' },
    { id: 'B06', title: 'Good Strategy Bad Strategy', author: 'Richard Rumelt' },
    { id: 'B07', title: 'Principles of Marketing', author: 'Philip Kotler' },
    { id: 'B08', title: 'Blue Ocean Strategy', author: 'W. Chan Kim' },
    { id: 'B09', title: 'Start With Why', author: 'Simon Sinek' },
    { id: 'B10', title: 'The Intelligent Investor', author: 'Benjamin Graham' },
    { id: 'B11', title: 'Sapiens', author: 'Yuval Noah Harari' },
    { id: 'B12', title: 'Outliers', author: 'Malcolm Gladwell' },
    { id: 'B13', title: 'Zero to One', author: 'Peter Thiel' },
    { id: 'B14', title: 'The Personal MBA', author: 'Josh Kaufman' },
    { id: 'B15', title: 'The Art of Thinking Clearly', author: 'Rolf Dobelli' },
    { id: 'B16', title: 'Measure What Matters', author: 'John Doerr' }
  ];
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
    if (document.getElementById('v3-library-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-library-css';
    s.textContent =
      '.v3library-card{padding:16px;margin:12px 0}' +
      '.v3library-search{width:100%;box-sizing:border-box;padding:12px;min-height:46px;border:1px solid var(--border-soft);border-radius:10px;font-size:14px}' +
      '.v3library-book{padding:12px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3library-book:last-child{border:0}' +
      '.v3library-book button{min-height:44px}' +
      '.v3library-actions{display:flex;gap:8px;margin-top:10px}' +
      '.v3library-actions button{flex:1}' +
      '.v3library-overdue{color:var(--accent-cherry);font-weight:700}' +
      '.v3library-muted{font-size:14px;color:var(--ink-secondary)}';
    document.head.appendChild(s);
  }
  function borrowed(id) {
    return state.borrowed.find(function (b) { return b.id === id; });
  }
  function reserved(id) {
    return state.reserved.indexOf(id) !== -1;
  }
  function dueInfo(b) {
    var days = Math.ceil((new Date(b.due) - new Date()) / 86400000);
    return { days: days, fee: Math.max(0, -days) * 2 };
  }
  function catalogue() {
    return books.filter(function (b) {
      return (b.title + ' ' + b.author).toLowerCase().includes(state.query.toLowerCase());
    }).map(function (b) {
      var loan = borrowed(b.id), reserve = reserved(b.id);
      return '<div class="v3library-book"><div class="rowline"><strong>' + esc(b.title) + '</strong><span class="pill ' + (!loan && !reserve ? 'on' : '') + '">' + (loan ? 'Borrowed' : reserve ? 'Reserved' : 'Available') + '</span></div><p class="v3library-muted">' + esc(b.author) + '</p>' +
        (!loan ? '<div class="v3library-actions"><button class="btn-primary" data-action="lab-library-borrow" data-id="' + b.id + '" ' + (reserve || state.borrowed.length >= 3 ? 'disabled' : '') + '>Borrow</button><button class="btn-secondary" data-action="lab-library-reserve" data-id="' + b.id + '" ' + (reserve ? 'disabled' : '') + '>' + (reserve ? 'Reserved' : 'Reserve') + '</button></div>' : '') + '</div>';
    }).join('') || '<p class="small muted">No matching books found.</p>';
  }
  function myBooks() {
    return state.borrowed.length ? state.borrowed.map(function (b) {
      var book = books.find(function (x) { return x.id === b.id; });
      var info = dueInfo(b);
      return '<div class="v3library-book"><strong>' + esc(book ? book.title : b.id) + '</strong><p class="v3library-muted">Due: ' + new Date(b.due).toLocaleDateString('en-IN') + '</p><p class="' + (info.days < 0 ? 'v3library-overdue' : 'v3library-muted') + '">' +
        (info.days < 0 ? 'Overdue by ' + Math.abs(info.days) + ' days' : info.days === 0 ? 'Due today' : info.days + ' days left') + '</p><p class="v3library-muted">Estimated late fee: ₹' + info.fee + '</p><button class="btn-secondary" data-action="lab-library-renew" data-id="' + b.id + '" ' + (b.renewed ? 'disabled' : '') + '>' + (b.renewed ? 'Already renewed' : 'Renew for 14 days') + '</button></div>';
    }).join('') : '<p class="small muted">You have no borrowed books.</p>';
  }
  function render() {
    load(); css();
    return '<div class="v3library-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Library Desk</h2><span class="pill on">Catalogue</span></div><p class="small muted">Find books, reserve titles and manage loans.</p><section class="ed-card v3library-card"><div class="rowline"><strong>My books</strong><span class="tag">' + state.borrowed.length + '/3 borrowed</span></div><div>' + myBooks() + '</div></section><section class="ed-card v3library-card"><h3 style="font-family:var(--font-serif)">Book catalogue</h3><input class="v3library-search" placeholder="Search title or author" value="' + esc(state.query) + '" data-action="lab-library-search"><div id="v3library-catalogue">' + catalogue() + '</div></section><p class="small muted">Loan period: 14 days. Late fees: ₹2 per overdue day.</p></div>';
  }
  function handleAction(act, el) {
    var id = el.dataset.id;
    if (act === 'lab-library-borrow') {
      if (state.borrowed.length >= 3 || borrowed(id) || reserved(id)) {
        toast('Cannot borrow book', 'Check your active loans or reservation.');
        return true;
      }
      var due = new Date();
      due.setDate(due.getDate() + 14);
      state.borrowed.push({ id: id, due: due.toISOString(), renewed: false });
      save(); toast('Book borrowed', 'Your due date is ' + due.toLocaleDateString('en-IN'));
      window.LabsRerender(); return true;
    }
    if (act === 'lab-library-reserve') {
      if (!books.some(function (b) { return b.id === id; }) || borrowed(id) || reserved(id)) return true;
      state.reserved.push(id); save();
      toast('Book reserved', 'The title has been added to your reservations.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-library-renew') {
      var b = borrowed(id);
      if (!b || b.renewed) return true;
      var due = new Date(Math.max(Date.now(), new Date(b.due).getTime()));
      due.setDate(due.getDate() + 14);
      b.due = due.toISOString(); b.renewed = true;
      save(); toast('Loan renewed', 'Your new due date is ' + due.toLocaleDateString('en-IN'));
      window.LabsRerender(); return true;
    }
    return false;
  }
  function handleInput(el) {
    if (el.dataset.action !== 'lab-library-search') return false;
    state.query = el.value; save();
    var node = document.getElementById('v3library-catalogue');
    if (node) node.innerHTML = catalogue();
    return true;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.library = {
    title: 'Library Desk',
    blurb: 'Search books, manage loans and track due dates.',
    cat: 'study',
    render: render,
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

