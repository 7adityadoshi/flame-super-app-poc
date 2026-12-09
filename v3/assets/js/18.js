
(function () {
  'use strict';
  var key='carbon',storage='v3_carbon',memory=null;
  var actions=[
    ['Cycle instead of cab',15,1.8],['Reusable bottle',5,0.2],
    ['Skip printing',8,0.1],['Bring own bag',5,0.15],
    ['Carpool',15,1.5],['Switch lights off',7,0.3]
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function day(d){return d.toLocaleDateString('en-CA');}
  function initial(){return {logs:[]};}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||initial();}catch(e){return memory||initial();}}
  var state=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function total(){return state.logs.reduce(function(s,x){return s+x.points;},0);}
  function co2(){return state.logs.reduce(function(s,x){return s+x.co2;},0);}
  function streak(){
    var n=0,d=new Date(),set={};
    state.logs.forEach(function(x){set[x.date]=1;});
    while(set[day(d)]){n++;d.setDate(d.getDate()-1);}
    return n;
  }
  function render(){
    var points=total(),saved=co2(),currentStreak=streak();
    var week=Array.from({length:7},function(_,i){
      var d=new Date();d.setDate(d.getDate()-6+i);
      var k=day(d);
      return {date:k,label:d.toLocaleDateString('en-IN',{weekday:'short'}),value:state.logs.filter(function(x){return x.date===k;}).reduce(function(s,x){return s+x.co2;},0)};
    });
    var max=Math.max(1,...week.map(function(x){return x.value;}));
    var chart='<svg viewBox="0 0 320 145" width="100%" role="img" aria-label="CO2 saved each of the last seven days">';
    week.forEach(function(x,i){
      var h=x.value/max*90;
      chart+='<rect x="'+(12+i*45)+'" y="'+(105-h)+'" width="25" height="'+h+'" rx="4" fill="#165B49"/><text x="'+(24+i*45)+'" y="123" font-size="10" text-anchor="middle" fill="#57534E">'+esc(x.label)+'</text><text x="'+(24+i*45)+'" y="'+(97-h)+'" font-size="9" text-anchor="middle" fill="#1C1917">'+x.value.toFixed(1)+'</text>';
    });
    chart+='<text x="310" y="140" font-size="9" text-anchor="end" fill="#57534E">kg CO2</text></svg>';
    var board=[['Riya Sharma',185],['Arjun Mehta',142],['Neha Kapoor',108],['Kabir Rao',76],['Ishita Jain',48],['Aditya Doshi',points]].sort(function(a,b){return b[1]-a[1];});
    var rank=board.findIndex(function(x){return x[0]==='Aditya Doshi';})+1;
    return '<div class="v3carbon-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Green Campus</h2></div><span class="pill">Rank #'+rank+'</span></div>'+
    '<section class="ed-card v3carbon-hero"><div class="small muted">YOUR ENVIRONMENTAL IMPACT</div><div class="v3carbon-number">'+points+'</div><strong>Green points</strong><div class="rowline"><div><strong>'+saved.toFixed(2)+' kg</strong><div class="small muted">Estimated CO2 saved</div></div><div><strong>'+currentStreak+' days</strong><div class="small muted">Current streak</div></div></div></section>'+
    '<section class="ed-card"><h3>Your achievements</h3><div class="v3carbon-badges"><div class="v3carbon-badge '+(points>=50?'earned':'')+'"><strong>50 points</strong><span>Green Starter</span><small>'+(points>=50?'Unlocked':'Keep going')+'</small></div><div class="v3carbon-badge '+(points>=150?'earned':'')+'"><strong>150 points</strong><span>Eco Champion</span><small>'+(points>=150?'Unlocked':'Keep going')+'</small></div></div></section>'+
    '<section class="ed-card"><h3>Log an eco action</h3><div class="small muted">Record your sustainable choices to earn points.</div>'+actions.map(function(a,i){return '<div class="v3carbon-action"><div><strong>'+esc(a[0])+'</strong><div class="small muted">+'+a[1]+' points · '+a[2]+' kg CO2</div></div><button class="btn-primary" data-action="lab-carbon-log" data-index="'+i+'">Log action</button></div>';}).join('')+'</section>'+
    '<section class="ed-card"><h3>Weekly CO2 savings</h3><div class="small muted">Estimated savings over the last 7 days</div>'+chart+'</section>'+
    '<section class="ed-card"><div class="rowline"><h3>Campus leaderboard</h3><span class="pill">Live ranking</span></div>'+board.map(function(x,i){return '<div class="v3carbon-rank '+(x[0]==='Aditya Doshi'?'mine':'')+'"><strong>#'+(i+1)+' '+esc(x[0])+(x[0]==='Aditya Doshi'?' (You)':'')+'</strong><span>'+x[1]+' pts</span></div>';}).join('')+'</section>'+
    '<section class="ed-card"><div class="rowline"><h3>Recent activity</h3><span class="small muted">'+state.logs.length+' actions</span></div>'+(state.logs.length?state.logs.slice().reverse().slice(0,10).map(function(x){return '<div class="v3carbon-action"><div><strong>'+esc(x.name)+'</strong><div class="small muted">'+esc(x.date)+'</div></div><span class="pill">+'+x.points+' pts</span></div>';}).join(''):'<div class="small muted">Your eco actions will appear here.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-carbon-css')){
    var s=document.createElement('style');s.id='v3-carbon-css';
    s.textContent='.v3carbon-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3carbon-wrap h2{font-size:21px;margin:4px 0}.v3carbon-wrap h3{font-size:16px;margin:5px 0}.v3carbon-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3carbon-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3carbon-wrap .small{font-size:14px}.v3carbon-wrap .muted{color:var(--ink-secondary)}.v3carbon-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px;white-space:nowrap}.v3carbon-hero{background:var(--surf-mint)!important}.v3carbon-number{font-size:48px;font-weight:800;color:var(--accent-bottle)}.v3carbon-action,.v3carbon-rank{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--border-soft)}.v3carbon-action>div{min-width:0;flex:1}.v3carbon-wrap .btn-primary{min-height:44px;padding:10px 14px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:14px;white-space:nowrap;flex-shrink:0}.v3carbon-badges{display:grid;grid-template-columns:1fr 1fr;gap:12px}.v3carbon-badge{display:flex;flex-direction:column;gap:7px;padding:12px;border:1px solid var(--border-soft);border-radius:10px;color:var(--ink-muted)}.v3carbon-badge strong{font-size:16px}.v3carbon-badge span,.v3carbon-badge small{font-size:14px}.v3carbon-badge.earned{background:var(--surf-mint);border-color:var(--accent-bottle);color:var(--accent-bottle)}.v3carbon-rank.mine{background:var(--surf-mint);padding:12px;border-radius:8px;color:var(--accent-bottle)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Green Campus',blurb:'Track sustainable actions and your campus environmental impact.',cat:'campus',render:render,
    handleAction:function(act,el){
      if(act==='lab-carbon-log'){
        var a=actions[Number(el.dataset.index)];
        if(!a)return true;
        state.logs.push({id:'c'+Date.now(),name:a[0],points:a[1],co2:a[2],date:day(new Date())});
        save();toast('Eco action recorded','You earned '+a[1]+' green points.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

