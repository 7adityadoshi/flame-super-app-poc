
(function () {
  'use strict';
  var key='office',storage='v3_office',memory=null,faculty=[
    {id:'f1',name:'Dr. Meera Kulkarni',course:'Finance',office:'Academic Block, 302',slots:['10:00','10:30','11:00','14:00']},
    {id:'f2',name:'Prof. Rahul Menon',course:'Marketing',office:'Academic Block, 214',slots:['09:30','10:00','12:00','15:00']},
    {id:'f3',name:'Dr. Ananya Rao',course:'Statistics',office:'Academic Block, 318',slots:['10:00','11:30','13:00','14:30']},
    {id:'f4',name:'Prof. Vikram Shah',course:'Operations',office:'Academic Block, 205',slots:['09:00','10:30','13:30','15:00']},
    {id:'f5',name:'Dr. Nisha Desai',course:'Strategy',office:'Academic Block, 410',slots:['10:30','11:00','14:00','15:30']},
    {id:'f6',name:'Prof. Arjun Nair',course:'Economics',office:'Academic Block, 112',slots:['09:30','11:00','12:30','14:30']}
  ];
  var selected={},topics={};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function date(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function fmt(d){return new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||[];}catch(e){return memory||[];}}
  var bookings=load();
  function save(){try{localStorage.setItem(storage,JSON.stringify(bookings));}catch(e){memory=bookings;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    return '<div class="v3office-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY · MBA PGB1</div><h2>Office Hours</h2></div><span class="pill">'+bookings.length+' bookings</span></div>'+
    '<p class="small muted">Book a 30-minute consultation with your faculty. Slots are available over the next five days.</p>'+
    faculty.map(function(f){
      var day=selected[f.id]||date(0),taken=bookings.filter(function(b){return b.faculty===f.id&&b.date===day;});
      var blocked=f.slots.filter(function(s){return bookings.some(function(b){return b.faculty===f.id&&b.date===day&&b.time===s;});});
      var valid=f.slots.filter(function(s){return !bookings.some(function(b){return b.faculty===f.id&&b.date===day&&b.time===s;});});
      return '<section class="ed-card"><div class="rowline"><h3>'+esc(f.name)+'</h3><span class="tag">'+esc(f.course)+'</span></div><div class="small muted">'+esc(f.office)+'</div><label>Choose a date</label><select data-action="lab-office-date" data-faculty="'+f.id+'">'+[0,1,2,3,4].map(function(n){return '<option value="'+date(n)+'" '+(day===date(n)?'selected':'')+'>'+fmt(date(n))+'</option>';}).join('')+'</select><div class="small muted">Available 30-minute slots</div><div class="v3office-slots">'+f.slots.map(function(s){var used=blocked.indexOf(s)>=0;return '<button class="chip-btn '+(selected[f.id+'_'+day]===s?'on':'')+'" '+(used?'disabled':'')+' data-action="lab-office-slot" data-faculty="'+f.id+'" data-date="'+day+'" data-time="'+s+'">'+s+'</button>';}).join('')+'</div><div class="small muted">'+valid.length+' slots available · '+blocked.length+' taken</div><input maxlength="100" placeholder="What would you like to discuss?" data-action="lab-office-topic" data-faculty="'+f.id+'" value="'+esc(topics[f.id]||'')+'"><button class="btn-primary" data-action="lab-office-book" data-faculty="'+f.id+'">Book office hour</button></section>';
    }).join('')+
    '<section><h3>My bookings</h3>'+(bookings.length?bookings.slice().sort(function(a,b){return (a.date+a.time).localeCompare(b.date+b.time);}).map(function(b){var f=faculty.find(function(x){return x.id===b.faculty;});return '<article class="ed-card"><div class="rowline"><strong>'+esc(f?f.name:'Faculty')+'</strong><span class="pill">Confirmed</span></div><div class="small muted">'+fmt(b.date)+' · '+esc(b.time)+' · '+esc(f?f.office:'')+'</div><p>'+esc(b.topic)+'</p><div class="small muted">Reminder: 15 minutes before your appointment</div><button class="chip-btn" data-action="lab-office-cancel" data-id="'+esc(b.id)+'">Cancel booking</button></article>';}).join(''):'<div class="ed-card small muted">No bookings yet. Choose a faculty slot above to get started.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-office-css')){
    var s=document.createElement('style');s.id='v3-office-css';
    s.textContent='.v3office-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3office-wrap h2{font-size:21px;margin:4px 0}.v3office-wrap h3{font-size:16px;margin:8px 0}.v3office-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3office-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3office-wrap .small{font-size:14px}.v3office-wrap .muted{color:var(--ink-secondary)}.v3office-wrap .pill,.v3office-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);padding:6px 10px;border-radius:20px;font-size:14px;white-space:nowrap}.v3office-wrap select,.v3office-wrap input{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3office-slots{display:flex;flex-wrap:wrap;gap:8px}.v3office-wrap .chip-btn{min-height:44px;padding:8px 12px;border:1px solid var(--border-soft);border-radius:20px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px;flex-shrink:0}.v3office-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3office-wrap button:disabled{opacity:.4}.v3office-wrap .btn-primary{min-height:44px;padding:12px;background:var(--accent-bottle);color:white;border:0;border-radius:10px;font-size:15px;width:100%}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Office Hours',blurb:'Book one-to-one faculty consultations and manage appointments.',cat:'study',render:render,
    handleInput:function(el){
      if(el.dataset.action==='lab-office-topic'){topics[el.dataset.faculty]=el.value;}
    },
    handleAction:function(act,el){
      var id=el.dataset.faculty;
      if(act==='lab-office-date'){selected[id]=el.value;window.LabsRerender();return true;}
      if(act==='lab-office-slot'){selected[id+'_'+el.dataset.date]=el.dataset.time;window.LabsRerender();return true;}
      if(act==='lab-office-book'){
        var f=faculty.find(function(x){return x.id===id;}),day=selected[id]||date(0),slot=selected[id+'_'+day],topic=(topics[id]||'').trim();
        if(!slot){toast('Choose a time','Select an available 30-minute slot first.');return true;}
        if(!topic){toast('Add a discussion topic','Briefly describe what you want to discuss.');return true;}
        if(bookings.some(function(b){return b.faculty===id&&b.date===day;})){toast('Booking limit reached','One booking per faculty per day is allowed.');return true;}
        if(bookings.some(function(b){return b.faculty===id&&b.date===day&&b.time===slot;})){toast('Slot unavailable','Please select another time.');return true;}
        bookings.push({id:'b-'+Date.now(),faculty:id,date:day,time:slot,topic:topic});
        save();delete topics[id];delete selected[id+'_'+day];toast('Office hour booked',f.name+' · Reminder 15 minutes before.');window.LabsRerender();return true;
      }
      if(act==='lab-office-cancel'){
        bookings=bookings.filter(function(b){return b.id!==el.dataset.id;});
        save();toast('Booking cancelled','Your appointment has been removed.');window.LabsRerender();return true;
      }
      return false;
    }
  };
})();

