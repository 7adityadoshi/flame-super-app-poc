
(function () {
  var key = "condone", pre = "lab-condone-", sk = "v3_condone";
  var courses = ["Marketing Management", "Financial Accounting", "Business Analytics", "Organisational Behaviour", "Managerial Economics"];
  var reasons = ["Medical", "Family", "Event", "Other"];
  var docs = ["Medical certificate", "Event letter"];
  var memory = {}, state = {};
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load() {
    try {
      var v = localStorage.getItem(sk);
      return v ? JSON.parse(v) : memory;
    } catch (e) { return memory; }
  }
  state = load();
  if (!Array.isArray(state.requests)) state.requests = [];
  if (!state.draft) state.draft = {};
  if (!Array.isArray(state.draft.docs)) state.draft.docs = [];
  if (typeof state.draft.course !== "string") state.draft.course = courses[0];
  if (typeof state.draft.reason !== "string") state.draft.reason = "";
  if (typeof state.draft.note !== "string") state.draft.note = "";
  if (typeof state.draft.from !== "string") state.draft.from = "";
  if (typeof state.draft.to !== "string") state.draft.to = "";
  function save() {
    state.saved = new Date().toISOString();
    memory = state;
    try { localStorage.setItem(sk, JSON.stringify(state)); } catch (e) {}
  }
  function toast(a, b) {
    if (typeof window.showToast === "function") window.showToast(a, b);
  }
  function selected(arr, value) {
    return arr.indexOf(value) >= 0 ? " checked" : "";
  }
  function render() {
    var d = state.draft, html = '<div class="v3condone-wrap">';
    html += '<div class="v3condone-head"><span class="v3condone-title">Attendance Condonation</span><span class="v3condone-saved">Saved</span></div>';
    html += '<section class="v3condone-card"><div class="v3condone-section">New Request</div>';
    html += '<label class="v3condone-label">Select course</label><select class="v3condone-input" data-action="lab-condone-course">';
    courses.forEach(function (c) {
      html += '<option value="' + esc(c) + '"' + (d.course === c ? " selected" : "") + '>' + esc(c) + '</option>';
    });
    html += '</select><div class="v3condone-label">Reason for absence</div><div class="v3condone-chips">';
    reasons.forEach(function (r) {
      html += '<button type="button" class="' + (d.reason === r ? "on" : "") + '" data-action="lab-condone-reason" data-reason="' + esc(r) + '">' + esc(r) + '</button>';
    });
    html += '</div><div class="v3condone-label">Absence dates</div><div class="v3condone-dates">';
    html += '<label>From<input type="date" class="v3condone-input" value="' + esc(d.from) + '" data-action="lab-condone-from"></label>';
    html += '<label>To<input type="date" class="v3condone-input" value="' + esc(d.to) + '" data-action="lab-condone-to"></label></div>';
    html += '<label class="v3condone-label">Supporting note</label><textarea maxlength="150" rows="3" class="v3condone-input" placeholder="Briefly explain your circumstances" data-action="lab-condone-note">' + esc(d.note) + '</textarea>';
    html += '<div class="v3condone-muted">' + esc(d.note.length) + ' / 150 characters</div>';
    html += '<div class="v3condone-label">Document checklist</div>';
    docs.forEach(function (doc) {
      html += '<label class="v3condone-check"><input type="checkbox" data-action="lab-condone-doc" data-doc="' + esc(doc) + '"' + selected(d.docs, doc) + '> ' + esc(doc) + '</label>';
    });
    html += '<button class="v3condone-primary" data-action="lab-condone-submit">Submit request</button></section>';
    html += '<section class="v3condone-rule"><strong>Important: 75% attendance rule</strong><p>Students are generally expected to maintain at least 75% attendance in each course. Condonation requests are subject to university policy, eligibility and supporting documentation. Submission does not guarantee approval.</p></section>';
    html += '<div class="v3condone-section">My Requests</div>';
    if (!state.requests.length) html += '<div class="v3condone-empty">Your submitted requests will appear here.</div>';
    state.requests.forEach(function (r) {
      html += '<section class="v3condone-card"><div class="v3condone-head"><strong>' + esc(r.course) + '</strong><span class="v3condone-status">' + esc(r.status) + '</span></div>';
      html += '<div class="v3condone-muted">' + esc(r.reason) + ' · ' + esc(r.from) + ' to ' + esc(r.to) + '</div>';
      html += '<div class="v3condone-stepper"><span class="v3condone-step on">Submitted</span><span class="v3condone-step ' + (r.status === "Under review" ? "on" : "") + '">Under review</span></div>';
      html += '<div class="v3condone-muted">Documents: ' + esc(r.docs.length ? r.docs.join(", ") : "None selected") + '</div>';
      html += '<div class="v3condone-muted">' + esc(r.note || "No additional note") + '</div>';
      html += '<button class="v3condone-secondary" data-action="lab-condone-withdraw" data-id="' + esc(r.id) + '">Withdraw request</button></section>';
    });
    html += '</div>';
    return html;
  }
  if (!document.getElementById("v3-condone-css")) {
    var css = document.createElement("style");
    css.id = "v3-condone-css";
    css.textContent = `
      .v3condone-wrap{display:grid;gap:16px;color:var(--ink-primary);font-family:var(--font-sans)}
      .v3condone-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .v3condone-title{font:700 21px var(--font-serif)}
      .v3condone-section{font-size:17px;font-weight:700}
      .v3condone-card{display:grid;gap:12px;padding:16px;border:1px solid var(--border-soft);border-radius:14px;background:var(--bg-ivory)}
      .v3condone-label{display:block;font-size:14px;font-weight:700}
      .v3condone-input{width:100%;min-height:46px;padding:11px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;box-sizing:border-box}
      .v3condone-dates{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .v3condone-dates label{display:grid;gap:8px;font-size:14px}
      .v3condone-chips{display:flex;gap:8px;flex-wrap:wrap}
      .v3condone-chips button{min-height:44px;padding:10px 14px;border:1px solid var(--border-soft);border-radius:22px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}
      .v3condone-chips button.on{background:var(--surf-mint);border-color:var(--accent-bottle);color:var(--accent-bottle)}
      .v3condone-check{display:flex;align-items:center;gap:12px;min-height:44px;font-size:14px}
      .v3condone-check input{width:20px;height:20px;accent-color:var(--accent-bottle)}
      .v3condone-primary,.v3condone-secondary{min-height:46px;padding:11px 16px;border-radius:9px;font-size:14px;font-weight:700}
      .v3condone-primary{background:var(--accent-bottle);color:white;border:0}
      .v3condone-secondary{background:var(--bg-ivory);border:1px solid var(--border-soft);color:var(--ink-primary)}
      .v3condone-muted{font-size:14px;color:var(--ink-secondary);line-height:1.5}
      .v3condone-saved{font-size:14px;color:var(--accent-bottle)}
      .v3condone-rule{padding:16px;background:var(--surf-powder);border-radius:12px;font-size:14px;line-height:1.6}
      .v3condone-rule p{margin:8px 0 0}
      .v3condone-status{font-size:14px;color:var(--accent-bottle);font-weight:700}
      .v3condone-stepper{display:flex;gap:8px;align-items:center}
      .v3condone-step{flex:1;padding:10px 6px;text-align:center;border-radius:8px;background:var(--bg-app);font-size:14px;color:var(--ink-muted)}
      .v3condone-step.on{background:var(--surf-mint);color:var(--accent-bottle);font-weight:700}
      .v3condone-empty{padding:16px;border:1px dashed var(--border-soft);border-radius:10px;font-size:14px;color:var(--ink-muted)}
    `;
    document.head.appendChild(css);
  }
  function refresh() {
    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts[key] = {
    title: "Attendance Condonation",
    blurb: "Submit and track course attendance condonation requests.",
    cat: "study",
    render: render,
    handleInput: function (el) {
      if (!el || !el.dataset.action || el.dataset.action.indexOf(pre) !== 0) return false;
      var act = el.dataset.action;
      if (act === pre + "course") state.draft.course = courses.indexOf(el.value) >= 0 ? el.value : courses[0];
      else if (act === pre + "from") state.draft.from = el.value;
      else if (act === pre + "to") state.draft.to = el.value;
      else if (act === pre + "note") state.draft.note = String(el.value || "").slice(0, 150);
      else if (act === pre + "doc") {
        var doc = el.dataset.doc;
        if (docs.indexOf(doc) < 0) return false;
        if (el.checked && state.draft.docs.indexOf(doc) < 0) state.draft.docs.push(doc);
        if (!el.checked) state.draft.docs = state.draft.docs.filter(function (x) { return x !== doc; });
      } else return false;
      refresh();
      return true;
    },
    handleAction: function (act, el) {
      if (!act || act.indexOf(pre) !== 0) return false;
      if (act === pre + "reason") {
        var reason = el.dataset.reason;
        if (reasons.indexOf(reason) < 0) return false;
        state.draft.reason = reason;
        refresh();
        return true;
      }
      if (act === pre + "submit") {
        var d = state.draft;
        if (!d.course || !d.reason || !d.from || !d.to || d.to < d.from) {
          toast("Check your request", "Select a course, reason and valid absence dates.");
          return true;
        }
        if (d.from > new Date().toISOString().slice(0, 10)) {
          toast("Check absence dates", "The absence start date cannot be in the future.");
          return true;
        }
        state.requests.unshift({
          id: String(Date.now()) + String(Math.floor(Math.random() * 1000)),
          course: d.course, reason: d.reason, from: d.from, to: d.to,
          note: d.note, docs: d.docs.slice(), status: "Submitted"
        });
        state.draft = { course: courses[0], reason: "", from: "", to: "", note: "", docs: [] };
        refresh();
        toast("Request submitted", "Your condonation request has been recorded.");
        return true;
      }
      if (act === pre + "withdraw") {
        var id = el.dataset.id;
        var index = state.requests.findIndex(function (r) { return r.id === id; });
        if (index < 0) return false;
        state.requests.splice(index, 1);
        refresh();
        toast("Request withdrawn", "Your request has been removed.");
        return true;
      }
      return false;
    }
  };
})();

