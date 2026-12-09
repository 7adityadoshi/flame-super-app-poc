
(function () {
  'use strict';
  var key='errands',storage='v3_errands',memory=null;
  var types=['Pick up a parcel','Buy stationery','Print and deliver','Return a book'];
  var places=['Library','Hostel A','Hostel B','Academic Block','Cafeteria'];
  var seed=[
    {id:'s1',type:types[0],place:'Hostel A',reward:30,time:'12:30',author:'Rohan',status:'open'},
    {id:'s2',type:types[1],place:'Academic Block',reward:20,time:'14:00',author:'Ananya',status:'open'},
    {id:'s3',type:types[2],place:'Hostel B',reward:40,time:'16:00',author:'Kabir',status:'open'},
    {id:'s4',type:types[3],place:'Library',reward:25,time:'17:30',author:'Meera',status:'open'},
    {id:'s5',type:types[0],place:'Cafeteria',reward:50,time:'18:00',author:'Ishita',status:'open'}
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{board:seed,posted:[],active:null,earnings:0,completed:0};}catch(e){return memory||{board:[],posted:[],active:null,earnings:0,completed:0};}}
  var state=load(),draft={type:types[0],place:places[0],reward:30,time:'14:00'};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var active=state.active;
    return '<div class="v3errands-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Campus Errands</h2></div><span class="pill">Student exchange</span></div>'+
    '<section class="ed-card v3errands-stats"><div><div class="small muted">TOTAL EARNED</div><strong>₹'+state.earnings+'</strong></div><div><div class="small muted">COMPLETED</div><strong>'+state.completed+'</strong></div></section>'+
    (active?'<section class="ed-card v3errands-active"><span class="pill">Active errand</span><h3>'+esc(active.type)+'</h3><div class="small muted">'+esc(active.place)+' · Needed by '+esc(active.time)+'</div><strong>Reward: ₹'+active.reward+'</strong><button class="btn-primary" data-action="lab-errands-done">Mark done</button></section>':'<section class="ed-card"><h3>No active errand</h3><div class="small muted">Accept an errand from the board to get started.</div></section>')+
    '<section class="ed-card"><h3>Post an errand</h3><label>What needs doing?</label><div class="v3errands-chips">'+types.map(function(t){return '<button class="chip-btn '+(draft.type===t?'on':'')+'" data-action="lab-errands-type" data-value="'+esc(t)+'">'+esc(t)+'</button>';}).join('')+'</div><label>Drop location</label><div class="v3errands-chips">'+places.map(function(p){return '<button class="chip-btn '+(draft.place===p?'on':'')+'" data-action="lab-errands-place" data-value="'+esc(p)+'">'+esc(p)+'</button>';}).join('')+'</div><label>Reward (₹10 to ₹100)</label><input type="number" min="10" max="100" step="5" value="'+draft.reward+'" data-action="lab-errands-reward"><label>Needed by</label><input type="time" value="'+esc(draft.time)+'" data-action="lab-errands-time"><button class="btn-primary" data-action="lab-errands-post">Post errand</button></section>'+
    '<section><div class="rowline"><h3>Errand board</h3><span class="small muted">'+state.board.filter(function(x){return x.status==='open';}).length+' available</span></div>'+
    (state.board.filter(function(x){return x.status==='open';}).map(function(e){return '<article class="ed-card"><div class="rowline"><span class="tag">'+esc(e.author)+'</span><strong>₹'+e.reward+'</strong></div><h3>'+esc(e.type)+'</h3><div class="small muted">'+esc(e.place)+' · Needed by '+esc(e.time)+'</div><button class="btn-primary" data-action="lab-errands-accept" data-id="'+esc(e.id)+'" '+(active?'disabled':'')+'>Accept errand</button></article>';}).join('')||'<div class="ed-card small muted">No errands available right now.</div>')+'</section>'+
    '<section><h3>My posted errands</h3>'+(state.posted.length?state.posted.map(function(e){return '<article class="ed-card"><div class="rowline"><strong>'+esc(e.type)+'</strong><span class="pill">'+esc(e.status)+'</span></div><div class="small muted">'+esc(e.place)+' · Needed by '+esc(e.time)+' · ₹'+e.reward+'</div>'+(e.status==='Open'?'<button class="chip-btn" data-action="lab-errands-cancel" data-id="'+esc(e.id)+'">Cancel</button>':'')+'</article>';}).join(''):'<div class="ed-card small muted">Your posted errands will appear here.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-errands-css')){
    var s=document.createElement('style');s.id='v3-errands-css';
    s.textContent='.v3errands-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3errands-wrap h2{font-size:21px;margin:4px 0}.v3errands-wrap h3{font-size:16px;margin:5px 0}.v3errands-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3errands-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3errands-wrap .small{font-size:14px}.v3errands-wrap .muted{color:var(--ink-secondary)}.v3errands-wrap .pill,.v3errands-wrap .tag{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3errands-stats{display:grid;grid-template-columns:1fr 1fr;background:var(--surf-mint)!important}.v3errands-stats strong{font-size:25px;color:var(--accent-bottle)}.v3errands-active{border-color:var(--accent-bottle)!important}.v3errands-chips{display:flex;flex-wrap:wrap;gap:8px}.v3errands-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;flex-shrink:0}.v3errands-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3errands-wrap label{font-size:14px;font-weight:600}.v3errands-wrap input{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3errands-wrap .btn-primary{min-height:44px;padding:11px 14px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:14px;flex-shrink:0}.v3errands-wrap button:disabled{opacity:.45}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Campus Errands',blurb:'Help classmates with campus tasks and earn rewards.',cat:'campus',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-errands-reward')draft.reward=el.value;
      if(el.dataset.action==='lab-errands-time')draft.time=el.value;
    },
    handleAction:function(act,el){
      var id=el.dataset.id;
      if(act==='lab-errands-type'){draft.type=el.dataset.value;window.LabsRerender();return true;}
      if(act==='lab-errands-place'){draft.place=el.dataset.value;window.LabsRerender();return true;}
      if(act==='lab-errands-post'){
        var reward=Number(draft.reward);
        if(!Number.isInteger(reward)||reward<10||reward>100||!draft.time){toast('Check errand details','Enter a reward from ₹10 to ₹100 and a time.');return true;}
        state.posted.unshift({id:'p'+Date.now(),type:draft.type,place:draft.place,reward:reward,time:draft.time,status:'Open'});
        save();toast('Errand posted','Your request is on the campus board.');window.LabsRerender();return true;
      }
      if(act==='lab-errands-accept'){
        if(state.active){toast('Errand already active','Complete your current errand first.');return true;}
        var e=state.board.find(function(x){return x.id===id&&x.status==='open';});
        if(e){e.status='accepted';state.active=e;save();toast('Errand accepted','You can now complete this task.');window.LabsRerender();}return true;
      }
      if(act==='lab-errands-done'&&state.active){
        state.earnings+=Number(state.active.reward);state.completed++;state.active.status='completed';state.active=null;save();toast('Errand completed','Your reward has been added.');window.LabsRerender();return true;
      }
      if(act==='lab-errands-cancel'){
        state.posted=state.posted.filter(function(x){return x.id!==id;});save();toast('Errand cancelled','Your posted request was removed.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

