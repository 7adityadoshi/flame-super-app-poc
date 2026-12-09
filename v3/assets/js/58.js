
(function () {
  'use strict';
  var key='studygrp',storage='v3_studygrp',courses=['Finance','Marketing','Stats','Ops','General'],memory=null;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function day(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{groups:[],joined:[]};}catch(e){return memory||{groups:[],joined:[]};}}
  var state=load();
  var samples=[
    {id:'g1',course:'Finance',topic:'Valuation and DCF',day:0,time:'10:00 AM',place:'Library, Level 2',seats:3,total:6,owner:'Aditya'},
    {id:'g2',course:'Marketing',topic:'Consumer Behaviour',day:0,time:'02:00 PM',place:'Academic Block, Room 204',seats:2,total:5,owner:'Ishita'},
    {id:'g3',course:'Stats',topic:'Regression Practice',day:0,time:'04:00 PM',place:'Learning Commons',seats:4,total:6,owner:'Kabir'},
    {id:'g4',course:'Ops',topic:'Supply Chain Cases',day:1,time:'09:00 AM',place:'Academic Block, Room 105',seats:3,total:5,owner:'Neha'},
    {id:'g5',course:'Finance',topic:'Portfolio Theory',day:1,time:'01:00 PM',place:'Library, Group Room 1',seats:2,total:4,owner:'Riya'},
    {id:'g6',course:'General',topic:'Case Interview Prep',day:1,time:'05:00 PM',place:'Student Plaza',seats:5,total:8,owner:'Dev'}
  ];
  if(!state.initialized){state.groups=samples;state.joined=[];state.initialized=true;}
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function mine(){return state.groups.filter(function(g){return state.joined.indexOf(g.id)>=0;});}
  function card(g,isMine){
    return '<article class="ed-card"><div class="rowline"><span class="tag">'+esc(g.course)+'</span><span class="pill">'+g.seats+' seats left</span></div><h3>'+esc(g.topic)+'</h3><div class="small muted">'+day(g.day)+' · '+esc(g.time)+'</div><div class="small muted">'+esc(g.place)+'</div><div class="small muted">Organiser: '+esc(g.owner)+'</div><button class="'+(isMine?'btn-secondary':'btn-primary')+'" data-action="lab-studygrp-'+(isMine?'leave':'join')+'" data-id="'+esc(g.id)+'">'+(isMine?'Leave group':'Join group')+'</button>'+(isMine?'<button class="chip-btn" data-action="lab-studygrp-copy" data-id="'+esc(g.id)+'">Copy invite text</button>':'')+'</article>';
  }
  function render(){
    var available=state.groups.filter(function(g){return g.seats>0&&state.joined.indexOf(g.id)<0;});
    return '<div class="v3studygrp-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY · MBA PGB1</div><h2>Study Group Finder</h2></div><span class="pill">'+mine().length+' joined</span></div>'+
    '<div class="v3studygrp-tabs"><button class="chip-btn on" data-action="lab-studygrp-tab" data-tab="discover">Discover</button><button class="chip-btn" data-action="lab-studygrp-tab" data-tab="mine">My groups ('+mine().length+')</button></div>'+
    '<div id="v3studygrp-discover">'+available.map(function(g){return card(g,false);}).join('')+(available.length?'':'<div class="ed-card">No open groups currently. Create one to get started.</div>')+'</div>'+
    '<div id="v3studygrp-mine" hidden>'+mine().map(function(g){return card(g,true);}).join('')+(mine().length?'':'<div class="ed-card">You have not joined any groups yet.</div>')+'</div>'+
    '<section class="ed-card"><h3>Create a study group</h3><form data-action="lab-studygrp-create"><label>Course</label><div class="v3studygrp-courses">'+courses.map(function(c,i){return '<label class="v3studygrp-choice"><input type="radio" name="course" value="'+c+'" '+(i===0?'checked':'')+'>'+c+'</label>';}).join('')+'</div><label>Topic</label><input name="topic" required maxlength="65" placeholder="e.g. Corporate finance revision"><label>Time</label><select name="day"><option value="0">Today</option><option value="1">Tomorrow</option></select><input name="time" type="time" required><label>Meeting place</label><input name="place" maxlength="70" required placeholder="e.g. Library, Group Room 2"><label>Group size (2 to 8)</label><select name="seats">'+[2,3,4,5,6,7,8].map(function(n){return '<option value="'+n+'" '+(n===5?'selected':'')+'>'+n+' people</option>';}).join('')+'</select><button class="btn-primary" type="submit">Create group</button></form></section><textarea id="v3studygrp-copy" class="v3studygrp-copy" readonly aria-label="Group invite text" hidden></textarea></div>';
  }
  if(!document.getElementById('v3-studygrp-css')){
    var s=document.createElement('style');s.id='v3-studygrp-css';
    s.textContent='.v3studygrp-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3studygrp-wrap h2{font-size:21px;margin:4px 0}.v3studygrp-wrap h3{font-size:16px;margin:8px 0}.v3studygrp-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3studygrp-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3studygrp-wrap .small{font-size:14px}.v3studygrp-wrap .muted{color:var(--ink-secondary)}.v3studygrp-wrap .pill,.v3studygrp-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3studygrp-tabs,.v3studygrp-courses{display:flex;gap:8px;flex-wrap:wrap}.v3studygrp-wrap .chip-btn{min-height:44px;padding:8px 14px;border:1px solid var(--border-soft);border-radius:22px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3studygrp-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3studygrp-wrap button{flex-shrink:0;white-space:nowrap}.v3studygrp-wrap .btn-primary,.v3studygrp-wrap .btn-secondary{width:100%;min-height:44px;padding:12px;border:0;border-radius:10px;font-size:15px}.v3studygrp-wrap .btn-primary{background:var(--accent-bottle);color:white}.v3studygrp-wrap .btn-secondary{background:var(--surf-mint);color:var(--accent-bottle)}.v3studygrp-wrap form{display:flex;flex-direction:column;gap:12px}.v3studygrp-wrap input:not([type=radio]),.v3studygrp-wrap select{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3studygrp-choice{display:flex;align-items:center;gap:5px;min-height:44px;padding:4px 8px;border:1px solid var(--border-soft);border-radius:20px;font-size:14px}.v3studygrp-copy{width:100%;min-height:60px;font-size:14px}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Study Group Finder',blurb:'Find classmates and organise focused study sessions.',cat:'study',render:render,
    handleAction:function(act,el){
      var id=el.dataset.id,g=state.groups.find(function(x){return x.id===id;});
      if(act==='lab-studygrp-tab'){
        var discover=document.getElementById('v3studygrp-discover'),my=document.getElementById('v3studygrp-mine');
        if(discover)discover.hidden=el.dataset.tab!=='discover';
        if(my)my.hidden=el.dataset.tab!=='mine';
        return true;
      }
      if(act==='lab-studygrp-join'){
        if(!g||g.seats<1)return true;
        if(state.joined.indexOf(id)<0){state.joined.push(id);g.seats--;save();toast('Joined group',g.topic);}
        window.LabsRerender();return true;
      }
      if(act==='lab-studygrp-leave'){
        if(g){state.joined=state.joined.filter(function(x){return x!==id;});g.seats=Math.min(g.total,g.seats+1);save();toast('Left group',g.topic);}
        window.LabsRerender();return true;
      }
      if(act==='lab-studygrp-copy'){
        if(!g)return true;
        var invite='Join my FLAME study group: '+g.topic+' ('+g.course+'). '+day(g.day)+' at '+g.time+', '+g.place+'.';
        var field=document.getElementById('v3studygrp-copy');
        if(navigator.clipboard&&navigator.clipboard.writeText){
          navigator.clipboard.writeText(invite).then(function(){toast('Invite copied','Share it with your classmates.');}).catch(function(){if(field){field.hidden=false;field.value=invite;field.select();toast('Invite ready','Copy the text from the field.');}});
        }else if(field){field.hidden=false;field.value=invite;field.select();toast('Invite ready','Copy the text from the field.');}
        return true;
      }
      if(act==='lab-studygrp-create'){
        var f=new FormData(el),course=String(f.get('course')||''),topic=String(f.get('topic')||'').trim(),time=String(f.get('time')||''),place=String(f.get('place')||'').trim(),seats=Number(f.get('seats')),d=Number(f.get('day'));
        if(courses.indexOf(course)<0||!topic||!place||!/^\d{2}:\d{2}$/.test(time)||seats<2||seats>8||(d!==0&&d!==1)){toast('Check group details','Complete all fields with valid values.');return true;}
        var group={id:'custom-'+Date.now(),course:course,topic:topic,day:d,time:new Date('2000-01-01T'+time).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}),place:place,seats:seats,total:seats,owner:'Aditya'};
        state.groups.push(group);save();toast('Group created',topic+' is now open to join.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

