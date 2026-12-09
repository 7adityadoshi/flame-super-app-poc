
(function () {
  'use strict';
  var key='cashback',storage='v3_cashback',memory=null;
  var rewards=[{id:'coffee',name:'Free coffee',cost:200,desc:'One complimentary campus cafe coffee'},{id:'print',name:'Print credit',cost:150,desc:'Credit towards campus printing'},{id:'merch',name:'Merch discount',cost:400,desc:'Discount on FLAME merchandise'},{id:'waiver',name:'Library fine waiver',cost:300,desc:'Credit towards library fines'}];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||null;}catch(e){return memory;}}
  var data=load();
  if(!data)data={history:[
    {id:'s1',type:'earned',name:'Campus cafe order',points:100,date:'2026-12-05'},
    {id:'s2',type:'earned',name:'7-day attendance streak',points:250,date:'2026-12-06'},
    {id:'s3',type:'earned',name:'Quiz day participation',points:100,date:'2026-12-07'},
    {id:'s4',type:'earned',name:'Campus cafe order',points:150,date:'2026-12-08'}
  ]};
  function save(){try{localStorage.setItem(storage,JSON.stringify(data));}catch(e){memory=data;}}
  function balance(){return data.history.reduce(function(n,x){return n+(x.type==='earned'?x.points:-x.points);},0);}
  function tier(p){return p>=1000?{name:'Gold',start:1000,next:1000}:p>=500?{name:'Silver',start:500,next:1000}:{name:'Bronze',start:0,next:500};}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var points=balance(),t=tier(points),pct=t.name==='Gold'?100:Math.min(100,Math.round((points-t.start)/(t.next-t.start)*100));
    var history=data.history.slice().sort(function(a,b){return b.id.localeCompare(a.id);});
    return '<div class="v3cashback-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Rewards Wallet</h2></div><span class="pill">'+esc(t.name)+' Member</span></div>'+
    '<section class="ed-card v3cashback-balance"><div class="small muted">AVAILABLE POINTS</div><div class="v3cashback-points">'+points.toLocaleString('en-IN')+'</div><div class="small muted">Campus rewards balance</div></section>'+
    '<section class="ed-card"><div class="rowline"><h3>Your membership tier</h3><span class="tag">'+esc(t.name)+'</span></div><div class="rowline small muted"><span>Bronze · 0</span><span>Silver · 500</span><span>Gold · 1,000</span></div><div class="v3cashback-track"><div style="width:'+pct+'%"></div></div><p class="small muted">'+(t.name==='Gold'?'You have reached the highest tier.':(t.next-points)+' points to '+(t.name==='Bronze'?'Silver':'Gold'))+'</p></section>'+
    '<section><h3>Redeem rewards</h3>'+rewards.map(function(r){return '<article class="ed-card"><div class="rowline"><h3>'+esc(r.name)+'</h3><span class="pill">'+r.cost+' pts</span></div><div class="small muted">'+esc(r.desc)+'</div><button class="btn-primary" data-action="lab-cashback-redeem" data-id="'+r.id+'" '+(points<r.cost?'disabled':'')+'>Redeem reward</button></article>';}).join('')+'</section>'+
    '<section><h3>Points history</h3><div class="ed-card">'+(history.length?history.map(function(x){return '<div class="v3cashback-history"><div><strong>'+esc(x.name)+'</strong><div class="small muted">'+esc(x.date)+' · '+(x.type==='earned'?'Earned':'Redeemed')+(x.code?' · Code: '+esc(x.code):'')+'</div></div><strong class="'+(x.type==='earned'?'positive':'negative')+'">'+(x.type==='earned'?'+':'-')+x.points+'</strong></div>';}).join(''):'<p class="muted">Your transactions will appear here.</p>')+'</div></section></div>';
  }
  if(!document.getElementById('v3-cashback-css')){
    var s=document.createElement('style');s.id='v3-cashback-css';
    s.textContent='.v3cashback-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3cashback-wrap h2{font-size:21px;margin:4px 0}.v3cashback-wrap h3{font-size:16px;margin:8px 0}.v3cashback-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px;margin-bottom:12px}.v3cashback-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3cashback-wrap .small{font-size:14px}.v3cashback-wrap .muted{color:var(--ink-secondary)}.v3cashback-wrap .pill,.v3cashback-wrap .tag{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px;white-space:nowrap}.v3cashback-balance{background:var(--surf-mint)!important}.v3cashback-points{font-size:36px;font-weight:700;color:var(--accent-bottle)}.v3cashback-track{height:12px;background:var(--surf-mint);border-radius:20px;overflow:hidden}.v3cashback-track div{height:100%;background:var(--accent-bottle);border-radius:20px}.v3cashback-wrap .btn-primary{min-height:44px;width:100%;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px}.v3cashback-wrap button:disabled{opacity:.45}.v3cashback-history{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border-soft);font-size:14px}.v3cashback-history:last-child{border:0}.v3cashback-wrap .positive{color:var(--accent-bottle)}.v3cashback-wrap .negative{color:var(--ink-secondary)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Rewards Wallet',blurb:'Earn points around campus and redeem student rewards.',cat:'money',render:render,
    handleAction:function(act,el){
      if(act!=='lab-cashback-redeem')return false;
      var reward=rewards.find(function(r){return r.id===el.dataset.id;});
      if(!reward)return true;
      if(balance()<reward.cost){toast('Not enough points','Earn more points to redeem this reward.');return true;}
      var code='FL-'+reward.id.toUpperCase()+'-'+Math.random().toString(36).slice(2,7).toUpperCase();
      data.history.push({id:String(Date.now()),type:'redeemed',name:reward.name,points:reward.cost,code:code,date:new Date().toLocaleDateString('en-IN')});
      save();toast('Reward redeemed','Your code is '+code);
      window.LabsRerender();return true;
    }
  };
  save();
})();

