
/* =====================================================================
MODULE: Cafe ordering (Order food from cafe)
SPEC REFS: C1 (9 real campus cafes with real timings/delivery + menus),
           C2 (WhatsApp compose to cafe, simulated, labelled, demo numbers)
           C5 partially (renderAdminCafeOrders fragment for the admin console)
STORE KEYS:
  store.cafeCart = { cafeId: string|null, items: { "category|index": qty }, readyBy: string|null, autopay: bool }
  store.cafeOrders = [ { id, cafe, by, items, total, pay, readyBy, status: 'Placed'|'Ready'|'Collected', ts } ]
  Seed literal to add in createSeedStore():
    cafeCart: { cafeId: null, items: {}, readyBy: null, autopay: false },
    cafeOrders: [],
ENTRY POINTS:
  Views:  CafeModule.renderList()      -> HTML for the cafe list screen
          CafeModule.renderDetail(id)  -> HTML for one cafe's menu screen
  Sheets: add sheet types 'cafe-cart' (cart review + WhatsApp compose preview)
          Merge: in refreshActiveSheet(), before existing branches:
            if (CafeModule.handlesSheet(type)) {
              titleEl.textContent = CafeModule.sheetTitle(type);
              bodyEl.innerHTML = CafeModule.sheetBody(type, extraId);
              return;
            }
  Actions: at the top of the delegated click/submit handler:
            if (CafeModule.handleAction(action, el, e)) return;
          action names used: cafe-open, cafe-add, cafe-inc, cafe-dec,
          cafe-cart-open, cafe-autopay, cafe-wa-send, cafe-order-advance
  Nav:    add a Services entry with data-action="cafe-open" (list) and,
          optionally, a bottom-nav tab pointing at the list screen.
REPLACES: nothing in the current build. Adds the cafe feature set.
CONVENTIONS: global store, saveStore(), scheduleRender(), esc(),
  showToast(title, sub), pushFeedCard({...}), openSheet(type, id)/closeSheet().
  View functions return HTML strings (the app's renderX pattern); no direct
  DOM writes, no frameworks, no CDN.
DATA NOTE: menus below are a curated subset of the real boards transcribed
  from the product owner's note (cafe-menus.md). Entries marked (sample) had
  unreadable prices on the boards and carry plausible values. To reach full
  item coverage, replace CAFE_DATA with the full transcription; nothing else
  changes. Blue Tokai has no board in the note; its items are labelled demo.
===================================================================== */
const CafeModule = (() => {

  const CAFE_DATA = [
    { id:'coffee-nation', name:'Coffee Nation', hours:'8 AM - 12 AM', phone:'9876500101', delivery:null, categories:{
      'Hot Coffees':[['Espresso',70],['Americano',80],['Cappuccino',100],['Cafe Latte',110],['Flat White',140],['Cafe Mocha',180]],
      'Cold Coffee':[['Iced Americano',130],['Iced Latte',150],['Signature Cold Coffee',160],['Iced Mocha',210],['Vietnamese Iced Coffee',210]],
      'Speciality':[['Cold Brew',170],['Cold Brew Lemonade',220],['Kopi Cola',220]],
      'Milk Shakes':[['Vanilla Shake',200],['Oreo Nutella Shake',240],['Ferrero Rocher Shake',280]],
      'Waffles':[['Classic Waffle',200],['Peanut Butter Waffle',260],['Chocolate Overload Waffle',280]],
      'Sandwiches':[['Peri Peri Paneer',200],['Classic Three Cheese Melt',200],['Pesto Paneer',200]],
      'Desserts':[['Brownie',160],['Tiramisu',220],['Choc Mud Cake',220]] } },
    { id:'blue-tokai', name:'Blue Tokai', hours:'8 AM - 10 PM', phone:'9876500102', delivery:null, note:'Full menu lives in the Blue Tokai app. Items below are demo entries.', categories:{
      'Demo picks':[['Hot Latte',180],['Iced Americano',170],['Croissant',140],['Cold Brew Tonic',220]] } },
    { id:'hashtag', name:'Hashtag Cafe', hours:'10 AM - 1 AM', phone:'9876500103', delivery:{window:'12 PM - 1 AM', fee:30}, categories:{
      'Coffee':[['Espresso',50],['Cappuccino',80],['Cafe Latte',90],['Cold Coffee',90],['Mango Espresso',130]],
      'Burgers':[['Aaloo Patty Burger',100],['Cheese Blast Burger',150],['Paneer Patty Burger',180],['Whooper Burger (sample)',190]],
      'Pizza':[['Margherita',220],['Farmhouse',250],['Tandoori Paneer',320],['Hashtag Special',360]],
      'Maggi':[['Plain Maggi',50],['Masala Maggi',60],['Cheese Maggi',80],['Double Cheese Maggi',90]],
      'Momos':[['Steamed Momos',80],['Fried Momos',90],['Paneer Fried Momos',110]],
      'Quick Bites':[['Salted Fries',100],['Peri Peri Fries',130],['Nachos with Salsa',100],['Onion Rings',100]],
      'Sandwiches':[['Veg Club Sandwich',170],['Paneer Tikka Subway',220],['Cheese Corn Sandwich',120]] } },
    { id:'kitkat', name:'KitKat Cafe', hours:'10 AM - 12 AM', phone:'9876500104', delivery:{window:'12 PM - 12 AM', fee:30}, categories:{
      'Sandwiches':[['Corn Masala Cheese',110],['Paneer Tikka',120],['Peri Peri Spicy',100],['Mushroom and Spinach',150]],
      'Burgers':[['Herb Chilli Burger',90],['Cheesy Volcano',150],['Spicy Paneer Burger',160]],
      'Maggi Bowls':[['Original Masala',60],['Peri Peri Maggi',70],['Korean BBQ Maggi',120],['Atiq Masala (sample)',90]],
      'Nescafe Hot':[['Masala Tea',30],['Hot Coffee',35],['Cappuccino',80],['Hot Chocolate',70]],
      'Chill Thrills':[['Frappe',80],['Peach Iced Tea',90],['Kitkat Thick Shake',140]],
      'Desserts':[['Choco Lava Cake',100],['Nutella Filled Donut',140],['Kit Kat Cookies',70]] } },
    { id:'charlies', name:"Charlie's", hours:'8 AM - 11:30 PM', phone:'9876500105', delivery:{window:'12 PM - 11:30 PM', fee:30}, categories:{
      'All Day Breakfast':[['Bun Maska',90],['Creamy Scrambled Paneer',130],['Hash Brown',45],['Breakfast Slider',130]],
      'Sandwiches':[['Veggie Grill',80],['Three Cheese Grill',140],['Tandoori Paneer',140]],
      'Fries':[['Salted Fries',100],['Peri Peri Fries',120],['Mexican Fries',150]],
      'Shawarma':[['Falafel Shawarma',130],['Paneer Shawarma',170]],
      'Pasta':[['Aglio Olio',160],['Arrabiata',180],['Mama Rose',210],['Pesto Pasta',230]],
      'Coffee and Tea':[['Charlie Hot Coffee',50],['Americano',80],['Matcha Latte',170],['Adrak Chai',50]],
      'Shakes':[['Oreo Shake',140],['Kitkat Shake',150]] } },
    { id:'barsha', name:'Barsha', hours:'11:30 AM - 11:30 PM', phone:'9876500106', delivery:{window:'', fee:35}, categories:{
      'Sandwiches':[['Veg Cheese',120],['Cheesy Mushroom',160],['Tandoori Paneer',160]],
      'Pastas':[['Alfredo',190],['Arrabbiata',220],['Pesto',220],['Aglio e Olio',220]],
      'Pizzas':[['Cheese Lover',330],['BBQ Cottage Cheese',290],['Pesto Pizza',300]],
      'Rice Bowls':[['Fajita Cottage Cheese',240],['Asian Bowl',190],['Thai Green Curry',230]],
      'Beverages':[['Chai',20],['Cold Coffee',90],['Cold Moccha',90]] } },
    { id:'korebi', name:'Korebi Coffee Roasters', hours:'8 AM - 9 PM', phone:'9876500107', delivery:null, categories:{
      'Espresso Bar':[['Espresso',110],['Americano',120],['Cappuccino',155],['Latte',175],['Caramel Macchiato',210]],
      'Matcha':[['Iced Matcha Latte',175],['Coconut Matcha Cloud',210],['Strawberry Matcha Tonic',230]],
      'Bakes':[['Butter Croissant',185],['Pain au Chocolat',220],['Almond Croissant',230]],
      'Desserts':[['Chocolate Brownie',220],['Basque Cheesecake',230]],
      'Combos':[['Latte + Brownie Combo',305],['Korebi Fomo + Croissant Combo',305]] } },
    { id:'juice-press', name:'Juice Press', hours:'9:30 AM - 6:30 PM, closed Sundays', phone:'9876500108', delivery:null, categories:{
      'Fresh Juice':[['Lemon Juice',40],['Orange Juice',75],['Watermelon Juice',75],['Mix Fruit Juice',100]],
      'Parathas':[['Alu Paratha (2pc)',105],['Paneer Paratha',95],['Cheese Alu Paratha',125]],
      'Chat':[['Pani Puri',30],['Bhel',50],['Cheese Bhel',75]],
      'Maggi':[['Plain Maggi',50],['Masala Maggi',70],['Cheese Maggi',80]],
      'Sandwiches':[['Cheese Chilli Toast',75],['Alu Cheese Sandwich',85],['Cheesy Paneer Corn (sample)',95],['Paneer Kolhapuri (sample)',110]],
      'Snacks':[['Vada Pav',20],['Poha',30]],
      'Tea and Coffee':[['Tea',15],['Hot Coffee',30],['Cold Coffee',45]] } },
    { id:'blended', name:'Blended (Enavij)', hours:'12 PM - 10 PM', phone:'9876500109', delivery:null, categories:{
      'Sandwiches':[['Mushroom Sandwich',150],['Paneer Bhurji',150],['Veg Cheese Grilled',100],['Healthy Veg',130]],
      'Shakes':[['Protein Shake',160],['Peanut Banana',140],['Mix Berry',140]],
      'Smoothies':[['Strawberry Smoothie',160],['Peanut Butter Smoothie',160]],
      'Hot Beverages':[['Espresso',70],['Americano',80],['Cappuccino',90],['Hot Chocolate',90]],
      'Tea':[['Kashmiri Kahwa',60],['Moroccan Mint',60],['Masala Tea',40]],
      'Wraps':[['Healthy Vegetable Wrap',140],['Healthy Paneer Wrap',150]] } }
  ];

  function cafeOf(id){ return CAFE_DATA.find(c => c.id === id); }
  function inr(n){ return 'Rs ' + Number(n).toLocaleString('en-IN'); }
  function cart(){ return store.cafeCart; }
  function cartCount(){ return Object.values(cart().items).reduce((a,b) => a + b, 0); }
  function cartTotal(){
    const c = cafeOf(cart().cafeId); if (!c) return 0;
    let t = 0;
    for (const k in cart().items){ const [cat, idx] = k.split('|'); t += c.categories[cat][+idx][1] * cart().items[k]; }
    return t;
  }
  function cartLines(){
    const c = cafeOf(cart().cafeId); if (!c) return [];
    return Object.keys(cart().items).map(k => {
      const [cat, idx] = k.split('|'); const it = c.categories[cat][+idx];
      return { qty: cart().items[k], name: it[0], price: it[1] };
    });
  }

  /* ---- view: cafe list ---- */
  function renderList(){
    const rows = CAFE_DATA.map(c => `
      <button type="button" class="ed-card cafe-row" data-action="cafe-open" data-cafe="${c.id}">
        <div class="cafe-row-main">
          <strong>${esc(c.name)}</strong>
          <span class="cafe-row-sub">${esc(c.hours)}${c.delivery ? ' &middot; delivery ' + esc(c.delivery.window) + ', ' + inr(c.delivery.fee) : ''}</span>
        </div>
        <span class="cafe-chev" aria-hidden="true">&gt;</span>
      </button>`).join('');
    return `
      <section class="stack-12 cafe-module">
        <div class="cafe-head">
          <h2 class="cafe-title">Order food from cafe</h2>
          <span class="cafe-tags"></span>
        </div>
        <p class="cafe-sub">Nine campus cafes. Orders go to the cafe as a WhatsApp message.</p>
        ${cartCount() ? `
          <div class="ed-card cafe-cartbar">
            <span><strong>${cartCount()}</strong> items in cart &middot; ${inr(cartTotal())}</span>
            <button type="button" class="btn-primary" data-action="cafe-cart-open">Review order</button>
          </div>` : ''}
        ${rows}
      </section>`;
  }

  /* ---- view: one cafe ---- */
  function renderDetail(cafeId){
    const c = cafeOf(cafeId);
    if (!c) return renderList();
    const q = (store.ui.cafeMenuQuery || '').toLowerCase();
    const cats = Object.keys(c.categories).map(cat => {
      const items = c.categories[cat].filter(it => !q || it[0].toLowerCase().includes(q));
      if (!items.length) return '';
      return `
        <div class="ed-card">
          <h3 class="cafe-cat">${esc(cat)}</h3>
          ${items.map(it => {
            const idx = c.categories[cat].indexOf(it);
            const key = cat + '|' + idx;
            const n = (cart().cafeId === c.id) ? (cart().items[key] || 0) : 0;
            return `
              <div class="cafe-item">
                <span class="cafe-item-name">${esc(it[0])}</span>
                <span class="cafe-item-price">${inr(it[1])}</span>
                ${n ? `
                  <span class="cafe-qty">
                    <button type="button" data-action="cafe-dec" data-cafe="${c.id}" data-k="${esc(key)}" aria-label="Remove one">-</button>
                    <strong>${n}</strong>
                    <button type="button" data-action="cafe-inc" data-cafe="${c.id}" data-k="${esc(key)}" aria-label="Add one">+</button>
                  </span>`
                : `<button type="button" class="btn-secondary" data-action="cafe-inc" data-cafe="${c.id}" data-k="${esc(key)}">Add</button>`}
              </div>`;
          }).join('')}
        </div>`;
    }).join('');
    return `
      <section class="stack-12 cafe-module">
        <button type="button" class="btn-ghost" data-action="cafe-open">&lt; All cafes</button>
        <div class="cafe-head">
          <h2 class="cafe-title">${esc(c.name)}</h2>
          <span class="cafe-tags"></span>
        </div>
        <p class="cafe-sub">${esc(c.hours)}${c.delivery ? ' &middot; delivery ' + esc(c.delivery.window) + ', ' + inr(c.delivery.fee) : ''}</p>
        ${c.note ? `<p class="cafe-note">${esc(c.note)}</p>` : ''}
        <input id="cafeSearch" class="textarea cafe-search" placeholder="Search menu" value="${esc(store.ui.cafeMenuQuery || '')}" data-cafe-search="${c.id}">
        ${cats}
        ${cartCount() && cart().cafeId === c.id ? `
          <button type="button" class="btn-primary cafe-review" data-action="cafe-cart-open">Review and send on WhatsApp (${inr(cartTotal())})</button>` : ''}
      </section>`;
  }

  /* ---- sheet: cart review + WhatsApp compose (C2) ---- */
  function handlesSheet(type){ return type === 'cafe-cart'; }
  function sheetTitle(type){ return 'Your order'; }
  function sheetBody(type){
    const c = cafeOf(cart().cafeId);
    if (!c || !cartCount()) return '<p class="cafe-sub">Your cart is empty.</p>';
    const total = cartTotal(); const fee = c.delivery ? c.delivery.fee : 0;
    const lines = cartLines();
    let msg = 'Hi ' + c.name + ', this is Aditya Doshi from FLAME University. Please prepare: ';
    msg += lines.map(l => l.qty + ' x ' + l.name).join(', ');
    msg += '. Total ' + inr(total) + '. Ready by: ' + (cart().readyBy || 'ASAP') + '.';
    return `
      <div class="stack-12 cafe-module">
        ${lines.map(l => `
          <div class="cafe-item"><span class="cafe-item-name">${l.qty} x ${esc(l.name)}</span><span class="cafe-item-price">${inr(l.price * l.qty)}</span></div>`).join('')}
        ${fee ? `<div class="cafe-item"><span class="cafe-item-name">Delivery (12 PM onwards)</span><span class="cafe-item-price">${inr(fee)}</span></div>` : ''}
        <div class="cafe-item cafe-total"><strong>Total</strong><strong>${inr(total + fee)}</strong></div>
        <label class="cafe-label">Ready by (optional)
          <input class="textarea" id="cafeReadyBy" placeholder="e.g. 12:55 PM, after Accounts lecture" value="${esc(cart().readyBy || '')}">
        </label>
        <div class="ed-card cafe-wa-preview">
          <div class="cafe-wa-head"><strong>WhatsApp message preview</strong></div>
          <p>${esc(msg)}</p>
          <p class="cafe-sub">To: ${esc(c.phone)} (demo number). No real message is sent.</p>
        </div>
        <button type="button" class="btn-primary" data-action="cafe-wa-send">Send order on WhatsApp</button>
        <div class="cafe-autopay">
          <span>Auto-pay from wallet (${inr(store.wallet ? store.wallet.balance : 0)})</span>
          <button type="button" class="switch-track" role="switch" aria-checked="${cart().autopay ? 'true' : 'false'}" data-action="cafe-autopay" aria-label="Auto-pay from wallet"><span class="switch-thumb"></span></button>
        </div>
        <p class="cafe-sub">Auto-pay runs only when you switch it on here. No real money.</p>
      </div>`;
  }

  /* ---- admin fragment (C5): cafe orders list ---- */
  function renderAdminOrders(){
    const active = store.cafeOrders.filter(o => o.status !== 'Collected');
    if (!active.length) return '<div class="ed-card"><strong>Cafe orders</strong><p class="cafe-sub">No active orders.</p></div>';
    return `
      <div class="ed-card">
        <strong>Cafe orders</strong>
        ${active.map(o => `
          <div class="cafe-item">
            <span class="cafe-item-name"><strong>${esc(o.cafe)}</strong> for ${esc(o.by)}<br>
              <span class="cafe-sub">${esc(o.items)} &middot; ${esc(o.pay)}${o.readyBy ? ' &middot; ready by ' + esc(o.readyBy) : ''}</span></span>
            <button type="button" class="btn-secondary" data-action="cafe-order-advance" data-id="${o.id}">${o.status === 'Placed' ? 'Mark ready' : 'Mark collected'}</button>
          </div>`).join('')}
      </div>`;
  }

  /* ---- actions ---- */
  function placeOrder(){
    const c = cafeOf(cart().cafeId); if (!c || !cartCount()) return;
    const total = cartTotal() + (c.delivery ? c.delivery.fee : 0);
    const rb = document.getElementById('cafeReadyBy');
    if (rb) cart().readyBy = rb.value.trim() || null;
    let pay = 'Pay at pickup';
    if (cart().autopay && window.WalletModule){
      const res = WalletModule.charge(total, c.name + ' order');
      pay = res.ok ? 'Paid via wallet' : 'Wallet short, pay at pickup';
    }
    const order = {
      id: 'ord-' + Date.now(), cafe: c.name, by: store.auth.studentLabel || 'Aditya Doshi',
      items: cartLines().map(l => l.qty + ' x ' + l.name).join(', '), total,
      pay, readyBy: cart().readyBy, status: 'Placed', ts: Date.now()
    };
    store.cafeOrders.unshift(order);
    store.cafeCart = { cafeId: null, items: {}, readyBy: null, autopay: false };
    saveStore();
    closeSheet();
    pushFeedCard({
      bucket: 'Cafe', badge: c.name,
      headline: 'Order placed via WhatsApp',
      detail: order.items + ' &middot; ' + pay,
      refType: 'order', refId: order.id, simulatedLabel: '',
      toastSub: 'No real message was sent'
    });
  }

  function handleAction(action, el, e){
    const ds = el.dataset || {};
    if (action === 'cafe-open'){
      store.ui.tab = 'services'; store.ui.cafeView = ds.cafe ? 'detail' : 'list';
      store.ui.cafeId = ds.cafe || null;
      saveStore(); scheduleRender(); return true;
    }
    if (action === 'cafe-inc' || action === 'cafe-dec'){
      if (cart().cafeId !== ds.cafe) store.cafeCart = { cafeId: ds.cafe, items: {}, readyBy: null, autopay: false };
      const k = ds.k;
      cart().items[k] = (cart().items[k] || 0) + (action === 'cafe-inc' ? 1 : -1);
      if (cart().items[k] <= 0) delete cart().items[k];
      if (!Object.keys(cart().items).length) store.cafeCart = { cafeId: null, items: {}, readyBy: null, autopay: false };
      saveStore(); scheduleRender(); return true;
    }
    if (action === 'cafe-cart-open'){ openSheet('cafe-cart'); return true; }
    if (action === 'cafe-autopay'){ cart().autopay = !cart().autopay; saveStore(); refreshActiveSheet(); return true; }
    if (action === 'cafe-wa-send'){ placeOrder(); return true; }
    if (action === 'cafe-order-advance'){
      const o = store.cafeOrders.find(x => x.id === ds.id);
      if (o){ o.status = o.status === 'Placed' ? 'Ready' : 'Collected'; saveStore(); scheduleRender(); showToast('Order ' + o.status.toLowerCase(), o.cafe); }
      return true;
    }
    return false;
  }

  /* live menu search: wire via the app's input delegation
     (data-cafe-search) or call this from the global input handler */
  function handleInput(el){
    if (el.dataset && el.dataset.cafeSearch !== undefined){
      store.ui.cafeMenuQuery = el.value; saveStore(); scheduleRender(); return true;
    }
    return false;
  }

  return { CAFE_DATA, cafeOf, renderList, renderDetail, renderAdminOrders,
           handlesSheet, sheetTitle, sheetBody, handleAction, handleInput,
           cartCount, cartTotal };
})();

/* =====================================================================
MODULE: Wallet
SPEC REFS: C4 (balance, top-up flow simulated, transaction history,
           auto-pay only when the user explicitly says so, labelled)
           C5 partially (renderAdminOverview fragment for the admin console)
STORE KEYS:
  store.wallet = { balance: number, txns: [ { id, what, amt, when, kind: 'credit'|'debit', ts } ] }
  Seed literal to add in createSeedStore():
    wallet: { balance: 850, txns: [ { id: 'w-seed-1', what: 'Top-up', amt: 500, when: 'Dec 6', kind: 'credit', ts: Date.now() } ] },
ENTRY POINTS:
  View:   WalletModule.render() -> HTML for the wallet screen
          WalletModule.renderAdminOverview() -> fragment for the admin console
  Sheet:  sheet type 'wallet-topup'
          Merge: in refreshActiveSheet(), before existing branches:
            if (WalletModule.handlesSheet(type)) {
              titleEl.textContent = WalletModule.sheetTitle(type);
              bodyEl.innerHTML = WalletModule.sheetBody(type);
              return;
            }
  Actions: at the top of the delegated click/submit handler:
            if (WalletModule.handleAction(action, el, e)) return;
          action names used: wallet-open, wallet-topup-open, wallet-topup-submit
  API:    WalletModule.charge(amount, label) -> { ok: bool }
          Used by CafeModule and GyaanModule for auto-pay. Debits only on
          explicit user say-so (the caller collects that consent first).
REPLACES: nothing in the current build.
CONVENTIONS: global store, saveStore(), scheduleRender(), esc(),
  showToast(title, sub), openSheet(type)/closeSheet(); view returns an HTML
  string; no frameworks, no CDN. All money movement is SIMULATED and labelled.
===================================================================== */
const WalletModule = (() => {

  function inr(n){ return 'Rs ' + Number(n).toLocaleString('en-IN'); }
  function ensure(){
    if (!store.wallet) store.wallet = { balance: 0, txns: [] };
    return store.wallet;
  }

  /* debit helper for cafe auto-pay. Never call without explicit user consent
     collected in the calling flow (C4 rule). */
  function charge(amount, label){
    const w = ensure();
    if (w.balance < amount) return { ok: false };
    w.balance -= amount;
    w.txns.unshift({ id: 'w-' + Date.now(), what: label || 'Payment', amt: -amount, when: 'Just now', kind: 'debit', ts: Date.now() });
    saveStore();
    return { ok: true };
  }

  function topUp(amount){
    const w = ensure();
    w.balance += amount;
    w.txns.unshift({ id: 'w-' + Date.now(), what: 'Top-up', amt: amount, when: 'Just now', kind: 'credit', ts: Date.now() });
    saveStore();
  }

  function render(){
    const w = ensure();
    return `
      <section class="stack-12 wallet-module">
        <div class="cafe-head">
          <h2 class="cafe-title">Wallet</h2>
          <span class="cafe-tags"></span>
        </div>
        <div class="ed-card wallet-balance">
          <span class="wallet-balance-n">${inr(w.balance)}</span>
          <span class="cafe-sub">available balance. No real money moves.</span>
        </div>
        <button type="button" class="btn-primary" data-action="wallet-topup-open">Top up</button>
        <h3 class="cafe-cat">History</h3>
        <div class="ed-card">
          ${w.txns.length ? w.txns.map(t => `
            <div class="cafe-item">
              <span class="cafe-item-name">${esc(t.what)}<br><span class="cafe-sub">${esc(t.when)}</span></span>
              <span class="cafe-item-price" style="color:${t.kind === 'credit' ? 'var(--green)' : 'var(--cherry)'}">${t.kind === 'credit' ? '+ ' : '- '}${inr(Math.abs(t.amt))}</span>
            </div>`).join('') : '<p class="cafe-sub">No transactions yet.</p>'}
        </div>
        <h3 class="cafe-cat">Cafe orders</h3>
        <div class="ed-card">
          ${(store.cafeOrders && store.cafeOrders.length) ? store.cafeOrders.map(o => `
            <div class="cafe-item">
              <span class="cafe-item-name">${esc(o.cafe)}<br><span class="cafe-sub">${esc(o.items)} &middot; ${esc(o.pay)}</span></span>
              <span class="cafe-tag ${o.status === 'Collected' ? '' : 'sim'}">${esc(o.status)}</span>
            </div>`).join('') : '<p class="cafe-sub">No orders yet.</p>'}
        </div>
      </section>`;
  }

  function renderAdminOverview(){
    const w = ensure();
    const inflow = w.txns.reduce((a, b) => a + (b.kind === 'credit' ? b.amt : 0), 0);
    const spend = w.txns.reduce((a, b) => a + (b.kind === 'debit' ? Math.abs(b.amt) : 0), 0);
    return `
      <div class="ed-card">
        <strong>Wallet overview</strong>
        <div class="cafe-item"><span class="cafe-item-name">Total top-ups</span><span class="cafe-item-price">${inr(inflow)}</span></div>
        <div class="cafe-item"><span class="cafe-item-name">Cafe spends</span><span class="cafe-item-price">${inr(spend)}</span></div>
        <div class="cafe-item"><span class="cafe-item-name">Aditya Doshi balance</span><span class="cafe-item-price">${inr(w.balance)}</span></div>
      </div>`;
  }

  function handlesSheet(type){ return type === 'wallet-topup'; }
  function sheetTitle(){ return 'Top up wallet'; }
  function sheetBody(){
    return `
      <div class="stack-12 wallet-module">
        <p class="cafe-sub">UPI or card in production. Nothing real is charged here.</p>
        <form data-wallet-topup="1">
          <label class="cafe-label">Amount (Rs)
            <input class="textarea" name="amt" inputmode="numeric" placeholder="500" required>
          </label>
          <button type="submit" class="btn-primary">Top up</button>
        </form>
      </div>`;
  }

  function handleAction(action, el, e){
    if (action === 'wallet-open'){
      store.ui.tab = 'services'; store.ui.walletView = true;
      saveStore(); scheduleRender(); return true;
    }
    if (action === 'wallet-topup-open'){ openSheet('wallet-topup'); return true; }
    return false;
  }

  /* call from the global submit handler before other branches */
  function handleSubmit(form){
    if (form.dataset && form.dataset.walletTopup){
      const amt = Math.max(1, parseInt(form.amt.value, 10) || 0);
      topUp(amt);
      closeSheet();
      showToast('Wallet topped up', inr(amt) + ' added. No real money moved.');
      scheduleRender();
      return true;
    }
    return false;
  }

  return { render, renderAdminOverview, charge, topUp, handlesSheet, sheetTitle, sheetBody, handleAction, handleSubmit };
})();

/* =====================================================================
MODULE: GyaanAI cafe pre-order flow
SPEC REFS: C3 (typed or spoken command like "I want my americano from
           Coffee Nation ready after my accounts lecture": reads the
           timetable, resolves lecture end, confirms ready-by, asks
           "Do you want to auto pay via your wallet?", on yes pays
           simulated, shows confirmation. Suggestion chips in the Gyaan tab.)
           M14 partially (Ask Gyan availability)
STORE KEYS:
  store.gyaanPending = null | { cafeId, key, name, amount, readyBy, summary }
  Seed literal to add in createSeedStore():
    gyaanPending: null,
  (uses existing store.gyaanHistory, store.cafeCart, store.cafeOrders,
   store.wallet via CafeModule and WalletModule)
ENTRY POINTS:
  Intent hook: in runGyaanCommand(rawText), right after the history push,
    add:  if (GyaanModule.tryCafeIntent(q)) return;
  Pending card: inside renderStudentGyaan(), after the history list, add:
    ${GyaanModule.renderPendingCard()}
  Suggestion chips: inside renderStudentGyaan(), near the input row, add:
    ${GyaanModule.renderChips()}
  Actions: at the top of the delegated click handler:
    if (GyaanModule.handleAction(action, el)) return;
    action names used: gyaan-chip, gyaan-pay-yes, gyaan-pay-no
REPLACES: nothing. Extends the existing Gyaan tab.
CONVENTIONS: global store, saveStore(), scheduleRender(), esc(),
  showToast(title, sub), pushFeedCard({...}); returns HTML strings; no
  frameworks, no CDN. The assistant is SIMULATED (local intent parser) and
  labelled. Voice input is simulated: the mic button toasts a label.
TIMETABLE: module-owned demo schedule (below). When the Class Schedule
  parity module (M2) lands, swap TIMETABLE for its data source.
===================================================================== */
const GyaanModule = (() => {

  const TIMETABLE = {
    Mon:[{ code:'FIN-502', name:'Financial Accounting', short:'accounts', t:'09:00-10:30', room:'Chanakya 001' },{ code:'MKT-510', name:'Marketing Management', short:'marketing', t:'11:00-12:30', room:'Chanakya 101' },{ code:'STAT-530', name:'Business Statistics', short:'statistics', t:'14:00-15:30', room:'Chanakya 001' }],
    Tue:[{ code:'OB-521', name:'Organizational Behaviour', short:'ob', t:'09:00-10:30', room:'Chanakya 101' },{ code:'ECO-540', name:'Managerial Economics', short:'economics', t:'11:00-12:30', room:'Chanakya 001' },{ code:'DM-555', name:'Digital Marketing', short:'digital', t:'15:45-17:15', room:'Chanakya 102' }],
    Wed:[{ code:'FIN-502', name:'Financial Accounting', short:'accounts', t:'09:00-10:30', room:'Chanakya 001' },{ code:'STAT-530', name:'Business Statistics', short:'statistics', t:'11:00-12:30', room:'Chanakya 101' },{ code:'MKT-510', name:'Marketing Management', short:'marketing', t:'14:00-15:30', room:'Chanakya 101' }],
    Thu:[{ code:'ECO-540', name:'Managerial Economics', short:'economics', t:'09:00-10:30', room:'Chanakya 001' },{ code:'DM-555', name:'Digital Marketing', short:'digital', t:'11:00-12:30', room:'Chanakya 102' },{ code:'OB-521', name:'Organizational Behaviour', short:'ob', t:'14:00-15:30', room:'Chanakya 101' }],
    Fri:[{ code:'MKT-510', name:'Marketing Management', short:'marketing', t:'09:00-10:30', room:'Chanakya 101' },{ code:'FIN-502', name:'Financial Accounting', short:'accounts', t:'11:00-12:30', room:'Chanakya 001' },{ code:'STAT-530', name:'Business Statistics', short:'statistics', t:'14:00-15:30', room:'Chanakya 001' }],
    Sat:[{ code:'DM-555', name:'Digital Marketing', short:'digital', t:'10:00-11:30', room:'Chanakya 102' },{ code:'ECO-540', name:'Managerial Economics', short:'economics', t:'12:00-13:30', room:'Chanakya 001' }]
  };
  const CHIPS = [
    'Keep my americano from Coffee Nation ready after my accounts lecture',
    'What is due this week?',
    'Show my attendance',
    'Book the gym tomorrow at 7 AM',
    'What is for lunch today?',
    'When is my next warden meeting?'
  ];

  function todayName(){ return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date().getDay()]; }
  function push(sender, text){
    store.gyaanHistory.push({ id: 'gy-' + (sender === 'user' ? 'u' : 'a') + '-' + Date.now(), sender, text });
  }

  function resolveLecture(low){
    const day = TIMETABLE[todayName()] || [];
    if (!day.length) return null;
    const hit = day.find(s => low.includes(s.short) || low.includes(s.name.toLowerCase()));
    return hit || day[day.length - 1];
  }

  /* returns true when the command was handled as a cafe pre-order */
  function tryCafeIntent(q){
    const low = q.toLowerCase();
    if (!window.CafeModule) return false;
    const cafe = CafeModule.CAFE_DATA.find(c =>
      low.includes(c.name.toLowerCase().split(' ')[0].toLowerCase()) || low.includes(c.id));
    const wantsOrder = low.includes('want') || low.includes('ready') || low.includes('order') || low.includes('keep');
    if (!cafe || !wantsOrder) return false;

    let item = null, key = null;
    for (const cat of Object.keys(cafe.categories)){
      for (let i = 0; i < cafe.categories[cat].length; i++){
        const it = cafe.categories[cat][i];
        const words = it[0].toLowerCase().replace(/[^a-z ]/g, '').split(' ').filter(w => w.length > 3);
        if (words.some(w => low.includes(w))){ item = it; key = cat + '|' + i; break; }
      }
      if (item) break;
    }
    if (!item){
      push('assistant', 'I found ' + esc(cafe.name) + ' but could not match the item. Open the cafe and tap Add, or name the item a little differently. (parser)');
      saveStore(); scheduleRender(); return true;
    }

    let readyBy = 'ASAP';
    if (low.includes('after') && (low.includes('lecture') || low.includes('class'))){
      const lec = resolveLecture(low);
      if (lec){
        const end = lec.t.split('-')[1]; const [hh, mm] = end.split(':').map(Number);
        const dt = new Date(); dt.setHours(hh, mm + 10, 0, 0);
        readyBy = dt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
      }
    }

    store.cafeCart = { cafeId: cafe.id, items: { [key]: 1 }, readyBy: readyBy === 'ASAP' ? null : readyBy, autopay: false };
    store.gyaanPending = {
      cafeId: cafe.id, key, name: item[0],
      amount: item[1] + (cafe.delivery ? cafe.delivery.fee : 0),
      readyBy, summary: item[0] + ' from ' + cafe.name + ' will be ready at ' + readyBy
    };
    push('assistant', 'Done. <strong>' + esc(item[0]) + '</strong> from ' + esc(cafe.name) + ' will be ready at <strong>' + esc(readyBy) + '</strong>. Do you want to auto pay via your wallet? Balance ' +
      ('Rs ' + (store.wallet ? store.wallet.balance : 0)) + '.');
    saveStore(); scheduleRender(); return true;
  }

  function renderPendingCard(){
    const p = store.gyaanPending;
    if (!p) return '';
    return `
      <div class="ed-card gyaan-pending">
        <strong>${esc(p.summary)}</strong>
        <p class="cafe-sub">Do you want to auto pay via your wallet?</p>
        <div class="card-bottom-bar">
          <button type="button" class="btn-primary" data-action="gyaan-pay-yes">Yes, pay Rs ${p.amount}</button>
          <button type="button" class="btn-ghost" data-action="gyaan-pay-no">Not now</button>
        </div>
      </div>`;
  }

  function renderChips(){
    return `<div class="gyaan-chips">${CHIPS.map(c =>
      `<button type="button" class="know-more-btn bottle gyaan-chip" data-action="gyaan-chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  }

  function payYes(){
    const p = store.gyaanPending; if (!p) return;
    const cafe = CafeModule.cafeOf(p.cafeId);
    if (window.WalletModule){
      const res = WalletModule.charge(p.amount, cafe.name + ' (Gyaan auto-pay)');
      if (res.ok){
        store.cafeOrders.unshift({
          id: 'ord-' + Date.now(), cafe: cafe.name, by: store.auth.studentLabel || 'Aditya Doshi',
          items: '1 x ' + p.name, total: p.amount, pay: 'Paid via wallet',
          readyBy: p.readyBy === 'ASAP' ? null : p.readyBy, status: 'Placed', ts: Date.now()
        });
        push('assistant', 'Paid Rs ' + p.amount + ' from your wallet. Order confirmed with ' + esc(cafe.name) + '. Collect at ' + esc(p.readyBy) + '. The cafe got your order as a WhatsApp message.');
        pushFeedCard({ bucket: 'Cafe', badge: cafe.name, headline: 'Gyaan placed your cafe order', detail: '1 x ' + p.name + ', paid via wallet', refType: 'order', refId: '', simulatedLabel: '' });
      } else {
        push('assistant', 'Your wallet is short. Top up from the Wallet screen, then say yes again.');
      }
    }
    store.gyaanPending = null;
    saveStore(); scheduleRender();
  }

  function handleAction(action, el){
    if (action === 'gyaan-chip'){
      const text = (el.dataset && el.dataset.c) || '';
      if (!text) return false;
      push('user', text);
      if (!tryCafeIntent(text)){
        push('assistant', 'I can help with classes, dues, attendance, cafes, bookings, the mess menu and warden meetings. Try the cafe pre-order chip.');
        saveStore(); scheduleRender();
      }
      return true;
    }
    if (action === 'gyaan-pay-yes'){ payYes(); return true; }
    if (action === 'gyaan-pay-no'){
      const p = store.gyaanPending;
      push('assistant', 'No problem. Your item is in the cart under ' + esc(CafeModule.cafeOf(p.cafeId).name) + '. Pay at pickup, or auto-pay from the cart sheet.');
      store.gyaanPending = null; saveStore(); scheduleRender(); return true;
    }
    return false;
  }

  return { tryCafeIntent, renderPendingCard, renderChips, handleAction, TIMETABLE, CHIPS };
})();

/* =====================================================================
MODULE: MyFLAME portal parity
SPEC REFS: M1-M15 (programs, schedule, attendance + admin marking,
  examinations, catalogue, library e-resources, Book Slot + My Bookings,
  Assist desk, Events + host wizard, Knowledge Base, Course Feedback,
  Resources hub, Home widgets, Ask Gyan entry points, Notifications)
STORE KEYS:
  store.myflame = {
    bookings:  [ { id, resource, start, end, status, purpose, attendees } ],
    tickets:   [ { id, type, subject, raised, resolved, status, desc } ],
    events:    [ { id, title, cat, when, where, by, status, registered, approved, desc, audience, lang } ],
    rsvps:     { meetingId: 'Going'|'Not going'|'Maybe' },
    feedbackDone: { courseCode: true },
    attDelta:  { courseCode: { absent: n, present: n } },
    attDraft:  { studentName: 'Present'|'Absent' } | null,
    hostDraft: object | null,
    bookDraft: { fac, res, date, time } | null,
    schedView: 'Day'|'Week'|'Month'|'List',
    kbQuery:   string,
    evTab:     'All'|'Upcoming'|'Past'|'Registered'
  }
  Seed literal to add in createSeedStore():
    myflame: { bookings: [ { id: 'BK-1001', resource: 'Swimming Pool', start: 'Dec 7, 6:00 AM', end: 'Dec 7, 7:00 AM', status: 'Booked', purpose: 'Practice', attendees: '' } ],
      tickets: [ { id: 'CRN-2041', type: 'Help Desk', subject: 'Projector issue in Chanakya 101', raised: 'Dec 5', resolved: '', status: 'In Progress', desc: 'Projector flickers during presentations.' } ],
      events: [], rsvps: {}, feedbackDone: {}, attDelta: {}, attDraft: null,
      hostDraft: null, bookDraft: null, schedView: 'Day', kbQuery: '', evTab: 'All' },
ENTRY POINTS:
  View:   MyflameModule.render(screen, arg) -> HTML string. Screens:
          'programs' (M1) 'schedule' (M2) 'attendance' (M3) 'exams' (M4)
          'catalogue' (M5) 'library' (M6) 'bookslot' (M7) 'mybookings' (M7)
          'assist' (M8) 'events' (M9) 'kb' (M10) 'feedback' (M11)
          'resources' (M12) 'homeWidgets' (M13) 'notifications' (M15)
          M14 (Ask Gyan everywhere) is covered by GyaanModule; the ticket
          form's auto-create button fires action 'myflame-gyan-autofill'.
  Sheet:  sheet types 'myflame-ticket', 'myflame-host', 'myflame-att', 'myflame-hallticket'
          Merge: in refreshActiveSheet(), before existing branches:
            if (MyflameModule.handlesSheet(type)) {
              titleEl.textContent = MyflameModule.sheetTitle(type);
              bodyEl.innerHTML = MyflameModule.sheetBody(type, extraId);
              return;
            }
  Actions: at the top of the delegated click handler:
            if (MyflameModule.handleAction(action, el, e)) return;
  Submit:  at the top of the delegated submit handler:
            if (MyflameModule.handleSubmit(form)) return true;
  Input:   in the delegated input handler:
            if (MyflameModule.handleInput(el)) return;
REPLACES: any existing placeholder screens for the M1-M15 surfaces.
CONVENTIONS: global store, saveStore(), scheduleRender(), esc(),
  showToast(title, sub), openSheet(type, extraId)/closeSheet(),
  pushFeedCard({bucket, badge, headline, detail, refType, refId});
  views return HTML strings; ed-card / btn-primary / pill classes; no
  frameworks, no CDN. Demo data only; simulated parts carry a SIMULATED tag.
===================================================================== */
const MyflameModule = (() => {

  /* ---- demo data (M-spec mirrors of the real portal structure) ---- */
  const PROGRAMS = [
    ['PE-2025-0117', 'MBA (Post Graduate Programme)', 'Term 1, 2025-26', '34'],
    ['PE-2025-0118', 'MBA Minor: Business Analytics', 'Term 2, 2025-26', '8']
  ];
  const WEEK = ['Mon','Tue','Wed','Thu','Fri','Sat'];
  const SCHEDULE = {
    Mon:[{c:'FIN-502',t:'09:00-10:30',room:'Chanakya 001'},{c:'MKT-510',t:'11:00-12:30',room:'Chanakya 101'},{c:'STAT-530',t:'14:00-15:30',room:'Chanakya 001'}],
    Tue:[{c:'OB-521',t:'09:00-10:30',room:'Chanakya 101'},{c:'ECO-540',t:'11:00-12:30',room:'Chanakya 001'},{c:'DM-555',t:'15:45-17:15',room:'Chanakya 102'}],
    Wed:[{c:'FIN-502',t:'09:00-10:30',room:'Chanakya 001'},{c:'STAT-530',t:'11:00-12:30',room:'Chanakya 101'},{c:'MKT-510',t:'14:00-15:30',room:'Chanakya 101'}],
    Thu:[{c:'ECO-540',t:'09:00-10:30',room:'Chanakya 001'},{c:'DM-555',t:'11:00-12:30',room:'Chanakya 102'},{c:'OB-521',t:'14:00-15:30',room:'Chanakya 101'}],
    Fri:[{c:'MKT-510',t:'09:00-10:30',room:'Chanakya 101'},{c:'FIN-502',t:'11:00-12:30',room:'Chanakya 001'},{c:'STAT-530',t:'14:00-15:30',room:'Chanakya 001'}],
    Sat:[{c:'DM-555',t:'10:00-11:30',room:'Chanakya 102'},{c:'ECO-540',t:'12:00-13:30',room:'Chanakya 001'}]
  };
  const COURSES = {
    'FIN-502': { name: 'Financial Accounting', short: 'Accounts', faculty: 'Prof. A' },
    'MKT-510': { name: 'Marketing Management', short: 'Marketing', faculty: 'Prof. B' },
    'OB-521':  { name: 'Organizational Behaviour', short: 'OB', faculty: 'Prof. C' },
    'STAT-530':{ name: 'Business Statistics', short: 'Statistics', faculty: 'Prof. D' },
    'ECO-540': { name: 'Managerial Economics', short: 'Economics', faculty: 'Prof. E' },
    'DM-555':  { name: 'Digital Marketing', short: 'DigMkt', faculty: 'Prof. F' }
  };
  const ATTENDANCE = [
    { code:'FIN-502', name:'Financial Accounting', sec:'A', absent:2, present:20 },
    { code:'MKT-510', name:'Marketing Management', sec:'A', absent:1, present:21 },
    { code:'OB-521',  name:'Organizational Behaviour', sec:'B', absent:4, present:17 },
    { code:'STAT-530',name:'Business Statistics', sec:'A', absent:2, present:19 },
    { code:'ECO-540', name:'Managerial Economics', sec:'B', absent:1, present:20 },
    { code:'DM-555',  name:'Digital Marketing', sec:'A', absent:0, present:18 }
  ];
  const EXAMS_UPCOMING = [
    ['FIN-502','Midterm, Financial Accounting','Dec 16, 10:00 AM','Hall 2'],
    ['STAT-530','Midterm, Business Statistics','Dec 18, 2:00 PM','Hall 1']
  ];
  const EXAMS_DONE = [
    ['ECO-540','Managerial Economics (Midterm)','40 / 50','B+']
  ];
  const CATALOGUE = [
    ['BA-601','Business Analytics','Term 2','3','Prof. D','22 seats left'],
    ['FN-610','Corporate Finance','Term 2','3','Prof. A','15 seats left'],
    ['MK-620','Consumer Behaviour','Term 2','2','Prof. B','30 seats left']
  ];
  const E_RESOURCES = ['EPWRF India Time Series','SCOPUS','EBSCO Business Source','JSTOR','ProQuest ABI/Inform','Emerald Insight','SAGE Journals','Statista'];
  const FACILITIES = {
    'Sports Facilities': [['gym-am','Gym, morning slot'],['gym-pm','Gym, evening slot'],['pool','Swimming Pool']],
    'Conference Rooms': [['conf-1','Conference Room 1'],['conf-2','Conference Room 2']],
    'Class Rooms': [['cr-101','Chanakya 101'],['cr-102','Chanakya 102']]
  };
  const SLOT_TIMES = ['6:00 AM','7:00 AM','8:00 AM','4:00 PM','5:00 PM','6:00 PM'];
  const ASSIST_TYPES = ['Night Out Request','Suggestions','Help Desk','Request & Assistance','Academic Services'];
  const EVENTS_SEED = [
    { id:'ev1', title:'Guest lecture: Pricing in practice', cat:'Academic', when:'Dec 11, 4:00 PM', where:'Chanakya 101', by:'Club 2 - Finance Society', status:'Upcoming', registered:false, approved:true, desc:'Industry speaker on pricing psychology, followed by Q&A.', audience:'All MBA students', lang:'English' },
    { id:'ev2', title:'Winter cultural night', cat:'Cultural', when:'Dec 19, 6:30 PM', where:'Amphitheatre', by:'Club 1 - Marketing Society', status:'Upcoming', registered:false, approved:true, desc:'Performances and food stalls.', audience:'All students', lang:'English' },
    { id:'ev3', title:'Library orientation', cat:'Academic', when:'Nov 28, 11:00 AM', where:'Library', by:'Library team', status:'Past', registered:true, approved:true, desc:'E-resources walkthrough.', audience:'MBA PGB1', lang:'English' }
  ];
  const KB_ARTICLES = [
    { id:'kb1', title:'Campus map', body:'Academic block Chanakya hosts lecture rooms 001 to 120. The library sits beside the central lawn. Sports complex is behind the dining hall.' },
    { id:'kb2', title:'Bus shuttle schedule', body:'Shuttles leave the main gate every hour from 7 AM to 10 PM. The city loop stops at MG Road and the railway station.' },
    { id:'kb3', title:'Library manual', body:'Carry your ID card for entry. Books issue for 14 days with two renewals. E-resources work on campus Wi-Fi.' },
    { id:'kb4', title:'How to raise a ticket', body:'Open Assist, choose a type (Night Out Request, Suggestions, Help Desk, Request and Assistance, Academic Services), describe the request, and submit. You get a CRN number to track it.' }
  ];
  const RESOURCES = {
    'Academic Resources': [['Course outlines','All current term outlines in one place'],['Exam regulations','Rules for hall entry, ID and materials'],['Academic calendar','Term dates, breaks and exam windows']],
    'ERP Resources': [['Fee receipts','Download receipts for every payment'],['Bonafide certificate','Request letter, ready in 2 working days']],
    'Campus Resources': [['Medical room','Next to the dining hall, 9 AM to 6 PM'],['Counselling','Book a confidential slot from Assist']],
    'Research Resources': [['Research ethics','Guidelines and templates'],['SPSS lab','Chanakya basement, book via Book Slot']],
    'IRB Resources': [['IRB submission','Submit a proposal for review'],['Consent templates','Standard participant consent forms']]
  };
  const NOTIFS_SEED = [
    { id:'n1', text:'FIN-502 assignment due Dec 12', when:'2h ago', read:false },
    { id:'n2', text:'Gym slot booked for tomorrow 7 AM', when:'5h ago', read:false },
    { id:'n3', text:'Warden meeting RSVP open', when:'1d ago', read:true }
  ];
  const WARDEN_MEETINGS = [
    { id:'wm1', title:'Hostel B monthly meeting', with:'Warden A', when:'Dec 10, 8:30 PM', where:'Common room, Block B' }
  ];

  /* ---- helpers ---- */
  function mf(){ if(!store.myflame) store.myflame = { bookings:[], tickets:[], events:[], rsvps:{}, feedbackDone:{}, attDelta:{}, attDraft:null, hostDraft:null, bookDraft:null, schedView:'Day', kbQuery:'', evTab:'All' };
    if(!store.myflame.events.length) store.myflame.events = JSON.parse(JSON.stringify(EVENTS_SEED));
    return store.myflame; }
  function sim(){ return ''; }
  function demo(){ return ''; }
  function todayName(){ return WEEK[(new Date().getDay()+6)%7] || 'Mon'; }
  function courseShort(c){ return (COURSES[c]||{short:c}).short; }

  /* ---- views ---- */
  function render(screen, arg){
    const s = mf();
    if(screen==='programs') return `
      <div class="ed-card"><h2>My Programs ${demo()}</h2>
      <table class="ed-table"><tr><th>Program Enrollment ID</th><th>Program Name</th><th>Starting Term</th><th>Credits Attempted</th></tr>
      ${PROGRAMS.map(p=>`<tr><td>${p[0]}</td><td>${esc(p[1])}</td><td>${p[2]}</td><td>${p[3]}</td></tr>`).join('')}</table></div>`;

    if(screen==='schedule'){
      const v = s.schedView||'Day';
      let body='';
      if(v==='Day') body = (SCHEDULE[todayName()]||[]).map(x=>`<div class="ed-card"><b>${esc(courseShort(x.c))}</b> ${esc(x.c)}<div class="muted small">${esc(x.t)} &middot; ${esc(x.room)} &middot; ${esc((COURSES[x.c]||{}).faculty||'')}</div></div>`).join('') || '<div class="ed-card muted">No classes today.</div>';
      else if(v==='List') body = `<div class="ed-card"><table class="ed-table"><tr><th>Day</th><th>Time</th><th>Course</th><th>Room</th></tr>${WEEK.map(d=>(SCHEDULE[d]||[]).map(x=>`<tr><td>${d}</td><td>${esc(x.t)}</td><td>${esc(x.c)} ${esc(courseShort(x.c))}</td><td>${esc(x.room)}</td></tr>`).join('')).join('')}</table></div>`;
      else body = `<div class="ed-card"><table class="ed-table"><tr><th>Day</th><th>Classes</th></tr>${WEEK.map(d=>`<tr><td><b>${d}</b></td><td>${(SCHEDULE[d]||[]).map(x=>esc(courseShort(x.c))+' '+esc(x.t)+' ('+esc(x.room)+')').join('<br>')||'No class'}</td></tr>`).join('')}</table></div>
        <p class="muted small">${v==='Month'?'Month view summarizes the same term week; switch to List for a compact read.':'Full week at a glance.'}</p>`;
      return `<div class="pill-row">${['Day','Week','Month','List'].map(x=>`<button class="pill ${v===x?'on':''}" data-action="myflame-schedview" data-v="${x}">${x}</button>`).join('')}</div>${body}`;
    }

    if(screen==='attendance'){
      const admin = (store.auth && store.auth.role==='admin') || (store.ui && store.ui.role==='admin');
      return `<div class="pill-row"><button class="pill on">Term 1 Sem 2</button><button class="pill" data-action="myflame-toast" data-t="Only the current term has demo data">Term 1 Sem 1</button></div>
      <div class="ed-card"><table class="ed-table"><tr><th>Course Code</th><th>Course Name</th><th>Section</th><th>Absent</th><th>Present</th><th>Percentage</th></tr>
      ${ATTENDANCE.map(a=>{ const d=(s.attDelta||{})[a.code]||{absent:0,present:0}; const ab=a.absent+d.absent, pr=a.present+d.present; const p=Math.round(100*pr/(pr+ab));
        return `<tr><td>${a.code}</td><td>${esc(a.name)}</td><td>${a.sec}</td><td>${ab}</td><td>${pr}</td><td><b style="color:${p<85?'var(--cherry)':'var(--green)'}">${p}%</b></td></tr>`; }).join('')}</table></div>
      ${admin?`<div class="ed-card"><h3>Mark attendance (admin)</h3><p class="muted small">Pick a class to open the marking sheet.</p><div class="pill-row">${(SCHEDULE[todayName()]||[]).map(x=>`<button class="pill" data-action="myflame-att-open" data-c="${x.c}">${esc(courseShort(x.c))} ${esc(x.t)}</button>`).join('')}</div></div>`:''}`;
    }

    if(screen==='exams') return `
      <div class="ed-card"><h2>Upcoming Exams ${demo()}</h2>${EXAMS_UPCOMING.map(e=>`<div class="rowline"><div><b>${esc(e[1])}</b><div class="muted small">${e[0]} &middot; ${esc(e[2])} &middot; ${esc(e[3])}</div></div></div>`).join('')}
      <button class="btn-secondary" data-action="myflame-hallticket">Download hall ticket ${sim()}</button></div>
      <div class="ed-card"><h2>Completed Exams</h2>${EXAMS_DONE.map(e=>`<div class="rowline"><div><b>${esc(e[1])}</b><div class="muted small">${e[0]}</div></div><b>${esc(e[2])} (${esc(e[3])})</b></div>`).join('')}</div>
      <div class="ed-card"><h2>My Requests</h2><p class="muted small">Exam-related requests (re-evaluation, clash) appear here. Raise one from Assist.</p></div>`;

    if(screen==='catalogue') return `
      <div class="ed-card"><h2>Course Catalogue ${demo()}</h2><table class="ed-table"><tr><th>Code</th><th>Course</th><th>Term</th><th>Credits</th><th>Faculty</th><th>Seats</th></tr>
      ${CATALOGUE.map(c=>`<tr><td>${c[0]}</td><td>${esc(c[1])}</td><td>${c[2]}</td><td>${c[3]}</td><td>${esc(c[4])}</td><td>${c[5]}</td></tr>`).join('')}</table></div>`;

    if(screen==='library') return `
      <div class="ed-card"><h2>Library e-resources ${demo()}</h2><div class="pill-row">${E_RESOURCES.map(r=>`<button class="pill" data-action="myflame-toast" data-t="Opens on campus Wi-Fi in production">${esc(r)}</button>`).join('')}</div>
      <p class="muted small">Directory mirrors the MyFLAME Library page. Access is on campus Wi-Fi.</p></div>`;

    if(screen==='bookslot'){
      const d = s.bookDraft||{};
      return `<div class="ed-card"><h2>Book Slot ${demo()}</h2>
      <div class="field"><label>1. Facility</label><select data-change="myflame-bookfac"><option value="">Pick a facility</option>${Object.keys(FACILITIES).map(f=>`<option ${d.fac===f?'selected':''}>${f}</option>`).join('')}</select></div>
      ${d.fac?`<div class="field"><label>2. Resource</label><select data-change="myflame-bookres"><option value="">Pick a resource</option>${FACILITIES[d.fac].map(r=>`<option value="${r[0]}" ${d.res===r[0]?'selected':''}>${esc(r[1])}</option>`).join('')}</select></div>`:''}
      ${d.res?`<div class="field"><label>3. Date</label><input type="date" data-change="myflame-bookdate" value="${esc(d.date||'')}"></div>
      <div class="field"><label>4. Available slots</label><div class="pill-row">${SLOT_TIMES.map(t=>`<button class="pill ${d.time===t?'on':''}" data-action="myflame-booktime" data-t="${t}">${t}</button>`).join('')}</div>${d.res==='gym-pm'?'<p class="muted small">Note: the 3 PM to 4 PM gym slot is reserved for girls.</p>':''}</div>`:''}
      ${d.time?`<form data-form="myflame-book"><div class="field"><label>5. Booking purpose</label><input name="purpose" required placeholder="e.g. practice, group study"></div><div class="field"><label>Co-attendees (optional)</label><input name="att" placeholder="Student 2, Student 3"></div><button class="btn-primary">Submit booking</button></form>`:''}</div>`;
    }

    if(screen==='mybookings'){
      const admin = (store.auth && store.auth.role==='admin') || (store.ui && store.ui.role==='admin');
      return `<div class="ed-card"><h2>My Bookings ${demo()}</h2><table class="ed-table"><tr><th>Booking ID</th><th>Resource</th><th>Start</th><th>End</th><th>Status</th><th></th></tr>
      ${s.bookings.map((b,i)=>`<tr><td>${esc(b.id)}</td><td>${esc(b.resource)}</td><td>${esc(b.start)}</td><td>${esc(b.end)}</td><td>${esc(b.status)}</td><td>${b.status==='Booked'?`<button class="btn-ghost" data-action="myflame-bookcancel" data-i="${i}">Cancel</button>`:''}${admin&&b.status==='Pending'?` <button class="btn-secondary" data-action="myflame-bookapprove" data-i="${i}">Approve</button>`:''}</td></tr>`).join('')}</table></div>`;
    }

    if(screen==='assist'){
      const admin = (store.auth && store.auth.role==='admin') || (store.ui && store.ui.role==='admin');
      return `<div class="ed-card"><h2>Raise a ticket ${demo()}</h2>
      <form data-form="myflame-ticket"><div class="field"><label>Assist type</label><select name="type">${ASSIST_TYPES.map(t=>`<option>${t}</option>`).join('')}</select></div>
      <div class="field"><label>Description</label><textarea name="desc" rows="3" required placeholder="Describe your request"></textarea></div>
      <div class="rowline"><button type="button" class="btn-ghost" data-action="myflame-gyan-autofill">Ask Gyan to auto-create ${sim()}</button><button class="btn-primary">Submit</button></div></form></div>
      <div class="ed-card"><h2>Ticket history</h2>${s.tickets.map((t,i)=>`<div class="rowline"><div><b>${esc(t.id)}</b> ${esc(t.subject)}<div class="muted small">${esc(t.type)} &middot; raised ${esc(t.raised)}${t.resolved?' &middot; resolved '+esc(t.resolved):''}</div></div><span class="tag">${esc(t.status)}</span>${admin?`<span><button class="btn-ghost" data-action="myflame-ticket-assign" data-i="${i}">Assign</button><button class="btn-ghost" data-action="myflame-ticket-resolve" data-i="${i}">Resolve</button></span>`:''}</div>`).join('')}</div>
      <div class="ed-card"><h2>Related FAQs</h2>${KB_ARTICLES.slice(1,3).map(k=>`<details><summary>${esc(k.title)}</summary><p class="small">${esc(k.body)}</p></details>`).join('')}</div>`;
    }

    if(screen==='events'){
      const tab = s.evTab||'All';
      const list = s.events.filter(e=> tab==='All' || (tab==='Registered'? e.registered : e.status===tab));
      return `<div class="pill-row">${['All','Upcoming','Past','Registered'].map(t=>`<button class="pill ${tab===t?'on':''}" data-action="myflame-evtab" data-t="${t}">${t}</button>`).join('')}
      <button class="btn-primary" data-action="myflame-host-open">Host an event</button></div>
      ${list.map(e=>`<div class="ed-card"><div class="rowline"><div><b>${esc(e.title)}</b><div class="muted small">${esc(e.when)} &middot; ${esc(e.where)} &middot; ${esc(e.by)}</div></div>
      ${e.status==='Upcoming'?`<button class="btn-secondary" data-action="myflame-evregister" data-id="${e.id}">${e.registered?'Registered':'Register'}</button>`:`<span class="tag">${esc(e.status)}</span>`}</div>
      ${e.approved===false?'<p class="muted small">Waiting for admin approval.</p>':''}<p class="small muted">${esc(e.desc)}</p></div>`).join('')}`;
    }

    if(screen==='kb'){
      const q=(s.kbQuery||'').toLowerCase();
      const list=KB_ARTICLES.filter(k=>!q||k.title.toLowerCase().includes(q)||k.body.toLowerCase().includes(q));
      return `<div class="field"><input id="myflameKb" placeholder="Search articles" value="${esc(s.kbQuery||'')}" data-input="myflame-kb"></div>
      ${list.map(k=>`<div class="ed-card"><h3>${esc(k.title)}</h3><p class="small">${esc(k.body)}</p></div>`).join('')||'<div class="ed-card muted">No articles match.</div>'}`;
    }

    if(screen==='feedback'){
      const admin = (store.auth && store.auth.role==='admin') || (store.ui && store.ui.role==='admin');
      if(admin) return `<div class="ed-card"><h2>Feedback results (admin) ${demo()}</h2>${Object.keys(COURSES).map(c=>`<div class="rowline"><span>${c} ${esc(courseShort(c))}</span><b>4.${c.length%3+1} / 5</b></div>`).join('')}<p class="muted small">Aggregated demo numbers.</p></div>`;
      return `<div class="ed-card"><h2>Course Feedback ${demo()}</h2>${Object.keys(COURSES).map(c=>`<div class="rowline"><span>${c} ${esc(courseShort(c))}</span>${s.feedbackDone[c]?'<span class="tag">Submitted</span>':`<button class="btn-secondary" data-action="myflame-fb-open" data-c="${c}">Give feedback</button>`}</div>`).join('')}</div>`;
    }

    if(screen==='resources') return Object.keys(RESOURCES).map(g=>`
      <div class="ed-card"><h3>${esc(g)}</h3>${RESOURCES[g].map(r=>`<div class="rowline"><div><b>${esc(r[0])}</b><div class="muted small">${esc(r[1])}</div></div></div>`).join('')}</div>`).join('');

    if(screen==='homeWidgets'){
      const upcoming = s.events.filter(e=>e.status==='Upcoming');
      return `
      <div class="ed-card"><details><summary><b>Events near you</b> <span class="muted small">(${upcoming.length} upcoming)</span></summary>
        ${upcoming.map(e=>`<div class="rowline"><div><b>${esc(e.title)}</b><div class="muted small">${esc(e.when)} &middot; ${esc(e.where)}</div></div></div>`).join('')}</details></div>
      <div class="ed-card"><details><summary><b>Assist, recent tickets</b></summary>
        ${s.tickets.slice(0,3).map(t=>`<div class="rowline"><div><b>${esc(t.id)}</b> ${esc(t.subject)}<div class="muted small">${esc(t.status)}</div></div></div>`).join('')}</details></div>
      <div class="ed-card"><details><summary><b>My Calendar</b></summary>
        <p class="muted small">Class timetable plus Moodle deadlines in one calendar.</p>
        <div class="rowline"><span class="small">Google Calendar sync</span><button class="btn-secondary" data-action="myflame-toast" data-t="Google Calendar sync is a preview in this build">Connect ${sim()}</button></div></details></div>
      <div class="ed-card"><details><summary><b>Warden meetings</b></summary>
        ${WARDEN_MEETINGS.map(w=>{ const r=s.rsvps[w.id]; return `<div><b>${esc(w.title)}</b><div class="muted small">with ${esc(w.with)} &middot; ${esc(w.when)} &middot; ${esc(w.where)}</div>
        <div class="pill-row">${['Going','Not going','Maybe'].map(x=>`<button class="pill ${r===x?'on':''}" data-action="myflame-rsvp" data-id="${w.id}" data-v="${x}">${x}</button>`).join('')}</div></div>`; }).join('')}</details></div>`;
    }

    if(screen==='notifications'){
      const n = store.notifications && store.notifications.length ? store.notifications : NOTIFS_SEED;
      return `<div class="ed-card"><h2>Notifications ${demo()}</h2>${n.map(x=>`<div class="rowline"><div><b style="${x.read?'font-weight:400':''}">${esc(x.text)}</b><div class="muted small">${esc(x.when)}</div></div>${x.read?'':'<span class="tag">New</span>'}</div>`).join('')}
      <button class="btn-ghost" data-action="myflame-notifs-read">Mark all read</button></div>`;
    }

    return `<div class="ed-card muted">Unknown MyFLAME screen: ${esc(String(screen))}</div>`;
  }

  /* ---- sheets ---- */
  function handlesSheet(type){ return ['myflame-ticket','myflame-host','myflame-att','myflame-hallticket','myflame-fb'].indexOf(type)>=0; }
  function sheetTitle(type){
    return { 'myflame-ticket':'Raise a ticket', 'myflame-host':'Host an event', 'myflame-att':'Mark attendance', 'myflame-hallticket':'Hall ticket', 'myflame-fb':'Course feedback' }[type] || 'MyFLAME';
  }
  function sheetBody(type, extraId){
    const s = mf();
    if(type==='myflame-hallticket') return `<p class="small">Hall ticket download is a <b>preview</b>. In production a PDF downloads here with your photo, seat and exam schedule.</p>`;
    if(type==='myflame-att'){
      const code = extraId; const d = s.attDraft||{};
      return `<p class="muted small">Demo class list for ${esc(code)}. Saving updates the attendance table.</p>
      ${['Aditya Doshi','Student 2','Student 3'].map(st=>`<div class="rowline"><span class="small">${st}</span><div class="pill-row">
        <button class="pill ${(d[st]||'Present')==='Present'?'on':''}" data-action="myflame-att-mark" data-c="${esc(code)}" data-s="${st}" data-v="Present">Present</button>
        <button class="pill ${d[st]==='Absent'?'on':''}" data-action="myflame-att-mark" data-c="${esc(code)}" data-s="${st}" data-v="Absent">Absent</button></div></div>`).join('')}
      <button class="btn-primary" data-action="myflame-att-save" data-c="${esc(code)}">Save attendance</button>`;
    }
    if(type==='myflame-host'){
      const step = (s.hostDraft&&s.hostDraft.step)||1;
      if(step===1) return `<form data-form="myflame-host1"><div class="field"><label>Event title</label><input name="title" required></div>
        <div class="field"><label>Category</label><select name="cat"><option>Academic</option><option>Cultural</option><option>Sports</option><option>Club</option></select></div>
        <div class="field"><label>Max participants</label><input name="max" inputmode="numeric" value="50"></div>
        <div class="field"><label>Description</label><textarea name="desc" rows="2"></textarea></div>
        <div class="field"><label>Target audience</label><input name="aud" value="All students"></div>
        <div class="field"><label>Language</label><input name="lang" value="English"></div>
        <div class="field"><label>Agenda</label><textarea name="agenda" rows="2"></textarea></div>
        <p class="muted small">Cover photo and brochure upload are previews.</p><button class="btn-primary">Next: date</button></form>`;
      if(step===2) return `<form data-form="myflame-host2"><div class="field"><label>Date</label><input type="date" name="date" required></div><button class="btn-primary">Next: schedule</button></form>`;
      return `<form data-form="myflame-host3"><div class="field"><label>Start time</label><input name="start" required placeholder="4:00 PM"></div>
        <div class="field"><label>Venue</label><input name="where" required placeholder="Chanakya 101"></div><button class="btn-primary">Submit for approval</button></form>`;
    }
    if(type==='myflame-fb') return `<form data-form="myflame-fb" data-c="${esc(extraId||'')}"><div class="field"><label>Teaching quality (1-5)</label><input name="q" inputmode="numeric" placeholder="4"></div>
      <div class="field"><label>Comments</label><textarea name="c" rows="2"></textarea></div><button class="btn-primary">Submit</button></form>`;
    return '';
  }

  /* ---- actions / forms / inputs ---- */
  function handleAction(action, el){
    const s = mf();
    const d = el && el.dataset || {};
    switch(action){
      case 'myflame-toast': showToast(d.t||'Saved',''); return true;
      case 'myflame-schedview': s.schedView=d.v; saveStore(); scheduleRender(); return true;
      case 'myflame-hallticket': openSheet('myflame-hallticket'); return true;
      case 'myflame-att-open': s.attDraft={}; ['Aditya Doshi','Student 2','Student 3'].forEach(x=>s.attDraft[x]='Present'); saveStore(); openSheet('myflame-att', d.c); return true;
      case 'myflame-att-mark': s.attDraft=s.attDraft||{}; s.attDraft[d.s]=d.v; saveStore(); openSheet('myflame-att', d.c); return true;
      case 'myflame-att-save': {
        let na=0,np=0; Object.keys(s.attDraft||{}).forEach(x=>{ if(s.attDraft[x]==='Absent')na++; else np++; });
        const cur=(s.attDelta||{})[d.c]||{absent:0,present:0}; s.attDelta=s.attDelta||{};
        s.attDelta[d.c]={absent:cur.absent+na,present:cur.present+np}; s.attDraft=null;
        saveStore(); closeSheet(); scheduleRender(); showToast('Attendance saved','Counts updated in the table (demo data).'); return true; }
      case 'myflame-booktime': s.bookDraft=s.bookDraft||{}; s.bookDraft.time=d.t; saveStore(); scheduleRender(); return true;
      case 'myflame-bookcancel': s.bookings[+d.i].status='Canceled'; saveStore(); scheduleRender(); showToast('Booking canceled',''); return true;
      case 'myflame-bookapprove': s.bookings[+d.i].status='Booked'; saveStore(); scheduleRender(); showToast('Booking approved',''); return true;
      case 'myflame-ticket-assign': s.tickets[+d.i].status='Assigned to Admin A'; saveStore(); scheduleRender(); return true;
      case 'myflame-ticket-resolve': { const t=s.tickets[+d.i]; t.status='Resolved'; t.resolved='Today';
        pushFeedCard({bucket:'Jobs', badge:'Assist', headline:'Ticket '+t.id+' resolved', detail:esc(t.subject), refType:'ticket', refId:t.id});
        saveStore(); scheduleRender(); showToast('Ticket resolved','Student sees it on the feed.'); return true; }
      case 'myflame-evtab': s.evTab=d.t; saveStore(); scheduleRender(); return true;
      case 'myflame-evregister': { const e=s.events.find(x=>x.id===d.id); if(e){ e.registered=!e.registered; } saveStore(); scheduleRender();
        showToast(e&&e.registered?'Registered':'Unregistered', e?e.title:''); return true; }
      case 'myflame-host-open': s.hostDraft={step:1}; saveStore(); openSheet('myflame-host'); return true;
      case 'myflame-fb-open': openSheet('myflame-fb', d.c); return true;
      case 'myflame-rsvp': s.rsvps[d.id]=d.v; saveStore(); scheduleRender(); showToast('RSVP saved', d.v); return true;
      case 'myflame-gyan-autofill': showToast('Gyan auto-create is a preview','In production the assistant drafts the ticket from your description.'); return true;
      case 'myflame-notifs-read': (store.notifications||NOTIFS_SEED).forEach(n=>n.read=true); saveStore(); scheduleRender(); return true;
    }
    return false;
  }

  function handleSubmit(form){
    const s = mf(); const kind = form.dataset.form||'';
    if(kind==='myflame-ticket'){
      s.tickets.unshift({ id:'CRN-'+(2042+s.tickets.length), type:form.type.value, subject:form.desc.value.slice(0,42), raised:'Today', resolved:'', status:'New', desc:form.desc.value });
      saveStore(); scheduleRender(); showToast('Ticket raised','Track it in Ticket history.'); return true; }
    if(kind==='myflame-book'){
      const dd=s.bookDraft||{}; const res=Object.values(FACILITIES).flat().find(r=>r[0]===dd.res);
      s.bookings.unshift({ id:'BK-'+(1001+s.bookings.length), resource:res?res[1]:dd.res, start:(dd.date||'Selected date')+', '+dd.time, end:(dd.date||'Selected date')+', +1h', status:'Booked', purpose:form.purpose.value, attendees:form.att.value });
      s.bookDraft=null; saveStore(); scheduleRender(); showToast('Slot booked','Admin can manage it from My Bookings.'); return true; }
    if(kind==='myflame-host1'){ s.hostDraft=Object.assign(s.hostDraft||{},{step:2,title:form.title.value,cat:form.cat.value,max:form.max.value,desc:form.desc.value,aud:form.aud.value,lang:form.lang.value,agenda:form.agenda.value}); saveStore(); openSheet('myflame-host'); return true; }
    if(kind==='myflame-host2'){ s.hostDraft.date=form.date.value; s.hostDraft.step=3; saveStore(); openSheet('myflame-host'); return true; }
    if(kind==='myflame-host3'){ const hd=s.hostDraft;
      s.events.unshift({ id:'ev'+Date.now(), title:hd.title, cat:hd.cat, when:hd.date+', '+form.start.value, where:form.where.value, by:'Aditya Doshi', status:'Upcoming', registered:false, approved:false, desc:hd.desc, audience:hd.aud, lang:hd.lang });
      s.hostDraft=null; saveStore(); closeSheet(); scheduleRender(); showToast('Submitted for approval','Admin approves it from the panel.'); return true; }
    if(kind==='myflame-fb'){ s.feedbackDone[form.dataset.c]=true; saveStore(); closeSheet(); scheduleRender(); showToast('Feedback submitted','Thank you.'); return true; }
    return false;
  }

  function handleInput(el){
    const k = el.dataset.input||''; const c = el.dataset.change||'';
    const s = mf();
    if(k==='myflame-kb'){ s.kbQuery=el.value; saveStore(); scheduleRender(); return true; }
    if(c==='myflame-bookfac'){ s.bookDraft={fac:el.value}; saveStore(); scheduleRender(); return true; }
    if(c==='myflame-bookres'){ s.bookDraft=s.bookDraft||{}; s.bookDraft.res=el.value; saveStore(); scheduleRender(); return true; }
    if(c==='myflame-bookdate'){ s.bookDraft=s.bookDraft||{}; s.bookDraft.date=el.value; saveStore(); scheduleRender(); return true; }
    return false;
  }

  return { render, handlesSheet, sheetTitle, sheetBody, handleAction, handleSubmit, handleInput };
})();

/* =====================================================================
MODULE: Moodle (learning portal) parity
SPEC REFS: L1-L13 (My Courses, course page with sections/announcements/
  files, Assignments + submission + faculty grading, Quizzes with MCQ
  attempt + faculty question builder, Gradebook overview + per-course
  items + admin edit, Participants, Calendar week/month, Messages,
  Private files, Next-7-days timeline, Forums + reply + search,
  Activity report, Profile/preferences/badges)
STORE KEYS:
  store.moodle = {
    submissions:   { assignmentId: { when } },
    quizScores:    { quizId: number },
    quizDraft:     quizId | null,
    extraQuestions:{ quizId: [ { q, opts:[4], a } ] },
    gradeEdits:    { 'CODE:itemIndex': number },
    messages:      [ { id, with, unread, thread: [ ['me'|'them', text] ] } ],
    msgOpen:       messageId | null,
    forumQuery:    string,
    courseQuery:   string,
    calView:       'Week'|'Month',
    calDay:        number
  }
  Seed literal to add in createSeedStore():
    moodle: { submissions:{}, quizScores:{}, quizDraft:null, extraQuestions:{},
      gradeEdits:{}, messages:[], msgOpen:null, forumQuery:'', courseQuery:'',
      calView:'Week', calDay: 8 },
ENTRY POINTS:
  View:   MoodleModule.render(screen, arg) -> HTML string. Screens:
          'courses' (L1) 'course' (L2, arg=courseCode) 'assignment' (L3, arg=id)
          'quiz' (L4, arg=id) 'grades' (L5, arg optional courseCode)
          'participants' (L6, arg=courseCode) 'calendar' (L7) 'messages' (L8)
          'files' (L9) 'timeline' (L10) 'forums' (L11) 'reports' (L12)
          'profile' (L13)
  Sheet:  sheet type 'moodle-grade-edit'
          Merge: in refreshActiveSheet(), before existing branches:
            if (MoodleModule.handlesSheet(type)) {
              titleEl.textContent = MoodleModule.sheetTitle(type);
              bodyEl.innerHTML = MoodleModule.sheetBody(type, extraId);
              return;
            }
  Actions: at the top of the delegated click handler:
            if (MoodleModule.handleAction(action, el, e)) return;
  Submit:  at the top of the delegated submit handler:
            if (MoodleModule.handleSubmit(form)) return true;
  Input:   in the delegated input handler:
            if (MoodleModule.handleInput(el)) return;
REPLACES: any existing placeholder screens for the L1-L13 surfaces.
CONVENTIONS: global store, saveStore(), scheduleRender(), esc(),
  showToast(title, sub), openSheet(type, extraId)/closeSheet(); views return
  HTML strings; ed-card / btn-primary / pill classes; no frameworks, no CDN.
  Demo data only, placeholder names; simulated parts carry a SIMULATED tag.
===================================================================== */
const MoodleModule = (() => {

  /* ---- demo data ---- */
  const COURSES = [
    { code:'FIN-502', name:'Financial Accounting', short:'Accounts', faculty:'Prof. A', progress:72 },
    { code:'MKT-510', name:'Marketing Management', short:'Marketing', faculty:'Prof. B', progress:64 },
    { code:'OB-521',  name:'Organizational Behaviour', short:'OB', faculty:'Prof. C', progress:80 },
    { code:'STAT-530',name:'Business Statistics', short:'Statistics', faculty:'Prof. D', progress:55 },
    { code:'ECO-540', name:'Managerial Economics', short:'Economics', faculty:'Prof. E', progress:70 },
    { code:'DM-555',  name:'Digital Marketing', short:'DigMkt', faculty:'Prof. F', progress:48 }
  ];
  const COURSE_SECTIONS = {
    'General': [['announce','Announcements','Faculty posts for this course'],['file','Course outline.pdf','PDF, 1.2 MB']],
    'Week 1: Foundations': [['file','Lecture 1 slides.ppt','PPT, 4.1 MB'],['text','Read chapter 1 before class','Posted by Prof. A']],
    'Week 2: Practice': [['file','Problem set 1.pdf','PDF, 640 KB'],['text','Extra practice on the portal','Posted by Prof. A']]
  };
  const ASSIGNMENTS = [
    { id:'as1', course:'FIN-502', title:'Ledger practice set', opened:'Dec 2, 9:00 AM', due:'Dec 12, 11:59 PM', status:'Not submitted', group:false },
    { id:'as2', course:'MKT-510', title:'Brand audit, phase 2', opened:'Dec 1, 9:00 AM', due:'Dec 10, 11:59 PM', status:'Submitted', group:true },
    { id:'as3', course:'STAT-530', title:'Regression worksheet', opened:'Dec 5, 9:00 AM', due:'Dec 15, 11:59 PM', status:'Not submitted', group:false }
  ];
  const QUIZZES = [
    { id:'qz1', course:'STAT-530', title:'Quiz 2: Probability', opens:'Dec 9, 9:00 AM', closes:'Dec 9, 9:00 PM', limit:'20 min', questions:[
      { q:'A fair coin is tossed twice. Chance of two heads?', opts:['1/2','1/4','1/3','3/4'], a:1 },
      { q:'Mean of 2, 4, 6, 8?', opts:['4','5','6','8'], a:1 },
      { q:'Standard deviation measures?', opts:['Central value','Spread','Skew','Count'], a:1 } ] },
    { id:'qz2', course:'FIN-502', title:'Quiz 2: Journal entries', opens:'Dec 11, 9:00 AM', closes:'Dec 11, 9:00 PM', limit:'15 min', questions:[
      { q:'Rent paid in cash. Debit?', opts:['Cash','Rent expense','Capital','Sales'], a:1 },
      { q:'Assets equal?', opts:['Liabilities minus capital','Liabilities plus capital','Capital minus liabilities','Revenue'], a:1 } ] }
  ];
  const GRADES = [
    { code:'FIN-502', items:[['Quiz 1',20,17],['Assignment 1',30,24],['Midterm',50,38]], total:'72.00 (B)' },
    { code:'MKT-510', items:[['Group Project',40,33],['Quiz 1',20,16],['Participation',10,9]], total:'81.50 (A)' },
    { code:'OB-521',  items:[['Case Analysis',30,21],['Quiz 1',20,14]], total:'66.00 (B-)' },
    { code:'STAT-530',items:[['Quiz 1',20,15],['Lab Work',30,22]], total:'70.25 (B)' },
    { code:'ECO-540', items:[['Assignment 1',30,25],['Midterm',50,40]], total:'78.00 (B+)' },
    { code:'DM-555',  items:[['Campaign Audit',40,35],['Quiz 1',20,18]], total:'85.00 (A)' }
  ];
  const MESSAGES_SEED = [
    { id:'m1', with:'Prof. A', unread:1, thread:[['them','Reminder: ledger practice set is due Dec 12.'],['me','Yes, submitting this week.'],['them','Good. Office hours Thursday 3 PM if stuck.']] },
    { id:'m2', with:'Student 2', unread:0, thread:[['them','Are you joining the study group for statistics?'],['me','Yes, library at 5?']] }
  ];
  const FORUMS = [
    { id:'f1', course:'FIN-502', title:'Doubts on journal entries', posts:[
      { by:'Student 2', when:'Dec 6', text:'Why is rent expense debited when paid in cash?' },
      { by:'Prof. A', when:'Dec 6', text:'Expenses increase on the debit side. Cash goes down, so it is credited.' } ] },
    { id:'f2', course:'STAT-530', title:'Quiz 2 prep thread', posts:[
      { by:'Student 3', when:'Dec 7', text:'Focus on probability trees and standard deviation, per the revision class.' } ] }
  ];
  const WEEK_DAYS = [['Mon 8','FIN-502 9:00, MKT-510 11:00, STAT-530 14:00'],['Tue 9','STAT-530 Quiz 2 (all day), OB-521 9:00'],['Wed 10','FIN-502 9:00, Warden meeting 8:30 PM'],['Thu 11','ECO-540 9:00, Guest lecture 4 PM'],['Fri 12','MKT-510 9:00, FIN-502 assignment due 11:59 PM'],['Sat 13','DM-555 10:00'],['Sun 14','Rest day']];
  const MONTH_EXTRAS = { 9:['STAT-530 Quiz 2 closes 9:00 PM'], 10:['Warden meeting, 8:30 PM'], 11:['Guest lecture, 4:00 PM','FIN-502 ledger practice due 11:59 PM'], 12:['FIN-502 Quiz 2 (journal entries) closes 9:00 PM'], 15:['STAT-530 regression worksheet due 11:59 PM'], 18:['DM-555 campaign teardown due 11:59 PM'] };
  const MONTH_SCHEDULE = { Mon:'FIN-502 09:00-10:30 (Chanakya 001)|MKT-510 11:00-12:30 (Chanakya 101)|STAT-530 14:00-15:30 (Chanakya 001)', Tue:'OB-521 09:00-10:30 (Chanakya 101)|ECO-540 11:00-12:30 (Chanakya 001)|DM-555 15:45-17:15 (Chanakya 102)', Wed:'FIN-502 09:00-10:30 (Chanakya 001)|STAT-530 11:00-12:30 (Chanakya 101)|MKT-510 14:00-15:30 (Chanakya 101)', Thu:'ECO-540 09:00-10:30 (Chanakya 001)|DM-555 11:00-12:30 (Chanakya 102)|OB-521 14:00-15:30 (Chanakya 101)', Fri:'MKT-510 09:00-10:30 (Chanakya 101)|FIN-502 11:00-12:30 (Chanakya 001)|STAT-530 14:00-15:30 (Chanakya 001)', Sat:'DM-555 10:00-11:30 (Chanakya 102)|ECO-540 12:00-13:30 (Chanakya 001)' };

  /* ---- helpers ---- */
  function mo(){ if(!store.moodle) store.moodle = { submissions:{}, quizScores:{}, quizDraft:null, extraQuestions:{}, gradeEdits:{}, messages:[], msgOpen:null, forumQuery:'', courseQuery:'', calView:'Week', calDay:8 };
    if(!store.moodle.messages.length) store.moodle.messages = JSON.parse(JSON.stringify(MESSAGES_SEED));
    return store.moodle; }
  function sim(){ return ''; }
  function demo(){ return ''; }
  function courseOf(code){ return COURSES.find(c=>c.code===code) || { code, name:code, short:code, faculty:'' }; }
  function quizQuestions(q){ return q.questions.concat((mo().extraQuestions||{})[q.id]||[]); }
  function isAdmin(){ return (store.auth && store.auth.role==='admin') || (store.ui && store.ui.role==='admin'); }

  /* ---- views ---- */
  function render(screen, arg){
    const s = mo();

    if(screen==='courses'){
      const q=(s.courseQuery||'').toLowerCase();
      const list=COURSES.filter(c=>!q||c.code.toLowerCase().includes(q)||c.name.toLowerCase().includes(q));
      return `<div class="field"><input id="moodleCourseQ" placeholder="Search courses" value="${esc(s.courseQuery||'')}" data-input="moodle-course-q"></div>
      ${list.map(c=>`<button class="ed-card rowlink" data-action="moodle-course" data-c="${c.code}"><div><b>${c.code} ${esc(c.name)}</b><div class="muted small">${esc(c.faculty)} &middot; Term 1 Sem 2</div>
      <div class="progressbar"><span style="width:${c.progress}%"></span></div></div><span class="muted small">${c.progress}%</span></button>`).join('')}`;
    }

    if(screen==='course'){
      const code=arg; const c=courseOf(code);
      return `<div class="ed-card"><h2>${c.code} ${esc(c.name)} ${demo()}</h2><p class="muted small">${esc(c.faculty)}</p>
      <div class="pill-row"><button class="pill" data-action="moodle-parts" data-c="${c.code}">Participants</button><button class="pill" data-action="moodle-grades" data-c="${c.code}">Grades</button></div></div>
      ${Object.keys(COURSE_SECTIONS).map(sec=>`<div class="ed-card"><h3>${esc(sec)}</h3>${COURSE_SECTIONS[sec].map(it=>`<div class="rowline"><div><b>${esc(it[1])}</b><div class="muted small">${esc(it[2])}</div></div></div>`).join('')}
      ${sec==='General'&&isAdmin()?`<form data-form="moodle-announce" data-c="${c.code}" class="rowline"><input name="txt" placeholder="Post announcement" style="flex:1"><button class="btn-secondary">Post</button></form>`:''}</div>`).join('')}
      <div class="ed-card"><h3>Assignments and quizzes</h3>
      ${ASSIGNMENTS.filter(a=>a.course===c.code).map(a=>`<div class="rowline"><div><b>${esc(a.title)}</b><div class="muted small">due ${esc(a.due)}</div></div><button class="btn-secondary" data-action="moodle-assignment" data-id="${a.id}">Open</button></div>`).join('')}
      ${QUIZZES.filter(q=>q.course===c.code).map(q=>`<div class="rowline"><div><b>${esc(q.title)}</b><div class="muted small">closes ${esc(q.closes)}</div></div><button class="btn-secondary" data-action="moodle-quiz" data-id="${q.id}">Open</button></div>`).join('')}</div>`;
    }

    if(screen==='assignment'){
      const a=ASSIGNMENTS.find(x=>x.id===arg); if(!a) return '<div class="ed-card muted">Assignment not found.</div>';
      const sub=s.submissions[a.id]; const done=a.status==='Submitted'||sub;
      return `<div class="ed-card"><h2>${esc(a.title)} ${demo()}</h2><p class="muted small">${esc(courseOf(a.course).name)} &middot; opened ${esc(a.opened)} &middot; due ${esc(a.due)}${a.group?' &middot; group submission':''}</p>
      <p class="small">Status: <b>${done?'Submitted':'Not submitted'}</b>${sub?' ('+esc(sub.when)+')':''}</p></div>
      ${done?'':`<div class="ed-card"><h3>Add submission</h3><form data-form="moodle-submit" data-id="${a.id}">
      <div class="field"><label>File</label><input type="file" name="f"><div class="muted small">File pick is a preview; nothing uploads.</div></div>
      <div class="field"><label>Or text entry</label><textarea name="txt" rows="3" placeholder="Type your submission note"></textarea></div>
      <button class="btn-primary">Submit ${sim()}</button></form></div>`}
      ${isAdmin()?`<div class="ed-card"><h3>Submissions (faculty)</h3><div class="rowline"><span>Student 2</span><button class="btn-ghost" data-action="moodle-toast" data-t="Grading form is a demo stub; grades flow to the gradebook in production">Grade</button></div></div>`:''}`;
    }

    if(screen==='quiz'){
      const q=QUIZZES.find(x=>x.id===arg); if(!q) return '<div class="ed-card muted">Quiz not found.</div>';
      const qs=quizQuestions(q); const score=s.quizScores[q.id];
      if(s.quizDraft===q.id) return `<div class="ed-card"><h2>${esc(q.title)}</h2><p class="muted small">Timer is a preview in this build. Answer all questions, then submit.</p></div>
      <form data-form="moodle-quiz-submit" data-id="${q.id}">${qs.map((qq,i)=>`<div class="ed-card"><b>Q${i+1}. ${esc(qq.q)}</b><div class="stack-8">${qq.opts.map((o,j)=>`<label class="pill"><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join('')}</div></div>`).join('')}
      <button class="btn-primary">Submit quiz</button></form>`;
      return `<div class="ed-card"><h2>${esc(q.title)} ${demo()}</h2>
      <div class="rowline"><span class="small">Opens</span><b>${esc(q.opens)}</b></div>
      <div class="rowline"><span class="small">Closes</span><b>${esc(q.closes)}</b></div>
      <div class="rowline"><span class="small">Time limit</span><b>${esc(q.limit)}</b></div>
      <div class="rowline"><span class="small">Questions</span><b>${qs.length}</b></div></div>
      ${score!=null?`<div class="ed-card"><h3>Your score: ${score} / ${qs.length}</h3><p class="muted small">Grades flow into the gradebook.</p></div>`
        :`<button class="btn-primary" data-action="moodle-quiz-start" data-id="${q.id}">Start quiz</button>`}
      ${isAdmin()?`<div class="ed-card"><h3>Question bank (faculty)</h3><p class="muted small">${qs.length} MCQs published.</p>
      <form data-form="moodle-quiz-add" data-id="${q.id}"><div class="field"><label>Question</label><input name="qq" required></div>
      <div class="field"><label>Options</label><input name="o1" required placeholder="Option 1"><input name="o2" required placeholder="Option 2"><input name="o3" required placeholder="Option 3"><input name="o4" required placeholder="Option 4"></div>
      <div class="field"><label>Correct option</label><select name="correct"><option value="0">Option 1</option><option value="1">Option 2</option><option value="2">Option 3</option><option value="3">Option 4</option></select></div>
      <button class="btn-primary">Add question</button></form></div>`:''}`;
    }

    if(screen==='grades'){
      if(arg){
        const g=GRADES.find(x=>x.code===arg); if(!g) return '<div class="ed-card muted">No gradebook for this course.</div>';
        return `<div class="ed-card"><h2>${esc(arg)} gradebook ${demo()}</h2>
        <table class="ed-table"><tr><th>Grade item</th><th>Range</th><th>Score</th><th>Percentage</th>${isAdmin()?'<th></th>':''}</tr>
        ${g.items.map((it,ii)=>{ const ed=(s.gradeEdits||{})[arg+':'+ii]; const sc=ed!=null?ed:it[2];
          return `<tr><td>${esc(it[0])}</td><td>0-${it[1]}</td><td>${sc}${ed!=null?' <span class="muted small">(edited)</span>':''}</td><td>${Math.round(100*sc/it[1])}%</td>${isAdmin()?`<td><button class="btn-ghost" data-action="moodle-grade-edit" data-c="${arg}" data-i="${ii}">Edit</button></td>`:''}</tr>`; }).join('')}
        <tr><td><b>Course total</b></td><td></td><td></td><td><b>${esc(g.total)}</b></td></tr></table>
        ${isAdmin()?'<p class="muted small">Edited item scores save in this demo; the published total re-computes in production.</p>':''}
        <button class="btn-ghost" data-action="moodle-grades-back">Back to overview</button></div>`;
      }
      return `<div class="ed-card"><h2>Gradebook ${demo()}</h2><table class="ed-table"><tr><th>Course</th><th>Grade</th><th></th></tr>
      ${GRADES.map(g=>`<tr><td><b>${g.code}</b> ${esc(courseOf(g.code).name)}</td><td>${esc(g.total)}</td><td><button class="btn-secondary" data-action="moodle-grades" data-c="${g.code}">Items</button></td></tr>`).join('')}</table></div>`;
    }

    if(screen==='participants'){
      const c=courseOf(arg);
      return `<div class="ed-card"><h2>Participants, ${esc(c.short)} ${demo()}</h2>
      <div class="rowline"><div><b>${esc(c.faculty)}</b><div class="muted small">Faculty</div></div></div>
      ${['Aditya Doshi','Student 2','Student 3','Student 4'].map(x=>`<div class="rowline"><div><b>${x}</b><div class="muted small">Student</div></div></div>`).join('')}</div>`;
    }

    if(screen==='calendar'){
      const v=s.calView||'Week';
      let body='';
      if(v==='Week') body=`<div class="ed-card">${WEEK_DAYS.map(d=>`<div class="rowline"><div style="width:64px"><b>${d[0]}</b></div><div class="muted small" style="flex:1">${esc(d[1])}</div></div>`).join('')}</div>`;
      else {
        const off=1, nDays=31, sel=s.calDay||8, wk=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
        let g='<div class="calgrid">'+wk.map(w=>`<div class="muted small" style="text-align:center">${w}</div>`).join('');
        for(let i=0;i<off;i++) g+='<div></div>';
        for(let dd=1;dd<=nDays;dd++){ const wd=wk[(off+dd-1)%7]; const items=((MONTH_SCHEDULE[wd]||'').split('|').filter(Boolean).length)+(MONTH_EXTRAS[dd]?MONTH_EXTRAS[dd].length:0);
          g+=`<button class="calcell ${dd===sel?'on':''}" data-action="moodle-calday" data-d="${dd}"><b>${dd}</b>${items?`<span class="dots">${'<i></i>'.repeat(Math.min(3,items))}</span>`:''}</button>`; }
        g+='</div>';
        const swd=wk[(off+sel-1)%7];
        const lines=(MONTH_SCHEDULE[swd]||'').split('|').filter(Boolean).concat(MONTH_EXTRAS[sel]||[]);
        body=`<div class="ed-card">${g}</div><div class="ed-card"><h3>December ${sel}</h3>${lines.length?lines.map(l=>`<div class="rowline"><span class="small">${esc(l)}</span></div>`).join(''):'<p class="muted small">Nothing scheduled.</p>'}</div>`;
      }
      return `<div class="pill-row">${['Week','Month'].map(x=>`<button class="pill ${v===x?'on':''}" data-action="moodle-calview" data-v="${x}">${x}</button>`).join('')}</div>${body}`;
    }

    if(screen==='messages'){
      if(s.msgOpen){
        const m=s.messages.find(x=>x.id===s.msgOpen);
        if(m) return `<div class="ed-card"><h2>${esc(m.with)}</h2>${m.thread.map(t=>`<div class="bubble ${t[0]==='me'?'me':''}">${esc(t[1])}</div>`).join('')}
        <form data-form="moodle-msg" data-id="${m.id}" class="rowline"><input name="txt" placeholder="Message" style="flex:1"><button class="btn-primary">Send</button></form>
        <button class="btn-ghost" data-action="moodle-msg-back">All conversations</button></div>`;
      }
      return `<div class="ed-card"><h2>Messages ${demo()}</h2></div>
      ${s.messages.map(m=>`<button class="ed-card rowlink" data-action="moodle-msg-open" data-id="${m.id}"><div><b>${esc(m.with)}</b><div class="muted small">${esc(m.thread[m.thread.length-1][1])}</div></div>${m.unread?`<span class="tag">${m.unread}</span>`:''}</button>`).join('')}`;
    }

    if(screen==='files') return `<div class="ed-card"><h2>Private files ${demo()}</h2>
      ${[['Notes, statistics.pdf','2.1 MB'],['Brand audit draft.docx','340 KB'],['ID scan (keep private).jpg','1.2 MB']].map(f=>`<div class="rowline"><div><b>${esc(f[0])}</b></div><span class="muted small">${f[1]}</span></div>`).join('')}
      <button class="btn-secondary" data-action="moodle-toast" data-t="Upload is a preview in this build">Upload file ${sim()}</button></div>`;

    if(screen==='timeline') return `<div class="ed-card"><h2>Next 7 days ${demo()}</h2>
      ${ASSIGNMENTS.filter(a=>a.status!=='Submitted').map(a=>`<div class="rowline"><div><b>${esc(a.title)}</b><div class="muted small">${esc(courseOf(a.course).name)} &middot; due ${esc(a.due)}</div></div><button class="btn-secondary" data-action="moodle-assignment" data-id="${a.id}">Add submission</button></div>`).join('')}
      ${QUIZZES.map(q=>`<div class="rowline"><div><b>${esc(q.title)}</b><div class="muted small">${esc(courseOf(q.course).name)} &middot; closes ${esc(q.closes)}</div></div><button class="btn-secondary" data-action="moodle-quiz" data-id="${q.id}">Open</button></div>`).join('')}</div>`;

    if(screen==='forums'){
      const fq=(s.forumQuery||'').toLowerCase();
      const list=FORUMS.filter(f=>!fq||f.title.toLowerCase().includes(fq)||courseOf(f.course).name.toLowerCase().includes(fq)||f.posts.some(p=>p.text.toLowerCase().includes(fq)));
      return `<div class="field"><input id="moodleForumQ" placeholder="Search forums" value="${esc(s.forumQuery||'')}" data-input="moodle-forum-q"></div>
      ${list.length?'':'<div class="ed-card muted">No threads match your search.</div>'}
      ${list.map(f=>`<div class="ed-card"><details><summary><b>${esc(courseOf(f.course).short)}: ${esc(f.title)}</b></summary>
        ${f.posts.map(p=>`<div class="rowline"><div><b>${esc(p.by)}</b> <span class="muted small">${esc(p.when)}</span><p class="small">${esc(p.text)}</p></div></div>`).join('')}
        <form data-form="moodle-forum-reply" data-id="${f.id}" class="rowline"><input name="txt" placeholder="Reply" style="flex:1"><button class="btn-secondary">Reply</button></form></details></div>`).join('')}`;
    }

    if(screen==='reports') return `<div class="ed-card"><h2>Activity report (admin) ${demo()}</h2>
      <table class="ed-table"><tr><th>Course</th><th>Views</th><th>Submissions</th><th>Forum posts</th></tr>
      ${COURSES.map(c=>`<tr><td>${c.code}</td><td>${40+c.progress}</td><td>${Math.round(c.progress/8)}</td><td>${c.code.length%4+1}</td></tr>`).join('')}</table>
      <p class="muted small">Simple participation report per course, demo numbers.</p></div>`;

    if(screen==='profile') return `<div class="ed-card"><h2>Aditya Doshi ${demo()}</h2><p class="muted small">MBA PGB1 &middot; FLAME University (placeholder identity)</p></div>
      <div class="ed-card"><h3>Preferences</h3><div class="rowline"><span class="small">Deadline reminders</span><button class="pill on">On</button></div>
      <div class="rowline"><span class="small">Forum digest</span><button class="pill">Off</button></div>
      <p class="muted small">Theme stays fixed to the Campus One palette by design.</p></div>
      <div class="ed-card"><h3>Badges</h3><div class="pill-row"><span class="pill">Early adopter</span><span class="pill">First order</span><span class="pill">7-day study streak</span></div>
      <p class="muted small">Completion indicators, demo.</p></div>`;

    return `<div class="ed-card muted">Unknown Moodle screen: ${esc(String(screen))}</div>`;
  }

  /* ---- sheets ---- */
  function handlesSheet(type){ return type==='moodle-grade-edit'; }
  function sheetTitle(){ return 'Edit grade'; }
  function sheetBody(type, extraId){
    const parts=String(extraId||'').split(':'); const g=GRADES.find(x=>x.code===parts[0]); const it=g&&g.items[+parts[1]];
    if(!it) return '<p class="muted small">Item not found.</p>';
    return `<form data-form="moodle-grade-save" data-c="${esc(parts[0])}" data-i="${esc(parts[1])}">
      <div class="field"><label>${esc(it[0])}, score out of ${it[1]}</label><input name="score" inputmode="numeric" value="${it[2]}"></div>
      <button class="btn-primary">Save grade</button></form>`;
  }

  /* ---- actions / forms / inputs ---- */
  function handleAction(action, el){
    const s=mo(); const d=el&&el.dataset||{};
    switch(action){
      case 'moodle-toast': showToast(d.t||'Saved',''); return true;
      case 'moodle-course': case 'moodle-parts': case 'moodle-grades': case 'moodle-assignment': case 'moodle-quiz':
        return false; /* the host app routes these via its own navigation; see ENTRY POINTS */
      case 'moodle-grades-back': return false;
      case 'moodle-quiz-start': s.quizDraft=d.id; saveStore(); scheduleRender(); return true;
      case 'moodle-grade-edit': openSheet('moodle-grade-edit', d.c+':'+d.i); return true;
      case 'moodle-calview': s.calView=d.v; saveStore(); scheduleRender(); return true;
      case 'moodle-calday': s.calDay=+d.d; saveStore(); scheduleRender(); return true;
      case 'moodle-msg-open': s.msgOpen=d.id; const m=s.messages.find(x=>x.id===d.id); if(m) m.unread=0; saveStore(); scheduleRender(); return true;
      case 'moodle-msg-back': s.msgOpen=null; saveStore(); scheduleRender(); return true;
    }
    return false;
  }

  function handleSubmit(form){
    const s=mo(); const kind=form.dataset.form||'';
    if(kind==='moodle-submit'){ s.submissions[form.dataset.id]={when:'Just now'}; saveStore(); scheduleRender(); showToast('Submission recorded','No file actually uploaded.'); return true; }
    if(kind==='moodle-quiz-submit'){ const q=QUIZZES.find(x=>x.id===form.dataset.id); const qs=quizQuestions(q); let sc=0;
      qs.forEach((qq,i)=>{ const sel=form.querySelector('input[name="q'+i+'"]:checked'); if(sel&&+sel.value===qq.a) sc++; });
      s.quizScores[form.dataset.id]=sc; s.quizDraft=null; saveStore(); scheduleRender(); showToast('Quiz submitted','Score '+sc+' / '+qs.length+'.'); return true; }
    if(kind==='moodle-quiz-add'){ s.extraQuestions=s.extraQuestions||{}; const arr=s.extraQuestions[form.dataset.id]=s.extraQuestions[form.dataset.id]||[];
      arr.push({ q:form.qq.value, opts:[form.o1.value,form.o2.value,form.o3.value,form.o4.value], a:+form.correct.value });
      saveStore(); scheduleRender(); showToast('Question added','It appears in the student attempt.'); return true; }
    if(kind==='moodle-grade-save'){ s.gradeEdits=s.gradeEdits||{}; s.gradeEdits[form.dataset.c+':'+form.dataset.i]=Math.max(0,parseInt(form.score.value,10)||0);
      saveStore(); closeSheet(); scheduleRender(); showToast('Grade updated','Flows back to the gradebook view.'); return true; }
    if(kind==='moodle-msg'){ const m=s.messages.find(x=>x.id===form.dataset.id); const v=form.txt.value.trim();
      if(m&&v){ m.thread.push(['me',v]); } saveStore(); scheduleRender(); return true; }
    if(kind==='moodle-forum-reply'){ const f=FORUMS.find(x=>x.id===form.dataset.id); const v=form.txt.value.trim();
      if(f&&v){ f.posts.push({by:isAdmin()?'Prof. A':'Aditya Doshi', when:'Just now', text:v}); } saveStore(); scheduleRender(); return true; }
    if(kind==='moodle-announce'){ const v=form.txt.value.trim(); if(v) showToast('Announcement posted','Students see it on the course page.'); return true; }
    return false;
  }

  function handleInput(el){
    const s=mo(); const k=el.dataset.input||'';
    if(k==='moodle-course-q'){ s.courseQuery=el.value; saveStore(); scheduleRender(); return true; }
    if(k==='moodle-forum-q'){ s.forumQuery=el.value; saveStore(); scheduleRender(); return true; }
    return false;
  }

  return { render, handlesSheet, sheetTitle, sheetBody, handleAction, handleSubmit, handleInput };
})();


    /* =====================================================================
       CAMPUS ONE MODULE BRIDGE (local merge): full-screen router, admin
       fragments, global exports, legacy-store key migration helpers.
       ===================================================================== */
    window.CafeModule = CafeModule;
    window.WalletModule = WalletModule;
    window.GyaanModule = GyaanModule;
    window.MyflameModule = MyflameModule;
    window.MoodleModule = MoodleModule;

    function renderPortalHub(mod) {
      const defs = {
        myflame: {
          title: 'MyFLAME', kicker: 'ERP, attendance & hostel (parity prototype)',
          items: [
            ['homeWidgets', 'Home Widgets', 'Events, tickets & calendar'],
            ['programs', 'My Programs', 'Enrollment & credits'],
            ['schedule', 'Class Schedule', 'Day, week & month'],
            ['attendance', 'Attendance', 'Course-wise status'],
            ['exams', 'Exam Schedule', 'Seating & hall ticket'],
            ['catalogue', 'Course Catalogue', 'Term offerings'],
            ['library', 'My Library', 'Issued books & due dates'],
            ['bookslot', 'Book a Slot', 'Facilities & rooms'],
            ['mybookings', 'My Bookings', 'Requests & status'],
            ['assist', 'Assist Tickets', 'Helpdesk'],
            ['events', 'Event Discovery', 'Clubs & campus'],
            ['kb', 'Knowledge Base', 'How-to articles'],
            ['feedback', 'Feedback', 'Rate campus services'],
            ['resources', 'Resources Hub', 'Guides & documents'],
            ['notifications', 'Notifications', 'MyFLAME alerts']
          ]
        },
        moodle: {
          title: 'Moodle', kicker: 'Courses, quizzes & grades (parity prototype)',
          items: [
            ['courses', 'My Courses', 'Term 1 Sem 2'],
            ['calendar', 'Calendar', 'Deadlines & classes'],
            ['timeline', 'Timeline', 'What is due next'],
            ['messages', 'Messages', 'Course messages'],
            ['forums', 'Forums', 'Course discussions'],
            ['files', 'Files', 'Shared materials'],
            ['grades', 'Grades', 'All courses'],
            ['reports', 'Reports', 'Activity overview'],
            ['profile', 'Profile', 'Preferences & badges']
          ]
        }
      };
      const d = defs[mod];
      if (!d) return '';
      return '<div class="section-header"><h1 class="section-title">' + d.title + '</h1><span class="section-kicker">' + d.kicker + '</span></div>'
        + '<div class="grid-2">' + d.items.map(it =>
          '<button type="button" class="ed-card" style="text-align:left;cursor:pointer;min-height:84px;display:flex;flex-direction:column;justify-content:space-between;" data-action="app-screen" data-mod="' + mod + '" data-screen="' + it[0] + '">'
          + '<span style="font-family:var(--font-serif);font-weight:600;font-size:0.95rem;color:var(--ink-primary);">' + it[1] + '</span>'
          + '<span style="font-size:11.5px;font-weight:700;color:var(--accent-bottle);margin-top:6px;">' + it[2] + ' &rsaquo;</span></button>').join('')
        + '</div>';
    }

    function renderModuleScreen() {
      const s = store.ui.screen || {};
      let html = '';
      try {
        if (s.mod === 'cafe' && window.CafeModule) {
          html = (s.screen === 'detail') ? CafeModule.renderDetail(s.arg) : CafeModule.renderList();
        } else if (s.mod === 'wallet' && window.WalletModule) {
          html = WalletModule.render();
        } else if (s.mod === 'myflame' && window.MyflameModule) {
          html = (s.screen === 'home' || !s.screen) ? renderPortalHub('myflame') : MyflameModule.render(s.screen, s.arg);
        } else if (s.mod === 'labs' && window.LabsModule) {
          html = LabsModule.render(s.screen);
        } else if (s.mod === 'insights' && window.InsightsModule) {
          html = InsightsModule.render(s.screen, s.arg);
        } else if (s.mod === 'moodle' && window.MoodleModule) {
          html = (s.screen === 'home' || !s.screen) ? renderPortalHub('moodle') : MoodleModule.render(s.screen, s.arg);
        }
      } catch (e) {
        console.warn('module screen render failed', e);
        html = '<p class="card-caption">This screen hit a snag. Head back and try again.</p>';
      }
      const back = '<button type="button" class="know-more-btn cobalt" data-action="app-back" style="margin-bottom:10px;">&lsaquo; Back to Services</button>';
      return '<div class="stack-12 module-screen">' + back + html + '</div>';
    }

    function renderAdminModuleSections() {
      let out = '';
      try { if (window.CafeModule && CafeModule.renderAdminOrders) out += CafeModule.renderAdminOrders(); } catch (e) { console.warn('cafe admin fragment', e); }
      try { if (window.WalletModule && WalletModule.renderAdminOverview) out += WalletModule.renderAdminOverview(); } catch (e) { console.warn('wallet admin fragment', e); }
      return out;
    }
  