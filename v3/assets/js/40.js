
(function () {
  'use strict';
  var key='laundryplan',storage='v3_laundryplan',memory=null;
  var machines=[1,2,3,4].map(function(n){return {id:'W'+n,type:'Washer'};}).concat([1,2,3,4].map(function(n){return {id:'D'+n,type:'Dryer'};}));
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{reservations:[],busy:{}};}catch(e){return memory||{reservations:[],busy:{}};}}
  var state=load(),chosenMachine='W1',chosenSlot='';
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function slots(){var out=[],now=Date.now(),step=1800000,next=Math.ceil(now/step)*step;for(var i=0;i<8;i++){var d=new Date(next+i*step);out.push({value:d.toISOString(),label:d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})});}return out;}
  function status(m){
    var busy=state.busy[m.id];
    if(!busy)return 'Free';
    var left=Math.ceil((busy-Date.now())/60000);
    if(left<=0){delete state.busy[m.id];save();return 'Free';}
    return left+' min left';
  }
  function render(){
    var available=slots();
    if(!chosenSlot||!available.some(function(s){return s.value===chosenSlot;}))chosenSlot=available[0].value;
    return '<div class="v3laundryplan-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Laundry Planner</h2></div><span class="pill">'+state.reservations.length+' reservations</span></div>'+
    '<section class="ed-card"><h3>Machine availability</h3><div class="v3laundryplan-grid">'+machines.map(function(m){var st=status(m);return '<div class="v3laundryplan-machine"><div class="rowline"><strong>'+m.id+'</strong><span class="tag">'+m.type+'</span></div><div class="small '+(st==='Free'?'free':'muted')+'">'+esc(st)+'</div></div>';}).join('')+'</div></section>'+
    '<section class="ed-card"><h3>Reserve a machine</h3><label>Machine</label><select data-action="lab-laundryplan-machine">'+machines.map(function(m){return '<option value="'+m.id+'" '+(chosenMachine===m.id?'selected':'')+'>'+m.id+' · '+m.type+'</option>';}).join('')+'</select><label>Start time</label><select data-action="lab-laundryplan-slot">'+available.map(function(s){return '<option value="'+esc(s.value)+'" '+(chosenSlot===s.value?'selected':'')+'>'+esc(s.label)+'</option>';}).join('')+'</select><p class="small muted">Reservations are in 30-minute slots, available for the next 4 hours.</p><button class="btn-primary" data-action="lab-laundryplan-book">Reserve slot</button></section>'+
    '<section><h3>My reservations</h3>'+(state.reservations.length?state.reservations.slice().sort(function(a,b){return a.start.localeCompare(b.start);}).map(function(r){return '<article class="ed-card"><div class="rowline"><strong>'+esc(r.machine)+'</strong><span class="pill">'+esc(r.type)+'</span></div><div class="small muted">'+new Date(r.start).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+'</div><div class="small muted">30-minute reservation</div><div class="small muted">Reminder: Arrive 5 minutes before your slot.</div><button class="chip-btn" data-action="lab-laundryplan-cancel" data-id="'+esc(r.id)+'">Cancel reservation</button></article>';}).join(''):'<div class="ed-card small muted">No reservations yet. Choose a machine and time above.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-laundryplan-css')){
    var s=document.createElement('style');s.id='v3-laundryplan-css';
    s.textContent='.v3laundryplan-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3laundryplan-wrap h2{font-size:21px;margin:4px 0}.v3laundryplan-wrap h3{font-size:16px;margin:8px 0}.v3laundryplan-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3laundryplan-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3laundryplan-wrap .small{font-size:14px}.v3laundryplan-wrap .muted{color:var(--ink-secondary)}.v3laundryplan-wrap .pill,.v3laundryplan-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3laundryplan-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.v3laundryplan-machine{padding:12px;border:1px solid var(--border-soft);border-radius:10px;display:flex;flex-direction:column;gap:8px;min-width:0}.v3laundryplan-machine .rowline{flex-wrap:wrap}.v3laundryplan-wrap .free{color:var(--accent-bottle)}.v3laundryplan-wrap select{width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3laundryplan-wrap .btn-primary{min-height:44px;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px;width:100%}.v3laundryplan-wrap .chip-btn{min-height:44px;padding:8px 14px;border:1px solid var(--border-soft);border-radius:20px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Laundry Planner',blurb:'Check machine availability and reserve laundry slots.',cat:'campus',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-laundryplan-machine')chosenMachine=el.value;
      if(el.dataset.action==='lab-laundryplan-slot')chosenSlot=el.value;
    },
    handleAction:function(act,el){
      if(act==='lab-laundryplan-book'){
        var start=new Date(chosenSlot).getTime(),m=machines.find(function(x){return x.id===chosenMachine;});
        if(!m||!start||start<Date.now()||start>Date.now()+14400000){toast('Choose a valid slot','Select a time in the next four hours.');return true;}
        if(state.reservations.some(function(r){return r.machine===chosenMachine&&r.start===chosenSlot;})){toast('Slot unavailable','This machine and time are already reserved.');return true;}
        state.reservations.push({id:'r-'+Date.now(),machine:m.id,type:m.type,start:chosenSlot});
        save();toast('Reservation confirmed',m.id+' · '+new Date(start).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}));window.LabsRerender();return true;
      }
      if(act==='lab-laundryplan-cancel'){
        state.reservations=state.reservations.filter(function(r){return r.id!==el.dataset.id;});
        save();toast('Reservation cancelled','Your machine slot is available again.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

