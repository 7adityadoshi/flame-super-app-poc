
(function () {
  'use strict';
  var key='idhelp',storage='v3_idhelp',memory=null;
  var docs=['Bonafide','Fee receipt','No-dues','Transcript'];
  var steps=['Visit the Student Affairs office','Submit your lost ID declaration','Collect your replacement ID card'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function date(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{requests:[],lost:false,steps:[]};}catch(e){return memory||{requests:[],lost:false,steps:[]};}}
  var data=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(data));}catch(e){memory=data;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function barcode(){
    var bits='101101001110101101001011101101001110100101101110010110100111010110100101110100101101101001110101';
    return bits.split('').map(function(b,i){return b==='1'?'<rect x="'+(12+i*2.7)+'" y="12" width="1.8" height="43" fill="#1C1917"/>':'';}).join('');
  }
  function render(){
    return '<div class="v3idhelp-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>ID and Documents</h2></div><span class="pill">Student services</span></div>'+
    '<section class="v3idhelp-id"><div class="rowline"><strong>FLAME UNIVERSITY</strong><span class="tag">STUDENT ID</span></div><div class="v3idhelp-profile"><div class="v3idhelp-avatar">AD</div><div><h3>Aditya Doshi</h3><div class="small">MBA · PGB1</div><div class="small">Postgraduate Programme</div></div></div><div class="v3idhelp-detail"><span>ENROLMENT NUMBER</span><strong>FL-MBA-2026-0142</strong></div><div class="v3idhelp-detail"><span>VALIDITY</span><strong>June 2028</strong></div><svg viewBox="0 0 290 68" width="100%" height="68" role="img" aria-label="Student identification barcode">'+barcode()+'</svg><div class="small">FLAME University · Pune, Maharashtra</div></section>'+
    '<section><h3>Document requests</h3><p class="small muted">Request official academic documents from Student Affairs.</p>'+docs.map(function(d){var pending=data.requests.some(function(r){return r.doc===d&&r.status==='Pending';});return '<article class="ed-card"><div class="rowline"><div><strong>'+esc(d)+'</strong><div class="small muted">'+(pending?'Request in progress':'Official document')+'</div></div><span class="pill">'+(pending?'Pending':'Available to request')+'</span></div><button class="btn-primary" data-action="lab-idhelp-request" data-doc="'+d+'" '+(pending?'disabled':'')+'>'+(pending?'Request pending':'Request document')+'</button></article>';}).join('')+'</section>'+
    '<section><h3>My requests</h3>'+(data.requests.length?data.requests.slice().reverse().map(function(r){return '<article class="ed-card"><div class="rowline"><strong>'+esc(r.doc)+'</strong><span class="pill">'+esc(r.status)+'</span></div><div class="small muted">Requested: '+esc(r.date)+'</div><div class="small muted">Estimated ready: '+esc(r.ready)+'</div>'+(r.status==='Pending'?'<button class="chip-btn" data-action="lab-idhelp-cancel" data-id="'+esc(r.id)+'">Cancel request</button>':'')+'</article>';}).join(''):'<div class="ed-card small muted">No document requests yet.</div>')+'</section>'+
    '<section class="ed-card"><div class="rowline"><h3>Lost ID card</h3><span class="tag">ID support</span></div><p class="small muted">Lost your student ID? Report it and follow the replacement process.</p><button class="btn-primary" data-action="lab-idhelp-lost">'+(data.lost?'View replacement steps':'Report lost ID card')+'</button>'+(data.lost?'<div class="v3idhelp-steps">'+steps.map(function(s,i){return '<label><input type="checkbox" data-action="lab-idhelp-step" data-index="'+i+'" '+(data.steps.indexOf(i)>=0?'checked':'')+'> '+esc(s)+'</label>';}).join('')+'</div><div class="small muted">'+data.steps.length+' of 3 steps completed</div>':'')+'</section></div>';
  }
  if(!document.getElementById('v3-idhelp-css')){
    var s=document.createElement('style');s.id='v3-idhelp-css';
    s.textContent='.v3idhelp-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3idhelp-wrap h2{font-size:21px;margin:4px 0}.v3idhelp-wrap h3{font-size:16px;margin:8px 0}.v3idhelp-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px;margin-bottom:12px}.v3idhelp-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3idhelp-wrap .small{font-size:14px}.v3idhelp-wrap .muted{color:var(--ink-secondary)}.v3idhelp-wrap .pill,.v3idhelp-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3idhelp-id{padding:20px;background:var(--surf-mint);border:1px solid var(--border-soft);border-radius:16px;display:flex;flex-direction:column;gap:16px}.v3idhelp-id h3{font-size:20px;margin:0 0 6px}.v3idhelp-profile{display:flex;align-items:center;gap:16px}.v3idhelp-avatar{width:60px;height:60px;border-radius:12px;background:var(--accent-bottle);color:white;display:grid;place-items:center;font-size:20px;font-weight:700;flex-shrink:0}.v3idhelp-detail{display:flex;flex-direction:column;gap:4px}.v3idhelp-detail span{font-size:14px;color:var(--ink-secondary)}.v3idhelp-wrap button{min-height:44px;padding:10px 14px;font-size:14px;border-radius:10px;flex-shrink:0}.v3idhelp-wrap .btn-primary{background:var(--accent-bottle);color:white;border:0;width:100%}.v3idhelp-wrap .chip-btn{background:var(--bg-ivory);border:1px solid var(--border-soft);color:var(--ink-primary)}.v3idhelp-wrap button:disabled{opacity:.55}.v3idhelp-steps{display:flex;flex-direction:column;gap:12px}.v3idhelp-steps label{display:flex;align-items:center;gap:10px;min-height:44px;font-size:14px}.v3idhelp-steps input{width:20px;height:20px;accent-color:var(--accent-bottle)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'ID and Documents',blurb:'Student ID, official document requests and lost card support.',cat:'campus',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-idhelp-step'){
        var i=Number(el.dataset.index);
        data.steps=data.steps.filter(function(x){return x!==i;});
        if(el.checked)data.steps.push(i);
        save();window.LabsRerender();
      }
    },
    handleAction:function(act,el){
      if(act==='lab-idhelp-request'){
        var doc=el.dataset.doc;
        if(docs.indexOf(doc)<0)return true;
        if(data.requests.some(function(r){return r.doc===doc&&r.status==='Pending';}))return true;
        data.requests.push({id:'r-'+Date.now(),doc:doc,status:'Pending',date:date(0),ready:date(3)});
        save();toast('Request submitted',doc+' estimated by '+date(3));window.LabsRerender();return true;
      }
      if(act==='lab-idhelp-cancel'){
        data.requests=data.requests.map(function(r){if(r.id===el.dataset.id&&r.status==='Pending')r.status='Cancelled';return r;});
        save();toast('Request cancelled','Your document request was cancelled.');window.LabsRerender();return true;
      }
      if(act==='lab-idhelp-lost'){
        data.lost=!data.lost;
        save();toast(data.lost?'Lost ID report started':'Lost ID steps closed',data.lost?'Follow the three replacement steps.':'Your progress has been saved.');
        window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

