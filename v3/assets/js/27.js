
(function () {
  'use strict';
  var key='feedback',storage='v3_feedback',memory=null;
  var courses=['Corporate Finance','Marketing Management','Business Statistics','Operations Management','Organisational Behaviour'];
  var term='2026-27';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{submissions:[]};}catch(e){return memory||{submissions:[]};}}
  var state=load(),selected=courses[0],draft={Teaching:0,Workload:0,Clarity:0,anonymous:true,comment:''};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var done=state.submissions.filter(function(x){return x.term===term;});
    var submitted=done.some(function(x){return x.course===selected;});
    return '<div class="v3feedback-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Course Feedback</h2></div><span class="pill">'+done.length+'/5 completed</span></div>'+
    '<section class="ed-card v3feedback-summary"><div class="rowline"><strong>Term feedback progress</strong><strong>'+done.length+' of 5</strong></div><div class="v3feedback-track"><div style="width:'+done.length/5*100+'%"></div></div><div class="small muted">Your feedback helps improve teaching and learning.</div></section>'+
    '<section class="ed-card"><h3>Select a course</h3><div class="v3feedback-courses">'+courses.map(function(c){var finished=done.some(function(x){return x.course===c;});return '<button class="chip-btn '+(selected===c?'on':'')+'" data-action="lab-feedback-course" data-course="'+esc(c)+'">'+esc(c)+(finished?' · Done':'')+'</button>';}).join('')+'</div></section>'+
    (submitted?'<section class="ed-card"><span class="pill">Submitted</span><h3>'+esc(selected)+'</h3><div class="small muted">Your feedback for this course has been recorded for the current term.</div></section>':'<section class="ed-card"><h3>'+esc(selected)+'</h3>'+['Teaching','Workload','Clarity'].map(function(k){return '<div><div class="rowline"><strong>'+k+'</strong><span class="small muted">'+(draft[k]||'Not rated')+'</span></div><div class="v3feedback-stars">'+[1,2,3,4,5].map(function(n){return '<button class="chip-btn '+(draft[k]===n?'on':'')+'" data-action="lab-feedback-rating" data-field="'+k+'" data-rating="'+n+'">'+n+'</button>';}).join('')+'</div></div>';}).join('')+'<label class="v3feedback-toggle"><input type="checkbox" data-action="lab-feedback-anon" '+(draft.anonymous?'checked':'')+'> Submit anonymously</label><label>Additional comments (optional)</label><textarea maxlength="200" rows="3" data-action="lab-feedback-comment" placeholder="Share your suggestions...">'+esc(draft.comment)+'</textarea><div class="small muted">'+draft.comment.length+'/200 characters</div><button class="btn-primary" data-action="lab-feedback-submit">Submit feedback</button></section>')+
    '<section><h3>My submissions</h3>'+(done.length?done.map(function(x){return '<article class="ed-card"><div class="rowline"><strong>'+esc(x.course)+'</strong><span class="pill">Submitted</span></div><div class="small muted">Teaching: '+x.Teaching+'/5 · Workload: '+x.Workload+'/5 · Clarity: '+x.Clarity+'/5</div><div class="small muted">'+(x.anonymous?'Anonymous submission':'Identified submission')+' · '+esc(x.date)+'</div>'+(x.comment?'<div class="small">'+esc(x.comment)+'</div>':'')+'</article>';}).join(''):'<div class="ed-card small muted">No submissions yet for this term.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-feedback-css')){
    var s=document.createElement('style');s.id='v3-feedback-css';
    s.textContent='.v3feedback-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3feedback-wrap h2{font-size:21px;margin:4px 0}.v3feedback-wrap h3{font-size:16px;margin:5px 0}.v3feedback-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3feedback-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3feedback-wrap .small{font-size:14px}.v3feedback-wrap .muted{color:var(--ink-secondary)}.v3feedback-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3feedback-summary{background:var(--surf-mint)!important}.v3feedback-track{height:9px;background:var(--surf-powder);border-radius:10px;overflow:hidden}.v3feedback-track div{height:100%;background:var(--accent-bottle)}.v3feedback-courses,.v3feedback-stars{display:flex;flex-wrap:wrap;gap:8px}.v3feedback-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;flex-shrink:0}.v3feedback-wrap .chip-btn.on,.v3feedback-wrap .btn-primary{background:var(--accent-bottle);color:white;border-color:var(--accent-bottle)}.v3feedback-wrap label{font-size:14px;font-weight:600}.v3feedback-wrap textarea{box-sizing:border-box;width:100%;min-height:80px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3feedback-toggle{display:flex;align-items:center;gap:12px;min-height:44px}.v3feedback-toggle input{width:20px;height:20px;accent-color:var(--accent-bottle)}.v3feedback-wrap .btn-primary{min-height:44px;padding:11px;border:0;border-radius:10px;font-size:14px}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Course Feedback',blurb:'Share course feedback and track your submissions.',cat:'campus',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-feedback-comment')draft.comment=el.value.slice(0,200);
      if(el.dataset.action==='lab-feedback-anon')draft.anonymous=el.checked;
    },
    handleAction:function(act,el){
      if(act==='lab-feedback-course'){selected=el.dataset.course;draft={Teaching:0,Workload:0,Clarity:0,anonymous:true,comment:''};window.LabsRerender();return true;}
      if(act==='lab-feedback-rating'){
        draft[el.dataset.field]=Number(el.dataset.rating);window.LabsRerender();return true;
      }
      if(act==='lab-feedback-submit'){
        if(['Teaching','Workload','Clarity'].some(function(k){return !draft[k];})){toast('Complete your ratings','Rate all three course feedback categories.');return true;}
        if(state.submissions.some(function(x){return x.course===selected&&x.term===term;})){toast('Already submitted','Only one submission per course per term.');return true;}
        state.submissions.push({course:selected,term:term,Teaching:draft.Teaching,Workload:draft.Workload,Clarity:draft.Clarity,anonymous:draft.anonymous,comment:draft.comment,date:new Date().toLocaleDateString('en-IN')});
        save();draft={Teaching:0,Workload:0,Clarity:0,anonymous:true,comment:''};toast('Feedback submitted','Thank you for sharing your feedback.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

