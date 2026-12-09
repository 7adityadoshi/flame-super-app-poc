
(function () {
  'use strict';
  var filter = '', category = 'All';
  var fallback = {
    attend: 'study', grade: 'study', clash: 'study', action: 'study',
    exam: 'study', rooms: 'campus', jobs: 'study', split: 'money',
    swap: 'campus', pass: 'campus', lost: 'campus', clubs: 'campus',
    goals: 'wellbeing', cafe: 'money', ride: 'move', mentor: 'study'
  };
  var cats = ['All', 'Study', 'Campus', 'Money', 'Wellbeing', 'Move'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function parts() {
    return window.LabsParts || {};
  }
  function listHtml() {
    var entries = Object.keys(parts()).filter(function (key) {
      return key.charAt(0) !== '_' && parts()[key] &&
        (parts()[key].title || parts()[key].blurb);
    }).map(function (key) {
      var p = parts()[key];
      return { key: key, title: p.title || key, blurb: p.blurb || '',
        cat: (p.cat || fallback[key] || 'campus').toLowerCase() };
    }).filter(function (p) {
      return (category === 'All' || p.cat === category.toLowerCase()) &&
        (p.title + ' ' + p.blurb).toLowerCase().indexOf(filter.toLowerCase()) !== -1;
    });
    return entries.length ? entries.map(function (p) {
      return '<button class="v3hub-tile" data-action="app-screen" data-mod="labs" data-screen="' + esc(p.key) + '">' +
        '<span class="v3hub-title">' + esc(p.title) + '</span>' +
        '<span class="v3hub-blurb">' + esc(p.blurb) + '</span></button>';
    }).join('') : '<p class="v3hub-empty">No matching campus tools found.</p>';
  }
  function refreshList() {
    var node = document.getElementById('v3hub-list');
    if (node) node.innerHTML = listHtml();
  }
  function hubHtml() {
    if (!document.getElementById('v3-hub-css')) {
      var style = document.createElement('style');
      style.id = 'v3-hub-css';
      style.textContent =
        '.v3hub-wrap{padding-bottom:24px}' +
        '.v3hub-sub{color:var(--ink-secondary);font-size:14px;margin:8px 0 20px}' +
        '.v3hub-search{width:100%;box-sizing:border-box;min-height:48px;padding:12px;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg-ivory);font-size:14px}' +
        '.v3hub-cats{display:flex;gap:8px;overflow-x:auto;padding:16px 0;scrollbar-width:none}' +
        '.v3hub-cats button{min-height:44px;white-space:nowrap}' +
        '.v3hub-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
        '.v3hub-tile{min-width:0;min-height:88px;padding:12px;text-align:left;border:1px solid var(--border-soft);border-radius:14px;background:var(--bg-ivory);display:flex;flex-direction:column;justify-content:center;gap:8px;cursor:pointer}' +
        '.v3hub-title{font-family:var(--font-serif);font-size:16px;color:var(--ink-primary)}' +
        '.v3hub-blurb{font-size:14px;color:var(--ink-secondary);line-height:1.4}' +
        '.v3hub-empty{font-size:14px;color:var(--ink-muted);padding:16px 0}';
      document.head.appendChild(style);
    }
    return '<div class="v3hub-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Campus Plus</h2></div>' +
      '<p class="v3hub-sub">Everything else your campus life needs</p>' +
      '<input class="v3hub-search" type="search" placeholder="Search campus tools" aria-label="Search campus tools" data-action="lab-hub-search" value="' + esc(filter) + '">' +
      '<div class="v3hub-cats">' + cats.map(function (c) {
        return '<button class="chip-btn ' + (category === c ? 'on' : '') + '" data-action="lab-hub-cat" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div><div id="v3hub-list" class="v3hub-grid">' + listHtml() + '</div></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-hub-search') {
      filter = el.value || ''; refreshList(); return true;
    }
    if (act === 'lab-hub-cat') {
      category = el.dataset.cat || 'All';
      var container = el.parentNode;
      if (container) {
        Array.from(container.querySelectorAll('[data-action="lab-hub-cat"]')).forEach(function (b) {
          b.classList.toggle('on', b.dataset.cat === category);
        });
      }
      refreshList(); return true;
    }
    return false;
  }
  function handleInput(el) {
    if (el.dataset.action !== 'lab-hub-search') return false;
    filter = el.value || '';
    refreshList();
    return true;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts._hub = { handleAction: handleAction, handleInput: handleInput };

  function install() {
    var mod = window.LabsModule;
    if (!mod || typeof mod.render !== 'function' || mod.render.__campusPlus) return;
    var orig = mod.render;
    var wrapped = function (screen) {
      if (screen && screen !== 'home' && window.LabsParts && window.LabsParts[screen]) return orig.call(this, screen);
      return hubHtml();
    };
    wrapped.__campusPlus = true;
    mod.render = wrapped;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install);
  } else {
    setTimeout(install, 0);
  }
  setTimeout(install, 1500);
})();

