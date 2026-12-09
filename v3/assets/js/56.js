
(function () {
  'use strict';
  var key='sleepwell',storage='v3_sleepwell',memory=null;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function dateKey(d){return d.toLocaleDateString('en-CA');}
  function initial(){return {logs:[]};}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||initial();}catch(e){return memory||initial();}}
  var state=load(),bed='23:00',wake='07:00';
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function duration(a,b){var p=a.split(':').map(Number),q=b.split(':').map(Number);if(p.length!==2||q.length!==2||p.some(function(n){return !Number.isInteger(n)||n<0||n>59;})||q.some(function(n){return !Number.isInteger(n)||n<0||n>59;})||Number(p[0])>23||Number(q[0])>23)return 0;var m=q[0]*60+q[1]-(p[0]*60+p[1]);if(m<=0)m+=1440;return Math.min(1440,m);}
  function validTime(s){return /^([01]\d|2[0-3]):[0-5]\d$/.test(s);}
  function average(arr){return arr.length?arr.reduce(function(a,b){return a+b;},0)/arr.length:0;}
  function render(){
    var logs=state.logs.filter(function(x){return x&&validTime(x.bed)&&validTime(x.wake)&&Number.isFinite(x.hours);});
    var week=Array.from({length:7},function(_,i){var d=new Date();d.setDate(d.getDate()-6+i);var k=dateKey(d);var entry=logs.find(function(x){return x.date===k;});return {date:k,label:d.toLocaleDateString('en-IN',{weekday:'short'}),hours:entry?Math.max(0,Math.min(24,entry.hours)):0};});
    var avg=average(week.filter(function(x){return x.hours>0;}).map(function(x){return x.hours;}));
    var debt=week.reduce(function(s,x){return s+Math.max(0,8-x.hours);},0);
    var chart='<svg viewBox="0 0 320 160" width="100%" role="img" aria-label="Seven day sleep chart with eight hour target">';
    var targetY=115-8/10*95;
    chart+='<line x1="5" y1="'+targetY+'" x2="315" y2="'+targetY+'" stroke="#1D4ED8" stroke-width="1.5" stroke-dasharray="4 3"/>';
    week.forEach(function(x,i){var h=x.hours/10*95;chart+='<rect x="'+(12+i*45)+'" y="'+(115-h)+'" width="25" height="'+h+'" rx="4" fill="#165B49"/><text x="'+(24+i*45)+'" y="134" font-size="10" text-anchor="middle" fill="#57534E">'+esc(x.label)+'</text><text x="'+(24+i*45)+'" y="'+Math.max(10,108-h)+'" font-size="9" text-anchor="middle" fill="#1C1917">'+(x.hours?x.hours.toFixed(1):'--')+'</text>';});
    chart+='<text x="310" y="'+(targetY-5)+'" font-size="9" text-anchor="end" fill="#1D4ED8">8h target</text></svg>';
    var tip=avg===0?'Log your sleep to start tracking your routine.':avg<6?'Try moving bedtime earlier and keeping a consistent wake time.':avg<7?'Aim for a little more sleep each night.':avg<8?'You are building a good routine. Try reaching eight hours.':'Great consistency. Keep protecting your sleep schedule.';
    return '<div class="v3sleepwell-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Sleep Log</h2></div><span class="pill">Sleep health</span></div>'+
    '<section class="ed-card v3sleepwell-summary"><div class="small muted">7 DAY SLEEP AVERAGE</div><div class="v3sleepwell-number">'+avg.toFixed(1)+' hrs</div><div class="rowline"><div><strong>'+debt.toFixed(1)+' hrs</strong><div class="small muted">Sleep debt this week</div></div><div><strong>'+week.filter(function(x){return x.hours>0;}).length+'/7</strong><div class="small muted">Nights logged</div></div></div></section>'+
    '<section class="ed-card"><h3>Log last night sleep</h3><label>Bedtime</label><input type="time" data-action="lab-sleepwell-bed" value="'+esc(bed)+'"><label>Wake time</label><input type="time" data-action="lab-sleepwell-wake" value="'+esc(wake)+'"><div class="small muted">Estimated sleep: '+(duration(bed,wake)/60).toFixed(1)+' hours</div><button class="btn-primary" data-action="lab-sleepwell-save">Save last night sleep</button></section>'+
    '<section class="ed-card"><h3>Weekly sleep pattern</h3><div class="small muted">Hours slept per night against your 8 hour target</div>'+chart+'</section>'+
    '<section class="ed-card v3sleepwell-tip"><h3>Your sleep tip</h3><div>'+esc(tip)+'</div></section>'+
    '<section class="ed-card"><h3>Sleep history</h3>'+(logs.length?logs.slice().reverse().map(function(x){return '<div class="v3sleepwell-entry"><div><strong>'+esc(x.date)+'</strong><div class="small muted">'+esc(x.bed)+' to '+esc(x.wake)+'</div></div><div class="v3sleepwell-right"><strong>'+x.hours.toFixed(1)+' hrs</strong><button class="chip-btn" data-action="lab-sleepwell-delete" data-id="'+esc(x.id)+'">Delete</button></div></div>';}).join(''):'<div class="small muted">No sleep records yet.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-sleepwell-css')){
    var s=document.createElement('style');s.id='v3-sleepwell-css';
    s.textContent='.v3sleepwell-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3sleepwell-wrap h2{font-size:21px;margin:4px 0}.v3sleepwell-wrap h3{font-size:16px;margin:5px 0}.v3sleepwell-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3sleepwell-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3sleepwell-wrap .small{font-size:14px}.v3sleepwell-wrap .muted{color:var(--ink-secondary)}.v3sleepwell-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3sleepwell-summary,.v3sleepwell-tip{background:var(--surf-mint)!important}.v3sleepwell-number{font-size:40px;font-weight:800;color:var(--accent-bottle)}.v3sleepwell-wrap label{font-size:14px;font-weight:600}.v3sleepwell-wrap input{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:16px;color:var(--ink-primary)}.v3sleepwell-wrap .btn-primary{min-height:44px;padding:11px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:14px}.v3sleepwell-entry{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border-soft)}.v3sleepwell-right{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0}.v3sleepwell-wrap .chip-btn{min-height:44px;padding:8px 12px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Sleep Log',blurb:'Track your sleep duration and weekly sleep patterns.',cat:'wellbeing',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-sleepwell-bed')bed=el.value;
      if(el.dataset.action==='lab-sleepwell-wake')wake=el.value;
    },
    handleAction:function(act,el){
      if(act==='lab-sleepwell-save'){
        if(!validTime(bed)||!validTime(wake)){toast('Check your times','Enter valid bedtime and wake time.');return true;}
        var hrs=duration(bed,wake)/60;
        if(hrs<=0||hrs>24){toast('Invalid sleep duration','Please check your bedtime and wake time.');return true;}
        var d=new Date();d.setDate(d.getDate()-1);
        var k=dateKey(d);
        state.logs=state.logs.filter(function(x){return x.date!==k;});
        state.logs.push({id:'sl'+Date.now(),date:k,bed:bed,wake:wake,hours:hrs});
        save();toast('Sleep saved',hrs.toFixed(1)+' hours recorded.');window.LabsRerender();return true;
      }
      if(act==='lab-sleepwell-delete'){
        state.logs=state.logs.filter(function(x){return x.id!==el.dataset.id;});
        save();toast('Entry deleted','Your sleep history is updated.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

