
/* UX POLISH item 10: searchable All Services hub */
(function(){
  document.addEventListener('input', function(e){
    var t = e.target;
    if(!t || !t.dataset || !t.dataset.serviceSearch) return;
    var v = t.value, s = t.selectionStart;
    try { store.ui.serviceQuery = v; saveStore(); } catch(err){}
    try { commitRender(); } catch(err){}
    var tries = 0;
    var refocus = function(){
      var el = document.getElementById('serviceSearch');
      if(el){ if(document.activeElement !== el) el.focus(); try { el.setSelectionRange(s, s); } catch(err){} return; }
      if(++tries < 12) requestAnimationFrame(refocus);
    };
    requestAnimationFrame(refocus);
  });
})();
