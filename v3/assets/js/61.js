
(function () {
  'use strict';
  var key='trips',storage='v3_trips',memory=null;
  var destinations=['Mumbai','Delhi','Goa','Bengaluru','Other'],modes=['Train','Bus','Flight','Cab'];
  var lists={Train:['Student ID','Train ticket','Charger','Cash','Water bottle','Snacks','Headphones'],Bus:['Student ID','Bus ticket','Charger','Cash','Water bottle','Travel pillow'],Flight:['Student ID','Flight ticket','Boarding pass','Charger','Cash','Power bank','Headphones'],Cab:['Student ID','Booking details','Charger','Cash','Water bottle']};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{trips:[],draft:null};}catch(e){return memory||{trips:[],draft:null};}}
  var state=load(),draft={destination:'Mumbai',other:'',mode:'Train',date:'',note:'',checks:[]};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function fmt(d){return new Date(d).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});}
  function render(){
    var now=Date.now(),upcoming=state.trips.slice().sort(function(a,b){return a.date.localeCompare(b.date);});
    return '<div class="v3trips-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Trip Planner</h2></div><span class="pill">'+upcoming.length+' trips</span></div>'+
    '<section class="ed-card"><h3>Plan a new trip</h3><label>Destination</label><div class="v3trips-chips">'+destinations.map(function(x){return '<button class="chip-btn '+(draft.destination===x?'on':'')+'" data-action="lab-trips-dest" data-value="'+x+'">'+x+'</button>';}).join('')+'</div>'+(draft.destination==='Other'?'<input data-action="lab-trips-other" placeholder="Enter destination" value="'+esc(draft.other)+'">':'')+
    '<label>Travel mode</label><div class="v3trips-chips">'+modes.map(function(x){return '<button class="chip-btn '+(draft.mode===x?'on':'')+'" data-action="lab-trips-mode" data-value="'+x+'">'+x+'</button>';}).join('')+'</div><label>Departure date and time</label><input type="datetime-local" data-action="lab-trips-date" value="'+esc(draft.date)+'"><label>Packing notes</label><textarea rows="2" maxlength="400" data-action="lab-trips-note" placeholder="Anything else to remember...">'+esc(draft.note)+'</textarea><button class="btn-primary" data-action="lab-trips-add">Create trip and checklist</button></section>'+
    '<section><h3>My trips</h3>'+(upcoming.length?upcoming.map(function(t){var left=new Date(t.date).getTime()-now,valid=Number.isFinite(left),leave=valid?new Date(new Date(t.date).getTime()-90*60000):null,items=lists[t.mode]||lists.Train;return '<article class="ed-card"><div class="rowline"><span class="pill">'+esc(t.mode)+'</span><button class="chip-btn" data-action="lab-trips-delete" data-id="'+esc(t.id)+'">Delete</button></div><h3>'+esc(t.destination)+'</h3><div class="small muted">'+esc(fmt(t.date))+'</div><div class="v3trips-count">'+(left<0?'Departed':Math.floor(left/86400000)+'d '+Math.floor(left%86400000/3600000)+'h remaining')+'</div><div class="v3trips-reminder"><strong>Leave campus by</strong><div>'+fmt(leave)+'</div><span class="small">90 minute buffer before departure</span></div><h3>Packing checklist</h3>'+items.map(function(item){var checked=t.checks.indexOf(item)>=0;return '<label class="v3trips-check"><input type="checkbox" data-action="lab-trips-check" data-id="'+esc(t.id)+'" data-item="'+esc(item)+'" '+(checked?'checked':'')+'><span>'+esc(item)+'</span></label>';}).join('')+'<div class="small muted">'+t.checks.length+' of '+items.length+' packed</div>'+(t.note?'<div class="small"><strong>Notes:</strong> '+esc(t.note)+'</div>':'')+'</article>';}).join(''):'<div class="ed-card small muted">Your planned trips will appear here.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-trips-css')){
    var s=document.createElement('style');s.id='v3-trips-css';
    s.textContent='.v3trips-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3trips-wrap h2{font-size:21px;margin:4px 0}.v3trips-wrap h3{font-size:16px;margin:5px 0}.v3trips-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3trips-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3trips-wrap .small{font-size:14px}.v3trips-wrap .muted{color:var(--ink-secondary)}.v3trips-wrap .pill,.v3trips-wrap .tag{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3trips-chips{display:flex;flex-wrap:wrap;gap:8px}.v3trips-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary);flex-shrink:0}.v3trips-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3trips-wrap label{font-size:14px;font-weight:600}.v3trips-wrap input:not([type=checkbox]),.v3trips-wrap textarea{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3trips-wrap .btn-primary{min-height:44px;padding:11px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px}.v3trips-count{font-size:23px;font-weight:800;color:var(--accent-bottle)}.v3trips-reminder{padding:12px;background:var(--surf-powder);border-radius:10px;display:flex;flex-direction:column;gap:5px}.v3trips-check{display:flex;align-items:center;gap:12px;min-height:44px;border-bottom:1px solid var(--border-soft)}.v3trips-check input{width:20px;height:20px;accent-color:var(--accent-bottle);flex-shrink:0}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Trip Planner',blurb:'Plan journeys, track packing and remember when to leave campus.',cat:'move',render:render,
    handleInput:function(el){
      var a=el.dataset.action;
      if(a==='lab-trips-date')draft.date=el.value;
      if(a==='lab-trips-note')draft.note=el.value;
      if(a==='lab-trips-other')draft.other=el.value;
    },
    handleAction:function(act,el){
      if(act==='lab-trips-dest'){draft.destination=el.dataset.value;window.LabsRerender();return true;}
      if(act==='lab-trips-mode'){draft.mode=el.dataset.value;window.LabsRerender();return true;}
      if(act==='lab-trips-add'){
        var destination=draft.destination==='Other'?draft.other.trim():draft.destination;
        var time=new Date(draft.date).getTime();
        if(!destination||!draft.date||!Number.isFinite(time)||time<=Date.now()){toast('Check trip details','Enter a destination and future departure time.');return true;}
        state.trips.push({id:'t'+Date.now(),destination:destination,mode:draft.mode,date:new Date(time).toISOString(),note:draft.note,checks:[]});
        draft={destination:'Mumbai',other:'',mode:'Train',date:'',note:'',checks:[]};save();toast('Trip planned','Your packing checklist is ready.');window.LabsRerender();return true;
      }
      if(act==='lab-trips-check'){
        var t=state.trips.find(function(x){return x.id===el.dataset.id;});
        if(t){var item=el.dataset.item;if(el.checked&&t.checks.indexOf(item)<0)t.checks.push(item);else if(!el.checked)t.checks=t.checks.filter(function(x){return x!==item;});save();window.LabsRerender();}return true;
      }
      if(act==='lab-trips-delete'){state.trips=state.trips.filter(function(x){return x.id!==el.dataset.id;});save();toast('Trip deleted','Your trip plan was removed.');window.LabsRerender();return true;}
      return false;
    }
  };
  save();
})();

