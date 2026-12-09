
(function () {
  'use strict';

  var key = 'timetable';
  var prefix = 'v3timetable-';
  var storageKey = 'v3_' + key;
  var memory = null;
  var today = new Date();
  var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var dayIndex = (today.getDay() + 6) % 7;
  var selected = dayIndex < 6 ? dayIndex : 0;
  var uid = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function load() {
    try {
      var raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return memory || []; }
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(slots)); }
    catch (e) { memory = slots; }
  }

  function minutes(t) {
    var p = t.split(':');
    return Number(p[0]) * 60 + Number(p[1]);
  }

  function time(t) {
    var n = minutes(t), h = Math.floor(n / 60);
    return (h % 12 || 12) + ':' + String(n % 60).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM');
  }

  var samples = [
    [['09:00','10:15','Managerial Economics','Academic Block 2','Dr. Meera Shah'],['10:45','12:00','Marketing Management','AB 204','Prof. Arvind Rao'],['13:00','14:15','Business Analytics','AB 301','Dr. Nisha Kulkarni'],['14:45','16:00','Organisational Behaviour','AB 105','Prof. K. Menon']],
    [['09:00','10:15','Financial Accounting','AB 201','Prof. R. Iyer'],['10:45','12:00','Marketing Management','AB 204','Prof. Arvind Rao'],['13:00','14:15','Business Communication','AB 102','Dr. P. Desai'],['14:45','16:00','Business Analytics','AB 301','Dr. Nisha Kulkarni']],
    [['09:00','10:15','Managerial Economics','AB 202','Dr. Meera Shah'],['10:45','12:00','Financial Accounting','AB 201','Prof. R. Iyer'],['13:00','14:15','Organisational Behaviour','AB 105','Prof. K. Menon'],['14:45','16:00','Strategy Foundations','AB 303','Dr. S. Kapoor']],
    [['09:00','10:15','Business Analytics','AB 301','Dr. Nisha Kulkarni'],['10:45','12:00','Strategy Foundations','AB 303','Dr. S. Kapoor'],['13:00','14:15','Marketing Management','AB 204','Prof. Arvind Rao'],['14:45','16:00','Business Communication','AB 102','Dr. P. Desai']],
    [['09:00','10:15','Financial Accounting','AB 201','Prof. R. Iyer'],['10:45','12:00','Managerial Economics','AB 202','Dr. Meera Shah'],['13:00','14:15','Business Communication','AB 102','Dr. P. Desai'],['14:45','16:00','Strategy Foundations','AB 303','Dr. S. Kapoor']],
    [['09:00','10:15','Leadership Workshop','AB 105','Prof. K. Menon'],['10:45','12:00','Case Study Lab','AB 204','Dr. S. Kapoor'],['13:00','14:15','Business Analytics Clinic','AB 301','Dr. Nisha Kulkarni'],['14:45','16:00','MBA Peer Learning','Learning Commons','Student Affairs']]
  ];

  var slots = load();

  function getClasses(d) {
    return samples[d].map(function (s) {
      return {start:s[0],end:s[1],name:s[2],room:s[3],faculty:s[4],base:true};
    }).concat(slots.filter(function (s) { return s.day === d; }))
      .sort(function (a,b) { return minutes(a.start)-minutes(b.start); });
  }

  function toast(title, subtitle) {
    if (typeof window.showToast === 'function') window.showToast(title, subtitle);
  }

  function render() {
    var classes = getClasses(selected);
    var now = new Date();
    var current = now.getHours() * 60 + now.getMinutes();
    var next = classes.find(function (c) { return minutes(c.start) > current; });
    var gaps = [];
    for (var i = 0; i < classes.length - 1; i++) {
      var end = minutes(classes[i].end);
      var start = minutes(classes[i+1].start);
      if (start - end >= 45) gaps.push({start:end,end:start});
    }

    return '<div class="' + prefix + 'wrap">' +
      '<div class="rowline"><div><div class="small muted">FLAME UNIVERSITY · MBA PGB1</div><h2>Timetable Planner</h2></div><span class="pill">Week view</span></div>' +
      '<div class="' + prefix + 'days">' + days.map(function (d,i) {
        return '<button class="chip-btn ' + (selected === i ? 'on' : '') + '" data-action="lab-timetable-day" data-day="' + i + '">' + d + '</button>';
      }).join('') + '</div>' +
      '<section class="ed-card"><div class="small muted">NEXT CLASS</div>' +
      (next ? '<h3>' + esc(next.name) + '</h3><div class="rowline"><span>' + time(next.start) + ' to ' + time(next.end) + '</span><span class="pill" id="v3timetable-countdown">Calculating</span></div><p class="small muted">' + esc(next.room) + ' · ' + esc(next.faculty) + '</p>' : '<h3>No more classes today</h3><p class="small muted">You are all caught up.</p>') +
      '</section><div class="rowline"><h3>' + days[selected] + ' schedule</h3><span class="small muted">' + classes.length + ' classes</span></div>' +
      classes.map(function(c) {
        return '<article class="ed-card"><div class="rowline"><span class="tag">' + time(c.start) + ' - ' + time(c.end) + '</span>' +
        (c.base ? '' : '<button class="chip-btn" data-action="lab-timetable-delete" data-id="' + esc(c.id) + '">Delete</button>') +
        '</div><h3>' + esc(c.name) + '</h3><div class="small muted">' + esc(c.room) + '</div><div class="small muted">' + esc(c.faculty) + '</div></article>';
      }).join('') +
      '<section class="ed-card"><h3>Free gaps</h3><p class="small muted">Available breaks of 45 minutes or more</p>' +
      (gaps.length ? gaps.map(function(g) {
        return '<div class="rowline ' + prefix + 'gap"><span>' + time(String(Math.floor(g.start/60)).padStart(2,'0') + ':' + String(g.start%60).padStart(2,'0')) + ' - ' + time(String(Math.floor(g.end/60)).padStart(2,'0') + ':' + String(g.end%60).padStart(2,'0')) + '</span><span class="pill">' + (g.end-g.start) + ' min</span></div>';
      }).join('') : '<p class="small muted">No qualifying gaps on this day.</p>') + '</section>' +
      '<section class="ed-card"><h3>Add a personal slot</h3><form data-action="lab-timetable-add">' +
      '<label>Slot name</label><input name="name" required maxlength="60" placeholder="e.g. Group assignment meeting" />' +
      '<label>Day</label><select name="day">' + days.map(function(d,i) { return '<option value="' + i + '" ' + (selected===i?'selected':'') + '>' + d + '</option>'; }).join('') + '</select>' +
      '<div class="' + prefix + 'times"><div><label>Start</label><input type="time" name="start" required value="16:30"></div><div><label>End</label><input type="time" name="end" required value="17:30"></div></div>' +
      '<button class="btn-primary" type="submit">Add to timetable</button></form></section></div>';
  }

  if (!document.getElementById('v3-timetable-css')) {
    var style = document.createElement('style');
    style.id = 'v3-timetable-css';
    style.textContent = '.v3timetable-wrap{display:flex;flex-direction:column;gap:16px;color:var(--ink-primary)}.v3timetable-wrap h2{font-size:21px;margin:4px 0}.v3timetable-wrap h3{font-size:16px;margin:12px 0 8px}.v3timetable-wrap .ed-card{background:var(--bg-ivory);border:1px solid var(--border-soft);border-radius:14px;padding:16px}.v3timetable-wrap .small{font-size:14px}.v3timetable-wrap .muted{color:var(--ink-secondary)}.v3timetable-days{display:flex;gap:8px;overflow-x:auto}.v3timetable-wrap .chip-btn{min-height:44px;padding:8px 14px;white-space:nowrap;flex-shrink:0;border-radius:22px;border:1px solid var(--border-soft);background:var(--bg-ivory);color:var(--ink-primary);font-size:14px}.v3timetable-wrap .chip-btn.on{background:var(--accent-bottle);color:white}.v3timetable-wrap .pill,.v3timetable-wrap .tag{padding:6px 10px;border-radius:20px;background:var(--surf-mint);color:var(--accent-bottle);font-size:14px;white-space:nowrap}.v3timetable-wrap .rowline{display:flex;justify-content:space-between;align-items:center;gap:12px}.v3timetable-wrap button{min-height:44px;flex-shrink:0;white-space:nowrap}.v3timetable-wrap form{display:flex;flex-direction:column;gap:12px}.v3timetable-wrap input,.v3timetable-wrap select{box-sizing:border-box;width:100%;min-height:44px;padding:10px;border:1px solid var(--border-soft);border-radius:9px;background:var(--bg-ivory);font-size:14px;color:var(--ink-primary)}.v3timetable-wrap label{font-size:14px}.v3timetable-times{display:grid;grid-template-columns:1fr 1fr;gap:12px}.v3timetable-wrap .btn-primary{background:var(--accent-bottle);color:white;border:0;border-radius:10px;padding:12px;font-size:15px}.v3timetable-wrap .gap{padding:10px 0;border-bottom:1px solid var(--border-soft)}';
    document.head.appendChild(style);
  }

  window.LabsParts = window.LabsParts || {};
  window.LabsParts[key] = {
    title:'Timetable Planner',
    blurb:'Plan your week, track your next class and find free gaps.',
    cat:'study',
    render:render,
    handleAction:function(act, el) {
      if (act === 'lab-timetable-day') {
        selected = Number(el.dataset.day);
        window.LabsRerender();
        return true;
      }
      if (act === 'lab-timetable-delete') {
        slots = slots.filter(function(s) { return s.id !== el.dataset.id; });
        save();
        toast('Slot deleted','Your timetable has been updated.');
        window.LabsRerender();
        return true;
      }
      if (act === 'lab-timetable-add') {
        var form = el;
        var data = new FormData(form);
        var name = String(data.get('name') || '').trim();
        var start = String(data.get('start') || '');
        var end = String(data.get('end') || '');
        var day = Number(data.get('day'));
        if (!name || !/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end) || minutes(end) <= minutes(start)) {
          toast('Check your slot','Enter a valid name and end time after start time.');
          return true;
        }
        if (getClasses(day).some(function(c) {
          return minutes(start) < minutes(c.end) && minutes(end) > minutes(c.start);
        })) {
          toast('Time conflict','This slot overlaps another class.');
          return true;
        }
        slots.push({id:String(++uid) + '-' + Date.now(),name:name,day:day,start:start,end:end,room:'Personal slot',faculty:'Independent study'});
        save();
        selected = day;
        toast('Slot added','Your timetable has been updated.');
        window.LabsRerender();
        return true;
      }
      return false;
    },
    handleInput:function() {}
  };

  var oldRender = window.LabsParts[key].render;
  window.LabsParts[key].render = function() {
    var html = oldRender();
    setTimeout(function() {
      var node = document.getElementById('v3timetable-countdown');
      if (!node) return;
      var classes = getClasses(selected);
      var now = new Date();
      var current = now.getHours()*60+now.getMinutes();
      var next = classes.find(function(c) { return minutes(c.start)>current; });
      if (next) node.textContent = Math.max(0,minutes(next.start)-current) + ' min remaining';
    },0);
    return html;
  };
})();

