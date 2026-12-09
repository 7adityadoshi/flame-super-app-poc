
(function () {
  'use strict';
  var key='quiet',storage='v3_quiet',memory=null;
  var defaults={start:'23:00',end:'07:00',days:[1,2,3,4,5,6,0],muted:['Feed alerts','Cafe offers','Club news','Event reminders'],exam:false};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return Object.assign({},defaults,JSON.parse(localStorage.getItem(storage)||'{}'));}catch(e){return memory||Object.assign({},defaults);}}
  var state=load(),timer=null;
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  var names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  var alerts=['Feed alerts','Cafe offers','Club news','Event reminders'];
  function minutes(t){var p=t.split(':');return Number(p[0])*60+Number(p[1]);}
  function status(){
    var now=new Date(),m=now.getHours()*60+now.getMinutes(),a=minutes(state.start),b=minutes(state.end),day=now.getDay(),active=false,change=0;
    var duration=state.exam?120:0;
    a=(a-duration+1440)%1440;
    if(state.days.indexOf(day)>=0){
      active=a>b?m>=a||m<b:m>=a&&m<b;
    }
    if(active){
      change=new Date(now);change.setHours(Math.floor(b/60),b%60,0,0);
      if(a>b&&m>=a)change.setDate(change.getDate()+1);
      if(change<=now)change.setDate(change.getDate()+1);
    }else{
      for(var i=0;i<8;i++){
        var d=new Date(now);d.setDate(d.getDate()+i);
        if(state.days.indexOf(d.getDay())<0)continue;
        var candidate=new Date(d);candidate.setHours(Math.floor(a/60),a%60,0,0);
        if(candidate>now){change=candidate;break;}
      }
    }
    return {active:active,change:change};
  }
  function remaining(d){var n=Math.max(0,d-Date.now()),h=Math.floor(n/3600000),m=Math.floor(n%3600000/60000);return h?h+'h '+m+'m':m+' minutes';}
  function render(){
    var st=status();
    return '<div class="v3quiet-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Quiet Hours</h2></div><span class="pill">Wellbeing</span></div>'+
    '<section class="ed-card v3quiet-status"><div class="small muted">YOUR CURRENT STATUS</div><h3 id="v3quiet-state">'+(st.active?'Quiet now':'Active now')+'</h3><div class="small" id="v3quiet-until">'+(st.change?'Time until '+(st.active?'quiet ends':'quiet starts')+': '+remaining(st.change):'No upcoming quiet window')+'</div><div class="small muted">'+(state.exam?'Exam mode schedule applied':'Your daily schedule')+'</div></section>'+
    '<section class="ed-card"><h3>Daily quiet window</h3><label>Start time</label><input type="time" value="'+esc(state.start)+'" data-action="lab-quiet-start"><label>End time</label><input type="time" value="'+esc(state.end)+'" data-action="lab-quiet-end"><h3>Active days</h3><div class="v3quiet-days">'+names.map(function(n,i){return '<button class="chip-btn '+(state.days.indexOf((i+1)%7)>=0?'on':'')+'" data-action="lab-quiet-day" data-day="'+((i+1)%7)+'">'+n.slice(0,3)+'</button>';}).join('')+'</div></section>'+
    '<section class="ed-card"><div class="rowline"><h3>Mute during quiet hours</h3><span class="small muted">Notifications</span></div>'+alerts.map(function(a){return '<label class="v3quiet-switch"><span>'+a+'</span><input type="checkbox" data-action="lab-quiet-mute" data-name="'+esc(a)+'" '+(state.muted.indexOf(a)>=0?'checked':'')+'></label>';}).join('')+'<div class="v3quiet-protected"><strong>Always allowed</strong><div class="small">Safety alerts</div><div class="small">Fees alerts</div></div></section>'+
    '<section class="ed-card"><div class="rowline"><div><h3>Exam mode</h3><div class="small muted">Extend quiet hours by 2 hours</div></div><input type="checkbox" data-action="lab-quiet-exam" '+(state.exam?'checked':'')+'></div><span class="pill">'+(state.exam?'Exam mode enabled':'Exam mode disabled')+'</span></section></div>';
  }
  if(!document.getElementById('v3-quiet-css')){
    var s=document.createElement('style');s.id='v3-quiet-css';
    s.textContent='.v3quiet-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3quiet-wrap h2{font-size:21px;margin:4px 0}.v3quiet-wrap h3{font-size:16px;margin:6px 0}.v3quiet-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:14px}.v3quiet-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3quiet-wrap .small{font-size:14px}.v3quiet-wrap .muted{color:var(--ink-secondary)}.v3quiet-wrap .pill{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3quiet-status{background:var(--surf-mint)!important}.v3quiet-status h3{font-size:25px;color:var(--accent-bottle)}.v3quiet-wrap input[type=time]{width:100%;box-sizing:border-box;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3quiet-days{display:flex;flex-wrap:wrap;gap:8px}.v3quiet-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:20px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px}.v3quiet-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3quiet-switch{display:flex;justify-content:space-between;align-items:center;min-height:44px;font-size:14px;gap:12px}.v3quiet-wrap input[type=checkbox]{width:22px;height:22px;accent-color:var(--accent-bottle);flex-shrink:0}.v3quiet-protected{padding:12px;background:var(--surf-mint);border-radius:10px;display:flex;flex-direction:column;gap:6px}.v3quiet-protected strong{font-size:14px;color:var(--accent-bottle)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Quiet Hours',blurb:'Schedule daily quiet time and manage notification preferences.',cat:'wellbeing',
    render:function(){if(timer)clearInterval(timer);timer=setInterval(function(){var st=status(),n=document.getElementById('v3quiet-state'),u=document.getElementById('v3quiet-until');if(n)n.textContent=st.active?'Quiet now':'Active now';if(u)u.textContent=st.change?'Time until '+(st.active?'quiet ends':'quiet starts')+': '+remaining(st.change):'No upcoming quiet window';},30000);return render();},
    handleInput:function(el){
      var a=el.dataset.action;
      if(a==='lab-quiet-start'||a==='lab-quiet-end'){if(!/^\d{2}:\d{2}$/.test(el.value))return;state[a==='lab-quiet-start'?'start':'end']=el.value;}
      if(a==='lab-quiet-mute'){var n=el.dataset.name;if(!alerts.includes(n))return;state.muted=el.checked?state.muted.concat([n]):state.muted.filter(function(x){return x!==n;});}
      if(a==='lab-quiet-exam')state.exam=el.checked;
      save();window.LabsRerender();
    },
    handleAction:function(act,el){
      if(act==='lab-quiet-day'){var d=Number(el.dataset.day);if(state.days.indexOf(d)>=0)state.days=state.days.filter(function(x){return x!==d;});else state.days.push(d);save();window.LabsRerender();return true;}
      return false;
    }
  };
  save();
})();

