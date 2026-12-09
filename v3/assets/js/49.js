
(function () {
  'use strict';
  var key='pomo',storage='v3_pomo',memory=null;
  var targets={Finance:6,Marketing:4,Stats:5,Ops:3},subjects=Object.keys(targets);
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function weekKey(d){var x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.toLocaleDateString('en-CA');}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{};}catch(e){return memory||{};}}
  var all=load(),week=weekKey(new Date()),state=all[week]||{logs:[],subject:'Finance'};
  function save(){all[week]=state;try{localStorage.setItem(storage,JSON.stringify(all));}catch(e){memory=all;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function hours(s){return state.logs.filter(function(x){return x.subject===s;}).reduce(function(t,x){return t+x.minutes;},0)/60;}
  function render(){
    var today=new Date().toLocaleDateString('en-CA');
    var todayTotal=state.logs.filter(function(x){return x.date===today;}).reduce(function(t,x){return t+x.minutes;},0);
    var total=state.logs.reduce(function(t,x){return t+x.minutes;},0);
    var next=subjects.slice().sort(function(a,b){return hours(a)/targets[a]-hours(b)/targets[b];})[0];
    return '<div class="v3pomo-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Study Planner</h2></div><span class="pill">Weekly plan</span></div>'+
    '<section class="ed-card v3pomo-summary"><div class="v3pomo-stats"><div><strong>'+Math.floor(todayTotal/60)+'h '+todayTotal%60+'m</strong><div class="small muted">Studied today</div></div><div><strong>'+Math.floor(total/60)+'h '+total%60+'m</strong><div class="small muted">This week</div></div></div></section>'+
    '<section class="ed-card"><h3>Log a study session</h3><label>Choose subject</label><div class="v3pomo-chips">'+subjects.map(function(s){return '<button class="chip-btn '+(state.subject===s?'on':'')+'" data-action="lab-pomo-subject" data-value="'+s+'">'+s+'</button>';}).join('')+'</div><div class="small muted">Select session duration</div><div class="v3pomo-durations">'+[15,30,45,60,90].map(function(n){return '<button class="btn-primary" data-action="lab-pomo-log" data-minutes="'+n+'">'+n+' min</button>';}).join('')+'</div></section>'+
    '<section class="ed-card"><div class="rowline"><h3>Weekly subject progress</h3><span class="small muted">Target hours</span></div>'+subjects.map(function(s){var h=hours(s),pct=Math.min(100,h/targets[s]*100);return '<div class="v3pomo-subject"><div class="rowline"><strong>'+s+'</strong><span class="small">'+h.toFixed(1)+' / '+targets[s]+' hrs</span></div><div class="v3pomo-track"><div style="width:'+pct+'%"></div></div><div class="small muted">'+Math.round(pct)+'% of weekly target</div></div>';}).join('')+'</section>'+
    '<section class="ed-card v3pomo-next"><div class="small muted">SUGGESTED NEXT SUBJECT</div><h3>'+esc(next)+'</h3><div class="small">You are furthest behind your weekly target in this subject.</div><button class="btn-secondary" data-action="lab-pomo-focus" data-value="'+next+'">Study '+next+'</button></section>'+
    '<section class="ed-card"><div class="rowline"><h3>Recent sessions</h3><span class="small muted">'+state.logs.length+' logged</span></div>'+(state.logs.length?state.logs.slice().reverse().slice(0,8).map(function(x){return '<div class="rowline"><div><strong>'+esc(x.subject)+'</strong><div class="small muted">'+esc(x.date)+'</div></div><span class="pill">'+x.minutes+' min</span></div>';}).join(''):'<div class="small muted">Your study sessions will appear here.</div>')+'<button class="chip-btn" data-action="lab-pomo-reset">Reset this week</button></section></div>';
  }
  if(!document.getElementById('v3-pomo-css')){
    var s=document.createElement('style');s.id='v3-pomo-css';
    s.textContent='.v3pomo-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3pomo-wrap h2{font-size:21px;margin:4px 0}.v3pomo-wrap h3{font-size:16px;margin:5px 0}.v3pomo-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3pomo-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3pomo-wrap .small{font-size:14px}.v3pomo-wrap .muted{color:var(--ink-secondary)}.v3pomo-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3pomo-summary,.v3pomo-next{background:var(--surf-mint)!important}.v3pomo-stats{display:grid;grid-template-columns:1fr 1fr;gap:12px}.v3pomo-stats strong{font-size:22px;color:var(--accent-bottle)}.v3pomo-wrap label{font-size:14px;font-weight:600}.v3pomo-chips,.v3pomo-durations{display:flex;flex-wrap:wrap;gap:8px}.v3pomo-wrap .chip-btn,.v3pomo-wrap .btn-primary,.v3pomo-wrap .btn-secondary{min-height:44px;padding:10px 12px;border-radius:10px;font-size:14px;flex-shrink:0}.v3pomo-wrap .chip-btn{border:1px solid var(--border-soft);background:var(--bg-ivory);color:var(--ink-primary)}.v3pomo-wrap .chip-btn.on,.v3pomo-wrap .btn-primary{background:var(--accent-bottle);color:white;border:0}.v3pomo-wrap .btn-secondary{background:var(--surf-powder);border:0;color:var(--ink-primary)}.v3pomo-subject{display:flex;flex-direction:column;gap:7px}.v3pomo-track{height:9px;background:var(--surf-powder);border-radius:10px;overflow:hidden}.v3pomo-track div{height:100%;background:var(--accent-bottle)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Study Planner',blurb:'Track weekly study targets and log focused sessions.',cat:'study',render:render,
    handleAction:function(act,el){
      if(act==='lab-pomo-subject'){state.subject=el.dataset.value;save();window.LabsRerender();return true;}
      if(act==='lab-pomo-focus'){state.subject=el.dataset.value;save();window.LabsRerender();toast('Subject selected','Your next session is ready.');return true;}
      if(act==='lab-pomo-log'){
        var n=Number(el.dataset.minutes);
        if([15,30,45,60,90].indexOf(n)<0)return true;
        state.logs.push({subject:state.subject,minutes:n,date:new Date().toLocaleDateString('en-CA')});
        save();toast('Session logged',n+' minutes of '+state.subject+' added.');window.LabsRerender();return true;
      }
      if(act==='lab-pomo-reset'){
        state.logs=[];save();toast('Week reset','Your current weekly progress has been cleared.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

