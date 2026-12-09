
(function () {
  'use strict';

  var key = 'notes', prefix = 'v3notes-', storageKey = 'v3_notes';
  var courses = ['Finance', 'Marketing', 'Stats', 'Ops', 'General'];
  var active = 'All', search = '', expanded = null, memory = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function load() {
    try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
    catch(e) { return memory || []; }
  }

  var notes = load();

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(notes)); }
    catch(e) { memory = notes; }
  }

  function toast(a,b) {
    if (typeof window.showToast === 'function') window.showToast(a,b);
  }

  function wordCount(s) {
    var t = s.trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function render() {
    var filtered = notes.filter(function(n) {
      return (active === 'All' || n.course === active) &&
        (n.title + ' ' + n.body + ' ' + n.course).toLowerCase().indexOf(search.toLowerCase()) !== -1;
    }).sort(function(a,b) {
      return Number(b.pinned)-Number(a.pinned) || b.created-a.created;
    });

    return '<div class="v3notes-wrap">' +
      '<div class="rowline"><div><div class="small muted">FLAME UNIVERSITY · MBA PGB1</div><h2>Class Notes</h2></div><span class="pill">' + notes.length + ' saved</span></div>' +
      '<input class="v3notes-search" type="search" placeholder="Search your notes..." value="' + esc(search) + '" data-action="lab-notes-search">' +
      '<div class="v3notes-chips">' + ['All'].concat(courses).map(function(c) {
        return '<button class="chip-btn ' + (active===c?'on':'') + '" data-action="lab-notes-filter" data-course="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div>' +
      '<section class="ed-card"><h3>Add a note</h3><form data-action="lab-notes-add">' +
      '<label>Note title</label><input name="title" maxlength="70" required placeholder="e.g. Time value of money">' +
      '<label>Course</label><select name="course">' + courses.map(function(c) {
        return '<option value="' + c + '">' + c + '</option>';
      }).join('') + '</select>' +
      '<label>Note content</label><textarea name="body" maxlength="400" required placeholder="Write your key concepts, reminders or takeaways..."></textarea>' +
      '<div class="rowline"><span class="small muted">Maximum 400 characters</span><span class="small muted" id="v3notes-count">0 / 400</span></div>' +
      '<button class="btn-primary" type="submit">Save note</button></form></section>' +
      '<div class="rowline"><h3>Your notes</h3><span class="small muted">' + filtered.length + ' results</span></div>' +
      (filtered.length ? filtered.map(function(n) {
        var open = expanded === n.id;
        return '<article class="ed-card"><div class="rowline"><span class="tag">' + esc(n.course) + '</span>' +
        '<span class="small muted">' + (n.pinned?'Pinned':'Saved') + '</span></div>' +
        '<button class="v3notes-expand" data-action="lab-notes-expand" data-id="' + esc(n.id) + '">' +
        '<span><strong>' + esc(n.title) + '</strong><span class="small muted">' + wordCount(n.body) + ' words · ' + new Date(n.created).toLocaleDateString('en-IN') + '</span></span>' +
        '<span>' + (open?'Collapse':'Expand') + '</span></button>' +
        (open?'<p class="v3notes-body">' + esc(n.body).replace(/\n/g,'<br>') + '</p>':'') +
        '<div class="v3notes-actions"><button class="chip-btn" data-action="lab-notes-pin" data-id="' + esc(n.id) + '">' + (n.pinned?'Unpin':'Pin note') + '</button>' +
        '<button class="chip-btn" data-action="lab-notes-delete" data-id="' + esc(n.id) + '">Delete</button></div></article>';
      }).join('') : '<section class="ed-card"><p class="muted">No notes found. Add a note or change your search and course filter.</p></section>') +
      '</div>';
  }

  if (!document.getElementById('v3-notes-css')) {
    var style = document.createElement('style');
    style.id = 'v3-notes-css';
    style.textContent = '.v3notes-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3notes-wrap h2{font-size:21px;margin:4px 0}.v3notes-wrap h3{font-size:16px;margin:8px 0}.v3notes-wrap .ed-card{padding:16px;background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px}.v3notes-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3notes-wrap .small{font-size:14px}.v3notes-wrap .muted{color:var(--ink-secondary)}.v3notes-wrap input,.v3notes-wrap select,.v3notes-wrap textarea{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);color:var(--ink-primary);font-size:14px}.v3notes-wrap textarea{min-height:110px;resize:vertical}.v3notes-wrap form{display:flex;flex-direction:column;gap:12px}.v3notes-wrap label{font-size:14px}.v3notes-chips{display:flex;gap:8px;overflow-x:auto}.v3notes-wrap .chip-btn{min-height:44px;padding:8px 14px;white-space:nowrap;flex-shrink:0;border-radius:22px;border:1px solid var(--border-soft);background:var(--bg-ivory);color:var(--ink-primary);font-size:14px}.v3notes-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3notes-wrap .pill,.v3notes-wrap .tag{background:var(--surf-mint);color:var(--accent-bottle);border-radius:20px;padding:6px 10px;font-size:14px}.v3notes-wrap .btn-primary{min-height:44px;background:var(--accent-bottle);color:white;border:0;border-radius:10px;padding:12px;font-size:15px}.v3notes-expand{width:100%;min-height:52px;padding:12px 0;display:flex;justify-content:space-between;align-items:center;gap:12px;text-align:left;border:0;background:transparent;color:var(--ink-primary);font-size:14px}.v3notes-expand span:first-child{display:flex;flex-direction:column;gap:6px;min-width:0}.v3notes-expand span:last-child{white-space:nowrap;color:var(--accent-bottle)}.v3notes-body{font-size:14px;line-height:1.65;overflow-wrap:anywhere;white-space:normal}.v3notes-actions{display:flex;gap:12px;flex-wrap:wrap}.v3notes-actions button{flex:0 0 auto}';
    document.head.appendChild(style);
  }

  window.LabsParts = window.LabsParts || {};
  window.LabsParts[key] = {
    title:'Class Notes',
    blurb:'Capture, organise and revisit your class notes.',
    cat:'study',
    render:render,
    handleInput:function(el) {
      if (el.dataset.action === 'lab-notes-search') {
        search = el.value;
        window.LabsRerender();
      }
      if (el.name === 'body') {
        var count = document.getElementById('v3notes-count');
        if (count) count.textContent = el.value.length + ' / 400';
      }
    },
    handleAction:function(act,el) {
      if (act === 'lab-notes-filter') {
        active = el.dataset.course;
        window.LabsRerender();
        return true;
      }
      if (act === 'lab-notes-expand') {
        expanded = expanded === el.dataset.id ? null : el.dataset.id;
        window.LabsRerender();
        return true;
      }
      if (act === 'lab-notes-pin') {
        var pin = notes.find(function(n) { return n.id === el.dataset.id; });
        if (pin) {
          pin.pinned = !pin.pinned;
          save();
          toast(pin.pinned?'Note pinned':'Note unpinned',pin.title);
          window.LabsRerender();
        }
        return true;
      }
      if (act === 'lab-notes-delete') {
        var note = notes.find(function(n) { return n.id === el.dataset.id; });
        notes = notes.filter(function(n) { return n.id !== el.dataset.id; });
        save();
        expanded = null;
        toast('Note deleted',note ? note.title : 'Your notes are updated.');
        window.LabsRerender();
        return true;
      }
      if (act === 'lab-notes-add') {
        var data = new FormData(el);
        var title = String(data.get('title') || '').trim();
        var body = String(data.get('body') || '').trim();
        var course = String(data.get('course') || '');
        if (!title || !body || body.length > 400 || courses.indexOf(course) < 0) {
          toast('Check your note','Add a title and content within 400 characters.');
          return true;
        }
        notes.push({id:String(Date.now())+'-'+Math.random().toString(36).slice(2,7),title:title,course:course,body:body,created:Date.now(),pinned:false});
        save();
        active = 'All';
        search = '';
        expanded = null;
        toast('Note saved',title);
        window.LabsRerender();
        return true;
      }
      return false;
    }
  };
})();

