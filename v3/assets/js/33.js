
(function () {
  var key = "helpctr", pre = "lab-helpctr-", sk = "v3_helpctr";
  var faqs = [
    { id: "id", cat: "Admin", q: "How do I replace my student ID?", a: "Visit Student Services with your student details. Report lost cards promptly and ask about replacement charges." },
    { id: "fees", cat: "Finance", q: "Where can I check semester fees?", a: "Check your student fee statement through the university finance portal. Contact Finance for receipts and payment discrepancies." },
    { id: "hostel", cat: "Campus", q: "Who handles hostel issues?", a: "Contact Hostel Administration for room allocation, maintenance and residential concerns." },
    { id: "wifi", cat: "IT", q: "How do I connect to campus Wi-Fi?", a: "Use your university credentials to access the student network. Contact IT Support if login fails." },
    { id: "library", cat: "Academics", q: "How do I renew library books?", a: "Visit the library circulation desk or check the library catalogue for due dates and renewal options." },
    { id: "exams", cat: "Academics", q: "Where can I find exam schedules?", a: "Check official academic announcements and course communication channels for examination timetables." },
    { id: "grievance", cat: "Admin", q: "How do I raise a grievance?", a: "Contact Student Services or the designated grievance channel with a clear description and supporting documents." },
    { id: "scholarship", cat: "Finance", q: "Where can I find scholarship details?", a: "Contact Finance or Student Services for eligibility, deadlines and required application documents." }
  ];
  var desks = [
    ["Student Services", "ID cards and grievances", "+912067715000"],
    ["Academic Administration", "Exams and transcripts", "+912067715001"],
    ["Finance Office", "Fees and scholarships", "+912067715002"],
    ["IT Support", "Wi-Fi and accounts", "+912067715003"]
  ];
  var categories = ["All", "Admin", "Finance", "Campus", "IT", "Academics"];
  var memory = {}, state = {};
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(sk) || "null") || memory; }
    catch (e) { return memory; }
  }
  state = load();
  if (!Array.isArray(state.recent)) state.recent = [];
  if (!state.votes) state.votes = {};
  state.search = String(state.search || "");
  state.category = categories.indexOf(state.category) >= 0 ? state.category : "All";
  state.open = String(state.open || "");
  function save() {
    memory = state;
    try { localStorage.setItem(sk, JSON.stringify(state)); } catch (e) {}
  }
  function refresh() {
    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
  }
  function toast(a, b) {
    if (typeof window.showToast === "function") window.showToast(a, b);
  }
  function results() {
    var term = state.search.toLowerCase().trim();
    return faqs.filter(function (f) {
      return (state.category === "All" || f.cat === state.category) &&
        (!term || (f.q + " " + f.a).toLowerCase().indexOf(term) >= 0);
    });
  }
  function view(id) {
    state.open = id;
    state.recent = [id].concat(state.recent.filter(function (x) { return x !== id; })).slice(0, 4);
  }
  if (!document.getElementById("v3-helpctr-css")) {
    var css = document.createElement("style");
    css.id = "v3-helpctr-css";
    css.textContent = `
      .v3helpctr-wrap{display:grid;gap:16px;color:var(--ink-primary);font-family:var(--font-sans)}
      .v3helpctr-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
      .v3helpctr-title{font:700 21px var(--font-serif)}
      .v3helpctr-search{width:100%;height:46px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px}
      .v3helpctr-chips,.v3helpctr-actions,.v3helpctr-recent{display:flex;gap:8px;flex-wrap:wrap}
      .v3helpctr-chips button,.v3helpctr-actions button,.v3helpctr-recent button{min-height:44px;padding:9px 13px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary);flex:0 0 auto}
      .v3helpctr-chips button.on,.v3helpctr-actions button.on{background:var(--surf-mint);border-color:var(--accent-bottle)}
      .v3helpctr-card{padding:14px;border:1px solid var(--border-soft);border-radius:12px;background:var(--bg-ivory);display:grid;gap:12px}
      .v3helpctr-question{font-size:14px;font-weight:700;line-height:1.5}
      .v3helpctr-muted{font-size:14px;color:var(--ink-secondary);line-height:1.5}
      .v3helpctr-tag{font-size:14px;color:var(--accent-bottle)}
      .v3helpctr-answer{font-size:14px;line-height:1.6}
      .v3helpctr-call{min-height:44px;display:inline-flex;align-items:center;padding:8px 12px;background:var(--surf-mint);color:var(--accent-bottle);border-radius:8px;text-decoration:none;font-size:14px}
      .v3helpctr-empty{font-size:14px;color:var(--ink-muted);padding:12px}
      .v3helpctr-saved{font-size:14px;color:var(--accent-bottle)}
    `;
    document.head.appendChild(css);
  }
  function render() {
    var list = results();
    var html = '<div class="v3helpctr-wrap"><div class="v3helpctr-head"><span class="v3helpctr-title">Help Centre</span><span class="v3helpctr-saved">Saved</span></div>';
    html += '<input class="v3helpctr-search" type="search" placeholder="Search campus FAQs" value="' + esc(state.search) + '" data-action="lab-helpctr-search">';
    html += '<div class="v3helpctr-chips">';
    categories.forEach(function (c) {
      html += '<button class="' + (state.category === c ? "on" : "") + '" data-action="lab-helpctr-category" data-category="' + esc(c) + '">' + esc(c) + '</button>';
    });
    html += '</div><div class="v3helpctr-muted">' + list.length + ' answers</div>';
    list.forEach(function (f) {
      var open = state.open === f.id, vote = state.votes[f.id] || "";
      html += '<section class="v3helpctr-card"><span class="v3helpctr-tag">' + esc(f.cat) + '</span><div class="v3helpctr-question">' + esc(f.q) + '</div>';
      html += '<div class="v3helpctr-actions"><button data-action="lab-helpctr-toggle" data-id="' + esc(f.id) + '">' + (open ? "Hide answer" : "Read answer") + '</button></div>';
      if (open) {
        html += '<div class="v3helpctr-answer">' + esc(f.a) + '</div><div class="v3helpctr-muted">Was this helpful?</div><div class="v3helpctr-actions">';
        ["Yes", "No"].forEach(function (v) {
          html += '<button class="' + (vote === v ? "on" : "") + '" data-action="lab-helpctr-vote" data-id="' + esc(f.id) + '" data-vote="' + esc(v) + '">' + v + '</button>';
        });
        html += '</div>';
      }
      html += '</section>';
    });
    if (!list.length) html += '<div class="v3helpctr-empty">No matching FAQs found.</div>';
    html += '<div class="v3helpctr-title">Recently viewed</div><div class="v3helpctr-recent">';
    var recent = state.recent.map(function (id) { return faqs.find(function (f) { return f.id === id; }); }).filter(Boolean);
    if (!recent.length) html += '<span class="v3helpctr-muted">Opened questions appear here.</span>';
    recent.forEach(function (f) {
      html += '<button data-action="lab-helpctr-recent" data-id="' + esc(f.id) + '">' + esc(f.q) + '</button>';
    });
    html += '</div><div class="v3helpctr-title">Contact Desk</div>';
    desks.forEach(function (d) {
      html += '<section class="v3helpctr-card"><strong>' + esc(d[0]) + '</strong><span class="v3helpctr-muted">' + esc(d[1]) + '</span><a class="v3helpctr-call" href="tel:' + esc(d[2]) + '">Call ' + esc(d[2]) + '</a></section>';
    });
    return html + '</div>';
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts[key] = {
    title: "Help Centre",
    blurb: "Campus FAQs, support contacts and quick answers.",
    cat: "campus",
    render: render,
    handleInput: function (el) {
      if (!el || el.dataset.action !== pre + "search") return false;
      state.search = String(el.value || "").slice(0, 100);
      refresh();
      return true;
    },
    handleAction: function (act, el) {
      if (!act || act.indexOf(pre) !== 0) return false;
      var id = el.dataset.id;
      if (act === pre + "category") {
        state.category = categories.indexOf(el.dataset.category) >= 0 ? el.dataset.category : "All";
        refresh();
        return true;
      }
      if (act === pre + "toggle" || act === pre + "recent") {
        if (!faqs.some(function (f) { return f.id === id; })) return false;
        view(id);
        refresh();
        return true;
      }
      if (act === pre + "vote") {
        if (!faqs.some(function (f) { return f.id === id; }) || ["Yes", "No"].indexOf(el.dataset.vote) < 0) return false;
        state.votes[id] = el.dataset.vote;
        refresh();
        toast("Feedback saved", "Thank you for your feedback.");
        return true;
      }
      return false;
    }
  };
})();

