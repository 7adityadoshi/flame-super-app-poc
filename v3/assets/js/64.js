
(function () {
  'use strict';
  var STORE = 'v3_wellbeing', mem = null, breathTimer = null;
  var state = { mood: {}, booking: null };
  var moods = ['Low', 'Anxious', 'Okay', 'Good', 'Great'];
  var slots = ['Today, 4:00 PM', 'Tomorrow, 10:00 AM', 'Tomorrow, 2:00 PM', 'Dec 12, 11:00 AM', 'Dec 13, 3:00 PM'];
  var tips = [
    ['Take a short walk outdoors.', 'Drink water between classes.', 'Write down one thing you accomplished.'],
    ['Step away from screens for ten minutes.', 'Try a few gentle stretches.', 'Call someone you enjoy talking to.'],
    ['Take your lunch break without rushing.', 'Spend five minutes in fresh air.', 'Prepare your study space for tomorrow.'],
    ['Listen to something calming.', 'Take a moment to notice your surroundings.', 'Give yourself permission to rest.']
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dayKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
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
  function css() {
    if (document.getElementById('v3-wellbeing-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-wellbeing-css';
    s.textContent =
      '.v3well-card{padding:16px;margin:12px 0}' +
      '.v3well-moods{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}' +
      '.v3well-moods button{flex:1;min-width:65px;min-height:48px}' +
      '.v3well-chart{width:100%;height:125px}' +
      '.v3well-breath{text-align:center;padding:20px}' +
      '.v3well-circle{width:110px;height:110px;border-radius:100%;background:var(--surf-mint);border:4px solid var(--accent-bottle);margin:18px auto;animation:v3well-breathe 19s infinite ease-in-out;animation-play-state:paused}' +
      '@keyframes v3well-breathe{0%,100%{transform:scale(.65)}21%{transform:scale(1)}58%{transform:scale(1)}80%{transform:scale(.65)}}' +
      '.v3well-slot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3well-slot button{min-height:44px}' +
      '.v3well-tip{padding:12px;background:var(--surf-mint);border-radius:10px;margin:8px 0}';
    document.head.appendChild(s);
  }
  function chart() {
    var days = [], now = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now); d.setDate(d.getDate() - i);
      days.push({ key: dayKey(d), label: d.toLocaleDateString('en-IN', { weekday: 'short' }) });
    }
    var vals = days.map(function (d) { return state.mood[d.key] || 0; });
    var pts = vals.map(function (v, i) { return (15 + i * 47) + ',' + (100 - v * 18); }).join(' ');
    return '<svg class="v3well-chart" viewBox="0 0 320 125" role="img" aria-label="Seven day mood trend"><polyline points="' + pts + '" fill="none" stroke="#165B49" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      vals.map(function (v, i) { return v ? '<circle cx="' + (15 + i * 47) + '" cy="' + (100 - v * 18) + '" r="5" fill="#165B49"/>' : ''; }).join('') +
      days.map(function (d, i) { return '<text x="' + (15 + i * 47) + '" y="120" text-anchor="middle" font-size="11" fill="#57534E">' + esc(d.label) + '</text>'; }).join('') + '</svg>';
  }
  function render() {
    load(); css();
    var today = dayKey(new Date()), selected = state.mood[today] || 0;
    var day = new Date().getDay() % tips.length;
    return '<div class="v3well-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Wellbeing</h2><span class="pill on">Take a moment</span></div>' +
      '<section class="ed-card v3well-card"><h3>How are you feeling today?</h3><p class="small muted">A quick check-in can help you notice patterns.</p><div class="v3well-moods">' +
      moods.map(function (m, i) { return '<button class="chip-btn ' + (selected === i + 1 ? 'on' : '') + '" data-action="lab-wellbeing-mood" data-mood="' + (i + 1) + '">' + esc(m) + '</button>'; }).join('') +
      '</div>' + (selected ? '<p class="small muted">Today you recorded: ' + esc(moods[selected - 1]) + '</p>' : '') + '</section>' +
      '<section class="ed-card v3well-card"><div class="rowline"><h3>Your mood trend</h3><span class="tag">7 days</span></div>' + chart() + '<p class="small muted">1 Low · 5 Great</p></section>' +
      '<section class="ed-card v3well-card v3well-breath"><h3>Guided breathing</h3><p class="small muted">Follow the 4-7-8 breathing rhythm.</p><div id="v3well-circle" class="v3well-circle"></div><div id="v3well-phase" style="font-size:22px;font-weight:700">Ready?</div><p id="v3well-count" class="small muted">Inhale 4 · Hold 7 · Exhale 8</p><button class="btn-primary" data-action="lab-wellbeing-breath" id="v3well-breath-btn">Start breathing</button></section>' +
      '<section class="ed-card v3well-card"><h3>Small steps for today</h3>' + tips[day].map(function (t) { return '<div class="v3well-tip">' + esc(t) + '</div>'; }).join('') + '</section>' +
      '<section class="ed-card v3well-card"><h3>Book a counsellor</h3><p class="small muted">Private support is available through the campus counselling centre.</p>' +
      slots.map(function (slot, i) { return '<div class="v3well-slot"><span>' + esc(slot) + '</span><button class="btn-secondary" data-action="lab-wellbeing-book" data-slot="' + i + '" ' + (state.booking !== null ? 'disabled' : '') + '>Book</button></div>'; }).join('') +
      (state.booking !== null ? '<p class="small" style="margin-top:12px">Your booking: ' + esc(slots[state.booking]) + '</p><button class="btn-secondary" data-action="lab-wellbeing-cancel">Cancel booking</button>' : '') +
      '<p class="small muted" style="margin-top:16px">Counselling Centre: extension 2100 (Mon to Sat, 9 to 6)</p></section></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-wellbeing-mood') {
      state.mood[dayKey(new Date())] = Number(el.dataset.mood);
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-wellbeing-book') {
      if (state.booking !== null) return true;
      state.booking = Number(el.dataset.slot);
      save(); toast('Appointment booked', slots[state.booking]);
      window.LabsRerender(); return true;
    }
    if (act === 'lab-wellbeing-cancel') {
      state.booking = null; save();
      toast('Booking cancelled', 'Your appointment has been released.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-wellbeing-breath') {
      var btn = document.getElementById('v3well-breath-btn');
      var circle = document.getElementById('v3well-circle');
      var phase = document.getElementById('v3well-phase');
      var count = document.getElementById('v3well-count');
      if (breathTimer) {
        clearInterval(breathTimer); breathTimer = null;
        if (circle) circle.style.animationPlayState = 'paused';
        if (phase) phase.textContent = 'Paused';
        if (btn) btn.textContent = 'Start breathing';
        return true;
      }
      if (circle) circle.style.animationPlayState = 'running';
      if (btn) btn.textContent = 'Pause exercise';
      var phases = [{ name: 'Inhale', duration: 4 }, { name: 'Hold', duration: 7 }, { name: 'Exhale', duration: 8 }];
      var index = 0, left = 4;
      if (phase) phase.textContent = phases[index].name;
      if (count) count.textContent = left + ' seconds';
      breathTimer = setInterval(function () {
        left--;
        if (left <= 0) { index = (index + 1) % 3; left = phases[index].duration; }
        if (phase) phase.textContent = phases[index].name;
        if (count) count.textContent = left + ' seconds';
        if (!document.getElementById('v3well-circle')) {
          clearInterval(breathTimer); breathTimer = null;
        }
      }, 1000);
      return true;
    }
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.wellbeing = {
    title: 'Wellbeing',
    blurb: 'Check in, practise breathing and access support.',
    cat: 'wellbeing',
    render: render,
    handleAction: handleAction
  };
  load();
})();

