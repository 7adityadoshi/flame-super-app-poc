
(function () {
  'use strict';
  var STORE = 'v3_focus', mem = null, timer = null, running = false;
  var remaining = 1500;
  var state = { tasks: [], selected: 25, history: {}, streak: 0, day: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load() {
    try { var x = JSON.parse(localStorage.getItem(STORE)); if (x) state = Object.assign(state, x); }
    catch (e) { if (mem) state = mem; }
    mem = state;
  }
  function save() {
    mem = state;
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function toast(a, b) {
    if (typeof window.showToast === 'function') window.showToast(a, b);
  }
  function css() {
    if (document.getElementById('v3-focus-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-focus-css';
    s.textContent = '.v3focus-hero{background:var(--surf-mint);border-radius:18px;padding:24px 16px;text-align:center;margin-top:16px}.v3focus-time{font-size:54px;font-weight:800;font-variant-numeric:tabular-nums;margin:18px 0}.v3focus-modes{display:flex;gap:8px;margin:16px 0}.v3focus-modes button{flex:1;min-height:44px}.v3focus-actions{display:flex;gap:8px}.v3focus-actions button{flex:1;min-height:48px}.v3focus-section{padding:16px;margin-top:16px}.v3focus-task{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid var(--border-soft)}.v3focus-task span{flex:1;overflow-wrap:anywhere}.v3focus-task.done span{text-decoration:line-through;color:var(--ink-muted)}.v3focus-task button{min-height:44px}.v3focus-add{display:flex;gap:8px;margin-top:12px}.v3focus-add input{min-width:0;flex:1;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font-size:14px}.v3focus-chart{width:100%;height:105px}';
    document.head.appendChild(s);
  }
  function fmt(n) {
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  function chart() {
    var days = [], now = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now); d.setDate(d.getDate() - i);
      days.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), label: d.toLocaleDateString('en-IN', { weekday: 'narrow' }) });
    }
    var max = Math.max(60, ...days.map(function (d) { return state.history[d.key] || 0; }));
    return '<svg class="v3focus-chart" viewBox="0 0 320 110" role="img" aria-label="Focused minutes over seven days">' +
      days.map(function (d, i) {
        var h = Math.max(2, (state.history[d.key] || 0) / max * 65);
        return '<rect x="' + (12 + i * 44) + '" y="' + (75 - h) + '" width="25" height="' + h + '" rx="5" fill="#165B49"/><text x="' + (24 + i * 44) + '" y="96" text-anchor="middle" font-size="11" fill="#57534E">' + esc(d.label) + '</text>';
      }).join('') + '</svg>';
  }
  function render() {
    load(); css();
    var tasks = state.tasks.map(function (t) {
      return '<div class="v3focus-task ' + (t.done ? 'done' : '') + '"><button class="chip-btn ' + (t.done ? 'on' : '') + '" data-action="lab-focus-tick" data-id="' + esc(t.id) + '">' + (t.done ? 'Done' : 'Tick') + '</button><span>' + esc(t.name) + '</span><button class="btn-secondary" data-action="lab-focus-delete" data-id="' + esc(t.id) + '">Delete</button></div>';
    }).join('');
    return '<div class="v3focus-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Focus Timer</h2><span class="pill on">Study mode</span></div>' +
      '<section class="v3focus-hero"><div class="small muted">Make room for deep work</div><div id="v3focus-clock" class="v3focus-time">' + fmt(remaining) + '</div><div class="small">Build a focused study session</div>' +
      '<div class="v3focus-modes">' + [25, 45, 60].map(function (n) { return '<button class="chip-btn ' + (state.selected === n ? 'on' : '') + '" data-action="lab-focus-mode" data-min="' + n + '" ' + (running ? 'disabled' : '') + '>' + n + ' min</button>'; }).join('') + '</div>' +
      '<div class="v3focus-actions"><button class="btn-primary" data-action="lab-focus-start">' + (running ? 'Running' : 'Start') + '</button><button class="btn-secondary" data-action="lab-focus-pause">' + (running ? 'Pause' : 'Resume') + '</button><button class="btn-secondary" data-action="lab-focus-reset">Reset</button></div></section>' +
      '<section class="ed-card v3focus-section"><div class="rowline"><h3>My tasks</h3><span class="tag">' + state.tasks.filter(function (t) { return !t.done; }).length + ' remaining</span></div>' +
      (tasks || '<p class="small muted">Add a task to get started.</p>') +
      '<div class="v3focus-add"><input id="v3focus-new" data-action="lab-focus-input" maxlength="100" placeholder="What needs your attention?"><button class="btn-primary" data-action="lab-focus-add">Add</button></div></section>' +
      '<section class="ed-card v3focus-section"><h3>Today</h3><div style="font-size:28px;font-weight:800">' + (state.history[today()] || 0) + ' min</div><p class="small muted">Focused minutes completed today</p></section>' +
      '<section class="ed-card v3focus-section"><div class="rowline"><h3>Last 7 days</h3><span class="tag">Streak: ' + state.streak + ' days</span></div>' + chart() + '</section></div>';
  }
  function stop() { if (timer) clearInterval(timer); timer = null; running = false; }
  function finish() {
    stop(); remaining = 0;
    var k = today(), yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    var y = yesterday.getFullYear() + '-' + String(yesterday.getMonth() + 1).padStart(2, '0') + '-' + String(yesterday.getDate()).padStart(2, '0');
    state.history[k] = (state.history[k] || 0) + state.selected;
    state.streak = state.day === y ? state.streak + 1 : (state.day === k ? state.streak : 1);
    state.day = k; save(); toast('Focus complete', 'Take a five minute break.');
    window.LabsRerender();
  }
  function start() {
    if (running || remaining <= 0) return;
    running = true;
    timer = setInterval(function () {
      remaining = Math.max(0, remaining - 1);
      var node = document.getElementById('v3focus-clock');
      if (!node) { stop(); return; }
      node.textContent = fmt(remaining);
      if (!remaining) finish();
    }, 1000);
  }
  function handleAction(act, el) {
    if (act.indexOf('lab-focus-') !== 0) return false;
    if (act === 'lab-focus-mode' && !running) {
      state.selected = Number(el.dataset.min); remaining = state.selected * 60;
    } else if (act === 'lab-focus-start') {
      start(); window.LabsRerender(); return true;
    } else if (act === 'lab-focus-pause') {
      if (running) stop(); else start();
    } else if (act === 'lab-focus-reset') {
      stop(); remaining = state.selected * 60;
    } else if (act === 'lab-focus-add') {
      var input = document.getElementById('v3focus-new'), name = input ? input.value.trim() : '';
      if (!name) return true;
      state.tasks.push({ id: String(Date.now()), name: name, done: false });
      toast('Task added', name);
    } else if (act === 'lab-focus-tick') {
      var t = state.tasks.find(function (x) { return x.id === el.dataset.id; });
      if (t) t.done = !t.done;
    } else if (act === 'lab-focus-delete') {
      state.tasks = state.tasks.filter(function (x) { return x.id !== el.dataset.id; });
    } else return false;
    save(); window.LabsRerender(); return true;
  }
  function handleInput(el) { return el.dataset.action === 'lab-focus-input'; }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.focus = {
    title: 'Focus Timer',
    blurb: 'Build focused study sessions and track your progress.',
    cat: 'study',
    render: render,
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

