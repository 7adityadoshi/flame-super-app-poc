
(function () {
  'use strict';
  var KEY = 'v3_print', mem = null;
  var state = { jobs: [], point: 'Library', pages: 1, copies: 1, colour: 'BW', sides: 'Single' };
  var points = ['Library', 'Block A', 'Block B'];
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
    if (document.getElementById('v3-print-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-print-css';
    s.textContent =
      '.v3print-card{padding:16px;margin:12px 0;min-width:0;box-sizing:border-box}' +
      '.v3print-field{width:100%;box-sizing:border-box;min-height:46px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;font-size:14px;background:var(--bg-ivory)}' +
      '.v3print-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}' +
      '.v3print-grid button{width:100%;min-width:0;min-height:46px;white-space:normal;overflow-wrap:anywhere}' +
      '.v3print-label{font-size:14px;color:var(--ink-secondary);display:block;margin-bottom:6px}' +
      '.v3print-job{padding:14px 0;border-bottom:1px solid var(--border-soft);min-width:0}' +
      '.v3print-job:last-child{border:0}' +
      '.v3print-job button{min-height:44px;flex-shrink:0}' +
      '.v3print-code{font-size:20px;font-weight:700;letter-spacing:3px;color:var(--accent-bottle)}' +
      '.v3print-summary{background:var(--surf-mint);padding:14px;border-radius:10px;margin:12px 0}' +
      '.v3print-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0}' +
      '.v3print-row>*{min-width:0}';
    document.head.appendChild(s);
  }
  function cost() {
    return state.pages * state.copies * (state.colour === 'Colour' ? 8 : 2);
  }
  function wait() {
    return 5 + Math.ceil(state.pages * state.copies / 10) * 2;
  }
  function render() {
    load(); css();
    return '<div class="v3print-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Print Queue</h2><span class="pill on">Campus printing</span></div><p class="small muted">Prepare documents and collect them using your release code.</p>' +
      '<section class="ed-card v3print-card"><h3 style="font-family:var(--font-serif)">New print job</h3>' +
      '<label class="v3print-label" for="v3print-point">Print point</label><select id="v3print-point" class="v3print-field" data-action="lab-print-point">' + points.map(function (p) { return '<option ' + (state.point === p ? 'selected' : '') + '>' + p + '</option>'; }).join('') + '</select>' +
      '<div class="v3print-grid"><div><label class="v3print-label" for="v3print-pages">Pages (1 to 100)</label><input id="v3print-pages" class="v3print-field" type="number" min="1" max="100" value="' + state.pages + '" data-action="lab-print-pages"></div><div><label class="v3print-label" for="v3print-copies">Copies (1 to 20)</label><input id="v3print-copies" class="v3print-field" type="number" min="1" max="20" value="' + state.copies + '" data-action="lab-print-copies"></div></div>' +
      '<label class="v3print-label">Print colour</label><div class="v3print-grid"><button class="chip-btn ' + (state.colour === 'BW' ? 'on' : '') + '" data-action="lab-print-colour" data-value="BW">Black and white</button><button class="chip-btn ' + (state.colour === 'Colour' ? 'on' : '') + '" data-action="lab-print-colour" data-value="Colour">Colour</button></div>' +
      '<label class="v3print-label">Page sides</label><div class="v3print-grid"><button class="chip-btn ' + (state.sides === 'Single' ? 'on' : '') + '" data-action="lab-print-sides" data-value="Single">Single sided</button><button class="chip-btn ' + (state.sides === 'Double' ? 'on' : '') + '" data-action="lab-print-sides" data-value="Double">Double sided</button></div>' +
      '<div class="v3print-summary"><div class="v3print-row"><span>Estimated cost</span><strong>₹' + cost() + '</strong></div><div class="v3print-row" style="margin-top:8px"><span class="small">Estimated waiting time</span><strong>' + wait() + ' min</strong></div><p class="small muted">Based on ' + state.pages + ' pages and ' + state.copies + ' copies.</p></div>' +
      '<button class="btn-primary" style="width:100%;min-height:48px" data-action="lab-print-submit">Submit print job</button></section>' +
      '<section class="ed-card v3print-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">My print jobs</h3><span class="tag">' + state.jobs.filter(function (j) { return j.status !== 'Cancelled'; }).length + ' active</span></div>' +
      (state.jobs.length ? state.jobs.slice().reverse().map(function (j) {
        return '<div class="v3print-job"><div class="v3print-row"><strong>' + esc(j.point) + '</strong><span class="pill ' + (j.status === 'Ready to collect' ? 'on' : '') + '">' + esc(j.status) + '</span></div><p class="small muted">' + j.pages + ' pages · ' + j.copies + ' copies · ' + esc(j.colour) + ' · ' + esc(j.sides) + '</p><div class="v3print-row"><div><span class="small muted">Release code</span><div class="v3print-code">' + esc(j.code) + '</div></div><strong>₹' + j.cost + '</strong></div>' +
          (j.status === 'Queued' ? '<button class="btn-secondary" style="margin-top:8px" data-action="lab-print-cancel" data-id="' + esc(j.id) + '">Cancel job</button>' : '') + '</div>';
      }).join('') : '<p class="small muted">No print jobs yet. Your submitted jobs will appear here.</p>') +
      '</section></div>';
  }
  function handleInput(el) {
    var a = el.dataset.action, n = Number(el.value);
    if (a === 'lab-print-pages' || a === 'lab-print-copies') {
      if (!Number.isInteger(n)) return true;
      if (a === 'lab-print-pages') state.pages = Math.max(1, Math.min(100, n));
      else state.copies = Math.max(1, Math.min(20, n));
      save();
      var node = el.closest('.v3print-card');
      if (node) {
        var summary = node.querySelector('.v3print-summary');
        if (summary) summary.innerHTML = '<div class="v3print-row"><span>Estimated cost</span><strong>₹' + cost() + '</strong></div><div class="v3print-row" style="margin-top:8px"><span class="small">Estimated waiting time</span><strong>' + wait() + ' min</strong></div><p class="small muted">Based on ' + state.pages + ' pages and ' + state.copies + ' copies.</p>';
      }
      return true;
    }
    if (a === 'lab-print-point') { state.point = el.value; save(); return true; }
    return false;
  }
  function handleAction(act, el) {
    var value = el.dataset.value;
    if (act === 'lab-print-colour') { state.colour = value; save(); window.LabsRerender(); return true; }
    if (act === 'lab-print-sides') { state.sides = value; save(); window.LabsRerender(); return true; }
    if (act === 'lab-print-submit') {
      var code = String(Math.floor(1000 + Math.random() * 9000));
      state.jobs.push({
        id: 'PR' + Date.now(), code: code, point: state.point,
        pages: state.pages, copies: state.copies,
        colour: state.colour, sides: state.sides,
        cost: cost(), status: 'Queued', created: Date.now()
      });
      save(); toast('Print job submitted', 'Release code: ' + code);
      window.LabsRerender(); return true;
    }
    if (act === 'lab-print-cancel') {
      var job = state.jobs.find(function (j) { return j.id === el.dataset.id; });
      if (job && job.status === 'Queued') {
        job.status = 'Cancelled'; save();
        toast('Job cancelled', 'Your print job has been cancelled.');
        window.LabsRerender();
      }
      return true;
    }
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.print = {
    title: 'Print Queue',
    blurb: 'Submit print jobs and collect documents around campus.',
    cat: 'campus',
    render: render,
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

