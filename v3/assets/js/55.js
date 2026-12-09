
(function () {
  'use strict';
  var STORE = 'v3_shuttle', mem = null, progressTimer = null;
  var state = { reminders: {}, tracked: null, reminderLead: 10 };
  var routes = [
    { id: 'gate', name: 'Main Gate to Academic Block', stops: ['Main Gate', 'Library Junction', 'Academic Block'], times: ['07:30','08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','14:00','15:00','16:00','17:00','18:00'], seats: 12, duration: 12 },
    { id: 'hostel', name: 'Hostels to Library', stops: ['Hostels', 'Mess Junction', 'Library'], times: ['07:45','08:15','08:45','09:15','09:45','10:15','10:45','11:15','12:15','13:15','14:15','15:15','16:15','17:15','18:15'], seats: 8, duration: 9 },
    { id: 'viman', name: 'Campus to Viman Nagar', stops: ['Campus', 'Airport Road', 'Viman Nagar'], times: ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'], seats: 6, duration: 28 },
    { id: 'station', name: 'Campus to Pune Station', stops: ['Campus', 'University Circle', 'Pune Station'], times: ['08:30','09:30','10:30','11:30','12:30','13:30','14:30','15:30','16:30','17:30','18:30'], seats: 4, duration: 45 }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load() {
    try {
      var x = JSON.parse(localStorage.getItem(STORE));
      if (x) state = Object.assign(state, x);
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
  function departure(route) {
    var now = new Date();
    for (var i = 0; i < route.times.length; i++) {
      var p = route.times[i].split(':');
      var d = new Date(now);
      d.setHours(Number(p[0]), Number(p[1]), 0, 0);
      if (d > now) return { date: d, mins: Math.ceil((d - now) / 60000), time: route.times[i] };
    }
    return null;
  }
  function css() {
    if (document.getElementById('v3-shuttle-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-shuttle-css';
    s.textContent = '.v3shuttle-card{padding:16px;margin:12px 0}.v3shuttle-route{font-family:var(--font-serif);font-size:17px}.v3shuttle-meta{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.v3shuttle-meta span{background:var(--surf-powder);padding:8px 10px;border-radius:20px;font-size:14px}.v3shuttle-actions{display:flex;gap:8px;margin-top:14px}.v3shuttle-actions button{flex:1;min-height:46px}.v3shuttle-track{margin-top:14px;padding-top:12px;border-top:1px solid var(--border-soft)}.v3shuttle-trackline{height:9px;border-radius:10px;background:var(--surf-powder);overflow:hidden;margin:12px 0}.v3shuttle-fill{height:100%;width:0;background:var(--accent-bottle);transition:width 1s linear}.v3shuttle-stops{display:flex;justify-content:space-between;font-size:12px;gap:4px}.v3shuttle-select{min-height:44px;padding:8px;border:1px solid var(--border-soft);border-radius:8px;font-size:14px}';
    document.head.appendChild(s);
  }
  function render() {
    load(); css();
    var cards = routes.map(function (r) {
      var d = departure(r), tracked = state.tracked === r.id;
      var reminder = state.reminders[r.id];
      return '<section class="ed-card v3shuttle-card"><div class="rowline"><span class="v3shuttle-route">' + esc(r.name) + '</span><span class="pill on">' + r.seats + ' seats</span></div>' +
        '<div class="v3shuttle-meta"><span>' + (d ? esc(d.time) : 'No more departures today') + '</span><span>' + (d ? 'In ' + d.mins + ' min' : 'Check tomorrow') + '</span><span>' + r.duration + ' min journey</span></div>' +
        '<div class="small muted">' + esc(r.stops[0]) + ' to ' + esc(r.stops[r.stops.length - 1]) + '</div>' +
        '<div class="v3shuttle-actions"><button class="btn-primary" data-action="lab-shuttle-track" data-id="' + r.id + '">Track</button><button class="btn-secondary" data-action="lab-shuttle-remind" data-id="' + r.id + '" ' + (!d ? 'disabled' : '') + '>' + (reminder ? 'Reminder set' : 'Remind me') + '</button></div>' +
        (tracked ? '<div class="v3shuttle-track"><div class="rowline"><strong>Journey progress</strong><span id="v3shuttle-progress-label">Waiting for departure</span></div><div class="v3shuttle-trackline"><div class="v3shuttle-fill" id="v3shuttle-progress"></div></div><div class="v3shuttle-stops">' + r.stops.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div><p class="small muted">Estimated journey: ' + r.duration + ' minutes</p></div>' : '') +
        (reminder ? '<p class="small muted">Reminder saved for ' + reminder.lead + ' minutes before departure at ' + esc(reminder.time) + '.</p>' : '') + '</section>';
    }).join('');

    return '<div class="v3shuttle-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Campus Shuttle</h2><span class="pill on">Timetable</span></div>' +
      '<p class="small muted">Upcoming campus and city connections.</p>' +
      '<section class="ed-card v3shuttle-card"><strong>Reminder preferences</strong><div class="rowline" style="margin-top:12px"><label for="v3shuttle-lead">Notify me before departure</label><select id="v3shuttle-lead" class="v3shuttle-select" data-action="lab-shuttle-lead">' +
      [5,10,15,20].map(function (n) { return '<option value="' + n + '" ' + (state.reminderLead === n ? 'selected' : '') + '>' + n + ' minutes</option>'; }).join('') +
      '</select></div></section>' + cards +
      '<p class="small muted">Departure countdowns use current local time. Seat availability is indicative.</p></div>';
  }
  function trackProgress() {
    if (progressTimer) clearInterval(progressTimer);
    progressTimer = setInterval(function () {
      var node = document.getElementById('v3shuttle-progress');
      if (!node) { clearInterval(progressTimer); progressTimer = null; return; }
      var route = routes.find(function (r) { return r.id === state.tracked; });
      if (!route) return;
      var d = departure(route), pct = 0;
      if (d) pct = Math.min(100, Math.max(0, (route.duration - d.mins) / route.duration * 100));
      node.style.width = pct + '%';
      var label = document.getElementById('v3shuttle-progress-label');
      if (label) label.textContent = pct >= 100 ? 'Arrived' : Math.round(pct) + '% journey progress';
    }, 1000);
  }
  function handleAction(act, el) {
    if (act === 'lab-shuttle-track') {
      state.tracked = state.tracked === el.dataset.id ? null : el.dataset.id;
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-shuttle-remind') {
      var route = routes.find(function (r) { return r.id === el.dataset.id; });
      var d = route && departure(route);
      if (!d) { toast('No upcoming departure', 'Check the next service timetable.'); return true; }
      state.reminders[route.id] = { lead: state.reminderLead, time: d.time, date: d.date.toISOString() };
      save(); toast('Reminder saved', route.name + ' at ' + d.time);
      window.LabsRerender(); return true;
    }
    return false;
  }
  function handleInput(el) {
    if (el.dataset.action !== 'lab-shuttle-lead') return false;
    state.reminderLead = Number(el.value); save(); return true;
  }

  window.LabsParts = window.LabsParts || {};
  window.LabsParts.shuttle = {
    title: 'Campus Shuttle',
    blurb: 'Check departures, track journeys and set reminders.',
    cat: 'move',
    render: function () {
      var html = render();
      setTimeout(trackProgress, 0);
      return html;
    },
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

