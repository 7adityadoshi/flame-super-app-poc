
(function () {
  var key = "mealplan", prefix = "lab-mealplan-", storageKey = "v3_" + key;
  var menu = [
    { name: "Poha with peanuts", cal: 280, price: 35 },
    { name: "Idli sambar", cal: 310, price: 45 },
    { name: "Masala dosa", cal: 420, price: 65 },
    { name: "Veg thali", cal: 620, price: 95 },
    { name: "Paneer rice bowl", cal: 540, price: 110 },
    { name: "Fruit and yoghurt", cal: 190, price: 40 }
  ];
  var meals = ["Breakfast", "Lunch", "Snacks", "Dinner"];
  var memory = {};
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function dateKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function shift(d, n) {
    var x = new Date(d); x.setDate(x.getDate() + n); return x;
  }
  function load() {
    try {
      var v = localStorage.getItem(storageKey);
      return v ? JSON.parse(v) : memory;
    } catch (e) { return memory; }
  }
  var state = load();
  if (!state.days) state.days = {};
  if (!state.history) state.history = {};
  function save() {
    state.saved = new Date().toISOString();
    state.history[dateKey(new Date())] = state.days[dateKey(new Date())] || {};
    memory = state;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (e) {}
  }
  function dayData(k) {
    if (!state.days[k]) state.days[k] = {};
    return state.days[k];
  }
  function totals(k) {
    var d = dayData(k), cal = 0, price = 0;
    meals.forEach(function (m) {
      var i = Number(d[m]);
      if (Number.isInteger(i) && menu[i]) {
        cal += menu[i].cal; price += menu[i].price;
      }
    });
    return { cal: cal, price: price };
  }
  function money(n) {
    return "₹" + Math.max(0, Number(n) || 0).toLocaleString("en-IN");
  }
  if (!document.getElementById("v3-mealplan-css")) {
    var css = document.createElement("style");
    css.id = "v3-mealplan-css";
    css.textContent = `
      .v3mealplan-wrap{color:var(--ink-primary);display:grid;gap:16px;font-family:var(--font-sans)}
      .v3mealplan-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .v3mealplan-title{font-family:var(--font-serif);font-size:21px;font-weight:700}
      .v3mealplan-day{background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;padding:16px;display:grid;gap:12px}
      .v3mealplan-date{font-weight:700;font-size:16px}
      .v3mealplan-item{display:grid;gap:8px}
      .v3mealplan-label{font-size:14px;font-weight:600}
      .v3mealplan-select{width:100%;min-height:46px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px}
      .v3mealplan-info{display:flex;justify-content:space-between;gap:8px;font-size:14px;color:var(--ink-secondary)}
      .v3mealplan-total{border-top:1px solid var(--border-soft);padding-top:12px;display:grid;gap:10px}
      .v3mealplan-bar{height:9px;background:var(--surf-mint);border-radius:9px;overflow:hidden}
      .v3mealplan-fill{height:100%;background:var(--accent-bottle);border-radius:9px}
      .v3mealplan-actions{display:flex;gap:8px;flex-wrap:wrap}
      .v3mealplan-actions button{min-height:44px;padding:10px 14px;border-radius:9px;font-size:14px;font-weight:600;white-space:nowrap;flex:0 0 auto}
      .v3mealplan-primary{background:var(--accent-bottle);color:white;border:0}
      .v3mealplan-secondary{background:var(--bg-ivory);border:1px solid var(--border-soft);color:var(--ink-primary)}
      .v3mealplan-muted{font-size:14px;color:var(--ink-muted)}
      .v3mealplan-saved{font-size:14px;color:var(--accent-bottle)}
    `;
    document.head.appendChild(css);
  }
  function render() {
    var today = new Date(), html = "";
    html += '<div class="v3mealplan-wrap"><div class="v3mealplan-head">';
    html += '<div class="v3mealplan-title">Meal Planner</div>';
    html += '<span class="v3mealplan-saved">Saved</span></div>';
    for (var n = 0; n < 3; n++) {
      var date = shift(today, n), k = dateKey(date), t = totals(k);
      var label = n === 0 ? "Today" : n === 1 ? "Tomorrow" : date.toLocaleDateString("en-IN", { weekday: "long" });
      html += '<section class="v3mealplan-day"><div class="v3mealplan-head"><span class="v3mealplan-date">' + esc(label) + '</span><span class="v3mealplan-muted">' + esc(date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })) + '</span></div>';
      meals.forEach(function (m) {
        var selected = dayData(k)[m];
        html += '<div class="v3mealplan-item"><label class="v3mealplan-label">' + esc(m) + '</label>';
        html += '<select class="v3mealplan-select" data-action="lab-mealplan-select" data-day="' + esc(k) + '" data-meal="' + esc(m) + '">';
        html += '<option value="">Choose a meal</option>';
        menu.forEach(function (o, i) {
          html += '<option value="' + i + '"' + (String(selected) === String(i) ? " selected" : "") + '>' + esc(o.name) + ' · ' + o.cal + ' kcal · ' + money(o.price) + '</option>';
        });
        html += '</select></div>';
      });
      html += '<div class="v3mealplan-total"><div class="v3mealplan-info"><strong>Daily total</strong><strong>' + t.cal + ' kcal</strong></div>';
      html += '<div class="v3mealplan-info"><span>Food budget</span><strong>' + money(t.price) + ' / ₹250</strong></div>';
      html += '<div class="v3mealplan-bar"><div class="v3mealplan-fill" style="width:' + Math.min(100, t.price / 250 * 100) + '%"></div></div>';
      html += '<div class="v3mealplan-info"><span>' + (t.price > 250 ? "Over budget" : money(250 - t.price) + " remaining") + '</span><span>' + Math.round(t.price / 250 * 100) + '% used</span></div></div>';
      html += '<div class="v3mealplan-actions"><button class="v3mealplan-secondary" data-action="lab-mealplan-copy" data-day="' + esc(k) + '">Copy yesterday plan</button><button class="v3mealplan-secondary" data-action="lab-mealplan-clear" data-day="' + esc(k) + '">Clear day</button></div></section>';
    }
    html += '<div class="v3mealplan-muted">Daily budget: ₹250 · Prices and nutrition are per serving.</div></div>';
    return html;
  }
  function refresh() {
    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts[key] = {
    title: "Meal Planner",
    blurb: "Plan meals, track calories and stay within your daily food budget.",
    cat: "campus",
    render: render,
    handleInput: function (el) {
      if (!el || el.dataset.action !== prefix + "select") return;
      var d = el.dataset.day, m = el.dataset.meal;
      if (!d || meals.indexOf(m) < 0) return;
      var v = el.value;
      if (v === "") delete dayData(d)[m];
      else if (menu[Number(v)]) dayData(d)[m] = Number(v);
      refresh();
      return true;
    },
    handleAction: function (act, el) {
      if (!act || act.indexOf(prefix) !== 0) return false;
      var d = el.dataset.day;
      if (!d) return false;
      if (act === prefix + "clear") {
        delete state.days[d];
        refresh();
        if (typeof window.showToast === "function") window.showToast("Day cleared", "Your meal selections have been removed.");
        return true;
      }
      if (act === prefix + "copy") {
        var yesterday = dateKey(shift(new Date(d + "T12:00:00"), -1));
        var previous = state.history[yesterday] || state.days[yesterday];
        if (!previous || !meals.some(function (m) { return previous[m] !== undefined; })) {
          if (typeof window.showToast === "function") window.showToast("No previous plan", "Choose meals for yesterday first.");
          return true;
        }
        state.days[d] = Object.assign({}, previous);
        refresh();
        if (typeof window.showToast === "function") window.showToast("Plan copied", "Yesterday's meals are now selected.");
        return true;
      }
      return false;
    }
  };
})();

