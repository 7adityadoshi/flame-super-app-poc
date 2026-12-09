
(function () {
  'use strict';
  var key='events',storage='v3_events',memory=null;
  var categories=['All','Fest','Talk','Sports','Club','Career'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function date(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{going:[],plan:[]};}catch(e){return memory||{going:[],plan:[]};}}
  var state=load(),filter='All',tab='Discover';
  var events=[
    {id:'e1',name:'FLAME Spring Cultural Fest',cat:'Fest',day:2,start:'17:00',end:'21:00',place:'Amphitheatre',count:186},
    {id:'e2',name:'Careers in Consulting',cat:'Career',day:3,start:'11:00',end:'12:30',place:'Auditorium',count:64},
    {id:'e3',name:'Inter-Hostel Football',cat:'Sports',day:4,start:'16:00',end:'18:00',place:'Sports Ground',count:42},
    {id:'e4',name:'Building Your First Startup',cat:'Talk',day:5,start:'14:00',end:'15:30',place:'Seminar Hall 1',count:58},
    {id:'e5',name:'Photography Club Walk',cat:'Club',day:7,start:'07:00',end:'09:00',place:'Campus Gardens',count:23},
    {id:'e6',name:'Finance and Investment Summit',cat:'Career',day:9,start:'10:00',end:'12:00',place:'Auditorium',count:91},
    {id:'e7',name:'Open Mic Evening',cat:'Fest',day:11,start:'18:00',end:'20:00',place:'Student Plaza',count:76},
    {id:'e8',name:'Badminton Doubles Tournament',cat:'Sports',day:13,start:'15:00',end:'17:00',place:'Indoor Sports Complex',count:34}
  ];
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function fmt(d){return new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});}
  function time(t){var p=t.split(':');return new Date(2000,0,1,+p[0],+p[1]).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});}
  function clash(list){
    var found={};
    list.forEach(function(a,i){list.slice(i+1).forEach(function(b){if(a.date===b.date&&a.start<b.end&&b.start<a.end){found[a.id]=true;found[b.id]=true;}});});
    return found;
  }
  function render(){
    var plan=events.filter(function(e){return state.plan.indexOf(e.id)>=0;}).map(function(e){return Object.assign({},e,{date:date(e.day)});}).sort(function(a,b){return a.date.localeCompare(b.date)||a.start.localeCompare(b.start);});
    var clashes=clash(plan);
    return '<div class="v3events-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Events and RSVP</h2></div><span class="pill">'+state.going.length+' going</span></div>'+
    '<div class="v3events-tabs"><button class="chip-btn '+(tab==='Discover'?'on':'')+'" data-action="lab-events-tab" data-tab="Discover">Discover</button><button class="chip-btn '+(tab==='Plan'?'on':'')+'" data-action="lab-events-tab" data-tab="Plan">My plan ('+state.plan.length+')</button></div>'+
    (tab==='Discover'?'<div class="v3events-chips">'+categories.map(function(c){return '<button class="chip-btn '+(filter===c?'on':'')+'" data-action="lab-events-filter" data-category="'+c+'">'+c+'</button>';}).join('')+'</div>'+
    events.filter(function(e){return filter==='All'||e.cat===filter;}).map(function(e){
      var going=state.going.indexOf(e.id)>=0,planned=state.plan.indexOf(e.id)>=0;
      return '<article class="ed-card"><div class="rowline"><span class="tag">'+esc(e.cat)+'</span><span class="small muted">'+fmt(date(e.day))+'</span></div><h3>'+esc(e.name)+'</h3><div class="small muted">'+time(e.start)+' - '+time(e.end)+'</div><div class="small muted">'+esc(e.place)+'</div><div class="rowline"><span class="small muted">'+(e.count+(going?1:0))+' going</span><button class="chip-btn '+(going?'on':'')+'" data-action="lab-events-rsvp" data-id="'+e.id+'">'+(going?'Going':'RSVP')+'</button></div><button class="btn-primary" data-action="lab-events-plan" data-id="'+e.id+'">'+(planned?'Remove from my plan':'Add to my plan')+'</button></article>';
    }).join('')||'<div class="ed-card">No events in this category.</div>':
    (plan.length?plan.map(function(e){return '<article class="ed-card"><div class="rowline"><span class="tag">'+esc(e.cat)+'</span><span class="small muted">'+fmt(e.date)+'</span></div><h3>'+esc(e.name)+'</h3><div class="small muted">'+time(e.start)+' - '+time(e.end)+' · '+esc(e.place)+'</div>'+(clashes[e.id]?'<div class="v3events-warning">Schedule clash: overlaps with another planned event</div>':'')+'<button class="chip-btn" data-action="lab-events-plan" data-id="'+e.id+'">Remove from plan</button></article>';}).join(''):'<div class="ed-card"><p class="muted">Your plan is empty. Add events from Discover to organise your campus week.</p></div>'))+
    '</div>';
  }
  if(!document.getElementById('v3-events-css')){
    var s=document.createElement('style');s.id='v3-events-css';
    s.textContent='.v3events-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3events-wrap h2{font-size:21px;margin:4px 0}.v3events-wrap h3{font-size:16px;margin:8px 0}.v3events-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3events-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3events-wrap .small{font-size:14px}.v3events-wrap .muted{color:var(--ink-secondary)}.v3events-wrap .pill,.v3events-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px;white-space:nowrap}.v3events-tabs,.v3events-chips{display:flex;gap:8px;overflow-x:auto}.v3events-wrap .chip-btn{min-height:44px;padding:8px 14px;border:1px solid var(--border-soft);border-radius:22px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;white-space:nowrap;flex-shrink:0}.v3events-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3events-wrap .btn-primary{min-height:44px;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px;width:100%}.v3events-warning{padding:10px;border-radius:8px;background:var(--surf-blush);color:var(--accent-cherry);font-size:14px}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Events and RSVP',blurb:'Discover campus events, RSVP and organise your plans.',cat:'campus',render:render,
    handleAction:function(act,el){
      var id=el.dataset.id;
      if(act==='lab-events-tab'){tab=el.dataset.tab;window.LabsRerender();return true;}
      if(act==='lab-events-filter'){filter=el.dataset.category;window.LabsRerender();return true;}
      if(act==='lab-events-rsvp'){
        var i=state.going.indexOf(id);
        if(i<0){state.going.push(id);toast('RSVP confirmed','You are going to this event.');}
        else{state.going.splice(i,1);toast('RSVP cancelled','Your attendance has been updated.');}
        save();window.LabsRerender();return true;
      }
      if(act==='lab-events-plan'){
        var p=state.plan.indexOf(id);
        if(p<0){state.plan.push(id);toast('Added to my plan','Event saved to your schedule.');}
        else{state.plan.splice(p,1);toast('Removed from plan','Your schedule has been updated.');}
        save();window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

