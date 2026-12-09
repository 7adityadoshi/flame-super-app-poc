
(function () {
  'use strict';
  var key='habits', storage='v3_habits', memory=null;
  var defaults=['Water','Walk','Sleep before 12','Revise','Read'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function date(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  var today=date(new Date()), memoryData=null;
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{habits:[],logs:{}};}catch(e){return memoryData||{habits:[],logs:{}};}}
  var data=load();
  if(!data.habits.length)data.habits=defaults.map(function(n,i){return {id:'default-'+i,name:n};});
  function save(){try{localStorage.setItem(storage,JSON.stringify(data));}catch(e){memoryData=data;}}
  function done(id,d){return !!(data.logs[d]&&data.logs[d][id]);}
  function stats(id){
    var streak=0,best=0,run=0,d=new Date();
    while(done(id,date(d))){streak++;d.setDate(d.getDate()-1);}
    var dates=Object.keys(data.logs).sort();
    dates.forEach(function(day){if(done(id,day)){run++;best=Math.max(best,run);}else run=0;});
    return {streak:streak,best:Math.max(best,streak)};
  }
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var total=data.habits.length,completed=data.habits.filter(function(h){return done(h.id,today);}).length;
    var pct=total?Math.round(completed/total*100):0;
    return '<div class="v3habits-wrap"><div class="rowline"><div><div class="small muted">DAILY WELLBEING</div><h2>Habit Streaks</h2></div><span class="pill">'+completed+'/'+total+' done</span></div>'+
    '<section class="ed-card"><div class="rowline"><div><div class="small muted">TODAY\'S COMPLETION</div><h2>'+pct+'%</h2></div><span class="tag">'+(pct===100?'All complete':'Keep going')+'</span></div><div class="v3habits-track"><div style="width:'+pct+'%"></div></div><div class="small muted">'+esc(new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}))+'</div></section>'+
    data.habits.map(function(h){
      var s=stats(h.id),isDone=done(h.id,today);
      var dots=Array.from({length:7},function(_,i){var d=new Date();d.setDate(d.getDate()-(6-i));var yes=done(h.id,date(d));return '<span class="v3habits-dot '+(yes?'done':'')+'" title="'+date(d)+'"></span>';}).join('');
      return '<article class="ed-card"><div class="rowline"><div><h3>'+esc(h.name)+'</h3><div class="small muted">'+s.streak+' day current streak · Best '+s.best+' days</div></div><button class="chip-btn" data-action="lab-habits-delete" data-id="'+esc(h.id)+'">Delete</button></div><div class="v3habits-dots">'+dots+'</div><div class="rowline"><span class="small muted">Last 7 days</span><button class="'+(isDone?'btn-secondary':'btn-primary')+'" '+(isDone?'disabled':'')+' data-action="lab-habits-done" data-id="'+esc(h.id)+'">'+(isDone?'Done today':'Done today')+'</button></div></article>';
    }).join('')+
    '<section class="ed-card"><h3>Add a habit</h3><form data-action="lab-habits-add"><input name="name" maxlength="35" required placeholder="e.g. Meditate for 10 minutes"><button class="btn-primary" type="submit">Add habit</button></form></section></div>';
  }
  if(!document.getElementById('v3-habits-css')){
    var s=document.createElement('style');s.id='v3-habits-css';
    s.textContent='.v3habits-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3habits-wrap h2{font-size:21px;margin:4px 0}.v3habits-wrap h3{font-size:16px;margin:8px 0}.v3habits-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3habits-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3habits-wrap .small{font-size:14px}.v3habits-wrap .muted{color:var(--ink-secondary)}.v3habits-wrap .pill,.v3habits-wrap .tag{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px;white-space:nowrap}.v3habits-wrap .v3habits-track{height:10px;border-radius:20px;background:var(--surf-mint);overflow:hidden}.v3habits-track div{height:100%;background:var(--accent-bottle);border-radius:20px}.v3habits-dots{display:flex;gap:12px;padding:8px 0}.v3habits-dot{width:13px;height:13px;border-radius:50%;background:var(--border-soft)}.v3habits-dot.done{background:var(--accent-bottle)}.v3habits-wrap button{min-height:44px;padding:9px 13px;border-radius:10px;font-size:14px;white-space:nowrap;flex-shrink:0}.v3habits-wrap .btn-primary{background:var(--accent-bottle);color:white;border:0}.v3habits-wrap .btn-secondary{background:var(--surf-mint);color:var(--accent-bottle);border:1px solid var(--border-soft)}.v3habits-wrap .chip-btn{background:var(--bg-ivory);border:1px solid var(--border-soft);color:var(--ink-secondary)}.v3habits-wrap button:disabled{opacity:.65}.v3habits-wrap form{display:flex;gap:12px}.v3habits-wrap input{box-sizing:border-box;min-width:0;flex:1;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Habit Streaks',blurb:'Build consistency with daily habits and streaks.',cat:'wellbeing',render:render,
    handleAction:function(act,el){
      if(act==='lab-habits-done'){
        var id=el.dataset.id;
        if(!data.logs[today])data.logs[today]={};
        if(data.logs[today][id])return true;
        data.logs[today][id]=true;save();
        toast('Habit completed','Great work keeping your streak alive.');
        window.LabsRerender();return true;
      }
      if(act==='lab-habits-delete'){
        var id=el.dataset.id;
        data.habits=data.habits.filter(function(h){return h.id!==id;});
        Object.keys(data.logs).forEach(function(d){delete data.logs[d][id];});
        save();toast('Habit removed','Your habit list has been updated.');
        window.LabsRerender();return true;
      }
      if(act==='lab-habits-add'){
        var form=el,name=String(new FormData(form).get('name')||'').trim();
        if(!name||name.length>35){toast('Check habit name','Enter a name up to 35 characters.');return true;}
        if(data.habits.some(function(h){return h.name.toLowerCase()===name.toLowerCase();})){toast('Already added','This habit is already on your list.');return true;}
        data.habits.push({id:'h-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),name:name});
        save();toast('Habit added',name+' is now on your list.');
        window.LabsRerender();return true;
      }
      return false;
    },
    handleInput:function(){}
  };
  save();
})();

