
(function () {
  'use strict';
  var key='lockers',storage='v3_lockers',memory=null;
  var zones=['Library','Academic Block','Sports Complex'],fee=150;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function initial(){return {taken:{'Library':[2,5,9],'Academic Block':[3,7,11],'Sports Complex':[1,4,8]},booking:null,shown:false};}
  function normalize(s){
    var d=initial();
    if(!s||typeof s!=='object')return d;
    zones.forEach(function(z){
      if(s.taken&&Array.isArray(s.taken[z])){
        d.taken[z]=s.taken[z].filter(function(n){return Number.isInteger(n)&&n>=1&&n<=12;});
      }
    });
    if(s.booking&&zones.indexOf(s.booking.zone)>=0&&Number.isInteger(s.booking.number)&&s.booking.number>=1&&s.booking.number<=12){
      d.booking=s.booking;
      d.taken[d.booking.zone].push(d.booking.number);
      d.taken[d.booking.zone]=Array.from(new Set(d.taken[d.booking.zone]));
    }
    d.shown=!!s.shown;
    return d;
  }
  function load(){
    try{return normalize(JSON.parse(localStorage.getItem(storage)||'null'));}
    catch(e){return normalize(memory);}
  }
  var state=load(),zone='Library',selected=null;
  function save(){
    try{localStorage.setItem(storage,JSON.stringify(state));}
    catch(e){memory=state;}
  }
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function available(z){return 12-state.taken[z].length;}
  function render(){
    state=normalize(state);
    var b=state.booking;
    var grid=Array.from({length:12},function(_,i){
      var n=i+1,taken=state.taken[zone].indexOf(n)>=0;
      return '<button class="v3lockers-cell '+(taken?'taken':selected===n?'selected':'')+'" data-action="lab-lockers-select" data-number="'+n+'" '+(taken?'disabled':'')+'><strong>'+String(n).padStart(2,'0')+'</strong><span>'+(taken?'Taken':selected===n?'Selected':'Available')+'</span></button>';
    }).join('');
    return '<div class="v3lockers-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Locker and Key Desk</h2></div><span class="pill">Campus services</span></div>'+
    '<section class="ed-card v3lockers-fee"><div class="small muted">MONTHLY LOCKER FEE</div><strong>₹'+fee+'</strong><div class="small muted">One locker per student · One month booking</div></section>'+
    (b?'<section class="ed-card v3lockers-booking"><span class="pill">Your active locker</span><h3>'+esc(b.zone)+' · Locker '+b.number+'</h3><div class="small muted">Monthly fee: ₹'+fee+'</div><div class="rowline"><strong>Access PIN</strong><button class="chip-btn" data-action="lab-lockers-reveal">'+(state.shown?'Hide PIN':'Reveal PIN')+'</button></div>'+(state.shown?'<div class="v3lockers-pin">'+esc(b.pin)+'</div>':'<div class="small muted">Tap Reveal PIN to view your locker access code.</div>')+'<button class="btn-primary" data-action="lab-lockers-release">Release locker</button></section>':
    '<section class="ed-card"><h3>Book a locker</h3><div class="small muted">Choose a zone and an available locker.</div><div class="v3lockers-zones">'+zones.map(function(z){return '<button class="chip-btn '+(zone===z?'on':'')+'" data-action="lab-lockers-zone" data-zone="'+esc(z)+'">'+esc(z)+'</button>';}).join('')+'</div><div class="v3lockers-grid">'+grid+'</div><div class="small muted">'+available(zone)+' lockers available in '+esc(zone)+'.</div><button class="btn-primary" data-action="lab-lockers-book" '+(!selected?'disabled':'')+'>Book locker · ₹'+fee+'</button></section>')+
    '<section class="ed-card"><h3>Locker availability</h3>'+zones.map(function(z){return '<div class="rowline"><span>'+esc(z)+'</span><strong>'+available(z)+' available</strong></div>';}).join('')+'<div class="small muted">Bookings are for one month. Release your locker when you no longer need it.</div></section></div>';
  }
  if(!document.getElementById('v3-lockers-css')){
    var s=document.createElement('style');s.id='v3-lockers-css';
    s.textContent='.v3lockers-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3lockers-wrap h2{font-size:21px;margin:4px 0}.v3lockers-wrap h3{font-size:16px;margin:5px 0}.v3lockers-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3lockers-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3lockers-wrap .small{font-size:14px}.v3lockers-wrap .muted{color:var(--ink-secondary)}.v3lockers-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3lockers-fee{background:var(--surf-mint)!important}.v3lockers-fee strong{font-size:32px;color:var(--accent-bottle)}.v3lockers-zones{display:flex;flex-wrap:wrap;gap:8px}.v3lockers-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;flex-shrink:0}.v3lockers-wrap .chip-btn.on,.v3lockers-wrap .btn-primary{background:var(--accent-bottle);color:white;border-color:var(--accent-bottle)}.v3lockers-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.v3lockers-cell{min-width:0;min-height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1px solid var(--border-soft);border-radius:10px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3lockers-cell.taken{background:var(--surf-blush);color:var(--ink-muted);opacity:.75}.v3lockers-cell.selected{background:var(--surf-powder);border:2px solid var(--accent-cobalt);color:var(--accent-cobalt)}.v3lockers-wrap button:disabled{opacity:.5}.v3lockers-wrap .btn-primary{min-height:44px;padding:11px;border:0;border-radius:10px;font-size:14px}.v3lockers-pin{font-size:32px;font-weight:800;letter-spacing:10px;color:var(--accent-bottle);text-align:center;padding:12px}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Locker and Key Desk',blurb:'Find and book a campus locker for a month.',cat:'campus',render:render,
    handleAction:function(act,el){
      if(act==='lab-lockers-zone'){
        if(zones.indexOf(el.dataset.zone)<0)return true;
        zone=el.dataset.zone;selected=null;window.LabsRerender();return true;
      }
      if(act==='lab-lockers-select'){
        var n=Number(el.dataset.number);
        if(state.taken[zone].indexOf(n)<0&&n>=1&&n<=12){selected=n;window.LabsRerender();}
        return true;
      }
      if(act==='lab-lockers-book'){
        if(state.booking){toast('Locker already booked','Release your current locker first.');return true;}
        if(!selected||state.taken[zone].indexOf(selected)>=0)return true;
        var pin=String(Math.floor(1000+Math.random()*9000));
        state.taken[zone].push(selected);
        state.booking={zone:zone,number:selected,pin:pin,bookedAt:new Date().toISOString()};
        state.shown=false;selected=null;save();
        toast('Locker booked','Your monthly locker booking is confirmed.');
        window.LabsRerender();return true;
      }
      if(act==='lab-lockers-reveal'&&state.booking){
        state.shown=!state.shown;window.LabsRerender();return true;
      }
      if(act==='lab-lockers-release'&&state.booking){
        var old=state.booking;
        state.taken[old.zone]=state.taken[old.zone].filter(function(n){return n!==old.number;});
        state.booking=null;state.shown=false;save();
        toast('Locker released','Your locker is now available.');
        window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

