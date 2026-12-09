
(function () {
  'use strict';
  var KEY = 'v3_safety', mem = null;
  var contacts = [
    { id: 'security', name: 'Campus Security', phone: '+912067711100', fixed: true },
    { id: 'health', name: 'Health Centre', phone: '+912067711101', fixed: true },
    { id: 'warden', name: 'Hostel Warden', phone: '+912067711102', fixed: true }
  ];
  var checklist = [
    'Phone charged and accessible',
    'Share my route with someone I trust',
    'Carry my student ID',
    'Keep to well-lit campus paths',
    'Confirm arrival with my contact'
  ];
  var state = {
    personal: [], eta: 10, walk: null, checked: false, ticks: []
  };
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
    if (document.getElementById('v3-safety-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-safety-css';
    s.textContent =
      '.v3safety-card{padding:16px;margin:12px 0}' +
      '.v3safety-contact{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--border-soft)}' +
      '.v3safety-contact:last-child{border:0}' +
      '.v3safety-info{flex:1;min-width:0}' +
      '.v3safety-contact button,.v3safety-card button{min-height:44px}' +
      '.v3safety-info strong{font-size:15px}' +
      '.v3safety-info p{font-size:14px;color:var(--ink-secondary);margin:4px 0}' +
      '.v3safety-field{width:100%;box-sizing:border-box;min-height:46px;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font-size:14px}' +
      '.v3safety-warning{background:var(--surf-blush);padding:14px;border-radius:12px;color:var(--accent-cherry)}' +
      '.v3safety-tick{display:flex;align-items:center;gap:12px;min-height:48px;border-bottom:1px solid var(--border-soft);font-size:14px}' +
      '.v3safety-tick input{width:20px;height:20px}';
    document.head.appendChild(s);
  }
  function allContacts() {
    return contacts.concat(state.personal);
  }
  function contactHtml(c) {
    return '<div class="v3safety-contact"><div class="v3safety-info"><strong>' + esc(c.name) + '</strong><p>' + esc(c.phone) + '</p></div><a class="btn-primary" href="tel:' + esc(c.phone) + '" style="padding:12px;text-decoration:none;min-height:44px;box-sizing:border-box">Call</a>' +
      (!c.fixed ? '<button class="btn-secondary" data-action="lab-safety-delete" data-id="' + esc(c.id) + '">Delete</button>' : '') + '</div>';
  }
  function timerHtml() {
    if (!state.walk) {
      return '<p class="small muted">Set an estimated walking time and start your journey check-in.</p><label class="small" for="v3safety-eta">Estimated arrival</label><select id="v3safety-eta" class="v3safety-field" data-action="lab-safety-eta">' +
        [5, 10, 15, 20].map(function (n) {
          return '<option value="' + n + '" ' + (state.eta === n ? 'selected' : '') + '>' + n + ' minutes</option>';
        }).join('') + '</select><button class="btn-primary" style="width:100%;margin-top:12px" data-action="lab-safety-start">Start Walk me home</button>';
    }
    var remaining = Math.ceil((state.walk + state.eta * 60000 - Date.now()) / 60000);
    if (state.checked) return '<p class="pill on">Arrival confirmed</p><p class="small muted">Your safe check-in is complete.</p><button class="btn-secondary" data-action="lab-safety-clear">Start another walk</button>';
    return '<div class="' + (remaining < 0 ? 'v3safety-warning' : '') + '"><strong>' + (remaining < 0 ? 'Arrival check overdue' : 'Walk in progress') + '</strong><p class="small">' + (remaining < 0 ? 'You are ' + Math.abs(remaining) + ' minutes past your ETA.' : remaining + ' minutes until your estimated arrival.') + '</p>' +
      (remaining < 0 ? '<p class="small">Please contact Campus Security, your Hostel Warden and your saved personal contacts if assistance is needed. This app does not automatically notify anyone.</p>' : '') + '</div><button class="btn-primary" style="width:100%;margin-top:12px" data-action="lab-safety-check">Check in safe</button>';
  }
  function render() {
    load(); css();
    return '<div class="v3safety-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Safety Net</h2><span class="pill on">Stay connected</span></div><p class="small muted">Emergency contacts and personal safety check-ins.</p>' +
      '<section class="ed-card v3safety-card"><div class="rowline"><h3 style="font-family:var(--font-serif)">Emergency contacts</h3><span class="tag">Call directly</span></div>' +
      allContacts().map(contactHtml).join('') +
      '<h4 style="font-family:var(--font-serif)">Add personal contact</h4><input class="v3safety-field" id="v3safety-name" maxlength="40" placeholder="Contact name"><input class="v3safety-field" id="v3safety-phone" type="tel" maxlength="16" placeholder="Phone number" style="margin-top:8px"><button class="btn-primary" style="width:100%;margin-top:12px" data-action="lab-safety-add">Add contact</button><p class="small muted">You can save up to two personal contacts.</p></section>' +
      '<section class="ed-card v3safety-card"><h3 style="font-family:var(--font-serif)">Walk me home</h3>' + timerHtml() + '</section>' +
      '<section class="ed-card v3safety-card"><h3 style="font-family:var(--font-serif)">Personal safety checklist</h3>' +
      checklist.map(function (c, i) {
        return '<label class="v3safety-tick"><input type="checkbox" data-action="lab-safety-tick" data-index="' + i + '" ' + (state.ticks.indexOf(i) !== -1 ? 'checked' : '') + '><span>' + esc(c) + '</span></label>';
      }).join('') + '<p class="small muted">' + state.ticks.length + ' of ' + checklist.length + ' completed</p></section></div>';
  }
  function handleAction(act, el) {
    if (act === 'lab-safety-add') {
      var name = document.getElementById('v3safety-name').value.trim();
      var phone = document.getElementById('v3safety-phone').value.trim();
      if (!name || !/^\+?[0-9]{8,15}$/.test(phone)) {
        toast('Check contact details', 'Enter a name and valid phone number.');
        return true;
      }
      if (state.personal.length >= 2) {
        toast('Contact limit reached', 'Delete a personal contact first.');
        return true;
      }
      state.personal.push({ id: 'P' + Date.now(), name: name, phone: phone, fixed: false });
      save(); toast('Contact saved', name + ' added to your contacts.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-safety-delete') {
      state.personal = state.personal.filter(function (c) { return c.id !== el.dataset.id; });
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-safety-start') {
      if (state.walk && !state.checked) return true;
      state.walk = Date.now(); state.checked = false;
      save(); toast('Walk check-in started', 'Your ETA is ' + state.eta + ' minutes.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-safety-check') {
      state.checked = true; save();
      toast('Safe arrival confirmed', 'Your walk check-in is complete.');
      window.LabsRerender(); return true;
    }
    if (act === 'lab-safety-clear') {
      state.walk = null; state.checked = false;
      save(); window.LabsRerender(); return true;
    }
    if (act === 'lab-safety-tick') {
      var i = Number(el.dataset.index);
      state.ticks = el.checked ? state.ticks.concat(i) : state.ticks.filter(function (x) { return x !== i; });
      save(); window.LabsRerender(); return true;
    }
    return false;
  }
  function handleInput(el) {
    if (el.dataset.action !== 'lab-safety-eta') return false;
    state.eta = [5, 10, 15, 20].indexOf(Number(el.value)) >= 0 ? Number(el.value) : 10;
    save(); return true;
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts.safety = {
    title: 'Safety Net',
    blurb: 'Emergency contacts, walking check-ins and safety checklist.',
    cat: 'wellbeing',
    render: render,
    handleAction: handleAction,
    handleInput: handleInput
  };
  load();
})();

