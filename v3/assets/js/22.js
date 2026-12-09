
(function () {
  'use strict';
  var key='countdown',storage='v3_countdown',memory=null;
  var seed=[
    {id:'e1',name:'Financial Management',date:5,topics:['Time value of money','Capital budgeting','Cost of capital','Financial ratios']},
    {id:'e2',name:'Marketing Strategy',date:9,topics:['Segmentation','Positioning','Marketing mix','Brand strategy']},
    {id:'e3',name:'Business Statistics',date:13,topics:['Probability','Regression','Hypothesis testing','Distributions']},
    {id:'e4',name:'Operations Management',date:18,topics:['Inventory models','Forecasting','Process analysis','Supply chain']},
    {id:'e5',name:'Organisational Behaviour',date:23,topics:['Motivation','Leadership','Team dynamics','Organisational culture']}
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{exams:seed.map(function(e){return Object.assign({},e,{date:new Date(Date.now()+e.date*86400000).toISOString().slice(0,10),done:[]});})};}catch(e){return memory||{exams:[]};}}
  var state=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function left(e){return Math.max(0,Math.ceil((new Date(e.date+'T23:59:59').getTime()-Date.now())/86400000));}
  function pct(e){return e.topics.length?Math.round(e.done.length/e.topics.length*100):0;}
  function next(){return state.exams.filter(function(e){return new Date(e.date+'T23:59:59')>=new Date();}).sort(function(a,b){return a.date.localeCompare(b.date);})[0];}
  function render(){
    var upcoming=state.exams.slice().sort(function(a,b){return a.date.localeCompare(b.date);}),n=next(),hours=n?Math.max(0,Math.floor((new Date(n.date+'T23:59:59')-Date.now())/3600000)%24):0;
    return '<div class="v3countdown-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Exam Countdown</h2></div><span class="pill">'+upcoming.length+' assessments</span></div>'+
    (n?'<section class="ed-card v3countdown-next"><div class="small muted">NEXT ASSESSMENT</div><h3>'+esc(n.name)+'</h3><div class="v3countdown-number">'+left(n)+'</div><strong>days remaining</strong><div class="small">'+hours+' hours left today</div><div class="small muted">'+new Date(n.date+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})+'</div><div class="v3countdown-track"><div style="width:'+pct(n)+'%"></div></div><span class="small">Revision readiness: '+pct(n)+'%</span></section>':'<div class="ed-card small muted">No upcoming assessments. Add your next exam below.</div>')+
    '<section class="ed-card"><h3>Add assessment</h3><input id="v3countdown-name" data-action="lab-countdown-name" placeholder="Assessment name"><label>Exam date</label><input type="date" id="v3countdown-date" data-action="lab-countdown-date" min="'+new Date().toISOString().slice(0,10)+'"><button class="btn-primary" data-action="lab-countdown-add">Add exam</button></section>'+
    '<section><h3>Your assessments and revision plans</h3>'+upcoming.map(function(e){var d=left(e),days=Math.max(1,d),topics=e.topics;return '<article class="ed-card"><div class="rowline"><strong>'+esc(e.name)+'</strong><span class="pill">'+(d===0?'Today':d+' days left')+'</span></div><div class="small muted">'+new Date(e.date+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})+'</div><div class="rowline"><strong>Readiness</strong><strong>'+pct(e)+'%</strong></div><div class="v3countdown-track"><div style="width:'+pct(e)+'%"></div></div><h3>Daily revision plan</h3><div class="small muted">'+topics.length+' topics · '+Math.ceil(topics.length/days)+' topics per day on average</div>'+topics.map(function(t,i){return '<label class="v3countdown-topic"><input type="checkbox" data-action="lab-countdown-topic" data-id="'+esc(e.id)+'" data-index="'+i+'" '+(e.done.indexOf(i)>=0?'checked':'')+'><span>Day '+(Math.floor(i/(Math.ceil(topics.length/days)))+1)+': '+esc(t)+'</span></label>';}).join('')+'<button class="chip-btn" data-action="lab-countdown-delete" data-id="'+esc(e.id)+'">Delete assessment</button></article>';}).join('')+'</section></div>';
  }
  if(!document.getElementById('v3-countdown-css')){
    var s=document.createElement('style');s.id='v3-countdown-css';
    s.textContent='.v3countdown-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3countdown-wrap h2{font-size:21px;margin:4px 0}.v3countdown-wrap h3{font-size:16px;margin:6px 0}.v3countdown-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3countdown-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3countdown-wrap .small{font-size:14px}.v3countdown-wrap .muted{color:var(--ink-secondary)}.v3countdown-wrap .pill{padding:6px 10px;background:var(--surf-mint);color:var(--accent-bottle);border-radius:20px;font-size:14px}.v3countdown-next{background:var(--surf-mint)!important}.v3countdown-number{font-size:54px;font-weight:800;color:var(--accent-bottle);line-height:1.1}.v3countdown-track{height:8px;background:var(--surf-powder);border-radius:10px;overflow:hidden}.v3countdown-track div{height:100%;background:var(--accent-bottle)}.v3countdown-wrap input:not([type=checkbox]){box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3countdown-wrap label{font-size:14px}.v3countdown-topic{display:flex;align-items:center;gap:12px;min-height:44px;border-bottom:1px solid var(--border-soft)}.v3countdown-topic input{width:20px;height:20px;accent-color:var(--accent-bottle);flex-shrink:0}.v3countdown-wrap .btn-primary{min-height:44px;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px}.v3countdown-wrap .chip-btn{min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}';
    document.head.appendChild(s);
  }
  var draft={name:'',date:''};
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Exam Countdown',blurb:'Track assessments, revision topics and exam readiness.',cat:'study',render:render,
    handleInput:function(el){if(el.dataset.action==='lab-countdown-name')draft.name=el.value;if(el.dataset.action==='lab-countdown-date')draft.date=el.value;},
    handleAction:function(act,el){
      if(act==='lab-countdown-add'){
        if(!draft.name.trim()||!draft.date||new Date(draft.date+'T23:59:59')<new Date()){toast('Check assessment details','Enter a name and a future date.');return true;}
        state.exams.push({id:'e'+Date.now(),name:draft.name.trim(),date:draft.date,topics:['Review key concepts','Practise questions','Review notes','Final revision'],done:[]});draft={name:'',date:''};save();toast('Assessment added','Your revision plan is ready.');window.LabsRerender();return true;
      }
      if(act==='lab-countdown-topic'){
        var e=state.exams.find(function(x){return x.id===el.dataset.id;}),i=Number(el.dataset.index);if(!e||!Number.isInteger(i)||i<0||i>=e.topics.length)return true;
        if(el.checked&&e.done.indexOf(i)<0)e.done.push(i);else if(!el.checked)e.done=e.done.filter(function(x){return x!==i;});save();window.LabsRerender();return true;
      }
      if(act==='lab-countdown-delete'){state.exams=state.exams.filter(function(e){return e.id!==el.dataset.id;});save();toast('Assessment deleted','Revision plan removed.');window.LabsRerender();return true;}
      return false;
    }
  };
  save();
})();

