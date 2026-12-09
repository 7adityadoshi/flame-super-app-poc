
(function () {
  'use strict';
  var KEY = 'v3_sports', mem = null;
  var venues = [
    { id: 'gym', name: 'Gym', cap: 8, times: ['07:00', '08:00', '17:00', '18:00', '19:00'] },
    { id: 'badminton', name: 'Badminton Court', cap: 4, times: ['08:00', '09:00', '16:00', '17:00', '18:00'] },
    { id: 'tt', name: 'Table Tennis', cap: 4, times: ['09:00', '10:00', '16:00', '17:00', '18:00'] },
    { id: 'football', name: 'Football Turf', cap: 12, times: ['07:00', '08:00', '17:00', '18:00'] },
    { id: 'swimming', name: 'Swimming', cap: 8, times: ['07:00', '08:00', '09:00', '16:00', '17:00'] }
  ];
  var state = { bookings: [], day: 0 };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dateFor(offset, time) {
    var d = new Date();
    d.setDate(d.getDate() + offset);
    var p = time.split(':');
    d.setHours(+p[0], +p[1], 0, 0);
    return d;
  }
  function dateKey(offset) {
    var d = new Date();
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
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
    if (document.getElementById('v3-sports-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-sports-css';
    s.textContent =
      '.v3sports-card{padding:16px;margin:12px 0}' +
      '.v3sports-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}' +
      '.v3sports-slot{padding:10px 8px;border:1px solid var(--border-soft);border-radius:10px;min-width:0}' +
      '.v3sports-slot button{width:100%;min-height:44px;margin-top:8px}' +
      '.v3sports-slot strong{font-size:15px}' +
      '.v3sports-booking{padding:12px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3sports-booking button{min-height:44px}' +
      '.v3sports-ring{width:116px;height:116px;flex-shrink:0}' +
      '.v3sports-tabs{display:flex;gap:8px;margin:12px 0}' +
      '.v3sports-tabs button{min-height:44px;flex:1}';
    document.head.appendChild(s);
  }
  function active() {
    return state.bookings.filter(function (b) { return !b.cancelled; });
  }
  function count(venue, day, time) {
    return active().filter(function (b) {
      return b.venue === venue && b.date === day && b.time === time;
    }).length;
  }
  function weeklyCount() {
    var now = new Date(), start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
    return active().filter(function (b) {
      var d = new Date(b.date + 'T00:00:00');
      return d >= start && d < new Date(start.getTime() + 7 * 86400000);
    }).length;
  }
  function ring() {
    var n = weeklyCount(), pct = Math.min(n / 4, 1), circumference = 251.3;
    return '<svg class="v3sports-ring" viewBox="0 0 100 100" role="img" aria-label="' + n + ' of 4 weekly sessions"><circle cx="50" cy="50" r="40" fill="none" stroke="#EAF6F1" stroke-width="9"/><circle cx="50" cy="50" r="40" fill="none" stroke="#165B49" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (circumference * pct) + ' ' + circumference + '" transform="rotate(-90 50 50)"/><text x="50" y="47" text-anchor="middle" font-size="19" font-weight="bold" fill="#1C1917">' + n + '/4</text><text x="50" y="61" text-anchor="middle" font-size="9" fill="#57534E">sessions</text></svg>';
  }
  function render() {
    load(); css();
    var day = state.day, date = dateKey(day);
    var sessions = active();
    return '<div class="v3sports-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Sports and Gym</h2><span class="pill on">45 min slots</span></div><p class="small muted">Reserve your place at campus sports facilities.</p>' +
      '<section class="ed-card v3sports-card"><div class="rowline"><div><strong>Weekly activity goal</strong><p class="small muted">Four sessions per week</p></div>' + ring() + '</div></section>' +
      '<div class="v3sports-tabs"><button class="chip-btn ' + (!day ? 'on' : '') + '" data-action="lab-sports-day" data-day="0">Today</button><button class="chip-btn ' + (day ? 'on' : '') + '" data-action="lab-sports-day" data-day="1">Tomorrow</button></div>' +
      venues.map(function (v) {
        return '<section class="ed-card v3sports-card"><div class="rowline"><strong>' + esc(v.name) + '</strong><span class="tag">' + v.cap + ' capacity</span></div><div class="v3sports-grid">' +
          v.times.map(function (t) {
            var used = count(v.id, date, t), remaining = Math.max(0, v.cap - used);
            var past = dateFor(day, t) <= new Date();
            var mine = sessions.some(function (b) { return b.venue === v.id && b.date === date && b.time === t; });
            return '<div class="v3sports-slot"><strong>' + esc(t) + '</strong><p class="small muted">' + remaining + ' places left</p><button class="' + (mine ? 'btn-secondary' : 'btn-primary') + '" data-action="lab-sports-book" data-venue="' + v.id + '" data-date="' + date + '" data-time="' + t + '" ' + (remaining <= 0 || past || mine || sessions.length >= 2 ? 'disabled' : '') + '>' + (mine ? 'Booked' : past ? 'Passed' : remaining <= 0 ? 'Full' : 'Book') + '</button></div>';
          }).join('') + '</div></section>';
      }).join('') +
      '<section class="ed-card v3sports-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">My bookings</h3><span class="tag">' + sessions.length + '/2 active</span></div>' +
      (sessions.length ? sessions.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }).map(function (b) {
        var v = venues.find(function (x) { return x.id === b.venue; });
        return '<div class="v3sports-booking"><div class="rowline"><strong>' + esc(v ? v.name : b.venue) + '</strong><button class="btn-secondary" data-action="lab-sports-cancel" data-id="' + esc(b.id) + '">Cancel</button></div><p class="small muted">' + esc(b.date) + ' · ' + esc(b.time) + ' · 45 minutes</p></div>';
      }).join('') : '<p class="small muted">You have no active bookings.</p>') +
      '</section><p class="small muted">Maximum two active bookings at a time. Please cancel bookings you cannot attend.</p></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-sports-day') {
      state.day = Number(el.dataset.day);
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-sports-book') {
      var current = active();
      if (current.length >= 2) { toast('Booking limit reached', 'Cancel a booking before reserving another.'); return true; }
      var v = venues.find(function (x) { return x.id === el.dataset.venue; });
      if (!v || dateFor(state.day, el.dataset.time) <= new Date() || count(v.id, el.dataset.date, el.dataset.time) >= v.cap) {
        toast('Slot unavailable', 'Please select another available slot.'); return true;
      }
      state.bookings.push({ id: 'SP' + Date.now(), venue: v.id, date: el.dataset.date, time: el.dataset.time, cancelled: false });
      save(); toast('Slot booked', v.name + ' at ' + el.dataset.time);
      window.LabsRerender(); return true;
    }
    if (act === 'lab-sports-cancel') {
      var b = state.bookings.find(function (x) { return x.id === el.dataset.id && !x.cancelled; });
      if (b) { b.cancelled = true; save(); toast('Booking cancelled', 'Your slot is available again.'); window.LabsRerender(); }
      return true;
    }
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.sports = {
    title: 'Sports and Gym',
    blurb: 'Book sports facilities and track weekly activity.',
    cat: 'move',
    render: render,
    handleAction: handleAction
  };
  load();
})();

