
(function () {
  'use strict';
  var key='resume',storage='v3_resume',memory=null;
  var defaults={name:'Aditya Doshi',programme:'MBA PGB1',email:'',phone:'',skills:['Financial Analysis','Strategy','Excel'],exp:[{role:'Business Analyst Intern',org:'',years:'2025',bullet:''},{role:'Project Associate',org:'',years:'2024',bullet:''}],education:['MBA PGB1 | FLAME University, Pune','']};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return Object.assign({},defaults,JSON.parse(localStorage.getItem(storage)||'{}'));}catch(e){return memory||JSON.parse(JSON.stringify(defaults));}}
  var state=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function score(){var fields=[state.name,state.programme,state.email,state.phone].concat(state.skills).concat(state.exp.reduce(function(a,e){return a.concat([e.role,e.org,e.years,e.bullet]);},[])).concat(state.education);var filled=fields.filter(function(x){return String(x||'').trim();}).length;return Math.round(filled/fields.length*100);}
  function field(label,path,value,placeholder){return '<label>'+label+'</label><input data-action="lab-resume-field" data-path="'+path+'" value="'+esc(value)+'" placeholder="'+esc(placeholder||'')+'">';}
  function render(){
    var pct=score(),tips=[];
    if(!state.email)tips.push('Add a professional email address.');
    if(!state.phone)tips.push('Add your contact number.');
    if(!state.skills.some(Boolean))tips.push('Include relevant skills.');
    if(state.exp.some(function(e){return !e.bullet;}))tips.push('Add achievement bullets to your experience.');
    if(!state.education.some(Boolean))tips.push('Complete your education details.');
    return '<div class="v3resume-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Resume Builder</h2></div><span class="pill">'+pct+'% complete</span></div>'+
    '<section class="ed-card"><h3>Personal details</h3>'+field('Full name','name',state.name,'Your name')+field('Programme','programme',state.programme,'MBA PGB1')+field('Email','email',state.email,'name@email.com')+field('Phone','phone',state.phone,'Phone number')+'</section>'+
    '<section class="ed-card"><h3>Skills</h3><div class="small muted">Edit your three skill chips</div>'+state.skills.map(function(x,i){return '<input data-action="lab-resume-skill" data-index="'+i+'" value="'+esc(x)+'" placeholder="Skill '+(i+1)+'">';}).join('')+'</section>'+
    '<section class="ed-card"><h3>Experience</h3>'+state.exp.map(function(e,i){return '<div class="v3resume-entry"><strong>Experience '+(i+1)+'</strong>'+field('Role','exp.'+i+'.role',e.role,'Job title')+field('Organisation','exp.'+i+'.org',e.org,'Company name')+field('Years','exp.'+i+'.years',e.years,'2024 to 2025')+'<label>Achievement bullet</label><textarea rows="2" data-action="lab-resume-bullet" data-index="'+i+'" placeholder="Describe your contribution and impact">'+esc(e.bullet)+'</textarea></div>';}).join('')+'</section>'+
    '<section class="ed-card"><h3>Education</h3>'+state.education.map(function(x,i){return '<input data-action="lab-resume-education" data-index="'+i+'" value="'+esc(x)+'" placeholder="Degree | Institution | Year">';}).join('')+'</section>'+
    '<section class="ed-card"><div class="rowline"><h3>Completeness</h3><strong>'+pct+'%</strong></div><div class="v3resume-track"><div style="width:'+pct+'%"></div></div>'+(tips.length?tips.map(function(t){return '<div class="small muted">• '+esc(t)+'</div>';}).join(''):'<div class="small">Your resume details are looking complete.</div>')+'</section>'+
    '<section class="ed-card v3resume-preview"><div class="v3resume-name">'+esc(state.name||'Your Name')+'</div><div class="v3resume-contact">'+[state.programme,state.email,state.phone].filter(Boolean).map(esc).join(' · ')+'</div><h3>PROFILE</h3><p>'+esc(state.programme)+' candidate at FLAME University.</p><h3>SKILLS</h3><p>'+state.skills.filter(Boolean).map(esc).join(' · ')+'</p><h3>EXPERIENCE</h3>'+state.exp.map(function(e){return '<div class="v3resume-preview-entry"><strong>'+esc(e.role)+'</strong><div>'+esc(e.org)+' · '+esc(e.years)+'</div><p>'+esc(e.bullet)+'</p></div>';}).join('')+'<h3>EDUCATION</h3>'+state.education.filter(Boolean).map(function(e){return '<p>'+esc(e)+'</p>';}).join('')+'</section>'+
    '<button class="btn-primary" data-action="lab-resume-copy">Copy as text</button><textarea id="v3resume-copy" rows="5" readonly aria-label="Resume text copy fallback"></textarea></div>';
  }
  function plain(){return [state.name,state.programme,state.email,state.phone,'','SKILLS',state.skills.join(', '),'','EXPERIENCE'].concat(state.exp.map(function(e){return [e.role,e.org,e.years,e.bullet].join('\n');}),['','EDUCATION'],state.education).join('\n');}
  if(!document.getElementById('v3-resume-css')){
    var s=document.createElement('style');s.id='v3-resume-css';
    s.textContent='.v3resume-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3resume-wrap h2{font-size:21px;margin:4px 0}.v3resume-wrap h3{font-size:15px;margin:8px 0}.v3resume-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:12px;display:flex;flex-direction:column;gap:12px}.v3resume-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3resume-wrap .small{font-size:14px}.v3resume-wrap .muted{color:var(--ink-secondary)}.v3resume-wrap .pill{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px}.v3resume-wrap label{font-size:14px;font-weight:600}.v3resume-wrap input,.v3resume-wrap textarea{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:8px;background:var(--bg-ivory);font:14px inherit;color:var(--ink-primary)}.v3resume-wrap textarea{resize:vertical}.v3resume-entry{display:flex;flex-direction:column;gap:10px;padding-top:12px;border-top:1px solid var(--border-soft)}.v3resume-track{height:8px;background:var(--surf-powder);border-radius:8px;overflow:hidden}.v3resume-track div{height:100%;background:var(--accent-bottle)}.v3resume-preview{background:#FFFDF8!important;border:2px solid var(--border-soft)!important;padding:22px!important;gap:8px!important}.v3resume-name{font-size:23px;font-weight:800}.v3resume-contact{font-size:14px;color:var(--ink-secondary);overflow-wrap:anywhere}.v3resume-preview h3{color:var(--accent-bottle);border-bottom:1px solid var(--border-soft);padding-bottom:5px}.v3resume-preview p{font-size:14px;line-height:1.5;margin:4px 0}.v3resume-preview-entry{margin:6px 0}.v3resume-wrap .btn-primary{min-height:44px;width:100%;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:15px;padding:12px}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Resume Builder',blurb:'Build and refine a one-page placement resume.',cat:'study',render:render,
    handleInput:function(el){
      var a=el.dataset.action,p=el.dataset.path;
      if(a==='lab-resume-field'){
        var parts=p.split('.');
        if(parts[0]==='exp')state.exp[Number(parts[1])][parts[2]]=el.value;
        else state[parts[0]]=el.value;
      }
      if(a==='lab-resume-skill')state.skills[Number(el.dataset.index)]=el.value;
      if(a==='lab-resume-bullet')state.exp[Number(el.dataset.index)].bullet=el.value;
      if(a==='lab-resume-education')state.education[Number(el.dataset.index)]=el.value;
      save();
    },
    handleAction:function(act){
      if(act==='lab-resume-copy'){
        var text=plain(),box=document.getElementById('v3resume-copy');
        if(box)box.value=text;
        if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){toast('Resume copied','Your resume text is ready to paste.');}).catch(function(){if(box){box.focus();box.select();toast('Copy ready','Select and copy the resume text below.');}});}
        else if(box){box.focus();box.select();toast('Copy ready','Select and copy the resume text below.');}
        return true;
      }
      return false;
    }
  };
  save();
})();

