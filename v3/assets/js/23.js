
(function () {
  'use strict';
  var key='cycles',storage='v3_cycles',memory=null,timer=null;
  var stands=['Library','Hostel A','Academic Block','Sports Complex'];
  var bikes=[
    {id:'FL-C01',stand:'Library',condition:'Excellent'},
    {id:'FL-C02',stand:'Library',condition:'Good'},
    {id:'FL-C03',stand:'Hostel A',condition:'85% battery'},
    {id:'FL-C04',stand:'Academic Block',condition:'Good'},
    {id:'FL-C05',stand:'Sports Complex',condition:'Excellent'},
    {id:'FL-C06',stand:'Hostel A',condition:'70% battery'}
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{active:null,history:[]};}catch(e){return memory||{active:null,history:[]};}}
  var state=load(),returnStand=stands[0];
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function elapsed(start){return Math.max(0,Math.floor((Date.now()-start)/1000));}
  function duration(sec){var m=Math.floor(sec/60),s=sec%60;return m+'m '+String(s).padStart(2,'0')+'s';}
  function fare(sec){return Math.ceil(Math.max(0,sec-1800)/900)*5;}
  function clock(){var n=document.getElementById('v3cycles-clock');if(n&&state.active)n.textContent=duration(elapsed(state.active.start));}
  function startTimer(){if(timer)clearInterval(timer);if(state.active)timer=setInterval(clock,1000);}
  function render(){
    var a=state.active;
    return '<div class="v3cycles-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Cycle Share</h2></div><span class="pill">Campus mobility</span></div>'+
    (a?'<section class="ed-card v3cycles-active"><span class="tag">RIDE IN PROGRESS</span><h3>'+esc(a.id)+'</h3><div class="small muted">Started from '+esc(a.from)+'</div><div class="v3cycles-clock" id="v3cycles-clock">'+duration(elapsed(a.start))+'</div><div class="small muted">Elapsed ride time</div><div class="small muted">First 30 minutes free, then ₹5 per additional 15 minutes or part thereof.</div><label>Return bicycle to</label><select data-action="lab-cycles-return">'+stands.map(function(s){return '<option '+(returnStand===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><button class="btn-primary" data-action="lab-cycles-end">End ride</button></section>':
    '<section class="ed-card"><h3>Available bicycles</h3><p class="small muted">Choose a bicycle at a campus stand to begin your ride.</p>'+bikes.map(function(b){return '<article class="v3cycles-bike"><div class="rowline"><strong>'+esc(b.id)+'</strong><span class="tag">'+esc(b.condition)+'</span></div><div class="small muted">'+esc(b.stand)+'</div><button class="btn-primary" data-action="lab-cycles-start" data-id="'+esc(b.id)+'">Unlock and start ride</button></article>';}).join('')+'</section>')+
    '<section><h3>Ride history</h3>'+(state.history.length?state.history.slice().reverse().map(function(h){return '<article class="ed-card"><div class="rowline"><strong>'+esc(h.id)+'</strong><span class="pill">Completed</span></div><div class="small muted">'+esc(h.from)+' to '+esc(h.to)+'</div><div class="small muted">'+esc(h.date)+'</div><div class="rowline"><span>Duration: '+esc(h.duration)+'</span><strong>₹'+h.fare+'</strong></div></article>';}).join(''):'<div class="ed-card small muted">Your completed rides will appear here.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-cycles-css')){
    var s=document.createElement('style');s.id='v3-cycles-css';
    s.textContent='.v3cycles-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3cycles-wrap h2{font-size:21px;margin:4px 0}.v3cycles-wrap h3{font-size:16px;margin:8px 0}.v3cycles-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3cycles-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3cycles-wrap .small{font-size:14px}.v3cycles-wrap .muted{color:var(--ink-secondary)}.v3cycles-wrap .pill,.v3cycles-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px;white-space:nowrap}.v3cycles-bike{padding:12px 0;border-bottom:1px solid var(--border-soft);display:flex;flex-direction:column;gap:10px}.v3cycles-bike:last-child{border:0}.v3cycles-wrap .btn-primary{min-height:44px;width:100%;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px}.v3cycles-wrap select{min-height:44px;width:100%;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3cycles-active{background:var(--surf-mint)!important}.v3cycles-clock{font-size:36px;font-weight:700;color:var(--accent-bottle);font-variant-numeric:tabular-nums}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Cycle Share',blurb:'Unlock campus bicycles, track rides and manage returns.',cat:'move',render:function(){startTimer();return render();},
    handleInput:function(el){if(el.dataset.action==='lab-cycles-return')returnStand=el.value;},
    handleAction:function(act,el){
      if(act==='lab-cycles-start'){
        if(state.active){toast('Ride already active','End your current ride first.');return true;}
        var b=bikes.find(function(x){return x.id===el.dataset.id;});
        if(!b)return true;
        state.active={id:b.id,from:b.stand,start:Date.now()};
        returnStand=b.stand;save();startTimer();toast('Bicycle unlocked',b.id+' ride started.');window.LabsRerender();return true;
      }
      if(act==='lab-cycles-end'){
        if(!state.active)return true;
        var sec=elapsed(state.active.start),cost=fare(sec),a=state.active;
        state.history.push({id:a.id,from:a.from,to:returnStand,date:new Date().toLocaleString('en-IN'),duration:duration(sec),fare:cost});
        state.active=null;save();if(timer)clearInterval(timer);timer=null;
        toast('Ride completed',duration(sec)+' · Fare ₹'+cost);
        window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

