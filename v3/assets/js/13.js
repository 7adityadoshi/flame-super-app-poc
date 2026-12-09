
(function () {
  'use strict';
  var key='alumni', storage='v3_alumni', topics=['All','Consulting','Finance','Product','Startups'];
  var active='All', tab='Directory', search='', selected=null, memory=null;
  var alumni=[
    {id:1,name:'Rohan Mehta',year:2021,company:'Deloitte',role:'Strategy Consultant',city:'Mumbai',topics:['Consulting']},
    {id:2,name:'Ananya Shah',year:2020,company:'Goldman Sachs',role:'Investment Banking Associate',city:'Mumbai',topics:['Finance']},
    {id:3,name:'Karan Malhotra',year:2022,company:'Flipkart',role:'Product Manager',city:'Bengaluru',topics:['Product','Startups']},
    {id:4,name:'Isha Kapoor',year:2019,company:'McKinsey & Company',role:'Engagement Manager',city:'Gurugram',topics:['Consulting']},
    {id:5,name:'Dev Patel',year:2021,company:'Razorpay',role:'Finance Manager',city:'Bengaluru',topics:['Finance','Startups']},
    {id:6,name:'Sana Merchant',year:2023,company:'PhonePe',role:'Associate Product Manager',city:'Pune',topics:['Product']},
    {id:7,name:'Arjun Nair',year:2020,company:'Peak XV Partners',role:'Investment Associate',city:'Mumbai',topics:['Finance','Startups']},
    {id:8,name:'Mira Desai',year:2022,company:'Accenture',role:'Business Strategy Analyst',city:'Pune',topics:['Consulting','Product']}
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'[]');}catch(e){return memory||[];}}
  var requests=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(requests));}catch(e){memory=requests;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var list=alumni.filter(function(a){return (active==='All'||a.topics.indexOf(active)>=0)&&(a.name+' '+a.company).toLowerCase().indexOf(search.toLowerCase())>=0;});
    var current=requests.filter(function(r){return r.status==='Sent';});
    return '<div class="v3alumni-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Alumni Connect</h2></div><span class="pill">MBA Network</span></div>'+
    '<div class="v3alumni-tabs"><button class="chip-btn '+(tab==='Directory'?'on':'')+'" data-action="lab-alumni-tab" data-tab="Directory">Directory</button><button class="chip-btn '+(tab==='Requests'?'on':'')+'" data-action="lab-alumni-tab" data-tab="Requests">Requests ('+current.length+')</button></div>'+
    (tab==='Directory'?'<input type="search" placeholder="Search name or company..." value="'+esc(search)+'" data-action="lab-alumni-search"><div class="v3alumni-chips">'+topics.map(function(t){return '<button class="chip-btn '+(active===t?'on':'')+'" data-action="lab-alumni-filter" data-topic="'+t+'">'+t+'</button>';}).join('')+'</div>'+
    '<div class="small muted">'+list.length+' alumni found</div>'+
    list.map(function(a){return '<article class="ed-card"><div class="rowline"><div><h3>'+esc(a.name)+'</h3><div class="small muted">FLAME Class of '+a.year+'</div></div><span class="tag">'+esc(a.city)+'</span></div><div class="v3alumni-role">'+esc(a.role)+'</div><strong>'+esc(a.company)+'</strong><div class="v3alumni-chips">'+a.topics.map(function(t){return '<span class="pill">'+esc(t)+'</span>';}).join('')+'</div><button class="btn-primary" data-action="lab-alumni-intro" data-id="'+a.id+'">'+(requests.some(function(r){return r.alumniId===a.id&&r.status==='Sent';})?'Request sent':'Request intro')+'</button></article>';}).join('')+
    (selected!==null?'<section class="ed-card"><h3>Request an introduction</h3><p class="small muted">Write a short message to '+esc(alumni.find(function(a){return a.id===selected;}).name)+'</p><textarea maxlength="160" data-action="lab-alumni-message" placeholder="Hi, I am an MBA student at FLAME and would love to connect..."></textarea><div class="rowline"><span class="small muted" id="v3alumni-count">0 / 160</span><button class="btn-primary" data-action="lab-alumni-send">Send request</button></div><button class="chip-btn" data-action="lab-alumni-cancel">Cancel</button></section>':'') :
    current.length?current.map(function(r){var a=alumni.find(function(x){return x.id===r.alumniId;});return '<article class="ed-card"><div class="rowline"><h3>'+esc(a?a.name:'Alumni')+'</h3><span class="pill">Sent</span></div><div class="small muted">'+esc(a?a.company:'')+' · '+esc(r.date)+'</div><p>'+esc(r.message)+'</p><button class="chip-btn" data-action="lab-alumni-withdraw" data-id="'+r.id+'">Withdraw</button></article>';}).join(''):'<section class="ed-card"><p class="muted">No sent requests yet. Explore the directory to connect with alumni.</p></section>')+'</div>';
  }
  if(!document.getElementById('v3-alumni-css')){
    var s=document.createElement('style');s.id='v3-alumni-css';
    s.textContent='.v3alumni-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3alumni-wrap h2{font-size:21px;margin:4px 0}.v3alumni-wrap h3{font-size:16px;margin:8px 0}.v3alumni-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3alumni-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3alumni-wrap .small{font-size:14px}.v3alumni-wrap .muted{color:var(--ink-secondary)}.v3alumni-wrap input,.v3alumni-wrap textarea{box-sizing:border-box;width:100%;min-height:44px;padding:12px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3alumni-wrap textarea{min-height:90px}.v3alumni-tabs,.v3alumni-chips{display:flex;gap:8px;overflow-x:auto}.v3alumni-wrap .chip-btn{min-height:44px;padding:8px 14px;border:1px solid var(--border-soft);border-radius:22px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;white-space:nowrap;flex-shrink:0}.v3alumni-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3alumni-wrap .pill,.v3alumni-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px;white-space:nowrap}.v3alumni-role{font-size:14px;color:var(--ink-secondary)}.v3alumni-wrap .btn-primary{min-height:44px;padding:12px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px;width:100%}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Alumni Connect',blurb:'Discover FLAME alumni and build meaningful connections.',cat:'campus',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-alumni-search'){search=el.value;window.LabsRerender();}
      if(el.dataset.action==='lab-alumni-message'){var n=document.getElementById('v3alumni-count');if(n)n.textContent=el.value.length+' / 160';}
    },
    handleAction:function(act,el){
      if(act==='lab-alumni-tab'){tab=el.dataset.tab;selected=null;window.LabsRerender();return true;}
      if(act==='lab-alumni-filter'){active=el.dataset.topic;window.LabsRerender();return true;}
      if(act==='lab-alumni-intro'){
        if(requests.some(function(r){return r.alumniId===Number(el.dataset.id)&&r.status==='Sent';})){toast('Request already sent','You already have an active request.');return true;}
        selected=Number(el.dataset.id);window.LabsRerender();return true;
      }
      if(act==='lab-alumni-cancel'){selected=null;window.LabsRerender();return true;}
      if(act==='lab-alumni-send'){
        var box=document.querySelector('.v3alumni-wrap textarea'),message=box?box.value.trim():'';
        if(!message||message.length>160){toast('Add a message','Keep your introduction message within 160 characters.');return true;}
        if(requests.some(function(r){return r.alumniId===selected&&r.status==='Sent';})){toast('Request already sent','An active request exists.');return true;}
        requests.push({id:String(Date.now()),alumniId:selected,message:message,status:'Sent',date:new Date().toLocaleDateString('en-IN')});
        save();selected=null;tab='Requests';toast('Request sent','Your introduction request has been saved.');window.LabsRerender();return true;
      }
      if(act==='lab-alumni-withdraw'){
        requests=requests.map(function(r){if(r.id===el.dataset.id)r.status='Withdrawn';return r;});
        save();toast('Request withdrawn','Your request has been withdrawn.');window.LabsRerender();return true;
      }
      return false;
    }
  };
})();

