/* Campus One v3 multi-page router (glue layer).
   Maps the app's in-memory navigation state (store.ui.tab / store.ui.screen)
   to real pages and URLs so the browser back button and deep links work.
   Page identity is declared per file in window.__V3_PAGE__. */
(function () {
  'use strict';
  if (typeof store === 'undefined') return;

  var TAB_FILE = { home: 'index.html', feed: 'feed.html', services: 'services.html', gyaan: 'gyaan.html', profile: 'profile.html' };
  var MODS = { cafe: 1, wallet: 1, myflame: 1, moodle: 1, insights: 1, labs: 1 };
  var suppress = false;

  function baseDir() {
    // depth-aware relative prefix back to the v3 root
    var p = location.pathname;
    return /\/(tools|app)\/[^/]+\.html$/.test(p) ? '../' : './';
  }

  function identityOf(ui) {
    var s = ui.screen || null;
    return {
      tab: ui.tab || 'home',
      role: ui.role || 'student',
      mod: s ? (s.mod || null) : null,
      screen: s ? (s.screen || null) : null,
      arg: s ? (s.arg || null) : null
    };
  }

  function urlFor(id) {
    var base = baseDir(), path, q = '';
    if (id.mod === 'labs') {
      if (!id.screen || id.screen === 'home' || id.screen === '_hub') path = 'app/labs.html';
      else path = 'tools/' + encodeURIComponent(id.screen) + '.html';
    } else if (id.mod && MODS[id.mod]) {
      path = 'app/' + id.mod + '.html';
      var parts = [];
      if (id.screen && id.screen !== 'home') parts.push('screen=' + encodeURIComponent(id.screen));
      if (id.arg != null) parts.push('arg=' + encodeURIComponent(id.arg));
      if (parts.length) q = '?' + parts.join('&');
    } else {
      path = TAB_FILE[id.tab] || 'index.html';
    }
    if (id.role === 'admin') q = (q ? q + '&' : '?') + 'role=admin';
    return base + path + q;
  }

  function identityFromLocation() {
    var p = location.pathname, params = new URLSearchParams(location.search);
    var id = { tab: 'home', role: params.get('role') === 'admin' ? 'admin' : 'student', mod: null, screen: null, arg: params.get('arg') };
    var m;
    if ((m = p.match(/\/tools\/([^/]+)\.html$/))) { id.tab = 'services'; id.mod = 'labs'; id.screen = decodeURIComponent(m[1]); }
    else if ((m = p.match(/\/app\/labs\.html$/))) { id.tab = 'services'; id.mod = 'labs'; id.screen = 'home'; }
    else if ((m = p.match(/\/app\/(cafe|wallet|myflame|moodle|insights)\.html$/))) { id.tab = 'services'; id.mod = m[1]; id.screen = params.get('screen') || 'home'; }
    else {
      for (var t in TAB_FILE) { if (p.endsWith('/' + TAB_FILE[t]) || (t === 'home' && /\/v3\/?$/.test(p))) { id.tab = t; break; } }
    }
    if (id.mod && id.mod !== 'labs' && !params.get('screen')) id.arg = params.get('arg');
    if (id.mod === 'labs') id.arg = null;
    return id;
  }

  function samePage(a, b) {
    return a.tab === b.tab && a.mod === b.mod &&
      (a.mod !== 'labs' || (a.screen === b.screen) || (!a.screen || a.screen === 'home' || a.screen === '_hub') && (!b.screen || b.screen === 'home' || b.screen === '_hub'));
  }

  function applyIdentity(id) {
    store.ui.tab = id.tab;
    store.ui.role = id.role;
    if (id.mod) store.ui.screen = { mod: id.mod, screen: id.screen || 'home', arg: id.arg != null ? id.arg : null };
    else store.ui.screen = null;
  }

  function currentIdentity() { return identityOf(store.ui); }

  function syncFromState() {
    if (suppress) return;
    var want = currentIdentity();
    var have = identityFromLocation();
    // A bottom-nav tab click always leaves the current tool: go to that tab's page.
    if (want.tab !== have.tab) {
      var u = baseDir() + (TAB_FILE[want.tab] || 'index.html') + (want.role === 'admin' ? '?role=admin' : '');
      location.assign(u);
      return;
    }
    if (samePage(want, have)) {
      // same page, maybe different subscreen query: push state for back-button support
      var u = urlFor(want);
      var targetQ = u.indexOf('?') >= 0 ? u.slice(u.indexOf('?')) : '';
      if (targetQ !== location.search) {
        try { history.pushState(null, '', u); } catch (e) {}
      }
      return;
    }
    // different page: real navigation
    location.assign(urlFor(want));
  }

  // Hook saveStore: every navigation action in the app calls saveStore().
  var origSave = window.saveStore;
  if (typeof origSave === 'function') {
    window.saveStore = function () {
      var r = origSave.apply(this, arguments);
      try { syncFromState(); } catch (e) {}
      return r;
    };
  }

  // The app re-renders in place before our navigation unloads the page, so a
  // bfcache restore would show stale content. Force a real reload instead.
  window.addEventListener('unload', function () {});
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { try { location.reload(); } catch (err) {} }
  });

  window.addEventListener('popstate', function () {
    suppress = true;
    try {
      applyIdentity(identityFromLocation());
      if (typeof origSave === 'function') origSave();
      if (typeof window.scheduleRender === 'function') window.scheduleRender();
    } finally { suppress = false; }
  });

  // Boot: URL wins over any persisted tab/screen.
  suppress = true;
  try {
    applyIdentity(identityFromLocation());
    if (typeof origSave === 'function') origSave();
  } finally { suppress = false; }
  window.__V3_BOOTED__ = location.pathname;
  if (typeof window.scheduleRender === 'function') window.scheduleRender();
})();
