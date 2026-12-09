
(function () {
  'use strict';
  var key='bills',storage='v3_bills',memory=null;
  var types=['Mobile recharge','Subscriptions','Hostel mess advance','Club dues'];
  var seed=[['Mobile recharge',299,5,'Monthly'],['Subscriptions',499,3,'Monthly'],['Hostel mess advance',4500,8,'Monthly'],['Club dues',500,12,'Quarterly']];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function dateAdd(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toLocaleDateString('en-CA');}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{items:seed.map(function(x,i){return {id:'b'+i,name:x[0],amount:x[1],due:dateAdd(new Date().toLocaleDateString('en-CA'),x[2]),frequency:x[3],paid:0};}),history:[]};}catch(e){return memory||{items:[],history:[]};}}
  var state=load(),draft={name:types[0],amount:'',due:dateAdd(new Date().toLocaleDateString('en-CA'),7),frequency:'Monthly'};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function days(d){return Math.ceil((new Date(d+'T23:59:59')-Date.now())/86400000);}
  function money(n){return '₹'+Math.round(Number(n)).toLocaleString('en-IN');}
  function monthly(){return state.items.reduce(function(t,x){return t+Number(x.amount)*(x.frequency==='Weekly'?4.33:x.frequency==='Quarterly'?1/3:x.frequency==='Yearly'?1/12:1);},0);}
  function render(){
    var sorted=state.items.slice().sort(function(a,b){return a.due.localeCompare(b.due);});
    var soon=sorted.filter(function(x){return days(x.due)>=0&&days(x.due)<=7;});
    return '<div class="v3bills-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Bills and Reminders</h2></div><span class="pill">'+state.items.length+' bills</span></div>'+
    '<section class="ed-card v3bills-total"><div class="small muted">ESTIMATED MONTHLY TOTAL</div><strong>'+money(monthly())+'</strong><div class="small muted">Based on recurring payment frequency</div></section>'+
    '<section class="ed-card"><div class="rowline"><h3>Due soon</h3><span class="pill">'+soon.length+' upcoming</span></div>'+(soon.length?soon.map(function(x){return '<div class="rowline"><div><strong>'+esc(x.name)+'</strong><div class="small muted">'+esc(x.due)+' · '+(days(x.due)===0?'Due today':'Due in '+days(x.due)+' days')+'</div></div><strong>'+money(x.amount)+'</strong></div>';}).join(''):'<div class="small muted">No bills due in the next 7 days.</div>')+'</section>'+
    '<section class="ed-card"><h3>Add recurring bill</h3><label>Bill type</label><select data-action="lab-bills-name">'+types.map(function(t){return '<option '+(draft.name===t?'selected':'')+'>'+esc(t)+'</option>';}).join('')+'</select><label>Amount (₹)</label><input type="number" min="1" step="1" data-action="lab-bills-amount" value="'+esc(draft.amount)+'" placeholder="Enter amount"><label>Next due date</label><input type="date" data-action="lab-bills-due" value="'+esc(draft.due)+'"><label>Frequency</label><select data-action="lab-bills-frequency">'+['Weekly','Monthly','Quarterly','Yearly'].map(function(f){return '<option '+(draft.frequency===f?'selected':'')+'>'+f+'</option>';}).join('')+'</select><button class="btn-primary" data-action="lab-bills-add">Add bill</button></section>'+
    '<section><h3>All recurring bills</h3>'+(sorted.length?sorted.map(function(x){return '<article class="ed-card"><div class="rowline"><div><strong>'+esc(x.name)+'</strong><div class="small muted">'+esc(x.frequency)+' · Due '+esc(x.due)+'</div></div><strong>'+money(x.amount)+'</strong></div><div class="rowline"><button class="btn-primary" data-action="lab-bills-paid" data-id="'+esc(x.id)+'">Mark paid</button><button class="chip-btn" data-action="lab-bills-delete" data-id="'+esc(x.id)+'">Delete</button></div></article>';}).join(''):'<div class="ed-card small muted">No bills added yet.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-bills-css')){
    var s=document.createElement('style');s.id='v3-bills-css';
    s.textContent='.v3bills-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3bills-wrap h2{font-size:21px;margin:4px 0}.v3bills-wrap h3{font-size:16px;margin:5px 0}.v3bills-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3bills-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3bills-wrap .small{font-size:14px}.v3bills-wrap .muted{color:var(--ink-secondary)}.v3bills-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3bills-total{background:var(--surf-mint)!important}.v3bills-total strong{font-size:30px;color:var(--accent-bottle)}.v3bills-wrap label{font-size:14px;font-weight:600}.v3bills-wrap input,.v3bills-wrap select{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3bills-wrap .btn-primary,.v3bills-wrap .chip-btn{min-height:44px;padding:10px 12px;border-radius:10px;font-size:14px;flex-shrink:0}.v3bills-wrap .btn-primary{border:0;background:var(--accent-bottle);color:white}.v3bills-wrap .chip-btn{border:1px solid var(--border-soft);background:var(--bg-ivory);color:var(--ink-primary)}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Bills and Reminders',blurb:'Track recurring payments and upcoming due dates.',cat:'money',render:render,
    handleInput:function(el){
      var a=el.dataset.action;
      if(a==='lab-bills-name')draft.name=el.value;
      if(a==='lab-bills-amount')draft.amount=el.value;
      if(a==='lab-bills-due')draft.due=el.value;
      if(a==='lab-bills-frequency')draft.frequency=el.value;
    },
    handleAction:function(act,el){
      var id=el.dataset.id;
      if(act==='lab-bills-add'){
        var amount=Number(draft.amount);
        if(!Number.isFinite(amount)||amount<=0||!draft.due){toast('Check bill details','Enter a valid amount and due date.');return true;}
        state.items.push({id:'b'+Date.now(),name:draft.name,amount:amount,due:draft.due,frequency:draft.frequency,paid:0});
        draft.amount='';save();toast('Bill added','Your recurring reminder is saved.');window.LabsRerender();return true;
      }
      if(act==='lab-bills-paid'){
        var x=state.items.find(function(v){return v.id===id;});
        if(!x)return true;
        state.history.unshift({name:x.name,amount:x.amount,date:new Date().toLocaleDateString('en-IN')});
        var step={Weekly:7,Monthly:1,Quarterly:3,Yearly:12}[x.frequency];
        if(step===7)x.due=dateAdd(x.due,7);
        else{var d=new Date(x.due+'T12:00:00');d.setMonth(d.getMonth()+step);x.due=d.toLocaleDateString('en-CA');}
        x.paid++;save();toast('Payment marked paid',x.name+' due date updated.');window.LabsRerender();return true;
      }
      if(act==='lab-bills-delete'){
        state.items=state.items.filter(function(x){return x.id!==id;});save();toast('Bill deleted','Reminder removed.');window.LabsRerender();return true;
      }
      return false;
    }
  };
  save();
})();

