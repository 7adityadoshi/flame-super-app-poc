
(function () {
  'use strict';
  var key='bookshelf',storage='v3_bookshelf',memory=null;
  var statuses=['Want to read','Reading','Finished'];
  var suggestions=[
    ['The Psychology of Money','Morgan Housel'],
    ['The Lean Startup','Eric Ries'],
    ['Good to Great','Jim Collins'],
    ['Thinking, Fast and Slow','Daniel Kahneman'],
    ['The Personal MBA','Josh Kaufman']
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(storage)||'null')||{books:[],filter:'All',goal:12};}catch(e){return memory||{books:[],filter:'All',goal:12};}}
  var state=load(),draft={title:'',author:'',pages:100};
  function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch(e){memory=state;}}
  function toast(a,b){if(typeof window.showToast==='function')window.showToast(a,b);}
  function render(){
    var finished=state.books.filter(function(b){return b.status==='Finished';}).length;
    var books=state.books.filter(function(b){return state.filter==='All'||b.status===state.filter;});
    return '<div class="v3bookshelf-wrap"><div class="rowline"><div><div class="small muted">FLAME UNIVERSITY</div><h2>Reading List</h2></div><span class="pill">'+state.books.length+' books</span></div>'+
    '<section class="ed-card v3bookshelf-goal"><div class="rowline"><strong>Yearly reading goal</strong><strong>'+finished+'/'+state.goal+'</strong></div><div class="v3bookshelf-track"><div style="width:'+Math.min(100,finished/state.goal*100)+'%"></div></div><div class="small muted">'+Math.max(0,state.goal-finished)+' books to reach your goal</div></section>'+
    '<section class="ed-card"><h3>Add a book</h3><label>Book title</label><input data-action="lab-bookshelf-title" value="'+esc(draft.title)+'" placeholder="Enter book title"><label>Author</label><input data-action="lab-bookshelf-author" value="'+esc(draft.author)+'" placeholder="Author name"><label>Total pages</label><input type="number" min="1" max="10000" data-action="lab-bookshelf-pages" value="'+esc(draft.pages)+'"><button class="btn-primary" data-action="lab-bookshelf-add">Add to reading list</button></section>'+
    '<section><h3>Suggested MBA reads</h3>'+suggestions.map(function(s,i){var added=state.books.some(function(b){return b.title===s[0];});return '<div class="ed-card"><div><strong>'+esc(s[0])+'</strong><div class="small muted">'+esc(s[1])+'</div></div><button class="chip-btn" data-action="lab-bookshelf-suggest" data-index="'+i+'" '+(added?'disabled':'')+'>'+(added?'Added':'Add')+'</button></div>';}).join('')+'</section>'+
    '<section><h3>My books</h3><div class="v3bookshelf-chips">'+['All'].concat(statuses).map(function(f){return '<button class="chip-btn '+(state.filter===f?'on':'')+'" data-action="lab-bookshelf-filter" data-filter="'+f+'">'+f+'</button>';}).join('')+'</div>'+
    (books.length?books.map(function(b){var pct=Math.min(100,Math.round(b.pagesRead/b.pages*100));return '<article class="ed-card"><strong>'+esc(b.title)+'</strong><div class="small muted">'+esc(b.author)+'</div><label>Status</label><select data-action="lab-bookshelf-status" data-id="'+esc(b.id)+'">'+statuses.map(function(x){return '<option '+(b.status===x?'selected':'')+'>'+x+'</option>';}).join('')+'</select>'+(b.status!=='Want to read'?'<div class="rowline"><label>Pages read</label><span class="small">'+b.pagesRead+'/'+b.pages+'</span></div><input type="range" min="0" max="'+b.pages+'" value="'+b.pagesRead+'" data-action="lab-bookshelf-progress" data-id="'+esc(b.id)+'"><div class="v3bookshelf-track"><div style="width:'+pct+'%"></div></div><div class="small muted">'+pct+'% completed</div>':'')+(b.status==='Finished'?'<label>Rating</label><div class="v3bookshelf-stars">'+[1,2,3,4,5].map(function(n){return '<button data-action="lab-bookshelf-rate" data-id="'+esc(b.id)+'" data-rating="'+n+'">'+(n<=(b.rating||0)?'★':'☆')+'</button>';}).join('')+'</div>':'')+'<button class="chip-btn" data-action="lab-bookshelf-delete" data-id="'+esc(b.id)+'">Delete book</button></article>';}).join(''):'<div class="ed-card small muted">No books in this category yet.</div>')+'</section></div>';
  }
  if(!document.getElementById('v3-bookshelf-css')){
    var s=document.createElement('style');s.id='v3-bookshelf-css';
    s.textContent='.v3bookshelf-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3bookshelf-wrap h2{font-size:21px;margin:4px 0}.v3bookshelf-wrap h3{font-size:16px;margin:5px 0}.v3bookshelf-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;display:flex;flex-direction:column;gap:12px}.v3bookshelf-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3bookshelf-wrap .small{font-size:14px}.v3bookshelf-wrap .muted{color:var(--ink-secondary)}.v3bookshelf-wrap .pill{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px}.v3bookshelf-goal{background:var(--surf-mint)!important}.v3bookshelf-track{height:9px;background:var(--surf-powder);border-radius:10px;overflow:hidden}.v3bookshelf-track div{height:100%;background:var(--accent-bottle)}.v3bookshelf-wrap label{font-size:14px;font-weight:600}.v3bookshelf-wrap input:not([type=range]),.v3bookshelf-wrap select{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3bookshelf-wrap input[type=range]{width:100%;min-height:32px;accent-color:var(--accent-bottle)}.v3bookshelf-chips{display:flex;gap:8px;flex-wrap:wrap}.v3bookshelf-wrap .chip-btn{min-height:44px;padding:9px 12px;border:1px solid var(--border-soft);border-radius:10px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3bookshelf-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3bookshelf-wrap .btn-primary{min-height:44px;padding:11px;border:0;border-radius:10px;background:var(--accent-bottle);color:white;font-size:14px}.v3bookshelf-wrap button:disabled{opacity:.5}.v3bookshelf-stars{display:flex;gap:8px}.v3bookshelf-stars button{min-width:44px;min-height:44px;border:0;background:transparent;color:var(--accent-bottle);font-size:25px}';
    document.head.appendChild(s);
  }
  window.LabsParts=window.LabsParts||{};
  window.LabsParts[key]={
    title:'Reading List',blurb:'Track your MBA reading progress and yearly book goal.',cat:'study',render:render,
    handleInput:function(el){
      var a=el.dataset.action;
      if(a==='lab-bookshelf-title')draft.title=el.value;
      if(a==='lab-bookshelf-author')draft.author=el.value;
      if(a==='lab-bookshelf-pages')draft.pages=el.value;
      if(a==='lab-bookshelf-progress'){
        var b=state.books.find(function(x){return x.id===el.dataset.id;});
        if(b){b.pagesRead=Math.min(b.pages,Math.max(0,Number(el.value)));save();var card=el.closest('.ed-card');if(card){var count=card.querySelector('.rowline .small');if(count)count.textContent=b.pagesRead+'/'+b.pages;} }
      }
    },
    handleAction:function(act,el){
      var id=el.dataset.id,b=state.books.find(function(x){return x.id===id;});
      if(act==='lab-bookshelf-add'||act==='lab-bookshelf-suggest'){
        var title=draft.title.trim(),author=draft.author.trim(),pages=Number(draft.pages);
        if(act==='lab-bookshelf-suggest'){var s=suggestions[Number(el.dataset.index)];if(!s)return true;title=s[0];author=s[1];pages=250;}
        if(!title||!author||!Number.isInteger(pages)||pages<1||pages>10000){toast('Check book details','Enter a title, author and valid page count.');return true;}
        state.books.unshift({id:'bk'+Date.now(),title:title,author:author,pages:pages,pagesRead:0,status:'Want to read',rating:0});draft={title:'',author:'',pages:100};save();toast('Book added','Your reading list is updated.');window.LabsRerender();return true;
      }
      if(act==='lab-bookshelf-filter'){state.filter=el.dataset.filter;save();window.LabsRerender();return true;}
      if(act==='lab-bookshelf-status'&&b){b.status=el.value;if(b.status==='Finished')b.pagesRead=b.pages;save();window.LabsRerender();return true;}
      if(act==='lab-bookshelf-rate'&&b){b.rating=Number(el.dataset.rating);save();window.LabsRerender();return true;}
      if(act==='lab-bookshelf-delete'){state.books=state.books.filter(function(x){return x.id!==id;});save();toast('Book removed','Your reading list is updated.');window.LabsRerender();return true;}
      return false;
    }
  };
  save();
})();

