
(function () {
  var key = "groupbuy", pre = "lab-groupbuy-", sk = "v3_groupbuy";
  var deals = [
    { id: "stationery", name: "Stationery Pack", desc: "Pens, highlighters, sticky notes and folders", target: 30, joined: 18, prices: [299, 259, 229], days: 3 },
    { id: "hoodie", name: "FLAME Hoodie", desc: "Premium cotton, embroidered university crest", target: 40, joined: 26, prices: [899, 799, 699], days: 5 },
    { id: "labcoat", name: "Lab Coat", desc: "White cotton coat, stitched name pocket", target: 25, joined: 14, prices: [599, 549, 499], days: 4 },
    { id: "powerbank", name: "Power Bank", desc: "20,000 mAh, USB-C fast charging", target: 35, joined: 21, prices: [1099, 999, 899], days: 6 },
    { id: "notebooks", name: "Notebook Bundle", desc: "Five A4 ruled notebooks, 200 pages each", target: 50, joined: 37, prices: [249, 219, 189], days: 2 }
  ];
  var memory = {}, state = {};
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) {
    return "₹" + (Number(n) || 0).toLocaleString("en-IN");
  }
  function load() {
    try {
      var v = localStorage.getItem(sk);
      return v ? JSON.parse(v) : memory;
    } catch (e) { return memory; }
  }
  state = load();
  if (!state.orders) state.orders = {};
  if (!state.counts) state.counts = {};
  deals.forEach(function (d) {
    if (!Number.isFinite(state.counts[d.id])) state.counts[d.id] = d.joined;
  });
  function save() {
    state.saved = new Date().toISOString();
    memory = state;
    try { localStorage.setItem(sk, JSON.stringify(state)); } catch (e) {}
  }
  function price(d) {
    var n = state.counts[d.id] || 0;
    return n >= d.target ? d.prices[2] : n >= d.target * 0.6 ? d.prices[1] : d.prices[0];
  }
  function total() {
    return deals.reduce(function (sum, d) {
      return sum + (state.orders[d.id] || 0) * price(d);
    }, 0);
  }
  if (!document.getElementById("v3-groupbuy-css")) {
    var css = document.createElement("style");
    css.id = "v3-groupbuy-css";
    css.textContent = `
      .v3groupbuy-wrap{display:grid;gap:16px;color:var(--ink-primary);font-family:var(--font-sans)}
      .v3groupbuy-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
      .v3groupbuy-title{font:700 21px var(--font-serif)}
      .v3groupbuy-card{background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;padding:16px;display:grid;gap:12px}
      .v3groupbuy-name{font-size:16px;font-weight:700}
      .v3groupbuy-desc,.v3groupbuy-small{font-size:14px;color:var(--ink-secondary);line-height:1.5}
      .v3groupbuy-price{font-size:23px;font-weight:700;color:var(--accent-bottle)}
      .v3groupbuy-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .v3groupbuy-bar{height:9px;border-radius:9px;background:var(--surf-mint);overflow:hidden}
      .v3groupbuy-fill{height:100%;background:var(--accent-bottle)}
      .v3groupbuy-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .v3groupbuy-actions button{min-height:44px;padding:10px 16px;border-radius:9px;font-size:14px;font-weight:600;flex:0 0 auto}
      .v3groupbuy-primary{background:var(--accent-bottle);color:white;border:0}
      .v3groupbuy-secondary{background:var(--bg-ivory);border:1px solid var(--border-soft);color:var(--ink-primary)}
      .v3groupbuy-select{height:44px;min-width:64px;border:1px solid var(--border-soft);border-radius:9px;padding:8px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}
      .v3groupbuy-total{background:var(--surf-mint);padding:16px;border-radius:12px}
      .v3groupbuy-total strong{font-size:23px}
      .v3groupbuy-saved{font-size:14px;color:var(--accent-bottle)}
    `;
    document.head.appendChild(css);
  }
  function render() {
    var html = '<div class="v3groupbuy-wrap">';
    html += '<div class="v3groupbuy-head"><span class="v3groupbuy-title">Group Buy</span><span class="v3groupbuy-saved">Saved</span></div>';
    html += '<div class="v3groupbuy-total"><div class="v3groupbuy-small">My orders total</div><strong>' + esc(money(total())) + '</strong><div class="v3groupbuy-small">Your current group purchase value</div></div>';
    deals.forEach(function (d) {
      var count = state.counts[d.id] || 0;
      var qty = state.orders[d.id] || 0;
      var p = price(d);
      var pct = Math.min(100, count / d.target * 100);
      html += '<section class="v3groupbuy-card">';
      html += '<div class="v3groupbuy-row"><span class="v3groupbuy-name">' + esc(d.name) + '</span><span class="v3groupbuy-small">' + esc(d.days) + ' days left</span></div>';
      html += '<div class="v3groupbuy-desc">' + esc(d.desc) + '</div>';
      html += '<div class="v3groupbuy-row"><span class="v3groupbuy-price">' + esc(money(p)) + '</span><span class="v3groupbuy-small">per unit</span></div>';
      html += '<div class="v3groupbuy-row"><span class="v3groupbuy-small">' + esc(count) + ' joined</span><span class="v3groupbuy-small">Target: ' + esc(d.target) + '</span></div>';
      html += '<div class="v3groupbuy-bar"><div class="v3groupbuy-fill" style="width:' + pct + '%"></div></div>';
      html += '<div class="v3groupbuy-small">Price drops as more students join</div>';
      html += '<div class="v3groupbuy-actions"><select class="v3groupbuy-select" aria-label="Quantity" data-action="lab-groupbuy-quantity" data-id="' + esc(d.id) + '">';
      [1, 2, 3].forEach(function (n) {
        html += '<option value="' + n + '"' + ((state.quantities && state.quantities[d.id] || 1) === n ? ' selected' : '') + '>' + n + '</option>';
      });
      html += '</select>';
      if (qty) {
        html += '<span class="v3groupbuy-small">Ordered: ' + esc(qty) + '</span><button class="v3groupbuy-secondary" data-action="lab-groupbuy-leave" data-id="' + esc(d.id) + '">Leave</button>';
      } else {
        html += '<button class="v3groupbuy-primary" data-action="lab-groupbuy-join" data-id="' + esc(d.id) + '">Join</button>';
      }
      html += '</div>';
      if (qty) html += '<div class="v3groupbuy-small">Order value: ' + esc(money(qty * p)) + '</div>';
      html += '</section>';
    });
    html += '<div class="v3groupbuy-small">Prices are per unit in INR. Final group pricing depends on the number of confirmed buyers.</div></div>';
    return html;
  }
  function refresh() {
    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
  }
  window.LabsParts = window.LabsParts || {};
  window.LabsParts[key] = {
    title: "Group Buy",
    blurb: "Join campus bulk purchases and unlock lower prices together.",
    cat: "money",
    render: render,
    handleInput: function (el) {
      if (!el || el.dataset.action !== pre + "quantity") return false;
      var id = el.dataset.id, n = Number(el.value);
      if (!deals.some(function (d) { return d.id === id; }) || [1, 2, 3].indexOf(n) < 0) return false;
      state.quantities = state.quantities || {};
      state.quantities[id] = n;
      refresh();
      return true;
    },
    handleAction: function (act, el) {
      if (!act || act.indexOf(pre) !== 0) return false;
      var id = el.dataset.id;
      var d = deals.find(function (item) { return item.id === id; });
      if (!d) return false;
      if (act === pre + "join") {
        if (state.orders[id]) return true;
        var qty = state.quantities && state.quantities[id] || 1;
        state.orders[id] = qty;
        state.counts[id] = (state.counts[id] || 0) + 1;
        refresh();
        if (typeof window.showToast === "function") window.showToast("You joined the group", d.name + " · " + qty + " unit(s)");
        return true;
      }
      if (act === pre + "leave") {
        if (!state.orders[id]) return true;
        delete state.orders[id];
        state.counts[id] = Math.max(0, (state.counts[id] || 0) - 1);
        refresh();
        if (typeof window.showToast === "function") window.showToast("Order cancelled", d.name + " removed from your orders.");
        return true;
      }
      return false;
    }
  };
})();

