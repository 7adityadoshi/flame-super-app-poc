
(function () {
  'use strict';
  var key='tasks',storage='v3_tasks',courses=['Finance','Marketing','Stats','Ops','General'];
  var memory=null,now=new Date();
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function day(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function shift(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return day(d);}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||[];}catch(e){return memory||[];}}
  var tasks=load();
  if(!tasks.length){tasks=[{id:'s1',title:'Financial statement analysis',course:'Finance',due:shift(-1),priority:'High',done:false},{id:'s2',title:'Marketing case study',course:'Marketing',due:shift(2),priority:'Medium',done:false},{id:'s3',title:'Regression problem set',course:'Stats',due:shift(5),priority:'High',done:false},{id:'s4',title:'Operations reading notes',course:'Ops',due:shift(12),priority:'Low',done:false}];}
  function save(){try{localStorage.setItem(storage,JSON.stringify(tasks));}catch(e){memory=tasks;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var total=tasks.length,done=tasks.filter(function(t){return t.done;}).length,pct=total?Math.round(done/total*100):0;
    var groups=[{name:'Overdue',test:function(t){return !t.done&&t.due<day(new Date());}},{name:'Due this week',test:function(t){return !t.done&&t.due>=day(new Date())&&t.due<=shift(7);}},{name:'Later',test:function(t){return !t.done&&t.due>shift(7);}}];
    var sorted=tasks.slice().sort(function(a,b){return a.due.localeCompare(b.due);});
    var ring='<svg viewBox="0 0 100 100" width="88" height="88" role="img" aria-label="'+pct+' percent complete"><circle cx="50" cy="50" r="40" fill="none" stroke="#EAF6F1" stroke-width="9"/><circle cx="50" cy="50" r="40" fill="none" stroke="#165B49" stroke-width="9" stroke-dasharray="'+(pct*2.513)+' 251.3" transform="rotate(-90 50 50)" stroke-linecap="round"/><text x="50" y="55" text-anchor="middle" font-size="20" fill="#1C1917">'+pct+'%</text></svg>';
    return '<div class="v3tasks-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY · MBA PGB1</div><h2>Assignment Tracker</h2></div><span class="pill">'+done+'/'+total+' done</span></div>'+
    '<section class="ed-card"><div class="rowline">'+ring+'<div><h3>Assignment progress</h3><div class="small muted">'+done+' completed of '+total+' assignments</div></div></div></section>'+
    '<section class="ed-card"><h3>Add assignment</h3><form data-action="lab-tasks-add"><label>Assignment title</label><input name="title" required maxlength="80" placeholder="e.g. Prepare market analysis"><label>Course</label><div class="v3tasks-courses">'+courses.map(function(c,i){return '<label class="v3tasks-choice"><input type="radio" name="course" value="'+c+'" '+(i===0?'checked':'')+'>'+c+'</label>';}).join('')+'</div><label>Due date</label><input type="date" name="due" required min="'+day(new Date())+'"><label>Priority</label><select name="priority"><option>High</option><option selected>Medium</option><option>Low</option></select><button class="btn-primary" type="submit">Add assignment</button></form></section>'+
    groups.map(function(g){var list=sorted.filter(g.test);return '<section><div class="rowline"><h3>'+g.name+'</h3><span class="small muted">'+list.length+' tasks</span></div>'+(list.length?list.map(card).join(''):'<div class="ed-card small muted">No assignments here.</div>')+'</section>';}).join('')+
    '<section><div class="rowline"><h3>Completed</h3><span class="small muted">'+done+' tasks</span></div>'+(sorted.filter(function(t){return t.done;}).map(card).join('')||'<div class="ed-card small muted">Completed assignments will appear here.</div>')+'</section></div>';
  }
  function card(t){
    var d=new Date(t.due+'T12:00:00');
    return '<article class="ed-card"><div class="rowline"><span class="tag">'+esc(t.course)+'</span><span class="v3tasks-priority '+t.priority.toLowerCase()+'">'+t.priority+'</span></div><h3>'+esc(t.title)+'</h3><div class="small muted">Due '+esc(d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}))+'</div><div class="rowline"><label class="v3tasks-done"><input type="checkbox" data-action="lab-tasks-done" data-id="'+esc(t.id)+'" '+(t.done?'checked':'')+'> Done</label><button class="chip-btn" data-action="lab-tasks-delete" data-id="'+esc(t.id)+'">Delete</button></div></article>';
  }
  if(!document.getElementById('v3-tasks-css')){
    var s=document.createElement('style');s.id='v3-tasks-css';
    s.textContent='.v3tasks-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3tasks-wrap h2{font-size:21px;margin:4px 0}.v3tasks-wrap h3{font-size:16px;margin:8px 0}.v3tasks-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3tasks-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3tasks-wrap .small{font-size:14px}.v3tasks-wrap .muted{color:var(--ink-secondary)}.v3tasks-wrap .pill,.v3tasks-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3tasks-wrap form{display:flex;flex-direction:column;gap:12px}.v3tasks-wrap input:not([type=radio]):not([type=checkbox]),.v3tasks-wrap select{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3tasks-wrap label{font-size:14px}.v3tasks-courses{display:flex;flex-wrap:wrap;gap:8px}.v3tasks-choice{display:flex;align-items:center;gap:5px;padding:8px 10px;border:1px solid var(--border-soft);border-radius:20px}.v3tasks-wrap .btn-primary{min-height:44px;background:var(--accent-bottle);color:white;border:0;border-radius:10px;padding:12px;font-size:15px}.v3tasks-wrap .chip-btn{min-height:44px;padding:8px 14px;border:1px solid var(--border-soft);border-radius:20px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary);flex-shrink:0}.v3tasks-done{display:flex;align-items:center;gap:8px;min-height:44px}.v3tasks-done input{width:20px;height:20px}.v3tasks-priority{font-size:14px;padding:5px 9px;border-radius:15px;background:var(--surf-mint);color:var(--accent-bottle)}.v3tasks-priority.high{background:var(--surf-blush);color:var(--accent-cherry)}.v3tasks-priority.medium{background:var(--surf-powder);color:var(--accent-cobalt)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Assignment Tracker',blurb:'Track deadlines, priorities and assignment progress.',cat:'study',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-tasks-done'){
        var t=tasks.find(function(x){return x.id===el.dataset.id;});
        if(t){t.done=el.checked;save();window.LabsRerender();}
      }
    },
    handleAction:function(act,el){
      if(act==='lab-tasks-delete'){
        tasks=tasks.filter(function(t){return t.id!==el.dataset.id;});save();toast('Assignment deleted','Your tracker has been updated.');window.LabsRerender();return true;
      }
      if(act==='lab-tasks-done'){
        var t=tasks.find(function(x){return x.id===el.dataset.id;});
        if(t){t.done=el.checked;save();window.LabsRerender();}return true;
      }
      if(act==='lab-tasks-add'){
        var f=new FormData(el),title=String(f.get('title')||'').trim(),course=String(f.get('course')||''),due=String(f.get('due')||''),priority=String(f.get('priority')||'');
        if(!title||courses.indexOf(course)<0||!/^\d{4}-\d{2}-\d{2}$/.test(due)||due<day(new Date())||['High','Medium','Low'].indexOf(priority)<0){toast('Check assignment details','Enter a valid title, course and due date.');return true;}
        tasks.push({id:'t-'+Date.now(),title:title,course:course,due:due,priority:priority,done:false});save();toast('Assignment added',title);window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

