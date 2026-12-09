
(function () {
  'use strict';
  var KEY = 'v3_kudos', mem = null;
  var people = ['Aarav Mehta', 'Isha Kapoor', 'Rohan Shah', 'Ananya Rao', 'Kabir Malhotra', 'Meera Nair', 'Dev Patel', 'Sana Khan', 'Priya Menon', 'Rahul Desai'];
  var tags = ['Helpful', 'Creative', 'Reliable', 'Kind', 'Leader'];
  var state = { feed: [
    { id: 'K1', from: 'Meera Nair', to: 'Aditya Doshi', tag: 'Helpful', msg: 'Thanks for sharing your class notes before the presentation!', cheers: 4, cheered: false, time: Date.now() - 3600000 },
    { id: 'K2', from: 'Kabir Malhotra', to: 'Ananya Rao', tag: 'Creative', msg: 'Brilliant approach to the case study discussion.', cheers: 7, cheered: false, time: Date.now() - 7200000 },
    { id: 'K3', from: 'Isha Kapoor', to: 'Aditya Doshi', tag: 'Reliable', msg: 'Always ready to help the group meet deadlines.', cheers: 2, cheered: false, time: Date.now() - 86400000 }
  ], tag: 'Helpful' };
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
    if (document.getElementById('v3-kudos-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-kudos-css';
    s.textContent =
      '.v3kudos-card{padding:16px;margin:12px 0}' +
      '.v3kudos-field{width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font-size:14px;min-height:46px;margin:6px 0}' +
      '.v3kudos-tags{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}' +
      '.v3kudos-tags button{min-height:44px}' +
      '.v3kudos-item{padding:14px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3kudos-item:last-child{border:0}' +
      '.v3kudos-item button{min-height:44px}' +
      '.v3kudos-badge{display:inline-flex;padding:7px 12px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px;font-weight:700}' +
      '.v3kudos-muted{font-size:14px;color:var(--ink-secondary)}';
    document.head.appendChild(s);
  }
  function received() {
    return state.feed.filter(function (k) { return k.to === 'Aditya Doshi'; }).length;
  }
  function ladder(n) {
    return n >= 10 ? 'Star' : n >= 3 ? 'Rising' : 'Getting started';
  }
  function feedHtml() {
    return state.feed.slice().sort(function (a, b) { return b.time - a.time; }).map(function (k) {
      return '<div class="v3kudos-item"><div class="rowline"><strong>' + esc(k.from) + '</strong><span class="tag">' + esc(k.tag) + '</span></div><p class="v3kudos-muted">To ' + esc(k.to) + '</p><p>' + esc(k.msg) + '</p><div class="rowline"><span class="small muted">' + new Date(k.time).toLocaleDateString('en-IN') + '</span><button class="chip-btn ' + (k.cheered ? 'on' : '') + '" data-action="lab-kudos-cheer" data-id="' + esc(k.id) + '" ' + (k.cheered ? 'disabled' : '') + '>Cheer · ' + k.cheers + '</button></div></div>';
    }).join('') || '<p class="small muted">No kudos yet. Send the first thank-you.</p>';
  }
  function render() {
    load(); css();
    var n = received();
    return '<div class="v3kudos-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Kudos Wall</h2><span class="pill on">Campus appreciation</span></div><p class="small muted">Recognise the people who make campus life better.</p>' +
      '<section class="ed-card v3kudos-card"><div class="rowline"><div><strong>Kudos received</strong><p class="small muted">Your appreciation count</p></div><strong style="font-size:28px">' + n + '</strong></div><div class="rowline"><span class="v3kudos-badge">' + ladder(n) + '</span><span class="small muted">' + (n >= 10 ? 'Star unlocked' : n >= 3 ? (10 - n) + ' to Star' : (3 - n) + ' to Rising') + '</span></div><div style="display:flex;gap:8px;margin-top:14px"><span class="pill ' + (n >= 3 ? 'on' : '') + '">Rising · 3</span><span class="pill ' + (n >= 10 ? 'on' : '') + '">Star · 10</span></div></section>' +
      '<section class="ed-card v3kudos-card"><h3 style="font-family:var(--font-serif)">Send appreciation</h3><label class="small" for="v3kudos-person">Recognise someone</label><select class="v3kudos-field" id="v3kudos-person" data-action="lab-kudos-person">' + people.map(function (p) { return '<option value="' + esc(p) + '">' + esc(p) + '</option>'; }).join('') + '</select><p class="small muted">Choose a recognition tag</p><div class="v3kudos-tags">' + tags.map(function (t) { return '<button class="chip-btn ' + (state.tag === t ? 'on' : '') + '" data-action="lab-kudos-tag" data-tag="' + t + '">' + t + '</button>'; }).join('') + '</div><textarea class="v3kudos-field" id="v3kudos-message" maxlength="120" rows="3" placeholder="Write a thank-you message (120 characters)"></textarea><div class="rowline"><span class="small muted">Keep it thoughtful and specific.</span><button class="btn-primary" data-action="lab-kudos-send">Send kudos</button></div></section>' +
      '<section class="ed-card v3kudos-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">Recent kudos</h3><span class="tag">' + state.feed.length + ' posts</span></div>' + feedHtml() + '</section></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-kudos-tag') {
      if (tags.indexOf(el.dataset.tag) < 0) return true;
      state.tag = el.dataset.tag; save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-kudos-send') {
      var to = document.getElementById('v3kudos-person').value;
      var msg = document.getElementById('v3kudos-message').value.trim();
      if (!msg) { toast('Add a message', 'Write a thank-you before sending.'); return true; }
      state.feed.push({ id: 'K' + Date.now(), from: 'Aditya Doshi', to: to, tag: state.tag, msg: msg, cheers: 0, cheered: false, time: Date.now() });
      save(); toast('Kudos sent', 'Your appreciation has been posted.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-kudos-cheer') {
      var k = state.feed.find(function (x) { return x.id === el.dataset.id; });
      if (!k || k.cheered) return true;
      k.cheered = true; k.cheers++;
      save(); window.LabsRerender(); return true;
    }
    return false;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.kudos = {
    title: 'Kudos Wall',
    blurb: 'Thank classmates and celebrate campus contributions.',
    cat: 'campus',
    render: render,
    handleAction: handleAction
  };
  load();
})();

