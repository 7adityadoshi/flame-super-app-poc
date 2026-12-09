
/* CHANGE 9: guided tours (student + admin, once per role, replayable from Profile) */
(function(){
  var KEY = 'co-tour-';
  var steps = {
    student: [
      ['Welcome to Campus One', 'Push, not pull. Parcels, cafe orders, classes, grades and club updates arrive in one calm home feed. No hunting across portals.'],
      ['Campus Portals', 'The Services tab holds one-tap tiles for MyFLAME, Moodle and every campus desk, so you never dig through bookmarks.'],
      ['Cafe ordering', 'Order ahead from campus cafes and skip the queue. Menus and prices here are sample data.'],
      ['Wallet', 'Your campus card balance, passes and spends in one place. All balances are sample data.'],
      ['Gyaan assistant', 'Ask Gyaan about classes, grades, attendance and campus life. Answers in this build are sample data.'],
      ['Profile and Privacy', 'The Privacy settings lets you revoke any feed anytime, and the app redacts it instantly. Replay this tour from Profile whenever you like.']
    ],
    admin: [
      ['Admin console', 'One console for all 7 campus desks: parcels, alterations, laundry, assist, warden, WhatsApp and clubs.'],
      ['Desk tabs', 'Each tab is a working desk queue with demo records. Log a parcel or push an update and the student side reflects it.'],
      ['Role-based access', 'The admin view is separate from the student app. This sign-in is a role-based access preview; switch back to student anytime.'],
      ['Demo data only', 'Every record here is a placeholder, safe to explore and reset from the student Profile tab.']
    ]
  };
  var active = null, idx = 0, pending = false;
  function done(role){ try { return localStorage.getItem(KEY + role) === '1'; } catch(e){ return true; } }
  function markDone(role){ try { localStorage.setItem(KEY + role, '1'); } catch(e){} }
  function ov(){ return document.getElementById('tourOverlay'); }
  function render(){
    var o = ov();
    if(!o){ o = document.createElement('div'); o.id = 'tourOverlay'; o.className = 'tour-overlay'; document.body.appendChild(o); }
    var list = steps[active];
    var s = list[idx];
    o.innerHTML = '<div class="tour-card" role="dialog" aria-live="polite" aria-label="App tour">'
      + '<div class="tour-top"><span class="tour-pill">Tour ' + (idx + 1) + ' of ' + list.length + (active === 'admin' ? ' · Admin' : ' · Student') + '</span>'
      + '<button type="button" class="tour-skip" data-tour-skip="1">Skip</button></div>'
      + '<h2 class="tour-title">' + s[0] + '</h2>'
      + '<p class="tour-body">' + s[1] + '</p>'
      + '<button type="button" class="btn-primary bottle tour-next" data-tour-next="1">' + (idx === list.length - 1 ? 'Finish' : 'Next') + '</button>'
      + '</div>';
  }
  function start(role){ if(done(role)) return; active = role; idx = 0; render(); }
  function end(){ if(active) markDone(active); active = null; var o = ov(); if(o) o.remove(); }
  function maybeStart(){
    try {
      if(active || pending) return;
      if(ov()) return;
      if(!(typeof store !== 'undefined' && store.auth && store.auth.signedIn && store.auth.consented && store.auth.step === 'done')) return;
      var role = (store.ui && store.ui.role === 'admin') ? 'admin' : 'student';
      if(done(role)) return;
      pending = true;
      setTimeout(function(){ pending = false; if(!active && !done(role)) start(role); }, 350);
    } catch(e){}
  }
  setInterval(maybeStart, 700);
  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    if(t.closest('[data-tour-skip]')){ end(); return; }
    if(t.closest('[data-tour-next]')){ idx++; if(idx >= steps[active].length){ end(); } else { render(); } return; }
    if(t.closest('[data-tour-replay]')){
      var role = (typeof store !== 'undefined' && store.ui && store.ui.role === 'admin') ? 'admin' : 'student';
      try { localStorage.removeItem(KEY + role); } catch(e){}
      if(active) end();
      start(role);
    }
  });
})();
