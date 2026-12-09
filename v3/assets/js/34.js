
(function () {
  'use strict';
  var STORE = 'v3_helpdesk', mem = null;
  var categories = ['Electrical', 'Plumbing', 'Wi-Fi', 'Cleaning', 'Furniture', 'Other'];
  var state = { tickets: [], category: 'Electrical', room: '', description: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ago(days, hours) {
    var d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(d.getHours() - (hours || 0));
    return d.toISOString();
  }
  function load() {
    try {
      var x = JSON.parse(localStorage.getItem(STORE));
      if (x) state = Object.assign(state, x);
      else state.tickets = [
        { id: 'HD1024', category: 'Wi-Fi', room: 'A-204', description: 'Intermittent connectivity near the study desk.', created: ago(1, 4), urgent: false, rating: 0 },
        { id: 'HD1025', category: 'Electrical', room: 'A-204', description: 'Desk lamp connection needs inspection.', created: ago(0, 2), urgent: true, rating: 0 }
      ];
    } catch (e) { if (mem) state = mem; }
    mem = state;
  }
  function save() {
    mem = state;
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }
  function toast(a, b) {
    if (typeof window.showToast === 'function') window.showToast(a, b);
  }
  function css() {
    if (document.getElementById('v3-helpdesk-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-helpdesk-css';
    s.textContent =
      '.v3help-card{padding:16px;margin:12px 0}' +
      '.v3help-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}' +
      '.v3help-chips button{min-height:44px}' +
      '.v3help-field{margin:12px 0}' +
      '.v3help-field label{display:block;margin-bottom:8px;font-weight:600}' +
      '.v3help-field input,.v3help-field textarea{width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font:inherit;font-size:14px}' +
      '.v3help-field textarea{min-height:90px}' +
      '.v3help-timeline{display:flex;gap:4px;margin:16px 0}' +
      '.v3help-step{flex:1;height:7px;border-radius:5px;background:var(--border-soft)}' +
      '.v3help-step.done{background:var(--accent-bottle)}' +
      '.v3help-stars{display:flex;gap:8px;margin-top:10px}' +
      '.v3help-stars button{min-width:44px;min-height:44px}' +
      '.v3help-ticket{border-bottom:1px solid var(--border-soft);padding:12px 0}' +
      '.v3help-ticket:last-child{border:0}';
    document.head.appendChild(s);
  }
  function status(t) {
    var hours = (Date.now() - new Date(t.created).getTime()) / 3600000;
    return hours < 1 ? 0 : hours < 4 ? 1 : hours < 24 ? 2 : 3;
  }
  function ticketHtml(t) {
    var steps = ['Raised', 'Assigned', 'In progress', 'Done'];
    var current = status(t);
    return '<div class="v3help-ticket"><div class="rowline"><strong>' +
      esc(t.category) + ' · ' + esc(t.id) + '</strong><span class="pill ' +
      (t.urgent ? 'on' : '') + '">' + (t.urgent ? 'Urgent' : steps[current]) +
      '</span></div><p class="small muted">' + esc(t.room) + ' · ' +
      esc(t.description) + '</p><div class="v3help-timeline">' +
      steps.map(function (s, i) {
        return '<div class="v3help-step ' + (i <= current ? 'done' : '') +
          '" title="' + s + '"></div>';
      }).join('') + '</div><div class="rowline small">' +
      steps.map(function (s, i) {
        return '<span style="flex:1;text-align:center;color:' +
          (i <= current ? 'var(--accent-bottle)' : 'var(--ink-muted)') +
          '">' + s + '</span>';
      }).join('') + '</div>' +
      (current === 3 ?
        '<div style="margin-top:12px"><strong>Rate the fix</strong><div class="v3help-stars">' +
        [1, 2, 3, 4, 5].map(function (n) {
          return '<button class="chip-btn ' + (t.rating >= n ? 'on' : '') +
            '" data-action="lab-helpdesk-rate" data-id="' + esc(t.id) +
            '" data-rating="' + n + '">' + n + '</button>';
        }).join('') + '</div>' +
        (t.rating ? '<p class="small muted">Your rating: ' + t.rating + ' out of 5</p>' : '') +
        '</div>' : '<p class="small muted">Status updates according to ticket age.</p>') +
      '</div>';
  }
  function render() {
    load(); css();
    return '<div class="v3help-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Hostel Helpdesk</h2><span class="pill on">Maintenance</span></div>' +
      '<p class="small muted">Report hostel issues and follow their resolution.</p>' +
      '<section class="ed-card v3help-card"><h3 style="font-family:var(--font-serif)">Raise a ticket</h3><div class="v3help-field"><label>Issue category</label><div class="v3help-chips">' +
      categories.map(function (c) {
        return '<button class="chip-btn ' + (state.category === c ? 'on' : '') +
          '" data-action="lab-helpdesk-category" data-category="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="v3help-field"><label for="v3help-room">Room number</label><input id="v3help-room" data-action="lab-helpdesk-room" maxlength="20" value="' + esc(state.room) + '" placeholder="e.g. A-204"></div>' +
      '<div class="v3help-field"><label for="v3help-description">Describe the issue</label><textarea id="v3help-description" data-action="lab-helpdesk-description" maxlength="500" placeholder="Tell us what needs attention">' + esc(state.description) + '</textarea></div>' +
      '<div class="rowline"><label><input type="checkbox" id="v3help-urgent" data-action="lab-helpdesk-urgent"> Mark as urgent</label><button class="btn-primary" data-action="lab-helpdesk-submit">Submit ticket</button></div></section>' +
      '<section class="ed-card v3help-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">My tickets</h3><span class="tag">' + state.tickets.length + ' total</span></div>' +
      (state.tickets.length ? state.tickets.slice().reverse().map(ticketHtml).join('') : '<p class="small muted">Your maintenance requests will appear here.</p>') +
      '</section></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-helpdesk-category') {
      state.category = el.dataset.category;
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-helpdesk-submit') {
      var room = document.getElementById('v3help-room');
      var desc = document.getElementById('v3help-description');
      var urgent = document.getElementById('v3help-urgent');
      if (!room || !room.value.trim() || !desc || !desc.value.trim()) {
        toast('Details required', 'Enter your room number and issue description.');
        return true;
      }
      state.tickets.push({
        id: 'HD' + (1026 + state.tickets.length),
        category: state.category,
        room: room.value.trim(),
        description: desc.value.trim(),
        created: new Date().toISOString(),
        urgent: !!urgent.checked,
        rating: 0
      });
      state.room = '';
      state.description = '';
      save();
      toast('Ticket raised', 'Your maintenance request has been recorded.');
      window.LabsRerender();
      return true;
    }
    if (act === 'lab-helpdesk-rate') {
      var t = state.tickets.find(function (x) { return x.id === el.dataset.id; });
      if (t && status(t) === 3) {
        t.rating = Number(el.dataset.rating);
        save();
        toast('Thank you', 'Your feedback has been recorded.');
        window.LabsRerender();
      }
      return true;
    }
    return false;
  }
  function handleInput(el) {
    if (el.dataset.action === 'lab-helpdesk-room') {
      state.room = el.value; save(); return true;
    }
    if (el.dataset.action === 'lab-helpdesk-description') {
      state.description = el.value; save(); return true;
    }
    if (el.dataset.action === 'lab-helpdesk-urgent') return true;
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.helpdesk = {
    title: 'Hostel Helpdesk',
    blurb: 'Raise maintenance requests and track resolutions.',
    cat: 'campus',
    render: render,
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

