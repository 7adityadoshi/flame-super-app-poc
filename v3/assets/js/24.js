
(function () {
  'use strict';
  var key='doubts',storage='v3_doubts',memory=null;
  var courses=['Finance','Marketing','Statistics','Operations','General'];
  var seed=[
    ['d1','Finance','How do we calculate WACC when a company has multiple debt instruments?','Rohan Mehta',3],
    ['d2','Marketing','What is the difference between brand positioning and brand identity?','Ananya Shah',2],
    ['d3','Statistics','When should we use a t-test instead of a z-test?','Kabir Rao',0],
    ['d4','Operations','Can someone explain EOQ with a practical example?','Ishita Jain',4],
    ['d5','Finance','How do we interpret a negative NPV in capital budgeting?','Aditya Doshi',1],
    ['d6','General','Any tips for preparing effective case interview frameworks?','Meera Kapoor',0]
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{posts:seed.map(function(x){return {id:x[0],course:x[1],question:x[2],author:x[3],answers:Array.from({length:x[4]},function(_,i){return {id:x[0]+'a'+i,text:['Check the formula and identify the relevant capital weights.','Think about the distinction between the strategic and visual aspects.','Start by checking whether the population standard deviation is known.','Use annual demand, ordering cost and holding cost in the formula.'][i%4],author:'FLAME Student',helpful:false};})};}),votes:[],filter:'All',open:'',mine:[]};}catch(e){return memory||{posts:[],votes:[],filter:'All',open:'',mine:[]};}}
  var state=load(),draft={course:'Finance',question:'',answer:''};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var posts=state.posts.filter(function(p){return state.filter==='Mine'?p.author==='Aditya Doshi':state.filter==='Unanswered'?p.answers.length===0:true;});
    return '<div class="v3doubts-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Doubt Desk</h2></div><span class="pill">'+state.posts.length+' doubts</span></div>'+
    '<section class="ed-card"><h3>Ask a doubt</h3><div class="v3doubts-chips">'+courses.map(function(c){return '<button class="chip-btn '+(draft.course===c?'on':'')+'" data-action="lab-doubts-course" data-course="'+c+'">'+c+'</button>';}).join('')+'</div><textarea maxlength="200" rows="3" data-action="lab-doubts-question" placeholder="What would you like help understanding?">'+esc(draft.question)+'</textarea><div class="rowline"><span class="small muted">'+draft.question.length+'/200 characters</span><button class="btn-primary" data-action="lab-doubts-post">Post doubt</button></div></section>'+
    '<div class="v3doubts-chips">'+['All','Mine','Unanswered'].map(function(f){return '<button class="chip-btn '+(state.filter===f?'on':'')+'" data-action="lab-doubts-filter" data-filter="'+f+'">'+f+'</button>';}).join('')+'</div>'+
    (posts.length?posts.map(function(p){var open=state.open===p.id,own=p.author==='Aditya Doshi',voted=state.votes.indexOf(p.id)>=0;return '<article class="ed-card"><div class="rowline"><span class="tag">'+esc(p.course)+'</span><span class="small muted">'+esc(p.author)+'</span></div><strong>'+esc(p.question)+'</strong><div class="rowline"><button class="chip-btn" data-action="lab-doubts-vote" data-id="'+esc(p.id)+'">'+(voted?'Upvoted':'Upvote')+' · '+(p.votes||0)+'</button><button class="chip-btn" data-action="lab-doubts-open" data-id="'+esc(p.id)+'">'+p.answers.length+' Answers · '+(open?'Close':'View')+'</button></div>'+(open?'<div class="v3doubts-answers">'+p.answers.map(function(a){return '<div class="v3doubts-answer"><div class="small muted">'+esc(a.author)+'</div><p>'+esc(a.text)+'</p>'+(own?'<button class="chip-btn '+(a.helpful?'on':'')+'" data-action="lab-doubts-helpful" data-id="'+esc(p.id)+'" data-answer="'+esc(a.id)+'">'+(a.helpful?'Marked helpful':'Mark helpful')+'</button>':a.helpful?'<span class="pill">Helpful</span>':'')+'</div>';}).join('')+'<textarea rows="2" maxlength="200" data-action="lab-doubts-answer" data-id="'+esc(p.id)+'" placeholder="Write an answer (200 characters max)"></textarea><button class="btn-primary" data-action="lab-doubts-submit" data-id="'+esc(p.id)+'">Submit answer</button></div>':'')+'</article>';}).join(''):'<div class="ed-card small muted">No doubts found in this filter.</div>')+'</div>';
  }
  if(!document.getElementById('v3-doubts-css')){
    var s=document.createElement('style');s.id='v3-doubts-css';
    s.textContent='.v3doubts-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3doubts-wrap h2{font-size:21px;margin:4px 0}.v3doubts-wrap h3{font-size:16px;margin:5px 0}.v3doubts-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3doubts-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:8px}.v3doubts-wrap .small{font-size:14px}.v3doubts-wrap .muted{color:var(--ink-secondary)}.v3doubts-wrap .pill,.v3doubts-wrap .tag{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3doubts-chips{display:flex;flex-wrap:wrap;gap:8px}.v3doubts-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;flex-shrink:0}.v3doubts-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3doubts-wrap textarea{box-sizing:border-box;width:100%;min-height:64px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font:14px inherit;color:var(--ink-primary);resize:vertical}.v3doubts-wrap .btn-primary{min-height:44px;padding:10px 14px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:14px;flex-shrink:0}.v3doubts-answers{display:flex;flex-direction:column;gap:12px;border-top:1px solid var(--border-soft);padding-top:12px}.v3doubts-answer{padding:10px;background:var(--surf-mint);border-radius:10px}.v3doubts-answer p{font-size:14px;line-height:1.5;margin:8px 0}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Doubt Desk',blurb:'Ask questions, share answers and help classmates learn.',cat:'study',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-doubts-question')draft.question=el.value;
      if(el.dataset.action==='lab-doubts-answer')draft.answer=el.value;
    },
    handleAction:function(act,el){
      var id=el.dataset.id,p=state.posts.find(function(x){return x.id===id;});
      if(act==='lab-doubts-course'){draft.course=el.dataset.course;window.LabsRerender();return true;}
      if(act==='lab-doubts-filter'){state.filter=el.dataset.filter;save();window.LabsRerender();return true;}
      if(act==='lab-doubts-post'){
        if(!draft.question.trim()){toast('Add your question','Write a doubt before posting.');return true;}
        state.posts.unshift({id:'d'+Date.now(),course:draft.course,question:draft.question.trim().slice(0,200),author:'Aditya Doshi',answers:[],votes:0});
        draft.question='';save();toast('Doubt posted','Your question is now in the feed.');window.LabsRerender();return true;
      }
      if(act==='lab-doubts-vote'&&p){
        if(state.votes.indexOf(id)>=0){toast('Already voted','You can upvote each doubt once.');return true;}
        state.votes.push(id);p.votes=(p.votes||0)+1;save();window.LabsRerender();return true;
      }
      if(act==='lab-doubts-open'&&p){state.open=state.open===id?'':id;save();window.LabsRerender();return true;}
      if(act==='lab-doubts-submit'&&p){
        var input=document.querySelector('[data-action="lab-doubts-answer"][data-id="'+id+'"]');
        var value=input?input.value.trim():draft.answer.trim();
        if(!value){toast('Write an answer','Add some helpful detail first.');return true;}
        p.answers.push({id:'a'+Date.now(),text:value.slice(0,200),author:'Aditya Doshi',helpful:false});draft.answer='';save();toast('Answer posted','Thanks for helping a classmate.');window.LabsRerender();return true;
      }
      if(act==='lab-doubts-helpful'&&p&&p.author==='Aditya Doshi'){
        var answer=p.answers.find(function(a){return a.id===el.dataset.answer;});
        if(answer){answer.helpful=!answer.helpful;save();window.LabsRerender();}return true;
      }
      return false;
    }
  };
  save();
})();

