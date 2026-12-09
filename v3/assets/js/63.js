
(function () {
  var key = "volunteer", pre = "lab-volunteer-", sk = "v3_volunteer";
  var today = new Date();
  var opportunities = [
    { id: "fest", name: "Fest Crew", date: 1, hours: 6, slots: 8, time: "09:00 AM" },
    { id: "blood", name: "Blood Donation Camp", date: 3, hours: 4, slots: 5, time: "10:00 AM" },
    { id: "buddy", name: "Orientation Buddy", date: 5, hours: 5, slots: 6, time: "09:00 AM" },
    { id: "library", name: "Library Helper", date: 2, hours: 3, slots: 4, time: "02:00 PM" },
    { id: "tutoring", name: "Tutoring Drive", date: 7, hours: 4, slots: 7, time: "11:00 AM" },
    { id: "trees", name: "Tree Plantation", date: 4, hours: 5, slots: 10, time: "08:00 AM" }
  ];
  var memory = {}, state = {};
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function dateFor(n) {
    var d = new Date(today);
    d.setDate(d.getDate() + n);
    return d;
  }
  function dateKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function formatDate(n) {
    return dateFor(n).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  }
  function load() {
    try {
      var v = localStorage.getItem(sk);
      return v ? JSON.parse(v) : memory;
    } catch (e) { return memory; }
  }
  state = load();
  if (!state.shifts) state.shifts = [];
  if (!state.slots) state.slots = {};
  opportunities.forEach(function (o) {
    if (!Number.isFinite(state.slots[o.id])) state.slots[o.id] = o.slots;
  });
  function save() {
    state.saved = new Date().toISOString();
    memory = state;
    try { localStorage.setItem(sk, JSON.stringify(state)); } catch (e) {}
  }
  function hours() {
    return state.shifts.reduce(function (sum, id) {
      var o = opportunities.find(function (x) { return x.id === id; });
      return sum + (o ? o.hours : 0);
    }, 0);
  }
  function enrolled(o) {
    return state.shifts.indexOf(o.id) !== -1;
  }
  function clashes(o) {
    return state.shifts.some(function (id) {
      var other = opportunities.find(function (x) { return x.id === id; });
      return other && other.id !== o.id && other.date === o.date;
    });
  }
  function toast(a, b) {
    if (typeof window.showToast === "function") window.showToast(a, b);
  }
  if (!document.getElementById("v3-volunteer-css")) {
    var style = document.createElement("style");
    style.id = "v3-volunteer-css";
    style.textContent = `
      .v3volunteer-wrap{display:grid;gap:16px;color:var(--ink-primary);font-family:var(--font-sans)}
      .v3volunteer-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
      .v3volunteer-title{font:700 21px var(--font-serif)}
      .v3volunteer-card{padding:16px;border:1px solid var(--border-soft);background:var(--bg-ivory);border-radius:14px;display:grid;gap:12px}
      .v3volunteer-name{font-size:16px;font-weight:700}
      .v3volunteer-small{font-size:14px;color:var(--ink-secondary);line-height:1.5}
      .v3volunteer-row{display:flex;justify-content:space-between;align-items:center;gap:8px}
      .v3volunteer-actions{display:flex;gap:8px;flex-wrap:wrap}
      .v3volunteer-actions button{min-height:44px;padding:10px 16px;border-radius:9px;font-size:14px;font-weight:600;flex:0 0 auto}
      .v3volunteer-primary{background:var(--accent-bottle);color:white;border:0}
      .v3volunteer-secondary{background:var(--bg-ivory);border:1px solid var(--border-soft);color:var(--ink-primary)}
      .v3volunteer-progress{height:10px;background:var(--surf-mint);border-radius:10px;overflow:hidden}
      .v3volunteer-fill{height:100%;background:var(--accent-bottle)}
      .v3volunteer-total{background:var(--surf-mint);padding:16px;border-radius:12px}
      .v3volunteer-total strong{font-size:24px}
      .v3volunteer-warning{color:var(--accent-cherry);font-size:14px}
      .v3volunteer-saved{font-size:14px;color:var(--accent-bottle)}
      .v3volunteer-empty{padding:16px;border:1px dashed var(--border-soft);border-radius:10px;font-size:14px;color:var(--ink-muted)}
    `;
    document.head.appendChild(style);
  }
  function render() {
    var h = hours(), html = '<div class="v3volunteer-wrap">';
    html += '<div class="v3volunteer-head"><span class="v3volunteer-title">Volunteer Hub</span><span class="v3volunteer-saved">Saved</span></div>';
    html += '<section class="v3volunteer-total"><div class="v3volunteer-small">Your volunteering hours</div><strong>' + esc(h) + ' / 20 hours</strong><div class="v3volunteer-progress"><div class="v3volunteer-fill" style="width:' + Math.min(100, h / 20 * 100) + '%"></div></div><div class="v3volunteer-small">' + esc(Math.max(0, 20 - h)) + ' hours until certificate eligibility</div></section>';
    html += '<div class="v3volunteer-title">My Shifts</div>';
    var mine = state.shifts.map(function (id) {
      return opportunities.find(function (o) { return o.id === id; });
    }).filter(Boolean);
    if (!mine.length) html += '<div class="v3volunteer-empty">You have not signed up for any shifts yet.</div>';
    mine.forEach(function (o) {
      html += '<div class="v3volunteer-card"><div class="v3volunteer-row"><span class="v3volunteer-name">' + esc(o.name) + '</span><span class="v3volunteer-small">' + esc(o.hours) + ' hours</span></div><div class="v3volunteer-small">' + esc(formatDate(o.date)) + ' · ' + esc(o.time) + '</div><div class="v3volunteer-actions"><button class="v3volunteer-secondary" data-action="lab-volunteer-withdraw" data-id="' + esc(o.id) + '">Withdraw</button></div></div>';
    });
    html += '<div class="v3volunteer-title">Available Opportunities</div>';
    opportunities.forEach(function (o) {
      var joined = enrolled(o), clash = clashes(o);
      html += '<section class="v3volunteer-card"><div class="v3volunteer-row"><span class="v3volunteer-name">' + esc(o.name) + '</span><span class="v3volunteer-small">' + esc(o.hours) + ' hours</span></div>';
      html += '<div class="v3volunteer-small">' + esc(formatDate(o.date)) + ' · ' + esc(o.time) + '</div>';
      html += '<div class="v3volunteer-row"><span class="v3volunteer-small">Slots remaining</span><strong>' + esc(state.slots[o.id]) + '</strong></div>';
      if (clash && !joined) html += '<div class="v3volunteer-warning">Schedule clash: another shift is booked on this day.</div>';
      if (joined) html += '<div class="v3volunteer-small">You are signed up for this opportunity.</div>';
      html += '<div class="v3volunteer-actions">';
      if (joined) html += '<button class="v3volunteer-secondary" data-action="lab-volunteer-withdraw" data-id="' + esc(o.id) + '">Withdraw</button>';
      else html += '<button class="v3volunteer-primary" data-action="lab-volunteer-signup" data-id="' + esc(o.id) + '"' + (state.slots[o.id] <= 0 || clash ? ' disabled' : '') + '>Sign up</button>';
      html += '</div></section>';
    });
    html += '<div class="v3volunteer-small">Certificate eligibility requires 20 completed volunteering hours. Shift hours are counted after sign-up.</div></div>';
    return html;
  }
  function refresh() {
    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts[key] = {
    title: "Volunteer Hub",
    blurb: "Find campus volunteering opportunities and track your service hours.",
    cat: "campus",
    render: render,
    handleAction: function (act, el) {
      if (!act || act.indexOf(pre) !== 0) return false;
      var id = el.dataset.id;
      var o = opportunities.find(function (x) { return x.id === id; });
      if (!o) return false;
      if (act === pre + "signup") {
        if (enrolled(o) || state.slots[id] <= 0 || clashes(o)) return true;
        state.shifts.push(id);
        state.slots[id] = Math.max(0, state.slots[id] - 1);
        refresh();
        toast("Shift confirmed", o.name + " · " + formatDate(o.date));
        return true;
      }
      if (act === pre + "withdraw") {
        if (!enrolled(o)) return true;
        state.shifts = state.shifts.filter(function (x) { return x !== id; });
        state.slots[id] = Math.min(o.slots, state.slots[id] + 1);
        refresh();
        toast("Shift withdrawn", o.name + " has been removed from your shifts.");
        return true;
      }
      return false;
    }
  };
})();

