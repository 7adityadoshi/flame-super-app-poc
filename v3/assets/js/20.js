
(function () {
  'use strict';
  var key='clubnews',storage='v3_clubnews',memory=null;
  var initial=[
    {id:'n1',club:'Finance Club',time:'2 hours ago',title:'Equity Research Workshop',body:'Join us for a practical session on company valuation, financial modelling and equity research. Open to all MBA students.',age:2},
    {id:'n2',club:'Dramatics',time:'5 hours ago',title:'Auditions for the Annual Production',body:'Auditions are open for acting, backstage and production roles. Bring a short performance or creative idea.',age:5},
    {id:'n3',club:'Tech Society',time:'Yesterday',title:'AI and Product Building Meetup',body:'Explore practical AI applications, product thinking and rapid prototyping with fellow technology enthusiasts.',age:24},
    {id:'n4',club:'Entrepreneurship Cell',time:'Yesterday',title:'Startup Pitch Night',body:'Present your startup idea, receive feedback from mentors and connect with aspiring founders.',age:30},
    {id:'n5',club:'Music Club',time:'2 days ago',title:'Open Mic Registrations',body:'Registrations are open for singers, instrumentalists and spoken-word performers. Limited performance slots available.',age:48},
    {id:'n6',club:'Sports Council',time:'3 days ago',title:'Inter-Hostel Sports Fixtures',body:'Check the upcoming tournament fixtures and register your hostel team with the Sports Council.',age:72}
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{following:[],read:[],saved:[],followingOnly:false,tab:'feed'};}catch(e){return memory||{following:[],read:[],saved:[],followingOnly:false,tab:'feed'};}}
  var state=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function unread(){return initial.filter(function(n){return state.read.indexOf(n.id)<0;}).length;}
  function render(){
    var clubs=initial.map(function(n){return n.club;});
    var items=state.tab==='saved'?initial.filter(function(n){return state.saved.indexOf(n.id)>=0;}):initial.filter(function(n){return !state.followingOnly||state.following.indexOf(n.club)>=0;});
    return '<div class="v3clubnews-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Club Announcements</h2></div><span class="pill">'+unread()+' unread</span></div>'+
    '<div class="v3clubnews-tabs"><button class="chip-btn '+(state.tab==='feed'?'on':'')+'" data-action="lab-clubnews-tab" data-tab="feed">Announcements</button><button class="chip-btn '+(state.tab==='saved'?'on':'')+'" data-action="lab-clubnews-tab" data-tab="saved">Saved ('+state.saved.length+')</button></div>'+
    (state.tab==='feed'?'<section class="ed-card"><h3>Follow clubs</h3><div class="v3clubnews-chips">'+clubs.map(function(c){var on=state.following.indexOf(c)>=0;return '<button class="chip-btn '+(on?'on':'')+'" data-action="lab-clubnews-follow" data-club="'+esc(c)+'">'+esc(c)+(on?' · Following':'')+'</button>';}).join('')+'</div><label class="v3clubnews-filter"><input type="checkbox" data-action="lab-clubnews-filter" '+(state.followingOnly?'checked':'')+'> Following only</label></section>':'')+
    (items.length?items.map(function(n){var read=state.read.indexOf(n.id)>=0,saved=state.saved.indexOf(n.id)>=0;return '<article class="ed-card"><div class="rowline"><span class="tag">'+esc(n.club)+'</span><span class="small muted">'+esc(n.time)+'</span></div><div class="rowline"><h3>'+esc(n.title)+'</h3>'+(read?'':'<span class="v3clubnews-dot"></span>')+'</div><p class="small">'+esc(n.body)+'</p><div class="rowline"><button class="chip-btn" data-action="lab-clubnews-read" data-id="'+n.id+'">'+(read?'Read':'Mark read')+'</button><button class="chip-btn" data-action="lab-clubnews-save" data-id="'+n.id+'">'+(saved?'Remove saved':'Save for later')+'</button></div></article>';}).join(''):'<div class="ed-card small muted">'+(state.tab==='saved'?'No saved announcements yet.':'No announcements match this filter.')+'</div>')+
    '</div>';
  }
  if(!document.getElementById('v3-clubnews-css')){
    var s=document.createElement('style');s.id='v3-clubnews-css';
    s.textContent='.v3clubnews-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3clubnews-wrap h2{font-size:21px;margin:4px 0}.v3clubnews-wrap h3{font-size:16px;margin:4px 0;line-height:1.4}.v3clubnews-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3clubnews-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3clubnews-wrap .small{font-size:14px}.v3clubnews-wrap .muted{color:var(--ink-secondary)}.v3clubnews-wrap .pill,.v3clubnews-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3clubnews-tabs,.v3clubnews-chips{display:flex;flex-wrap:wrap;gap:8px}.v3clubnews-wrap button{min-height:44px;padding:9px 12px;border-radius:10px;font-size:14px;flex-shrink:0}.v3clubnews-wrap .chip-btn{border:1px solid var(--border-soft);background:var(--bg-ivory);color:var(--ink-primary)}.v3clubnews-wrap .chip-btn.on{background:var(--accent-bottle);color:white;border-color:var(--accent-bottle)}.v3clubnews-filter{display:flex;align-items:center;gap:10px;min-height:44px;font-size:14px}.v3clubnews-filter input{width:20px;height:20px;accent-color:var(--accent-bottle)}.v3clubnews-dot{width:9px;height:9px;border-radius:50%;background:var(--accent-cobalt);flex-shrink:0}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Club Announcements',blurb:'Follow campus clubs, catch announcements and save updates.',cat:'campus',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-clubnews-filter'){state.followingOnly=el.checked;save();window.LabsRerender();}
    },
    handleAction:function(act,el){
      var id=el.dataset.id;
      if(act==='lab-clubnews-tab'){
        state.tab=el.dataset.tab;save();window.LabsRerender();return true;
      }
      if(act==='lab-clubnews-follow'){
        var c=el.dataset.club;
        if(state.following.indexOf(c)>=0)state.following=state.following.filter(function(x){return x!==c;});
        else state.following.push(c);
        save();window.LabsRerender();return true;
      }
      if(act==='lab-clubnews-read'){
        if(state.read.indexOf(id)<0)state.read.push(id);
        save();window.LabsRerender();return true;
      }
      if(act==='lab-clubnews-save'){
        if(state.saved.indexOf(id)>=0)state.saved=state.saved.filter(function(x){return x!==id;});
        else state.saved.push(id);
        save();toast(state.saved.indexOf(id)>=0?'Saved for later':'Removed from saved','Your announcement list has been updated.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

