
(function () {
  'use strict';
  var KEY = 'v3_voice', mem = null;
  var state = { votes: {}, suggestions: [], upvoted: [], category: 'Food', draft: '' };
  var polls = [
    { id: 'food', q: 'Which cafeteria option would you like more often?', options: ['More vegetarian meals', 'Regional Indian food', 'Healthy snack options'], base: [42, 31, 27] },
    { id: 'study', q: 'What would improve study spaces?', options: ['Longer library hours', 'More group rooms', 'More quiet zones'], base: [38, 34, 28] },
    { id: 'events', q: 'Which campus event interests you most?', options: ['Industry speaker sessions', 'Cultural evenings', 'Sports tournaments'], base: [35, 39, 26] }
  ];
  var categories = ['Food', 'Academics', 'Hostel', 'Events', 'Safety'];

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
    if (document.getElementById('v3-voice-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-voice-css';
    s.textContent =
      '.v3voice-card{padding:16px;margin:12px 0}' +
      '.v3voice-option{display:flex;align-items:center;gap:8px;margin:8px 0;min-height:44px}' +
      '.v3voice-option button{flex:1;text-align:left;min-height:44px}' +
      '.v3voice-bar{height:9px;border-radius:8px;background:var(--surf-powder);overflow:hidden;margin:7px 0}' +
      '.v3voice-fill{height:100%;width:0;background:var(--accent-bottle);transition:width .7s ease}' +
      '.v3voice-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}' +
      '.v3voice-chips button{min-height:44px}' +
      '.v3voice-field{width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font:inherit;font-size:14px}' +
      '.v3voice-suggestion{padding:14px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3voice-suggestion:last-child{border:0}' +
      '.v3voice-suggestion button{min-height:44px;margin-top:8px}';
    document.head.appendChild(s);
  }
  function pollHtml(p) {
    var vote = state.votes[p.id];
    var counts = p.base.slice();
    if (vote !== undefined) counts[vote]++;
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    return '<section class="ed-card v3voice-card"><h3 style="font-family:var(--font-serif)">' + esc(p.q) + '</h3>' +
      p.options.map(function (o, i) {
        var pct = Math.round(counts[i] / total * 100);
        return '<div class="v3voice-option"><button class="chip-btn ' + (vote === i ? 'on' : '') + '" data-action="lab-voice-vote" data-poll="' + p.id + '" data-option="' + i + '" ' + (vote !== undefined ? 'disabled' : '') + '>' + esc(o) + '</button></div>' +
          (vote !== undefined ? '<div class="rowline small"><span>' + esc(o) + '</span><strong>' + pct + '%</strong></div><div class="v3voice-bar"><div class="v3voice-fill" data-percent="' + pct + '"></div></div>' : '');
      }).join('') +
      (vote === undefined ? '<p class="small muted">Choose one option to see results.</p>' : '<p class="small muted">' + total + ' votes including yours</p>') +
      '</section>';
  }
  function suggestionsHtml() {
    var items = state.suggestions.slice().sort(function (a, b) {
      return b.votes - a.votes || b.created - a.created;
    });
    return items.length ? items.map(function (s) {
      var voted = state.upvoted.indexOf(s.id) !== -1;
      return '<div class="v3voice-suggestion"><div class="rowline"><strong>' + esc(s.category) + '</strong><span class="tag">' + s.votes + ' votes</span></div><p>' + esc(s.text) + '</p><button class="chip-btn ' + (voted ? 'on' : '') + '" data-action="lab-voice-upvote" data-id="' + esc(s.id) + '" ' + (voted ? 'disabled' : '') + '>' + (voted ? 'Upvoted' : 'Upvote') + '</button></div>';
    }).join('') : '<p class="small muted">Your campus community suggestions will appear here.</p>';
  }
  function animateBars() {
    Array.from(document.querySelectorAll('.v3voice-fill')).forEach(function (n) {
      requestAnimationFrame(function () { n.style.width = n.dataset.percent + '%'; });
    });
  }
  function render() {
    load(); css();
    return '<div class="v3voice-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Campus Voice</h2><span class="pill on">Have your say</span></div><p class="small muted">Share your views and help shape campus life.</p><h3 style="font-family:var(--font-serif)">Community polls</h3>' +
      polls.map(pollHtml).join('') +
      '<section class="ed-card v3voice-card"><h3 style="font-family:var(--font-serif)">Share a suggestion</h3><p class="small muted">What could make campus life better?</p><div class="v3voice-chips">' +
      categories.map(function (c) {
        return '<button class="chip-btn ' + (state.category === c ? 'on' : '') + '" data-action="lab-voice-category" data-category="' + c + '">' + c + '</button>';
      }).join('') +
      '</div><textarea class="v3voice-field" rows="3" maxlength="400" placeholder="Write your suggestion..." data-action="lab-voice-draft">' + esc(state.draft) + '</textarea><button class="btn-primary" style="width:100%;margin-top:12px;min-height:46px" data-action="lab-voice-submit">Submit suggestion</button></section>' +
      '<section class="ed-card v3voice-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">Recent suggestions</h3><span class="tag">' + state.suggestions.length + ' shared</span></div><div id="v3voice-suggestions">' + suggestionsHtml() + '</div></section></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-voice-vote') {
      var id = el.dataset.poll, option = Number(el.dataset.option);
      if (state.votes[id] !== undefined) return true;
      if (!polls.some(function (p) { return p.id === id && p.options[option]; })) return true;
      state.votes[id] = option;
      save(); toast('Vote recorded', 'Thanks for sharing your opinion.');
      window.LabsRerender(); setTimeout(animateBars, 50); return true;
    }
    if (act === 'lab-voice-category') {
      state.category = el.dataset.category;
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-voice-submit') {
      var input = document.querySelector('[data-action="lab-voice-draft"]');
      var value = input ? input.value.trim() : state.draft.trim();
      if (!value) { toast('Suggestion needed', 'Write a suggestion before submitting.'); return true; }
      state.suggestions.push({ id: 'S' + Date.now(), category: state.category, text: value, votes: 0, created: Date.now() });
      state.draft = ''; save();
      toast('Suggestion submitted', 'Your contribution has been shared.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-voice-upvote') {
      var suggestion = state.suggestions.find(function (s) { return s.id === el.dataset.id; });
      if (!suggestion || state.upvoted.indexOf(suggestion.id) !== -1) return true;
      suggestion.votes++;
      state.upvoted.push(suggestion.id);
      save(); window.LabsRerender(); return true;
    }
    return false;
  }
  function handleInput(el) {
    if (el.dataset.action !== 'lab-voice-draft') return false;
    state.draft = el.value; save(); return true;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.voice = {
    title: 'Campus Voice',
    blurb: 'Vote in campus polls and share suggestions.',
    cat: 'campus',
    render: function () {
      var html = render();
      setTimeout(animateBars, 0);
      return html;
    },
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

