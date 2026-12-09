
(function () {
  'use strict';
  var KEY = 'v3_places', mem = null;
  var state = { saved: [], selected: null, category: 'All', query: '' };
  var cats = ['All', 'Study', 'Food', 'Sports', 'Services', 'Stay'];
  var places = [
    {id:'library',name:'University Library',cat:'Study',building:'Library Building',floor:'Ground and First',open:'08:00',close:'22:00',walk:3},
    {id:'cafeteria',name:'Main Cafeteria',cat:'Food',building:'Dining Block',floor:'Ground',open:'07:30',close:'21:30',walk:5},
    {id:'sports',name:'Sports Complex',cat:'Sports',building:'Sports Centre',floor:'Ground',open:'06:00',close:'21:00',walk:8},
    {id:'admin',name:'Administration Office',cat:'Services',building:'Admin Block',floor:'First',open:'09:00',close:'17:00',walk:2},
    {id:'health',name:'Health Centre',cat:'Services',building:'Medical Block',floor:'Ground',open:'09:00',close:'18:00',walk:6},
    {id:'atm',name:'Bank ATM',cat:'Services',building:'Student Centre',floor:'Ground',open:'00:00',close:'23:59',walk:4},
    {id:'print',name:'Print and Copy Shop',cat:'Services',building:'Academic Block',floor:'Ground',open:'09:00',close:'18:00',walk:1},
    {id:'hostels',name:'Student Hostels',cat:'Stay',building:'Residential Zone',floor:'Multiple floors',open:'00:00',close:'23:59',walk:10},
    {id:'auditorium',name:'University Auditorium',cat:'Study',building:'Auditorium Block',floor:'Ground',open:'09:00',close:'20:00',walk:7},
    {id:'labs',name:'Computer Labs',cat:'Study',building:'Academic Block',floor:'Second',open:'08:00',close:'20:00',walk:2},
    {id:'mess',name:'Hostel Dining Hall',cat:'Food',building:'Hostel Zone',floor:'Ground',open:'07:00',close:'22:00',walk:11},
    {id:'court',name:'Outdoor Courts',cat:'Sports',building:'Sports Grounds',floor:'Ground',open:'06:00',close:'19:00',walk:9},
    {id:'bookshop',name:'Campus Bookshop',cat:'Services',building:'Student Centre',floor:'First',open:'09:00',close:'18:00',walk:4},
    {id:'counselling',name:'Counselling Centre',cat:'Services',building:'Student Support Block',floor:'First',open:'09:00',close:'18:00',walk:5}
  ];
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function load() {
    try { var x = JSON.parse(localStorage.getItem(KEY)); if (x) state = Object.assign(state,x); }
    catch(e) { if (mem) state = mem; }
    mem = state;
  }
  function save() {
    mem = state;
    try { localStorage.setItem(KEY,JSON.stringify(state)); } catch(e) {}
  }
  function toast(a,b) {
    if (typeof window.showToast === 'function') window.showToast(a,b);
  }
  function isOpen(p) {
    var d = new Date(), n = d.getHours()*60+d.getMinutes();
    var a = Number(p.open.split(':')[0])*60+Number(p.open.split(':')[1]);
    var b = Number(p.close.split(':')[0])*60+Number(p.close.split(':')[1]);
    return n >= a && n < b;
  }
  function css() {
    if (document.getElementById('v3-places-css')) return;
    var s = document.createElement('style');
    s.id = 'v3-places-css';
    s.textContent = '.v3places-chips{display:flex;gap:8px;overflow-x:auto;padding:12px 0}.v3places-chips button{min-height:44px;white-space:nowrap}.v3places-search{box-sizing:border-box;width:100%;padding:12px;min-height:46px;border:1px solid var(--border-soft);border-radius:10px;font-size:14px}.v3places-card{padding:14px;margin:10px 0}.v3places-item{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--border-soft)}.v3places-info{flex:1;min-width:0}.v3places-info strong{font-size:15px}.v3places-info p{font-size:14px;margin:5px 0;color:var(--ink-secondary)}.v3places-item button{min-height:44px}.v3places-detail{padding:16px;margin-top:12px;background:var(--surf-mint);border-radius:12px}.v3places-detail button{min-height:44px;margin-top:10px}';
    document.head.appendChild(s);
  }
  function listHtml() {
    var items = places.filter(function(p) {
      return (state.category === 'All' || p.cat === state.category) &&
        (p.name+' '+p.building+' '+p.cat).toLowerCase().includes(state.query.toLowerCase());
    }).sort(function(a,b) {
      return Number(state.saved.includes(b.id))-Number(state.saved.includes(a.id));
    });
    return items.length ? items.map(function(p) {
      var open = isOpen(p), fav = state.saved.includes(p.id);
      return '<div class="v3places-item"><div class="v3places-info"><strong>'+esc(p.name)+'</strong><p>'+esc(p.building)+' · '+esc(p.floor)+'</p><p><span class="pill '+(open?'on':'')+'">'+(open?'Open now':'Closed now')+'</span> · '+p.walk+' min walk</p></div><button class="chip-btn '+(fav?'on':'')+'" data-action="lab-places-save" data-id="'+esc(p.id)+'">'+(fav?'Saved':'Save')+'</button><button class="btn-secondary" data-action="lab-places-detail" data-id="'+esc(p.id)+'">View</button></div>';
    }).join('') : '<p class="small muted">No places match your search.</p>';
  }
  function detailHtml() {
    var p = places.find(function(x){return x.id===state.selected;});
    if (!p) return '';
    return '<div class="v3places-detail"><div class="rowline"><strong>'+esc(p.name)+'</strong><span class="pill '+(isOpen(p)?'on':'')+'">'+(isOpen(p)?'Open now':'Closed now')+'</span></div><p class="small">Building: '+esc(p.building)+'</p><p class="small">Floor: '+esc(p.floor)+'</p><p class="small">Hours: '+esc(p.open)+' to '+esc(p.close)+'</p><p class="small">Walking time from Academic Block: '+p.walk+' minutes</p><button class="btn-primary" data-action="lab-places-copy" data-id="'+esc(p.id)+'">Copy directions</button><button class="btn-secondary" data-action="lab-places-detail" data-id="'+esc(p.id)+'">Close details</button></div>';
  }
  function render() {
    load(); css();
    return '<div class="v3places-wrap"><div class="rowline"><h2 style="font-family:var(--font-serif)">Campus Places</h2><span class="pill on">Directory</span></div><p class="small muted">Find buildings, facilities and student services.</p><input class="v3places-search" placeholder="Search campus places" value="'+esc(state.query)+'" data-action="lab-places-search"><div class="v3places-chips">'+cats.map(function(c){return '<button class="chip-btn '+(state.category===c?'on':'')+'" data-action="lab-places-cat" data-cat="'+esc(c)+'">'+esc(c)+'</button>';}).join('')+'</div><section class="ed-card v3places-card"><div class="rowline"><strong>All campus places</strong><span class="small muted">'+state.saved.length+' saved</span></div><div id="v3places-list">'+listHtml()+'</div></section><div id="v3places-detail">'+detailHtml()+'</div><p class="small muted">Walking estimates start at the Academic Block. Opening hours are local campus timings.</p></div>';
  }
  function handleAction(act,el) {
    if (act==='lab-places-save') {
      var id=el.dataset.id;
      state.saved=state.saved.includes(id)?state.saved.filter(function(x){return x!==id;}):state.saved.concat(id);
      save(); window.LabsRerender(); return true;
    }
    if (act==='lab-places-detail') {
      state.selected=state.selected===el.dataset.id?null:el.dataset.id;
      save(); window.LabsRerender(); return true;
    }
    if (act==='lab-places-cat') {
      state.category=el.dataset.cat; save(); window.LabsRerender(); return true;
    }
    if (act==='lab-places-copy') {
      var p=places.find(function(x){return x.id===el.dataset.id;});
      if (!p) return true;
      var text='Directions to '+p.name+': '+p.building+', '+p.floor+'. From Academic Block, approximately '+p.walk+' minutes walking.';
      function done(){toast('Directions copied','Directions to '+p.name);}
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function(){toast('Copy unavailable','Please copy the directions manually.');});
      } else {
        var area=document.createElement('textarea'); area.value=text; document.body.appendChild(area); area.select();
        try { document.execCommand('copy'); done(); } catch(e) { toast('Copy unavailable','Please copy the directions manually.'); }
        document.body.removeChild(area);
      }
      return true;
    }
    return false;
  }
  function handleInput(el) {
    if (el.dataset.action!=='lab-places-search') return false;
    state.query=el.value; save();
    var node=document.getElementById('v3places-list');
    if (node) node.innerHTML=listHtml();
    return true;
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts.places={
    title:'Campus Places',
    blurb:'Search campus buildings, facilities and services.',
    cat:'campus',
    render:render,
    handleAction:handleAction,
    handleInput:handleInput
  };
  load();
})();

