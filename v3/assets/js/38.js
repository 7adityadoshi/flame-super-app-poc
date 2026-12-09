
(function () {
  'use strict';
  var key='journal',storage='v3_journal',memory=null;
  var moods=['Happy','Calm','Grateful','Focused','Tired','Anxious'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function today(){return new Date().toLocaleDateString('en-CA');}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{entries:{},mood:'Grateful',expanded:'',lookback:''};}catch(e){return memory||{entries:{},mood:'Grateful',expanded:'',lookback:''};}}
  var state=load(),draft={good:'',learned:'',tomorrow:''};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function daysAgo(n){var d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('en-CA');}
  function streak(){var n=0,d=new Date();while(true){var k=d.toLocaleDateString('en-CA');if(!state.entries[k])break;n++;d.setDate(d.getDate()-1);}return n;}
  function render(){
    var keys=Object.keys(state.entries).sort().reverse(),old=keys.filter(function(k){return k<today();});
    var look=old.length?state.entries[old[Math.floor(Math.random()*old.length)]]:null;
    var strip=Array.from({length:14},function(_,i){var k=daysAgo(13-i);return '<div class="v3journal-day"><span>'+new Date(k+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short'}).slice(0,2)+'</span><i class="'+(state.entries[k]?'has':'')+'"></i></div>';}).join('');
    var existing=state.entries[today()];
    return '<div class="v3journal-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Gratitude Journal</h2></div><span class="pill">'+streak()+' day streak</span></div>'+
    '<section class="ed-card"><h3>Your last 14 days</h3><div class="v3journal-strip">'+strip+'</div><div class="small muted">Filled days are marked with a green dot.</div></section>'+
    '<section class="ed-card"><div class="rowline"><h3>Today\'s reflection</h3><span class="tag">'+today()+'</span></div>'+(existing?'<div class="small muted">Today\'s entry is saved. You can update it below.</div>':'<div class="small muted">Take a moment to reflect on your day.</div>')+
    '<div class="v3journal-moods">'+moods.map(function(m){return '<button class="chip-btn '+(state.mood===m?'on':'')+'" data-action="lab-journal-mood" data-mood="'+m+'">'+m+'</button>';}).join('')+'</div>'+
    '<label>One good thing today</label><textarea rows="2" maxlength="400" data-action="lab-journal-good" placeholder="Something that made you smile...">'+esc(existing?existing.good:draft.good)+'</textarea>'+
    '<label>One thing I learned</label><textarea rows="2" maxlength="400" data-action="lab-journal-learned" placeholder="A new insight or lesson...">'+esc(existing?existing.learned:draft.learned)+'</textarea>'+
    '<label>One thing for tomorrow</label><textarea rows="2" maxlength="400" data-action="lab-journal-tomorrow" placeholder="Something I want to focus on...">'+esc(existing?existing.tomorrow:draft.tomorrow)+'</textarea>'+
    '<button class="btn-primary" data-action="lab-journal-save">Save today\'s entry</button></section>'+
    (look?'<section class="ed-card v3journal-look"><span class="tag">LOOK BACK</span><h3>A moment from the past</h3><div class="small muted">'+esc(old.length?old[0]:'')+'</div><p>'+esc(look.good)+'</p><div class="small muted">You were feeling '+esc(look.mood)+'</div><button class="chip-btn" data-action="lab-journal-random">Another memory</button></section>':'')+
    '<section><h3>Past entries</h3>'+(keys.length?keys.map(function(k){var e=state.entries[k],open=state.expanded===k;return '<article class="ed-card"><div class="rowline"><strong>'+esc(k)+'</strong><span class="pill">'+esc(e.mood)+'</span></div><button class="chip-btn" data-action="lab-journal-expand" data-date="'+k+'">'+(open?'Collapse':'Read entry')+'</button>'+(open?'<div class="small"><strong>One good thing</strong><p>'+esc(e.good)+'</p><strong>One thing learned</strong><p>'+esc(e.learned)+'</p><strong>For tomorrow</strong><p>'+esc(e.tomorrow)+'</p></div><button class="chip-btn" data-action="lab-journal-delete" data-date="'+k+'">Delete entry</button>':'')+'</article>';}).join(''):'<div class="ed-card small muted">Your saved reflections will appear here.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-journal-css')){
    var s=document.createElement('style');s.id='v3-journal-css';
    s.textContent='.v3journal-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3journal-wrap h2{font-size:21px;margin:4px 0}.v3journal-wrap h3{font-size:16px;margin:6px 0}.v3journal-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3journal-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3journal-wrap .small{font-size:14px}.v3journal-wrap .muted{color:var(--ink-secondary)}.v3journal-wrap .pill,.v3journal-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3journal-wrap label{font-size:14px;font-weight:600}.v3journal-wrap textarea{box-sizing:border-box;width:100%;min-height:64px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font:14px inherit;color:var(--ink-primary);resize:vertical}.v3journal-moods{display:flex;gap:8px;flex-wrap:wrap}.v3journal-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:20px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px}.v3journal-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3journal-wrap .btn-primary{min-height:44px;width:100%;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px}.v3journal-strip{display:flex;justify-content:space-between;gap:5px}.v3journal-day{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:14px}.v3journal-day i{width:11px;height:11px;border-radius:50%;background:var(--border-soft)}.v3journal-day i.has{background:var(--accent-bottle)}.v3journal-look{background:var(--surf-mint)!important}.v3journal-wrap p{font-size:14px;line-height:1.5;margin:4px 0}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Gratitude Journal',blurb:'Build a daily reflection habit and revisit meaningful moments.',cat:'wellbeing',render:render,
    handleInput:function(el){var a=el.dataset.action;if(a==='lab-journal-good')draft.good=el.value;if(a==='lab-journal-learned')draft.learned=el.value;if(a==='lab-journal-tomorrow')draft.tomorrow=el.value;},
    handleAction:function(act,el){
      if(act==='lab-journal-mood'){state.mood=el.dataset.mood;save();window.LabsRerender();return true;}
      if(act==='lab-journal-save'){
        var old=state.entries[today()]||{};
        state.entries[today()]={good:draft.good||old.good||'',learned:draft.learned||old.learned||'',tomorrow:draft.tomorrow||old.tomorrow||'',mood:state.mood};
        draft={good:'',learned:'',tomorrow:''};save();toast('Reflection saved','Your gratitude entry is ready.');window.LabsRerender();return true;
      }
      if(act==='lab-journal-expand'){state.expanded=state.expanded===el.dataset.date?'':el.dataset.date;save();window.LabsRerender();return true;}
      if(act==='lab-journal-delete'){delete state.entries[el.dataset.date];state.expanded='';save();toast('Entry deleted','Your journal has been updated.');window.LabsRerender();return true;}
      if(act==='lab-journal-random'){window.LabsRerender();return true;}
      return false;
    }
  };
  save();
})();

