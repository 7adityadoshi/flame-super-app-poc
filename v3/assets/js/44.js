
(function () {
  'use strict';
  var key='messfb', meals=['Breakfast','Lunch','Snacks','Dinner'];
  var tags=['Tasty','Cold','Oily','Fresh','Slow queue'];
  var today=new Date().toLocaleDateString('en-CA');
  var storage='v3_messfb', memory=null, active={}, selected={}, comments={}, history={};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'{}');}catch(e){return memory||{};}}
  var data=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(data));}catch(e){memory=data;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function dayData(){return data[today]||(data[today]={});}
  function chart(){
    var vals=[];
    for(var i=6;i>=0;i--){
      var d=new Date();d.setDate(d.getDate()-i);
      var k=d.toLocaleDateString('en-CA'), entries=Object.values(data[k]||{});
      var ratings=entries.map(function(x){return x.rating;});
      vals.push({label:d.toLocaleDateString('en-IN',{weekday:'short'}),avg:ratings.length?ratings.reduce(function(a,b){return a+b;},0)/ratings.length:0});
    }
    var bars=vals.map(function(v,i){
      var h=v.avg?Math.round(v.avg*24):2,x=28+i*43;
      return '<rect x="'+x+'" y="'+(130-h)+'" width="25" height="'+h+'" rx="4" fill="#165B49"/><text x="'+(x+12)+'" y="151" text-anchor="middle" font-size="11" fill="#57534E">'+v.label+'</text>'+(v.avg?'<text x="'+(x+12)+'" y="'+(124-h)+'" text-anchor="middle" font-size="11" fill="#1C1917">'+v.avg.toFixed(1)+'</text>':'');
    }).join('');
    return '<svg viewBox="0 0 330 165" width="100%" role="img" aria-label="Seven day average meal rating chart"><path d="M15 130H320" stroke="#B8B2A8"/>'+bars+'</svg>';
  }
  function render(){
    var saved=dayData();
    return '<div class="v3messfb-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Mess Feedback</h2></div><span class="pill">'+Object.keys(saved).length+'/4 rated</span></div><p class="small muted">'+esc(new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</p>'+
    meals.map(function(m){
      var done=saved[m],rating=selected[m]||0;
      return '<section class="ed-card"><div class="rowline"><h3>'+m+'</h3><span class="pill">'+(done?'Submitted':'Awaiting rating')+'</span></div>'+
      '<div class="small muted">How was your meal?</div><div class="v3messfb-stars">'+[1,2,3,4,5].map(function(n){return '<button '+(done?'disabled':'')+' class="chip-btn '+(rating>=n?'on':'')+'" data-action="lab-messfb-rate" data-meal="'+m+'" data-rating="'+n+'">'+n+' star</button>';}).join('')+'</div>'+
      '<div class="v3messfb-tags">'+tags.map(function(t){var on=(active[m]||[]).indexOf(t)>=0;return '<button '+(done?'disabled':'')+' class="chip-btn '+(on?'on':'')+'" data-action="lab-messfb-tag" data-meal="'+m+'" data-tag="'+esc(t)+'">'+esc(t)+'</button>';}).join('')+'</div>'+
      '<textarea '+(done?'disabled':'')+' maxlength="300" placeholder="Optional comment about your meal..." data-action="lab-messfb-comment" data-meal="'+m+'">'+esc(comments[m]||'')+'</textarea>'+
      '<button class="btn-primary" '+(done||!rating?'disabled':'')+' data-action="lab-messfb-submit" data-meal="'+m+'">'+(done?'Feedback submitted':'Submit feedback')+'</button></section>';
    }).join('')+
    '<section class="ed-card"><h3>Meal ratings · Last 7 days</h3><p class="small muted">Average rating across submitted meals</p>'+chart()+'</section></div>';
  }
  if(!document.getElementById('v3-messfb-css')){
    var s=document.createElement('style');s.id='v3-messfb-css';
    s.textContent='.v3messfb-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3messfb-wrap h2{font-size:21px;margin:4px 0}.v3messfb-wrap h3{font-size:16px;margin:8px 0}.v3messfb-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px}.v3messfb-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3messfb-wrap .small{font-size:14px}.v3messfb-wrap .muted{color:var(--ink-secondary)}.v3messfb-wrap .pill{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3messfb-stars,.v3messfb-tags{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.v3messfb-wrap .chip-btn{min-height:44px;padding:8px 12px;border:1px solid var(--border-soft);border-radius:22px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;white-space:nowrap}.v3messfb-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3messfb-wrap textarea{box-sizing:border-box;width:100%;min-height:76px;padding:12px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font:14px inherit;color:var(--ink-primary);margin:8px 0}.v3messfb-wrap .btn-primary{width:100%;min-height:44px;padding:12px;background:var(--accent-bottle);color:white;border:0;border-radius:10px;font-size:15px}.v3messfb-wrap button:disabled,.v3messfb-wrap textarea:disabled{opacity:.55}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Mess Feedback',blurb:'Rate your meals and help improve campus dining.',cat:'campus',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-messfb-comment')comments[el.dataset.meal]=el.value;
    },
    handleAction:function(act,el){
      var m=el.dataset.meal;
      if(act==='lab-messfb-rate'){
        if(dayData()[m])return true;
        selected[m]=Number(el.dataset.rating);window.LabsRerender();return true;
      }
      if(act==='lab-messfb-tag'){
        if(dayData()[m])return true;
        active[m]=active[m]||[];
        var t=el.dataset.tag,i=active[m].indexOf(t);
        if(i<0)active[m].push(t);else active[m].splice(i,1);
        window.LabsRerender();return true;
      }
      if(act==='lab-messfb-submit'){
        if(dayData()[m]||!selected[m])return true;
        dayData()[m]={rating:selected[m],tags:active[m]||[],comment:comments[m]||'',date:today};
        save();toast('Feedback submitted',m+' feedback saved successfully.');
        window.LabsRerender();return true;
      }
      return false;
    }
  };
})();

