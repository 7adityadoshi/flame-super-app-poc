
(function () {
  'use strict';
  var key='interview',storage='v3_interview',memory=null,timer=null;
  var sets={
    HR:[
      ['Tell me about yourself and your MBA journey.','Structure your answer around your background, key experiences, MBA learning and career direction.'],
      ['Describe a time you handled a difficult team situation.','Use the STAR method: Situation, Task, Action and Result. Emphasise your contribution.'],
      ['Why should we hire you for this role?','Connect your strengths, relevant experience and career goals to the role.'],
      ['Where do you see yourself in five years?','Show realistic ambition and explain how the opportunity supports your development.']
    ],
    Case:[
      ['How would you approach declining sales for a retail business?','Clarify the objective, segment the problem, investigate drivers and prioritise recommendations.'],
      ['Estimate the number of coffee cups sold daily in Pune.','State assumptions, define the population, calculate logically and sanity-check the result.'],
      ['A company wants to enter a new market. What would you assess?','Consider market size, customer segments, competition, economics and execution risks.'],
      ['How would you improve profitability for a restaurant?','Separate revenue and cost drivers, identify root causes and quantify potential improvements.']
    ],
    Finance:[
      ['Explain the three financial statements and how they connect.','Discuss income statement, balance sheet and cash flow statement, including their links.'],
      ['What is working capital and why does it matter?','Explain current assets less current liabilities and its effect on operating liquidity.'],
      ['How do you value a company using DCF?','Cover forecast free cash flow, discount rate, terminal value and enterprise value.'],
      ['What is the difference between EBITDA and net profit?','Explain interest, taxes, depreciation and amortisation and why both measures are useful.']
    ]
  };
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{set:'HR',index:0,done:[],notes:{}};}catch(e){return memory||{set:'HR',index:0,done:[],notes:{}};}}
  var state=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function id(){return state.set+'-'+state.index;}
  function progress(s){return state.done.filter(function(x){return x.indexOf(s+'-')===0;}).length;}
  function stop(){if(timer)clearInterval(timer);timer=null;}
  function render(){
    var qs=sets[state.set],q=qs[state.index],done=state.done.indexOf(id())>=0;
    return '<div class="v3interview-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY · PLACEMENT PREP</div><h2>Interview Prep</h2></div><span class="pill">MBA practice</span></div>'+
    '<div class="v3interview-tabs">'+Object.keys(sets).map(function(s){return '<button class="chip-btn '+(s===state.set?'on':'')+'" data-action="lab-interview-set" data-set="'+s+'">'+s+' · '+progress(s)+'/4</button>';}).join('')+'</div>'+
    '<section class="ed-card"><div class="rowline"><span class="tag">'+esc(state.set)+'</span><span class="small muted">Question '+(state.index+1)+' of 4</span></div><div class="v3interview-track"><div style="width:'+(progress(state.set)*25)+'%"></div></div><h3>'+esc(q[0])+'</h3><div class="v3interview-clock" id="v3interview-clock">02:00</div><div class="small muted">Practice countdown · 2 minutes</div><div class="rowline"><button class="btn-secondary" data-action="lab-interview-start">Start timer</button><button class="btn-secondary" data-action="lab-interview-reset">Reset</button></div><details><summary>Tips for this question</summary><p class="small">'+esc(q[1])+'</p></details><label>Your answer notes</label><textarea maxlength="1200" rows="5" data-action="lab-interview-notes" placeholder="Structure your answer here...">'+esc(state.notes[id()]||'')+'</textarea><div class="rowline"><button class="chip-btn" data-action="lab-interview-mark">'+(done?'Practised':'Mark as practised')+'</button><button class="btn-primary" data-action="lab-interview-next">Next question</button></div></section>'+
    '<section class="ed-card"><h3>Set progress</h3>'+Object.keys(sets).map(function(s){return '<div class="rowline"><span>'+s+'</span><strong>'+progress(s)+'/4 practised</strong></div><div class="v3interview-track"><div style="width:'+(progress(s)*25)+'%"></div></div>';}).join('')+'</section></div>';
  }
  if(!document.getElementById('v3-interview-css')){
    var s=document.createElement('style');s.id='v3-interview-css';
    s.textContent='.v3interview-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3interview-wrap h2{font-size:21px;margin:4px 0}.v3interview-wrap h3{font-size:18px;line-height:1.45;margin:8px 0}.v3interview-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:14px}.v3interview-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3interview-wrap .small{font-size:14px}.v3interview-wrap .muted{color:var(--ink-secondary)}.v3interview-wrap .pill,.v3interview-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3interview-tabs{display:flex;gap:8px;flex-wrap:wrap}.v3interview-wrap button{min-height:44px;padding:10px 12px;border-radius:10px;font-size:14px;flex-shrink:0}.v3interview-wrap .chip-btn,.v3interview-wrap .btn-secondary{background:var(--bg-ivory);border:1px solid var(--border-soft);color:var(--ink-primary)}.v3interview-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3interview-wrap .btn-primary{background:var(--accent-bottle);border:0;color:white}.v3interview-track{height:8px;background:var(--surf-powder);border-radius:10px;overflow:hidden}.v3interview-track div{height:100%;background:var(--accent-bottle)}.v3interview-clock{font-size:40px;font-weight:700;text-align:center;color:var(--accent-bottle);font-variant-numeric:tabular-nums}.v3interview-wrap textarea{width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--border-soft);border-radius:10px;font:14px inherit;resize:vertical;background:var(--bg-ivory);color:var(--ink-primary);min-height:100px}.v3interview-wrap details{padding:12px;background:var(--surf-mint);border-radius:10px}.v3interview-wrap summary{min-height:24px;font-size:14px;font-weight:600;cursor:pointer}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Interview Prep',blurb:'Practise MBA placement questions across HR, Case and Finance.',cat:'study',
    render:function(){stop();return render();},
    handleInput:function(el){if(el.dataset.action==='lab-interview-notes'){state.notes[id()]=el.value;save();}},
    handleAction:function(act,el){
      if(act==='lab-interview-set'){
        stop();state.set=el.dataset.set;state.index=0;save();window.LabsRerender();return true;
      }
      if(act==='lab-interview-next'){
        stop();state.index=(state.index+1)%4;save();window.LabsRerender();return true;
      }
      if(act==='lab-interview-mark'){
        var k=id();if(state.done.indexOf(k)<0)state.done.push(k);else state.done=state.done.filter(function(x){return x!==k;});
        save();toast('Progress saved','Your practice progress has been updated.');window.LabsRerender();return true;
      }
      if(act==='lab-interview-start'){
        stop();var end=Date.now()+120000;
        function tick(){var n=document.getElementById('v3interview-clock');if(!n){stop();return;}var left=Math.max(0,Math.ceil((end-Date.now())/1000));n.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');if(!left){stop();toast('Time is up','Your two-minute practice session has ended.');}}
        tick();timer=setInterval(tick,250);return true;
      }
      if(act==='lab-interview-reset'){stop();var n=document.getElementById('v3interview-clock');if(n)n.textContent='02:00';return true;}
      return false;
    }
  };
  save();
})();

