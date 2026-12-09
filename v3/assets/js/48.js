
(function () {
  'use strict';
  var key='polls',storage='v3_polls',memory=null;
  var initial=[
    {id:'p1',q:'Which new item should be added to the mess menu?',opts:['Live dosa counter','Pasta station','Healthy salad bar','Regional specials'],days:3,votes:[42,31,18,9]},
    {id:'p2',q:'What should the library opening hours be?',opts:['Open until 11 PM','Open 24 hours','Earlier morning opening'],days:5,votes:[56,28,16]},
    {id:'p3',q:'What should be the theme for the next FLAME Fest?',opts:['Retro Rewind','Around the World','Neon Nights','Bollywood'],days:7,votes:[34,26,22,18]},
    {id:'p4',q:'When should the evening campus shuttle run?',opts:['Every 15 minutes','Every 30 minutes','Every 45 minutes'],days:2,votes:[51,33,16]}
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||null;}catch(e){return memory;}}
  var state=load()||{polls:initial,votes:{}};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function total(p){return p.votes.reduce(function(a,b){return a+b;},0);}
  function render(){
    return '<div class="v3polls-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Campus Polls</h2></div><span class="pill">'+Object.keys(state.votes).length+' voted</span></div>'+
    '<p class="small muted">Have your say in campus decisions. One vote per poll.</p>'+
    state.polls.map(function(p){
      var sum=total(p),vote=state.votes[p.id];
      return '<article class="ed-card"><div class="rowline"><span class="tag">LIVE POLL</span><span class="small muted">Closes in '+p.days+' days</span></div><h3>'+esc(p.q)+'</h3>'+
      p.opts.map(function(o,i){var pct=sum?Math.round(p.votes[i]/sum*100):0,chosen=vote===i;return '<button class="v3polls-option '+(chosen?'selected':'')+'" data-action="lab-polls-vote" data-id="'+esc(p.id)+'" data-option="'+i+'" '+(vote!==undefined?'disabled':'')+'><div class="rowline"><span>'+esc(o)+'</span>'+(vote!==undefined?'<strong>'+pct+'%</strong>':'')+'</div>'+(vote!==undefined?'<div class="v3polls-track"><div style="width:'+pct+'%"></div></div>':'')+'</button>';}).join('')+
      '<div class="rowline small muted"><span>'+sum.toLocaleString('en-IN')+' votes</span><span>'+(vote!==undefined?'Your vote recorded':'Select an option to vote')+'</span></div></article>';
    }).join('')+
    '<section class="ed-card"><h3>Create a campus poll</h3><form data-action="lab-polls-create"><label>Poll question</label><input name="question" maxlength="120" required placeholder="What should we improve on campus?"><label>Options (2 to 4)</label><div class="v3polls-fields"><input name="option" maxlength="65" required placeholder="Option 1"><input name="option" maxlength="65" required placeholder="Option 2"><input name="option" maxlength="65" placeholder="Option 3"><input name="option" maxlength="65" placeholder="Option 4"></div><button class="btn-primary" type="submit">Create poll</button></form></section></div>';
  }
  if(!document.getElementById('v3-polls-css')){
    var s=document.createElement('style');s.id='v3-polls-css';
    s.textContent='.v3polls-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3polls-wrap h2{font-size:21px;margin:4px 0}.v3polls-wrap h3{font-size:16px;margin:8px 0}.v3polls-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3polls-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3polls-wrap .small{font-size:14px}.v3polls-wrap .muted{color:var(--ink-secondary)}.v3polls-wrap .pill,.v3polls-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px;white-space:nowrap}.v3polls-wrap .v3polls-option{width:100%;min-height:48px;padding:10px 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;text-align:left;display:flex;flex-direction:column;gap:8px}.v3polls-wrap .v3polls-option.selected{border:2px solid var(--accent-bottle);background:var(--surf-mint)}.v3polls-wrap .v3polls-option:disabled{opacity:1}.v3polls-track{height:8px;background:var(--surf-powder);border-radius:10px;overflow:hidden;width:100%}.v3polls-track div{height:100%;background:var(--accent-bottle);border-radius:10px}.v3polls-wrap form{display:flex;flex-direction:column;gap:12px}.v3polls-fields{display:flex;flex-direction:column;gap:8px}.v3polls-wrap input{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3polls-wrap .btn-primary{min-height:44px;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Campus Polls',blurb:'Vote on campus decisions and create polls for your community.',cat:'campus',render:render,
    handleAction:function(act,el){
      if(act==='lab-polls-vote'){
        var p=state.polls.find(function(x){return x.id===el.dataset.id;}),i=Number(el.dataset.option);
        if(!p||state.votes[p.id]!==undefined||!Number.isInteger(i)||i<0||i>=p.opts.length)return true;
        p.votes[i]++;state.votes[p.id]=i;save();toast('Vote submitted','Your choice has been recorded.');window.LabsRerender();return true;
      }
      if(act==='lab-polls-create'){
        var f=new FormData(el),q=String(f.get('question')||'').trim(),opts=f.getAll('option').map(function(x){return String(x).trim();}).filter(Boolean);
        if(!q||opts.length<2||opts.length>4){toast('Check poll details','Add a question and at least two options.');return true;}
        if(opts.some(function(x){return x.length>65;})){toast('Options too long','Keep each option under 65 characters.');return true;}
        state.polls.push({id:'custom-'+Date.now(),q:q,opts:opts,days:7,votes:opts.map(function(){return 0;})});
        save();toast('Poll created','Your campus poll is now live for 7 days.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

