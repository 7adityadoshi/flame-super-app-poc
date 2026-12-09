
(function () {
  'use strict';
  var key='campusmap',storage='v3_campusmap',memory=null;
  var places=[
    {id:'gate',name:'Main Gate',x:45,y:145,hours:'Open 24 hours',open:0,close:24,desc:'Main campus entrance'},
    {id:'academic',name:'Academic Block',x:175,y:85,hours:'8:00 AM - 8:00 PM',open:8,close:20,desc:'Classrooms and faculty offices'},
    {id:'library',name:'Library',x:300,y:65,hours:'8:00 AM - 11:00 PM',open:8,close:23,desc:'Study spaces and reading rooms'},
    {id:'cafe',name:'Cafeteria',x:305,y:155,hours:'8:00 AM - 10:00 PM',open:8,close:22,desc:'Campus dining and refreshments'},
    {id:'hostela',name:'Hostel A',x:65,y:265,hours:'Open 24 hours',open:0,close:24,desc:'Student residence'},
    {id:'hostelb',name:'Hostel B',x:175,y:295,hours:'Open 24 hours',open:0,close:24,desc:'Student residence'},
    {id:'sports',name:'Sports Complex',x:320,y:275,hours:'6:00 AM - 9:00 PM',open:6,close:21,desc:'Indoor and outdoor sports facilities'},
    {id:'health',name:'Health Centre',x:405,y:175,hours:'8:00 AM - 8:00 PM',open:8,close:20,desc:'Campus medical support'}
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{from:'gate',to:'library',selected:'library'};}catch(e){return memory||{from:'gate',to:'library',selected:'library'};}}
  var state=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function get(id){return places.find(function(p){return p.id===id;})||places[0];}
  function isOpen(p){var h=new Date().getHours();return p.open===0|| (h>=p.open&&h<p.close);}
  function walk(){
    var a=get(state.from),b=get(state.to),dist=Math.sqrt(Math.pow(a.x-b.x,2)+Math.pow(a.y-b.y,2));
    return Math.max(1,Math.ceil(dist/5));
  }
  function render(){
    var selected=get(state.selected),now=isOpen(selected);
    return '<div class="v3campusmap-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY · PUNE</div><h2>Campus Map</h2></div><span class="pill">Campus guide</span></div>'+
    '<section class="ed-card"><div class="rowline"><h3>Explore campus</h3><span class="small muted">Tap a place</span></div><svg viewBox="0 0 460 355" width="100%" role="img" aria-label="Schematic campus map">'+
    '<rect x="8" y="8" width="444" height="339" rx="18" fill="#EAF6F1"/>'+
    '<path d="M45 145 L175 85 L300 65 L305 155 L405 175 M45 145 L65 265 L175 295 L320 275 L305 155 M175 85 L175 295 M300 65 L320 275" fill="none" stroke="#B5CFC3" stroke-width="5" stroke-dasharray="7 6"/>'+
    places.map(function(p){var active=p.id===state.selected;return '<g data-action="lab-campusmap-select" data-id="'+p.id+'" style="cursor:pointer"><circle cx="'+p.x+'" cy="'+p.y+'" r="'+(active?17:13)+'" fill="'+(active?'#165B49':'#FFFDF8')+'" stroke="#165B49" stroke-width="2"/><circle cx="'+p.x+'" cy="'+p.y+'" r="4" fill="'+(active?'#FFFDF8':'#165B49')+'"/><text x="'+p.x+'" y="'+(p.y+27)+'" text-anchor="middle" font-size="11" font-weight="600" fill="#1C1917">'+esc(p.name)+'</text></g>';}).join('')+'</svg><div class="small muted">Schematic layout, not to scale.</div></section>'+
    '<section class="ed-card"><div class="rowline"><h3>'+esc(selected.name)+'</h3><span class="pill">'+(now?'Open now':'Closed now')+'</span></div><p class="small muted">'+esc(selected.desc)+'</p><div class="small">Opening hours: '+esc(selected.hours)+'</div></section>'+
    '<section class="ed-card"><h3>Walking estimate</h3><label>From</label><select data-action="lab-campusmap-from">'+places.map(function(p){return '<option value="'+p.id+'" '+(state.from===p.id?'selected':'')+'>'+esc(p.name)+'</option>';}).join('')+'</select><label>To</label><select data-action="lab-campusmap-to">'+places.map(function(p){return '<option value="'+p.id+'" '+(state.to===p.id?'selected':'')+'>'+esc(p.name)+'</option>';}).join('')+'</select><div class="v3campusmap-distance"><strong>'+walk()+' min</strong><span class="small muted">Estimated walking time</span></div><button class="chip-btn" data-action="lab-campusmap-reverse">Swap From and To</button></section></div>';
  }
  if(!document.getElementById('v3-campusmap-css')){
    var s=document.createElement('style');s.id='v3-campusmap-css';
    s.textContent='.v3campusmap-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3campusmap-wrap h2{font-size:21px;margin:4px 0}.v3campusmap-wrap h3{font-size:16px;margin:8px 0}.v3campusmap-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3campusmap-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3campusmap-wrap .small{font-size:14px}.v3campusmap-wrap .muted{color:var(--ink-secondary)}.v3campusmap-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3campusmap-wrap svg{display:block;height:auto}.v3campusmap-wrap select{width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3campusmap-wrap label{font-size:14px}.v3campusmap-distance{display:flex;align-items:center;gap:12px;padding:12px;background:var(--surf-mint);border-radius:10px}.v3campusmap-distance strong{font-size:26px;color:var(--accent-bottle)}.v3campusmap-wrap .chip-btn{min-height:44px;padding:10px 14px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Campus Map',blurb:'Explore campus places, opening hours and walking estimates.',cat:'move',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-campusmap-from'&&places.some(function(p){return p.id===el.value;})){state.from=el.value;save();window.LabsRerender();}
      if(el.dataset.action==='lab-campusmap-to'&&places.some(function(p){return p.id===el.value;})){state.to=el.value;save();window.LabsRerender();}
    },
    handleAction:function(act,el){
      if(act==='lab-campusmap-select'){
        if(!places.some(function(p){return p.id===el.dataset.id;}))return true;
        state.selected=el.dataset.id;save();window.LabsRerender();return true;
      }
      if(act==='lab-campusmap-reverse'){
        var tmp=state.from;state.from=state.to;state.to=tmp;save();window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

