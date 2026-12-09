
try {
(function () {
  'use strict';

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function fallbackEsc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  if (typeof window.esc !== 'function') {
    window.esc = fallbackEsc;
  }

  function safeEsc(val) {
    var fn = typeof esc === 'function' ? esc : fallbackEsc;
    return fn(String(val == null ? '' : val));
  }

  function todayMidnight() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  window.InsightsUtil = {
    addDays: function (n) {
      var base = todayMidnight();
      if (n instanceof Date) {
        return new Date(n.getFullYear(), n.getMonth(), n.getDate());
      }
      var offset = Number(n || 0);
      base.setDate(base.getDate() + offset);
      return base;
    },
    fmtDate: function (n, includeWeekday) {
      if (n === null || n === undefined || n === '') {
        return 'No date';
      }
      var d = n instanceof Date ? n : window.InsightsUtil.addDays(Number(n));
      var core = MONTHS[d.getMonth()] + ' ' + d.getDate();
      return includeWeekday ? DAYS[d.getDay()] + ', ' + core : core;
    },
    daysLeft: function (n) {
      if (n === null || n === undefined || n === '') {
        return 'Ongoing';
      }
      var diff;
      if (n instanceof Date) {
        var target = new Date(n.getFullYear(), n.getMonth(), n.getDate());
        diff = Math.round((target.getTime() - todayMidnight().getTime()) / 86400000);
      } else {
        diff = Math.round(Number(n));
      }
      if (diff === 0) return 'Today';
      if (diff === 1) return 'Tomorrow';
      if (diff > 1) return diff + 'd left';
      if (diff === -1) return '1d ago';
      return Math.abs(diff) + 'd ago';
    },
    pct: function (a, b, decimals) {
      var num = Number(a || 0);
      var den = Number(b || 0);
      if (!den || den <= 0) return 0;
      var raw = (num / den) * 100;
      if (decimals && decimals > 0) {
        var factor = Math.pow(10, decimals);
        return Math.round(raw * factor) / factor;
      }
      return Math.round(raw);
    }
  };

  window.InsightsData = {
    courses: [
      {
        code: 'FIN-502',
        name: 'Financial Accounting',
        short: 'Accounts',
        credits: 4,
        weights: [
          { item: 'Quiz 1', weight: 10, max: 20, got: 17, dayOffset: -25 },
          { item: 'Assignment 1', weight: 15, max: 30, got: 24, dayOffset: -16 },
          { item: 'Midterm', weight: 25, max: 50, got: 38, dayOffset: -9 },
          { item: 'Quiz 2: Journal entries', weight: 10, max: 20, got: null, dayOffset: 3 },
          { item: 'Ledger practice set', weight: 15, max: 30, got: null, dayOffset: 4 },
          { item: 'Financial Accounting Final', weight: 25, max: 50, got: null, dayOffset: 6 }
        ]
      },
      {
        code: 'MKT-510',
        name: 'Marketing Management',
        short: 'Marketing',
        credits: 4,
        weights: [
          { item: 'Quiz 1', weight: 15, max: 20, got: 16, dayOffset: -22 },
          { item: 'Group Project', weight: 25, max: 40, got: 33, dayOffset: -5 },
          { item: 'Participation', weight: 10, max: 10, got: 9, dayOffset: null },
          { item: 'Marketing Strategy Viva', weight: 25, max: 50, got: null, dayOffset: 8 },
          { item: 'Brand Audit Phase 3 Deck', weight: 15, max: 30, got: null, dayOffset: 18 },
          { item: 'Go-To-Market Simulation', weight: 10, max: 20, got: null, dayOffset: 29 }
        ]
      },
      {
        code: 'OB-521',
        name: 'Organizational Behaviour',
        short: 'OB',
        credits: 3,
        weights: [
          { item: 'Quiz 1', weight: 15, max: 20, got: 14, dayOffset: -24 },
          { item: 'Case Analysis', weight: 25, max: 30, got: 21, dayOffset: -12 },
          { item: 'Organizational Behaviour Viva', weight: 25, max: 50, got: null, dayOffset: 7 },
          { item: 'Team Dynamics Field Log', weight: 20, max: 40, got: null, dayOffset: 16 },
          { item: 'Leadership Reflection Essay', weight: 15, max: 30, got: null, dayOffset: 24 }
        ]
      },
      {
        code: 'STAT-530',
        name: 'Business Statistics',
        short: 'Statistics',
        credits: 4,
        weights: [
          { item: 'Quiz 1', weight: 10, max: 20, got: 15, dayOffset: -27 },
          { item: 'Lab Work', weight: 15, max: 30, got: 22, dayOffset: -14 },
          { item: 'Quiz 2: Probability', weight: 10, max: 20, got: null, dayOffset: 1 },
          { item: 'Regression worksheet', weight: 15, max: 30, got: null, dayOffset: 7 },
          { item: 'Business Statistics Final', weight: 25, max: 50, got: null, dayOffset: 8 },
          { item: 'Applied Regression Lab Viva', weight: 15, max: 30, got: null, dayOffset: 11 },
          { item: 'Forecasting Mini-Project', weight: 10, max: 20, got: null, dayOffset: 32 }
        ]
      },
      {
        code: 'ECO-540',
        name: 'Managerial Economics',
        short: 'Economics',
        credits: 4,
        weights: [
          { item: 'Assignment 1', weight: 15, max: 30, got: 25, dayOffset: -20 },
          { item: 'Midterm', weight: 30, max: 50, got: 40, dayOffset: -11 },
          { item: 'Market Structure Problem Set', weight: 10, max: 20, got: null, dayOffset: 5 },
          { item: 'Managerial Economics Final', weight: 30, max: 60, got: null, dayOffset: 10 },
          { item: 'Antitrust Policy Memo', weight: 15, max: 30, got: null, dayOffset: 22 }
        ]
      },
      {
        code: 'DM-555',
        name: 'Digital Marketing',
        short: 'DigMkt',
        credits: 3,
        weights: [
          { item: 'Quiz 1', weight: 15, max: 20, got: 18, dayOffset: -19 },
          { item: 'Campaign Audit', weight: 25, max: 40, got: 35, dayOffset: -7 },
          { item: 'Digital Campaign Jury & Viva', weight: 25, max: 50, got: null, dayOffset: 12 },
          { item: 'Funnel Analytics Sprint', weight: 15, max: 30, got: null, dayOffset: 26 },
          { item: 'Capstone Portfolio Defence', weight: 20, max: 40, got: null, dayOffset: 38 }
        ]
      }
    ],
    attendance: [
      { code: 'FIN-502', present: 20, absent: 2, planned: 8 },
      { code: 'MKT-510', present: 21, absent: 1, planned: 8 },
      { code: 'OB-521', present: 17, absent: 4, planned: 6 },
      { code: 'STAT-530', present: 19, absent: 2, planned: 9 },
      { code: 'ECO-540', present: 20, absent: 1, planned: 7 },
      { code: 'DM-555', present: 18, absent: 0, planned: 6 }
    ],
    policy: { minPct: 75 },
    finals: [
      { code: 'FIN-502', title: 'Financial Accounting Final', dayOffset: 6, time: '10:00 AM', mode: 'Written, Hall 2' },
      { code: 'OB-521', title: 'Organizational Behaviour Viva', dayOffset: 7, time: '02:00 PM', mode: 'Oral Viva, Panel B' },
      { code: 'STAT-530', title: 'Business Statistics Final', dayOffset: 8, time: '09:30 AM', mode: 'Written, Hall 1' },
      { code: 'MKT-510', title: 'Marketing Strategy Viva', dayOffset: 8, time: '02:30 PM', mode: 'Oral Viva, Chanakya 101' },
      { code: 'ECO-540', title: 'Managerial Economics Final', dayOffset: 10, time: '10:00 AM', mode: 'Written, Hall 1' },
      { code: 'STAT-530', title: 'Applied Regression Lab Viva', dayOffset: 11, time: '11:30 AM', mode: 'Lab Viva, Chanakya 102' },
      { code: 'DM-555', title: 'Digital Campaign Jury & Viva', dayOffset: 12, time: '02:00 PM', mode: 'Live Pitch, Studio 1' }
    ],
    groups: [
      {
        course: 'MKT-510',
        name: 'Group 4: Brand Audit',
        members: ['You', 'Aarav', 'Diya', 'Rohan'],
        tasks: [
          { title: 'Consumer survey clean-up', owner: 'Aarav', dayOffset: -3, done: true },
          { title: 'Competitor pricing matrix', owner: 'Diya', dayOffset: -1, done: false },
          { title: 'Positioning slide deck', owner: 'You', dayOffset: 3, done: false },
          { title: 'Rehearsal and Q&A prep', owner: 'Rohan', dayOffset: 6, done: false },
          { title: 'Executive summary sign-off', owner: 'You', dayOffset: 7, done: false }
        ]
      },
      {
        course: 'DM-555',
        name: 'Team Pixel: Funnel Sprint',
        members: ['You', 'Meera', 'Kabir'],
        tasks: [
          { title: 'UTM attribution check', owner: 'Meera', dayOffset: -4, done: true },
          { title: 'Ad creative A/B mockups', owner: 'You', dayOffset: -2, done: true },
          { title: 'ROAS model spreadsheet', owner: 'Kabir', dayOffset: 2, done: false },
          { title: 'Landing page critique video', owner: 'Kabir', dayOffset: 5, done: false },
          { title: 'Final pitch deck integration', owner: 'You', dayOffset: 10, done: false }
        ]
      }
    ],
    announcements: [
      {
        course: 'FIN-502',
        title: 'Ledger practice set deadline extended by 24 hours',
        dayOffset: 0,
        changesDate: true,
        detail: 'Submission portal closes at 11:59 PM on the updated due date. Attach full trial balance workings.'
      },
      {
        course: 'STAT-530',
        title: 'Regression lab viva slot list and dataset check',
        dayOffset: -1,
        changesDate: true,
        detail: 'Lab practical slots begin at 11:30 AM in Chanakya 102. Verify R packages before arrival.'
      },
      {
        course: 'OB-521',
        title: 'Viva discussion case packet uploaded under General',
        dayOffset: -2,
        changesDate: false,
        detail: 'Review team psychological safety and organizational culture notes ahead of the oral panel.'
      },
      {
        course: 'MKT-510',
        title: 'Strategy viva moved to afternoon session',
        dayOffset: -3,
        changesDate: true,
        detail: 'Oral viva panel starts at 2:30 PM in Chanakya 101 instead of the morning lecture slot.'
      },
      {
        course: 'ECO-540',
        title: 'Oligopoly problem set notes and calculator rules',
        dayOffset: -5,
        changesDate: false,
        detail: 'Non-programmable calculators are allowed in Hall 1. Solutions to practice problems are posted.'
      }
    ],
    schedule: {
      Mon: [
        { c: 'FIN-502', t: '09:00-10:30', room: 'Chanakya 001' },
        { c: 'MKT-510', t: '11:00-12:30', room: 'Chanakya 101' },
        { c: 'STAT-530', t: '14:00-15:30', room: 'Chanakya 001' }
      ],
      Tue: [
        { c: 'OB-521', t: '09:00-10:30', room: 'Chanakya 101' },
        { c: 'ECO-540', t: '11:00-12:30', room: 'Chanakya 001' },
        { c: 'DM-555', t: '15:45-17:15', room: 'Chanakya 102' }
      ],
      Wed: [
        { c: 'FIN-502', t: '09:00-10:30', room: 'Chanakya 001' },
        { c: 'STAT-530', t: '11:00-12:30', room: 'Chanakya 101' },
        { c: 'MKT-510', t: '14:00-15:30', room: 'Chanakya 101' }
      ],
      Thu: [
        { c: 'ECO-540', t: '09:00-10:30', room: 'Chanakya 001' },
        { c: 'DM-555', t: '11:00-12:30', room: 'Chanakya 102' },
        { c: 'OB-521', t: '14:00-15:30', room: 'Chanakya 101' }
      ],
      Fri: [
        { c: 'MKT-510', t: '09:00-10:30', room: 'Chanakya 101' },
        { c: 'FIN-502', t: '11:00-12:30', room: 'Chanakya 001' },
        { c: 'STAT-530', t: '14:00-15:30', room: 'Chanakya 001' }
      ],
      Sat: [
        { c: 'DM-555', t: '10:00-11:30', room: 'Chanakya 102' },
        { c: 'ECO-540', t: '12:00-13:30', room: 'Chanakya 001' }
      ]
    }
  };

  window.InsightsParts = window.InsightsParts || {};
  window.InsightsState = window.InsightsState || {};

  if (!window.InsightsState.radar) {
    window.InsightsState.radar = {
      courseFilter: 'ALL',
      metric: 'weight',
      earlyDays: 0,
      selectedWeek: null,
      simDone: {}
    };
  }

  function triggerRerender() {
    if (typeof window.InsightsRerender === 'function') {
      window.InsightsRerender();
    }
  }

  if (!window.__insightsRangeDelegated) {
    window.__insightsRangeDelegated = true;
    document.addEventListener('change', function (ev) {
      var target = ev && ev.target;
      if (!target || target.tagName !== 'INPUT' || target.type !== 'range') return;
      var act = target.getAttribute('data-action') || '';
      if (act.indexOf('ins-') !== 0) return;
      var parts = window.InsightsParts || {};
      var keys = Object.keys(parts);
      for (var i = 0; i < keys.length; i++) {
        var part = parts[keys[i]];
        if (part && typeof part.handleAction === 'function') {
          if (part.handleAction(act, target)) break;
        }
      }
    });
  }

  function getRadarState() {
    if (!window.InsightsState.radar) {
      window.InsightsState.radar = {
        courseFilter: 'ALL',
        metric: 'weight',
        earlyDays: 0,
        selectedWeek: null,
        simDone: {}
      };
    }
    var st = window.InsightsState.radar;
    if (!st.simDone) st.simDone = {};
    if (!st.courseFilter) st.courseFilter = 'ALL';
    if (st.metric !== 'max') st.metric = 'weight';
    if (typeof st.earlyDays !== 'number' || isNaN(st.earlyDays)) st.earlyDays = 0;
    return st;
  }

  function isFixedSlotItem(code, weightObj) {
    var finals = (window.InsightsData && window.InsightsData.finals) || [];
    for (var i = 0; i < finals.length; i++) {
      var f = finals[i];
      if (f.code === code && f.title === weightObj.item) return true;
      if (f.code === code && f.dayOffset === weightObj.dayOffset && /final|viva|jury/i.test(weightObj.item)) {
        return true;
      }
    }
    if (/^quiz\b/i.test(weightObj.item)) return true;
    return false;
  }

  function makeItemId(code, itemName) {
    return code + '::' + itemName;
  }

  function collectRadarModel() {
    var st = getRadarState();
    var data = window.InsightsData;
    var util = window.InsightsUtil;
    var weeks = [];
    for (var w = 0; w < 6; w++) {
      var startOff = w * 7;
      var endOff = startOff + 6;
      weeks.push({
        index: w,
        label: 'Wk ' + (w + 1),
        startDate: util.fmtDate(startOff),
        endDate: util.fmtDate(endOff),
        rangeLabel: util.fmtDate(startOff) + ' - ' + util.fmtDate(endOff),
        activeVal: 0,
        clearedVal: 0,
        baseVal: 0,
        activeWeight: 0,
        activeMax: 0,
        activeCount: 0,
        fixedCount: 0,
        items: []
      });
    }

    var allUpcoming = [];
    var perCourse = [];
    var totalActiveVal = 0;
    var totalClearedVal = 0;
    var totalBaseVal = 0;
    var movableClearedCount = 0;

    for (var c = 0; c < data.courses.length; c++) {
      var course = data.courses[c];
      if (st.courseFilter !== 'ALL' && course.code !== st.courseFilter) {
        continue;
      }

      var doneWeight = 0;
      var upcomingActiveWeight = 0;
      var upcomingClearedWeight = 0;
      var upcomingActiveMax = 0;
      var courseItems = [];

      for (var j = 0; j < course.weights.length; j++) {
        var wItem = course.weights[j];
        if (wItem.got !== null && wItem.got !== undefined) {
          doneWeight += Number(wItem.weight || 0);
          continue;
        }

        var id = makeItemId(course.code, wItem.item);
        var fixedSlot = isFixedSlotItem(course.code, wItem);
        var hasDate = wItem.dayOffset !== null && wItem.dayOffset !== undefined;
        var dOff = hasDate ? Number(wItem.dayOffset) : null;
        var clearedByHorizon = !fixedSlot && st.earlyDays > 0 && hasDate && dOff >= 0 && dOff <= st.earlyDays;
        var clearedManual = Boolean(st.simDone[id]);
        var isCleared = clearedByHorizon || clearedManual;
        var val = st.metric === 'max' ? Number(wItem.max || 0) : Number(wItem.weight || 0);
        var weekIdx = null;
        if (hasDate) {
          if (dOff < 0) {
            weekIdx = 0;
          } else if (dOff < 42) {
            weekIdx = Math.floor(dOff / 7);
          }
        }

        var entry = {
          id: id,
          code: course.code,
          courseName: course.name,
          courseShort: course.short,
          credits: course.credits,
          item: wItem.item,
          weight: Number(wItem.weight || 0),
          max: Number(wItem.max || 0),
          val: val,
          dayOffset: dOff,
          hasDate: hasDate,
          weekIdx: weekIdx,
          fixedSlot: fixedSlot,
          clearedManual: clearedManual,
          clearedByHorizon: clearedByHorizon,
          isCleared: isCleared
        };

        courseItems.push(entry);
        allUpcoming.push(entry);
        totalBaseVal += val;

        if (isCleared) {
          totalClearedVal += val;
          upcomingClearedWeight += entry.weight;
          movableClearedCount += 1;
        } else {
          totalActiveVal += val;
          upcomingActiveWeight += entry.weight;
          upcomingActiveMax += entry.max;
        }

        if (weekIdx !== null && weeks[weekIdx]) {
          var bucket = weeks[weekIdx];
          bucket.baseVal += val;
          bucket.items.push(entry);
          if (isCleared) {
            bucket.clearedVal += val;
          } else {
            bucket.activeVal += val;
            bucket.activeWeight += entry.weight;
            bucket.activeMax += entry.max;
            bucket.activeCount += 1;
            if (fixedSlot) bucket.fixedCount += 1;
          }
        }
      }

      courseItems.sort(function (a, b) {
        if (!a.hasDate && !b.hasDate) return b.weight - a.weight;
        if (!a.hasDate) return 1;
        if (!b.hasDate) return -1;
        if (a.dayOffset !== b.dayOffset) return a.dayOffset - b.dayOffset;
        return b.weight - a.weight;
      });

      perCourse.push({
        code: course.code,
        name: course.name,
        short: course.short,
        credits: course.credits,
        doneWeight: doneWeight,
        upcomingActiveWeight: upcomingActiveWeight,
        upcomingClearedWeight: upcomingClearedWeight,
        upcomingActiveMax: upcomingActiveMax,
        items: courseItems
      });
    }

    var heaviestIdx = -1;
    var heaviestVal = 0;
    var maxBarScale = 0;
    for (var k = 0; k < weeks.length; k++) {
      if (weeks[k].baseVal > maxBarScale) {
        maxBarScale = weeks[k].baseVal;
      }
      if (weeks[k].activeVal > heaviestVal) {
        heaviestVal = weeks[k].activeVal;
        heaviestIdx = k;
      }
    }

    var activeCandidates = [];
    for (var m = 0; m < allUpcoming.length; m++) {
      var cand = allUpcoming[m];
      if (!cand.isCleared) {
        var effDays = cand.hasDate ? Math.max(0.75, cand.dayOffset + 0.75) : 25;
        var peakBoost = cand.weekIdx === heaviestIdx && !cand.fixedSlot ? 1.25 : 1;
        var urgencyBoost = cand.hasDate && cand.dayOffset <= 2 ? 1.45 : 1;
        cand.priorityScore = ((cand.weight * cand.credits) / effDays) * peakBoost * urgencyBoost;
        activeCandidates.push(cand);
      }
    }

    activeCandidates.sort(function (a, b) {
      return b.priorityScore - a.priorityScore;
    });

    var suggested = activeCandidates.length > 0 ? activeCandidates[0] : null;

    return {
      state: st,
      weeks: weeks,
      perCourse: perCourse,
      heaviestIdx: heaviestIdx,
      heaviestVal: heaviestVal,
      maxBarScale: Math.max(10, maxBarScale),
      totalActiveVal: totalActiveVal,
      totalClearedVal: totalClearedVal,
      totalBaseVal: totalBaseVal,
      movableClearedCount: movableClearedCount,
      suggested: suggested
    };
  }

  function renderHeadline(model) {
    var st = model.state;
    var unit = st.metric === 'max' ? 'marks' : '% course weight';
    var shortUnit = st.metric === 'max' ? 'marks' : '%';
    if (model.heaviestIdx === -1 || model.totalActiveVal === 0) {
      return 'Every upcoming assessment in this view is cleared in your what-if plan.';
    }
    var peak = model.weeks[model.heaviestIdx];
    var otherSum = 0;
    var otherCount = 0;
    for (var i = 0; i < model.weeks.length; i++) {
      if (i !== model.heaviestIdx) {
        otherSum += model.weeks[i].activeVal;
        otherCount += 1;
      }
    }
    var otherAvg = otherCount > 0 ? otherSum / otherCount : 0;
    var ratio = otherAvg > 0 ? Math.round((peak.activeVal / otherAvg) * 10) / 10 : 0;

    if (model.totalClearedVal > 0) {
      return (
        'Clearing ' +
        model.movableClearedCount +
        ' item' +
        (model.movableClearedCount === 1 ? '' : 's') +
        ' trims ' +
        model.totalClearedVal +
        shortUnit +
        ' ahead of schedule; ' +
        peak.label +
        ' (' +
        peak.startDate +
        ') remains heaviest at ' +
        peak.activeVal +
        ' ' +
        unit +
        '.'
      );
    }

    if (st.courseFilter !== 'ALL' && model.perCourse.length === 1) {
      return (
        model.perCourse[0].short +
        ' peaks in ' +
        peak.label +
        ' (' +
        peak.rangeLabel +
        ') with ' +
        peak.activeVal +
        ' ' +
        unit +
        ' across ' +
        peak.activeCount +
        ' item' +
        (peak.activeCount === 1 ? '' : 's') +
        '.'
      );
    }

    return (
      peak.label +
      ' (' +
      peak.rangeLabel +
      ') is your crunch peak with ' +
      peak.activeVal +
      ' ' +
      unit +
      ' across ' +
      peak.activeCount +
      ' assessments' +
      (ratio >= 1.4 ? ', ' + ratio + 'x your average week.' : '.')
    );
  }

  function renderSvgTrend(model) {
    var weeks = model.weeks;
    var maxVal = model.maxBarScale;
    var width = 540;
    var height = 44;
    var padX = 45;
    var step = (width - padX * 2) / 5;
    var pts = [];
    var circles = '';

    for (var i = 0; i < weeks.length; i++) {
      var x = Math.round(padX + i * step);
      var y = Math.round(height - 8 - (weeks[i].activeVal / maxVal) * (height - 16));
      pts.push(x + ',' + y);
      var isPeak = i === model.heaviestIdx && weeks[i].activeVal > 0;
      var fill = isPeak ? 'var(--cherry)' : 'var(--accent-cobalt)';
      var r = isPeak ? 4.5 : 3;
      circles += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" />';
    }

    var areaPts = padX + ',' + (height - 6) + ' ' + pts.join(' ') + ' ' + Math.round(padX + 5 * step) + ',' + (height - 6);

    return (
      '<svg viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:34px;display:block;margin-bottom:4px;overflow:visible;">' +
      '<polygon points="' +
      areaPts +
      '" fill="#eef3fa" opacity="0.65" />' +
      '<polyline points="' +
      pts.join(' ') +
      '" fill="none" stroke="var(--accent-cobalt)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />' +
      circles +
      '</svg>'
    );
  }

  function renderSuggestedBox(model) {
    var util = window.InsightsUtil;
    var s = model.suggested;
    if (!s) {
      return (
        '<div style="margin-top:16px;padding:14px 16px;border-radius:12px;background:#eef6f1;border:1px solid #cce3d4;border-left:4px solid var(--accent-bottle);">' +
        '<div class="small" style="font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--accent-bottle);">Suggested First Step</div>' +
        '<div style="margin-top:4px;font-weight:600;color:var(--ink-primary);">Your what-if board is clear. Reset the what-if controls to review your real upcoming queue.</div>' +
        '<div style="margin-top:10px;">' +
        '<button type="button" class="btn-secondary" data-action="ins-radar-reset" style="min-height:44px;padding:8px 14px;cursor:pointer;">Reset what-if view</button>' +
        '</div>' +
        '</div>'
      );
    }

    var peak = model.heaviestIdx >= 0 ? model.weeks[model.heaviestIdx] : null;
    var whyText;
    if (s.hasDate && s.dayOffset <= 2) {
      whyText =
        'Closes ' +
        util.daysLeft(s.dayOffset).toLowerCase() +
        ' (' +
        util.fmtDate(s.dayOffset, true) +
        '). Securing this ' +
        s.weight +
        '% item early opens uninterrupted prep time before ' +
        (peak ? peak.label : 'exam crunch') +
        '.';
    } else if (peak && s.weekIdx === model.heaviestIdx && !s.fixedSlot) {
      whyText =
        'Falls inside heaviest ' +
        peak.label +
        ' (' +
        util.fmtDate(s.dayOffset, true) +
        '), and unlike hall finals or vivas, you can finish it ahead of time to cut peak-week pressure.';
    } else if (s.fixedSlot) {
      whyText =
        'High-stakes fixed slot (' +
        s.weight +
        '% of a ' +
        s.credits +
        '-credit course) on ' +
        util.fmtDate(s.dayOffset, true) +
        '. Starting revision blocks today avoids last-minute overlap.';
    } else {
      whyText =
        'Worth ' +
        s.weight +
        '% (' +
        s.max +
        ' marks) in ' +
        s.credits +
        '-credit ' +
        s.courseShort +
        ', due ' +
        util.fmtDate(s.dayOffset, true) +
        '. Knocking out a draft today keeps next week light.';
    }

    return (
      '<div style="margin-top:16px;padding:14px 16px;border-radius:12px;background:#f2f8f4;border:1px solid #cfe4d6;border-left:4px solid var(--accent-bottle);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">' +
      '<div style="flex:1 1 240px;min-width:0;">' +
      '<div class="small" style="font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--accent-bottle);">Suggested First Thing To Start</div>' +
      '<div style="margin-top:4px;font-size:clamp(0.96rem,2vw,1.06rem);font-weight:700;color:var(--ink-primary);">' +
      safeEsc(s.code + ' · ' + s.item) +
      ' <span class="small" style="font-weight:600;color:var(--cherry);">(' +
      safeEsc(s.weight + '% weight · ' + util.daysLeft(s.dayOffset)) +
      ')</span>' +
      '</div>' +
      '<div class="small" style="margin-top:4px;color:var(--ink-secondary);line-height:1.45;">' +
      safeEsc(whyText) +
      '</div>' +
      '</div>' +
      '<div style="flex:0 0 auto;">' +
      '<button type="button" class="btn-secondary" data-action="ins-radar-toggle" data-id="' +
      safeEsc(s.id) +
      '" style="min-height:44px;padding:8px 14px;cursor:pointer;font-weight:600;">' +
      (s.fixedSlot ? 'Simulate prep done' : 'Simulate finishing early') +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  window.InsightsParts.radar = {
    title: 'Assessment Load Radar',
    blurb: 'Six-week view of marks and course weight at stake, crunch peaks, and what to tackle first.',
    render: function () {
      var model = collectRadarModel();
      var st = model.state;
      var util = window.InsightsUtil;
      var data = window.InsightsData;
      var shortUnit = st.metric === 'max' ? ' marks' : '%';
      var compactUnit = st.metric === 'max' ? '' : '%';
      var hasWhatIf = st.earlyDays > 0 || Object.keys(st.simDone).length > 0;

      var coursePills =
        '<button type="button" class="pill' +
        (st.courseFilter === 'ALL' ? ' on' : '') +
        '" data-action="ins-radar-course" data-course="ALL" style="min-height:44px;padding:6px 12px;cursor:pointer;">All 6 courses</button>';

      for (var c = 0; c < data.courses.length; c++) {
        var crs = data.courses[c];
        var isOn = st.courseFilter === crs.code;
        coursePills +=
          '<button type="button" class="pill' +
          (isOn ? ' on' : '') +
          '" data-action="ins-radar-course" data-course="' +
          safeEsc(crs.code) +
          '" style="min-height:44px;padding:6px 12px;cursor:pointer;">' +
          safeEsc(crs.short) +
          '</button>';
      }

      var barsHtml = '';
      for (var w = 0; w < model.weeks.length; w++) {
        var wk = model.weeks[w];
        var isHeaviest = w === model.heaviestIdx && wk.activeVal > 0;
        var isSelected = st.selectedWeek === w;
        var activePct = Math.round((wk.activeVal / model.maxBarScale) * 100);
        var clearedPct = Math.round((wk.clearedVal / model.maxBarScale) * 100);
        if (wk.activeVal > 0 && activePct < 8) activePct = 8;
        if (wk.clearedVal > 0 && clearedPct < 6) clearedPct = 6;
        if (activePct + clearedPct > 100) {
          clearedPct = Math.max(0, 100 - activePct);
        }

        var barFill = isHeaviest
          ? 'var(--cherry)'
          : wk.activeVal <= 25
          ? 'var(--accent-bottle)'
          : 'var(--accent-cobalt)';
        var colBg = isHeaviest ? '#fdf2f2' : isSelected ? '#eef3fa' : '#faf7f2';
        var colBorder = isHeaviest
          ? '1.5px solid var(--cherry)'
          : isSelected
          ? '1.5px solid var(--accent-cobalt)'
          : '1px solid #e6dfd3';

        barsHtml +=
          '<button type="button" data-action="ins-radar-week" data-week="' +
          w +
          '" aria-pressed="' +
          (isSelected ? 'true' : 'false') +
          '" style="appearance:none;-webkit-appearance:none;background:' +
          colBg +
          ';border:' +
          colBorder +
          ';border-radius:12px;padding:8px 4px;min-width:0;min-height:172px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;cursor:pointer;transition:transform 160ms ease-out,background-color 160ms ease-out;">' +
          '<div style="min-height:34px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;">' +
          (isHeaviest
            ? '<span style="font-size:0.6rem;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:#ffffff;background:var(--cherry);padding:2px 5px;border-radius:999px;line-height:1.2;">PEAK</span>'
            : '<span class="muted" style="font-size:0.64rem;line-height:1.2;">' +
              safeEsc(wk.activeCount + (wk.activeCount === 1 ? ' item' : ' items')) +
              '</span>') +
          '<span style="font-size:clamp(0.74rem,1.8vw,0.9rem);font-weight:800;color:' +
          (isHeaviest ? 'var(--cherry)' : 'var(--ink-primary)') +
          ';line-height:1.2;">' +
          safeEsc(wk.activeVal + compactUnit) +
          '</span>' +
          '</div>' +
          '<div style="width:68%;max-width:34px;height:86px;background:#ece6dc;border-radius:8px;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;margin:6px 0;">' +
          (clearedPct > 0
            ? '<div title="Cleared in what-if" style="width:100%;height:' +
              clearedPct +
              '%;background:#d5e6da;border-bottom:1px dashed var(--accent-bottle);transition:height 220ms ease-out;"></div>'
            : '') +
          '<div style="width:100%;height:' +
          activePct +
          '%;background:' +
          barFill +
          ';border-radius:6px 6px 0 0;transition:height 220ms ease-out;"></div>' +
          '</div>' +
          '<div style="text-align:center;line-height:1.25;">' +
          '<div style="font-size:clamp(0.7rem,1.6vw,0.8rem);font-weight:700;color:var(--ink-primary);">' +
          safeEsc(wk.label) +
          '</div>' +
          '<div class="muted" style="font-size:clamp(0.62rem,1.4vw,0.72rem);">' +
          safeEsc(wk.startDate) +
          '</div>' +
          '</div>' +
          '</button>';
      }

      var focusWeekIdx =
        st.selectedWeek !== null && model.weeks[st.selectedWeek]
          ? st.selectedWeek
          : model.heaviestIdx >= 0
          ? model.heaviestIdx
          : 0;
      var focusWk = model.weeks[focusWeekIdx];
      var focusItemsHtml = '';
      if (focusWk && focusWk.items.length > 0) {
        for (var fi = 0; fi < focusWk.items.length; fi++) {
          var fItem = focusWk.items[fi];
          focusItemsHtml +=
            '<span class="pill" style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;background:' +
            (fItem.isCleared ? '#eef6f1' : '#ffffff') +
            ';text-decoration:' +
            (fItem.isCleared ? 'line-through' : 'none') +
            ';opacity:' +
            (fItem.isCleared ? '0.7' : '1') +
            ';">' +
            '<strong>' +
            safeEsc(fItem.code) +
            '</strong> ' +
            safeEsc(fItem.item) +
            ' <span class="muted small">(' +
            safeEsc(fItem.val + shortUnit + ' · ' + util.fmtDate(fItem.dayOffset)) +
            ')</span>' +
            '</span>';
        }
      } else {
        focusItemsHtml = '<span class="muted small">No assessments scheduled in this week for the selected filter.</span>';
      }

      var courseCardsHtml = '';
      for (var pc = 0; pc < model.perCourse.length; pc++) {
        var cGroup = model.perCourse[pc];
        var rowsHtml = '';
        if (cGroup.items.length === 0) {
          rowsHtml = '<div class="muted small" style="padding:8px 0;">No remaining items.</div>';
        } else {
          for (var ri = 0; ri < cGroup.items.length; ri++) {
            var it = cGroup.items[ri];
            var inPeak = it.weekIdx === model.heaviestIdx && !it.isCleared && model.heaviestIdx >= 0;
            rowsHtml +=
              '<div class="rowline" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;opacity:' +
              (it.isCleared ? '0.62' : '1') +
              ';">' +
              '<div style="min-width:0;flex:1 1 auto;">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">' +
              '<span style="font-weight:600;color:var(--ink-primary);text-decoration:' +
              (it.isCleared ? 'line-through' : 'none') +
              ';">' +
              safeEsc(it.item) +
              '</span>' +
              (inPeak
                ? '<span style="font-size:0.65rem;font-weight:700;color:var(--cherry);background:#fdf2f2;border:1px solid #f3c6c6;padding:1px 6px;border-radius:999px;">PEAK WK</span>'
                : '') +
              (it.fixedSlot
                ? '<span class="muted small" style="background:#f3efe8;padding:1px 6px;border-radius:999px;">Fixed slot</span>'
                : '') +
              '</div>' +
              '<div class="muted small" style="margin-top:2px;">' +
              safeEsc(util.fmtDate(it.dayOffset, true) + ' · ' + util.daysLeft(it.dayOffset) + ' · Max ' + it.max + ' marks') +
              '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:8px;flex:0 0 auto;">' +
              '<div style="text-align:right;">' +
              '<div style="font-weight:800;font-size:0.92rem;color:' +
              (inPeak ? 'var(--cherry)' : 'var(--ink-primary)') +
              ';">' +
              safeEsc(it.weight + '%') +
              '</div>' +
              '<div class="muted small">weight</div>' +
              '</div>' +
              '<button type="button" class="btn-secondary" data-action="ins-radar-toggle" data-id="' +
              safeEsc(it.id) +
              '" style="min-height:44px;min-width:64px;padding:6px 10px;cursor:pointer;font-size:0.78rem;">' +
              (it.isCleared ? 'Undo' : 'Done?') +
              '</button>' +
              '</div>' +
              '</div>';
          }
        }

        courseCardsHtml +=
          '<div class="ed-card" style="padding:14px 16px;background:#ffffff;border:1px solid #e6dfd3;border-radius:14px;margin:0;">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;">' +
          '<div>' +
          '<span class="muted small" style="font-weight:700;">' +
          safeEsc(cGroup.code + ' · ' + cGroup.credits + ' cr') +
          '</span>' +
          '<div style="font-family:var(--font-serif);font-size:1.05rem;font-weight:700;color:var(--ink-primary);">' +
          safeEsc(cGroup.name) +
          '</div>' +
          '</div>' +
          '<div style="text-align:right;">' +
          '<span style="font-weight:800;color:var(--accent-cobalt);font-size:0.95rem;">' +
          safeEsc(cGroup.upcomingActiveWeight + '% at stake') +
          '</span>' +
          (cGroup.upcomingClearedWeight > 0
            ? '<div class="small" style="color:var(--accent-bottle);">' +
              safeEsc(cGroup.upcomingClearedWeight + '% cleared in what-if') +
              '</div>'
            : '<div class="muted small">' + safeEsc(cGroup.doneWeight + '% graded so far') + '</div>') +
          '</div>' +
          '</div>' +
          '<div style="margin-top:8px;height:6px;border-radius:999px;background:#efeae1;overflow:hidden;display:flex;">' +
          '<div title="Graded weight" style="width:' +
          Math.min(100, cGroup.doneWeight) +
          '%;background:var(--accent-bottle);"></div>' +
          '<div title="Cleared in what-if" style="width:' +
          Math.min(100, cGroup.upcomingClearedWeight) +
          '%;background:#b8dcc6;"></div>' +
          '<div title="Remaining at stake" style="width:' +
          Math.min(100, cGroup.upcomingActiveWeight) +
          '%;background:var(--accent-cobalt);"></div>' +
          '</div>' +
          '<div style="margin-top:8px;">' +
          rowsHtml +
          '</div>' +
          '</div>';
      }

      var presetDays = [0, 5, 8, 14];
      var presetBtns = '';
      for (var p = 0; p < presetDays.length; p++) {
        var pd = presetDays[p];
        var pLabel = pd === 0 ? '0d (Actual)' : pd === 8 ? '8d (Pre-finals)' : pd + 'd ahead';
        presetBtns +=
          '<button type="button" class="pill' +
          (st.earlyDays === pd ? ' on' : '') +
          '" data-action="ins-radar-preset" data-days="' +
          pd +
          '" style="min-height:44px;padding:6px 12px;cursor:pointer;">' +
          safeEsc(pLabel) +
          '</button>';
      }

      return (
        '<div class="ed-card" style="padding:clamp(16px,3vw,24px);border-radius:16px;background:#ffffff;">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
        '<span class="muted small" style="font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">Assessment Load Radar</span>' +
        '' +
        '</div>' +
        '<div class="pill-row" style="display:flex;gap:6px;margin:0;">' +
        '<button type="button" class="pill' +
        (st.metric === 'weight' ? ' on' : '') +
        '" data-action="ins-radar-metric" data-metric="weight" style="min-height:44px;padding:6px 12px;cursor:pointer;">Course weight (%)</button>' +
        '<button type="button" class="pill' +
        (st.metric === 'max' ? ' on' : '') +
        '" data-action="ins-radar-metric" data-metric="max" style="min-height:44px;padding:6px 12px;cursor:pointer;">Raw marks</button>' +
        '</div>' +
        '</div>' +
        '<h3 style="margin:10px 0 6px 0;font-family:var(--font-serif);font-size:clamp(1.18rem,2.5vw,1.5rem);line-height:1.3;color:var(--ink-primary);">' +
        safeEsc(renderHeadline(model)) +
        '</h3>' +
        '<p class="muted small" style="margin:0 0 14px 0;line-height:1.45;">' +
        'Live 6-week window starting ' +
        safeEsc(util.fmtDate(0, true)) +
        '. Tap any week bar to inspect its deliverables, or test finishing take-home work early below.' +
        '</p>' +
        '<div class="pill-row" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;">' +
        coursePills +
        '</div>' +
        '<div style="padding:14px;border-radius:14px;background:#faf7f2;border:1px solid #e8e1d5;">' +
        renderSvgTrend(model) +
        '<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:clamp(5px,1.4vw,12px);align-items:stretch;">' +
        barsHtml +
        '</div>' +
        '<div style="margin-top:12px;padding-top:10px;border-top:1px solid #e6dfd3;">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">' +
        '<span class="small" style="font-weight:700;color:var(--ink-primary);">' +
        safeEsc(
          (st.selectedWeek !== null ? 'Selected ' : 'Heaviest ') +
            focusWk.label +
            ' (' +
            focusWk.rangeLabel +
            ') · ' +
            focusWk.activeVal +
            shortUnit +
            ' active'
        ) +
        '</span>' +
        (st.selectedWeek !== null
          ? '<button type="button" class="btn-secondary" data-action="ins-radar-week" data-week="' +
            st.selectedWeek +
            '" style="min-height:36px;padding:4px 10px;font-size:0.75rem;cursor:pointer;">Show peak week</button>'
          : '<span class="muted small">Tap any bar to switch week</span>') +
        '</div>' +
        '<div class="pill-row" style="display:flex;flex-wrap:wrap;gap:6px;">' +
        focusItemsHtml +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div style="margin-top:14px;padding:14px 16px;border-radius:12px;background:#faf7f2;border:1px solid #e6dfd3;">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">' +
        '<label for="ins-radar-slider" style="font-weight:700;font-size:0.9rem;color:var(--ink-primary);">' +
        'What-if: Finish movable take-home work due in the next ' +
        safeEsc(st.earlyDays) +
        ' day' +
        (st.earlyDays === 1 ? '' : 's') +
        '</label>' +
        (hasWhatIf
          ? '<button type="button" class="btn-secondary" data-action="ins-radar-reset" style="min-height:44px;padding:6px 12px;cursor:pointer;font-size:0.8rem;">Reset what-if</button>'
          : '<span class="muted small">Hall finals, vivas &amp; timed quizzes stay fixed</span>') +
        '</div>' +
        '<div style="margin-top:8px;display:flex;align-items:center;gap:12px;">' +
        '<span class="muted small">0d</span>' +
        '<input id="ins-radar-slider" type="range" min="0" max="14" step="1" value="' +
        safeEsc(st.earlyDays) +
        '" data-action="ins-radar-horizon" style="flex:1 1 auto;min-height:44px;accent-color:var(--accent-cobalt);cursor:pointer;" />' +
        '<span class="muted small">14d</span>' +
        '</div>' +
        '<div class="pill-row" style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;">' +
        presetBtns +
        '</div>' +
        '</div>' +
        renderSuggestedBox(model) +
        '<div style="margin-top:20px;">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px;">' +
        '<h4 style="margin:0;font-family:var(--font-serif);font-size:1.08rem;color:var(--ink-primary);">Upcoming Assessments By Course</h4>' +
        '<span class="muted small">' +
        safeEsc('Total remaining: ' + model.totalActiveVal + shortUnit) +
        (model.totalClearedVal > 0 ? safeEsc(' (' + model.totalClearedVal + shortUnit + ' done)') : '') +
        '</span>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));gap:12px;">' +
        courseCardsHtml +
        '</div>' +
        '</div>' +
        '</div>'
      );
    },
    handleAction: function (act, btn) {
      if (!act || act.indexOf('ins-radar-') !== 0) {
        return false;
      }
      var st = getRadarState();

      if (act === 'ins-radar-course') {
        var code = (btn && btn.getAttribute('data-course')) || 'ALL';
        st.courseFilter = code;
        triggerRerender();
        return true;
      }

      if (act === 'ins-radar-metric') {
        var metric = (btn && btn.getAttribute('data-metric')) || 'weight';
        st.metric = metric === 'max' ? 'max' : 'weight';
        triggerRerender();
        return true;
      }

      if (act === 'ins-radar-week') {
        var wRaw = btn ? btn.getAttribute('data-week') : null;
        var wIdx = wRaw !== null ? parseInt(wRaw, 10) : NaN;
        if (!isNaN(wIdx) && wIdx >= 0 && wIdx < 6) {
          st.selectedWeek = st.selectedWeek === wIdx ? null : wIdx;
          triggerRerender();
        }
        return true;
      }

      if (act === 'ins-radar-horizon') {
        var rawVal = btn ? parseInt(btn.value, 10) : 0;
        var clamped = isNaN(rawVal) ? 0 : Math.max(0, Math.min(14, rawVal));
        if (st.earlyDays !== clamped) {
          st.earlyDays = clamped;
          triggerRerender();
        }
        return true;
      }

      if (act === 'ins-radar-preset') {
        var dVal = btn ? parseInt(btn.getAttribute('data-days'), 10) : 0;
        st.earlyDays = isNaN(dVal) ? 0 : Math.max(0, Math.min(14, dVal));
        triggerRerender();
        return true;
      }

      if (act === 'ins-radar-toggle') {
        var id = btn ? btn.getAttribute('data-id') : '';
        if (id) {
          if (st.simDone[id]) {
            delete st.simDone[id];
          } else {
            st.simDone[id] = true;
          }
          triggerRerender();
        }
        return true;
      }

      if (act === 'ins-radar-reset') {
        st.earlyDays = 0;
        st.selectedWeek = null;
        st.simDone = {};
        triggerRerender();
        return true;
      }

      return false;
    }
  };
})();


} catch (e) { console.warn("insights part failed", e); }
try {

// GLUE: rebase day offsets so real calendar dates stay fixed (data captured 2026-12-08)
(function(){var D=window.InsightsData;if(!D||D.__rebased)return;var n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),b=new Date(2026,11,8);var shift=Math.round((t-b)/86400000);D.__rebased=true;if(!shift)return;function f(o){if(o&&typeof o.dayOffset==='number')o.dayOffset-=shift;}
(D.courses||[]).forEach(function(c){(c.weights||[]).forEach(f)});(D.finals||[]).forEach(f);(D.groups||[]).forEach(function(g){(g.tasks||[]).forEach(f)});(D.announcements||[]).forEach(f);})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  window.InsightsParts = window.InsightsParts || {};
  window.InsightsState = window.InsightsState || {};

  const KEY = "attend";
  const D = window.InsightsData;
  const U = window.InsightsUtil;
  const esc = window.esc;

  const MIN = Number(D.policy.minPct) || 75;

  const courses = D.attendance.map(a => {
    const total = a.present + a.absent;
    const planned = Math.max(0, Number(a.planned) || 0);
    const now = total ? a.present / total * 100 : 0;
    const misses = Math.max(
      0,
      Math.floor(
        a.present + planned -
        MIN / 100 * (total + planned)
      )
    );

    return {
      ...a,
      total,
      planned,
      now,
      misses,
      best: total + planned
        ? a.present + planned
        : 0
    };
  });

  window.InsightsState[KEY] = window.InsightsState[KEY] || {
    skip: 0
  };

  const state = window.InsightsState[KEY];

  function pct(value) {
    return value.toFixed(1) + "%";
  }

  function projected(c, skip) {
    const denominator = c.total + c.planned;
    if (!denominator) return 0;

    return Math.max(
      0,
      (c.present + c.planned - skip) /
      denominator * 100
    );
  }

  function color(value) {
    if (value < MIN) return "var(--cherry)";
    if (value < MIN + 7) return "var(--accent-cobalt)";
    return "var(--green)";
  }

  function bar(value, accent) {
    const width = Math.max(0, Math.min(100, value));

    return `
      <div style="
        height:9px;
        background:#F1E9DD;
        border-radius:20px;
        overflow:hidden;
        margin:7px 0 4px;
      ">
        <div style="
          height:100%;
          width:${width}%;
          background:${accent};
          border-radius:20px;
          transition:width .2s;
        "></div>
      </div>
    `;
  }

  function courseCard(c) {
    const skip = Math.min(state.skip, c.planned);
    const future = projected(c, skip);
    const best = projected(c, 0);
    const risky = future < MIN;
    const noRecords = c.total === 0;

    return `
      <div class="ed-card" style="
        background:#FBF6EC;
        border:1px solid #EDE3D3;
        border-left:3px solid ${color(future)};
        padding:15px;
        margin-bottom:12px;
      ">
        <div style="
          display:flex;
          justify-content:space-between;
          align-items:flex-start;
          gap:10px;
        ">
          <div>
            <div style="font-weight:700;color:var(--ink-primary)">
              ${esc(c.code)}
            </div>
            <div class="small muted">${esc(c.name || c.code)}</div>
          </div>
          <span class="pill" style="
            background:#FFF;
            color:${color(future)};
            border:1px solid ${color(future)};
          ">
            ${noRecords ? "No records" : pct(c.now) + " now"}
          </span>
        </div>

        <div style="
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;
          margin-top:15px;
        ">
          <div>
            <div class="small muted">Misses left safely</div>
            <div style="
              font-size:23px;
              font-weight:700;
              color:${c.misses === 0 ? "var(--cherry)" : "var(--green)"};
            ">${c.misses}</div>
          </div>
          <div>
            <div class="small muted">Lectures remaining</div>
            <div style="font-size:23px;font-weight:700;color:var(--ink-primary)">
              ${c.planned}
            </div>
          </div>
        </div>

        <div style="margin-top:12px">
          <div class="rowline" style="
            display:flex;
            justify-content:space-between;
            align-items:center;
          ">
            <span class="small muted">Current attendance</span>
            <strong style="color:${color(c.now)}">${pct(c.now)}</strong>
          </div>
          ${bar(c.now, color(c.now))}
        </div>

        <div style="margin-top:12px">
          <div class="rowline" style="
            display:flex;
            justify-content:space-between;
            align-items:center;
          ">
            <span class="small muted">Best case (attend all)</span>
            <strong style="color:var(--green)">${pct(best)}</strong>
          </div>
          ${bar(best, "var(--green)")}
        </div>

        <div style="margin-top:12px">
          <div class="rowline" style="
            display:flex;
            justify-content:space-between;
            align-items:center;
          ">
            <span class="small muted">After skipping ${skip}</span>
            <strong style="color:${color(future)}">${pct(future)}</strong>
          </div>
          ${bar(future, color(future))}
        </div>

        ${risky ? `
          <div style="
            background:#FCE9E8;
            border:1px solid #E9B9B7;
            color:#982F39;
            padding:9px 11px;
            border-radius:9px;
            margin-top:12px;
            font-size:13px;
          ">
            <strong>Attendance warning</strong><br>
            ${noRecords
              ? "No attendance records yet. Check your attendance data."
              : `Skipping ${skip} more lectures puts you below the ${MIN}% minimum.`}
          </div>
        ` : `
          <div style="
            background:#EAF4EA;
            border:1px solid #C7DFC9;
            color:#28643B;
            padding:9px 11px;
            border-radius:9px;
            margin-top:12px;
            font-size:13px;
          ">
            ${noRecords
              ? "Attendance data is not available yet."
              : `Projected to remain above the ${MIN}% minimum.`}
          </div>
        `}

        <div class="small muted" style="margin-top:10px">
          ${c.present} attended · ${c.absent} missed · ${c.planned} remaining
        </div>
      </div>
    `;
  }

  function render() {
    const skip = Math.max(0, Math.min(10, state.skip));
    const affected = courses.filter(c =>
      c.planned > 0 && projected(c, Math.min(skip, c.planned)) < MIN
    );

    const safe = courses.filter(c =>
      c.planned > 0 && projected(c, Math.min(skip, c.planned)) >= MIN
    );

    const lowest = courses
      .filter(c => c.total > 0)
      .sort((a, b) => a.now - b.now)[0];

    const headline = affected.length
      ? `${affected.length} course${affected.length > 1 ? "s" : ""} at risk`
      : lowest
        ? `${pct(lowest.now)} is your lowest current attendance`
        : "Your attendance overview";

    const advice = affected.length
      ? `Prioritise attending ${affected.map(c => c.code).join(", ")}. Your current what-if scenario crosses the minimum.`
      : skip === 0
        ? "Attend upcoming lectures to preserve your attendance buffer. You are viewing the best-case scenario."
        : "Your selected scenario stays above the minimum. Keep an eye on courses with a small attendance buffer.";

    return `
      <section>
        <div class="ed-card" style="
          background:#FBF6EC;
          border:1px solid #E9DFD0;
          padding:17px;
          margin-bottom:14px;
        ">
          <div class="small muted">
            ATTENDANCE INSIGHT
          </div>

          <div style="
            font-family:var(--font-serif);
            font-size:24px;
            color:var(--ink-primary);
            margin:9px 0;
          ">${headline}</div>

          <div class="muted small">
            Minimum required: ${MIN}% ·
            ${safe.length} course${safe.length === 1 ? "" : "s"} currently projected safe
          </div>

          <div style="
  display:flex;
  gap:5px;
  align-items:flex-end;
  height:70px;
  margin-top:17px;
">
  ${courses.map(c => {
    const v = projected(c, Math.min(skip, c.planned));
    return `
      <div style="
        flex:1;
        min-width:0;
        text-align:center;
      ">
        <div style="
          font-size:10px;
          color:#1F1A14;
          margin-bottom:3px;
        ">${Math.round(v)}%</div>
        <div title="${esc(c.code)}: ${pct(v)}" style="
          height:${Math.max(5, v / 100 * 42)}px;
          border-radius:4px 4px 0 0;
          background:${color(v)};
          opacity:.85;
        "></div>
        <div style="
          font-size:9px;
          color:#5b5247;
          margin-top:3px;
          overflow:hidden;
          text-overflow:ellipsis;
          white-space:nowrap;
        ">${esc(c.code)}</div>
      </div>
    `;
  }).join("")}
</div>

          <div class="small muted" style="margin-top:5px">
            Projected end-of-term attendance by course
          </div>
        </div>

        <div class="ed-card" style="
          background:#FFF;
          border:1px solid #E9DFD0;
          padding:16px;
          margin-bottom:14px;
        ">
          <div style="
            font-weight:700;
            color:var(--ink-primary);
            margin-bottom:5px;
          ">What if you skip upcoming lectures?</div>

          <div class="small muted">
            Adjust the number of lectures to miss across your courses.
            Each course uses its own remaining lecture count.
          </div>

          <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            margin:15px 0 7px;
          ">
            <span class="small muted">Lectures skipped</span>
            <strong style="
              color:var(--accent-cobalt);
              font-size:20px;
            ">${skip}</strong>
          </div>

          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value="${skip}"
            data-action="ins-attend-skip"
            aria-label="Number of upcoming lectures to skip"
            style="
              width:100%;
              accent-color:var(--accent-cobalt);
              cursor:pointer;
            "
          >

          <div class="rowline" style="
            display:flex;
            justify-content:space-between;
          ">
            <span class="small muted">0 · Attend all</span>
            <span class="small muted">10 · Skip ten</span>
          </div>

          <button
            class="btn-secondary"
            data-action="ins-attend-reset"
            style="margin-top:12px"
          >Reset to best case</button>
        </div>

        <div style="
          font-weight:700;
          color:var(--ink-primary);
          margin:18px 0 10px;
        ">Course-by-course breakdown</div>

        ${courses.length
          ? courses.map(courseCard).join("")
          : `<div class="ed-card muted">No attendance records available.</div>`
        }

        <div class="ed-card" style="
          background:#F0F5F0;
          border:1px solid #C9DDCE;
          border-left:3px solid var(--green);
          padding:15px;
          margin-top:14px;
        ">
          <div style="font-weight:700;color:var(--ink-primary)">
            Suggested action
          </div>
          <div style="
            color:var(--ink-secondary);
            font-size:13px;
            line-height:1.6;
            margin-top:7px;
          ">${esc(advice)}</div>
        </div>

        <div class="small muted" style="margin-top:12px">
          Calculation uses the supplied attendance records and planned lectures.
          Projection assumes no additional absences beyond your selected scenario.
        </div>
      </section>
    `;
  }

  function handleAction(act, btn) {
    if (act === "ins-attend-skip") {
      state.skip = Math.max(0, Math.min(10, Number(btn.value) || 0));
      window.InsightsRerender();
      return true;
    }

    if (act === "ins-attend-reset") {
      state.skip = 0;
      window.InsightsRerender();
      return true;
    }

    return false;
  }

  window.InsightsParts[KEY] = {
    title: "Attendance Risk and What-If",
    blurb: "Track attendance buffers and simulate the impact of missing upcoming lectures.",
    render,
    handleAction
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  const KEY = "grade";

  window.InsightsState = window.InsightsState || {};
  window.InsightsState[KEY] = window.InsightsState[KEY] || {
    target: 80,
    expanded: {}
  };

  const state = window.InsightsState[KEY];
  const data = window.InsightsData;

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const pct = n => `${n.toFixed(1)}%`;
  const number = n => Number.isFinite(n) ? n : 0;

  function calculate(course) {
    const items = course.weights || [];
    const completed = items.filter(x => x.got !== null);
    const remaining = items.filter(x => x.got === null);

    const earned = completed.reduce(
      (s, x) => s + number(x.weight) * number(x.got) / Math.max(1, number(x.max)), 0
    );

    const completedWeight = completed.reduce((s, x) => s + number(x.weight), 0);
    const remainingWeight = remaining.reduce((s, x) => s + number(x.weight), 0);
    const current = earned;
    const best = earned + remainingWeight;
    const worst = earned;
    const likely = earned + remainingWeight * 0.70;

    const needed = remainingWeight > 0
      ? ((state.target - earned) / remainingWeight) * 100
      : null;

    return {
      completed, remaining, earned, completedWeight,
      remainingWeight, current, best, worst, likely, needed,
      impossible: needed !== null && needed > 100,
      already: needed !== null && needed <= 0
    };
  }

  function bar(value, color) {
    const width = clamp(value, 0, 100);
    return `<div style="height:9px;background:rgba(100,100,100,.12);border-radius:8px;overflow:hidden">
      <div style="height:100%;width:${width}%;background:${color};border-radius:8px;transition:width .3s"></div>
    </div>`;
  }

  function renderCourse(course, index) {
    const result = calculate(course);
    const open = !!state.expanded[course.code];
    const remaining = result.remaining;

    let neededText = result.remainingWeight === 0
      ? "All assessments completed"
      : result.already
        ? "Target already secured"
        : result.impossible
          ? `Target requires ${pct(result.needed)} on remaining work`
          : `You need ${pct(result.needed)} average on remaining work`;

    const statusColor = result.impossible
      ? "var(--cherry)"
      : result.already
        ? "var(--green)"
        : "var(--accent-cobalt)";

    return `
      <div class="ed-card" style="padding:16px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:start">
          <div>
            <div style="font-family:var(--font-serif);font-size:19px;color:var(--ink-primary)">
              ${esc(course.name)}
            </div>
            <div class="small muted">${esc(course.code)} · ${course.credits} credits</div>
          </div>
        </div>

        <div style="margin:16px 0 10px">
          <div class="small muted">Marks earned so far</div>
          <div style="font-size:27px;color:var(--ink-primary);font-family:var(--font-serif)">
            ${pct(result.current)}
          </div>
          ${bar(result.current, "var(--accent-bottle)")}
          <div class="small muted" style="margin-top:5px">
            ${result.completedWeight.toFixed(1)}% of course weight completed
          </div>
        </div>

        <div class="small muted" style="margin-bottom:8px">Final grade scenarios</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px">
          <div>
            <div class="small muted">Worst</div>
            <strong style="color:var(--cherry)">${pct(result.worst)}</strong>
          </div>
          <div>
            <div class="small muted">Likely</div>
            <strong style="color:var(--accent-cobalt)">${pct(result.likely)}</strong>
          </div>
          <div>
            <div class="small muted">Best</div>
            <strong style="color:var(--green)">${pct(result.best)}</strong>
          </div>
        </div>

        <div style="margin-top:16px;padding:12px;border-radius:10px;background:rgba(100,100,100,.06)">
          <div class="small muted">Your ${state.target}% target</div>
          <div style="font-size:17px;font-weight:600;color:${statusColor};margin-top:4px">
            ${neededText}
          </div>
          ${result.remainingWeight > 0 ? `
            <div class="small muted" style="margin-top:5px">
              ${remaining.length} assessment${remaining.length === 1 ? "" : "s"} remaining ·
              ${result.remainingWeight.toFixed(1)}% of course weight
            </div>` : ""}
        </div>

        <button class="btn-secondary"
          style="margin-top:13px;width:100%"
          data-action="ins-grade-toggle"
          data-course="${esc(course.code)}">
          ${open ? "Hide remaining assessments" : "View remaining assessments"}
          (${remaining.length})
        </button>

        ${open ? `
          <div style="margin-top:12px">
            ${remaining.length ? remaining.map(item => `
              <div class="rowline" style="padding:9px 0;display:flex;justify-content:space-between;gap:10px">
                <div>
                  <div>${esc(item.item)}</div>
                  <div class="small muted">
                    ${item.dayOffset == null ? "No date set" :
                      item.dayOffset < 0 ? `${Math.abs(item.dayOffset)} days overdue` :
                      item.dayOffset === 0 ? "Due today" : `Due in ${item.dayOffset} days`}
                  </div>
                </div>
                <span class="pill">${number(item.weight)}% weight</span>
              </div>
            `).join("") : `<div class="small muted">No remaining assessments.</div>`}
          </div>
        ` : ""}

        <div style="margin-top:13px;padding-top:11px;border-top:1px solid rgba(100,100,100,.15)">
          <div class="small muted">Suggested action</div>
          <div style="margin-top:5px;color:var(--ink-primary)">
            ${result.impossible
              ? "This target is currently out of reach. Consider prioritising achievable improvements."
              : result.already
                ? "Protect your secured target by maintaining consistent performance."
                : remaining.length
                  ? `Prioritise ${esc(remaining.slice().sort((a,b) => number(b.weight)-number(a.weight))[0].item)}, your highest-weight remaining assessment.`
                  : "Review your completed marks and check for any grading discrepancies."}
          </div>
        </div>
      </div>`;
  }

  window.InsightsParts = window.InsightsParts || {};

  window.InsightsParts[KEY] = {
    title: "Grade Trajectory",
    blurb: "See where your marks stand, explore possible final grades, and calculate what you need to reach your target.",

    render() {
      const courses = data.courses || [];

      if (!courses.length) {
        return `<div class="ed-card"><div class="muted">No course grade data available yet.</div></div>`;
      }

      const overall = courses.map(calculate);
      const totalEarned = overall.reduce((s, x) => s + x.earned, 0);
      const totalRemaining = overall.reduce((s, x) => s + x.remainingWeight, 0);
      const totalWeight = overall.reduce(
        (s, x) => s + x.completedWeight + x.remainingWeight, 0
      );

      return `
        <div class="ed-card" style="padding:16px;margin-bottom:14px">
          <div style="font-family:var(--font-serif);font-size:23px;margin-top:10px;color:var(--ink-primary)">
            Your grades are still in motion.
          </div>
          <p class="small muted">
            Track completed work, estimate your final results, and find the average needed on outstanding assessments.
          </p>

          <div style="margin-top:15px">
            <label class="small muted" for="ins-grade-target">
              Set your target final percentage
            </label>
            <div style="display:flex;align-items:center;gap:12px;margin-top:8px">
              <input id="ins-grade-target" type="range"
                min="40" max="100" step="5"
                value="${state.target}"
                data-action="ins-grade-target"
                style="flex:1;accent-color:var(--cherry)">
              <strong style="font-size:20px;color:var(--cherry);min-width:48px">
                ${state.target}%
              </strong>
            </div>
            <div class="small muted">Adjust the target to recalculate every course instantly.</div>
          </div>

          <div style="margin-top:16px">
            <div class="small muted">Recorded marks across course assessments</div>
            <div style="font-size:26px;font-family:var(--font-serif);margin-top:4px">
              ${pct(totalWeight ? totalEarned / courses.length : 0)}
            </div>
            <div class="small muted">
  ${courses.length} courses · ${(courses.length ? totalRemaining / courses.length : 0).toFixed(1)}% of assessment weight still to come per course
</div>
          </div>
        </div>

        ${courses.map(renderCourse).join("")}

        <div class="small muted" style="padding:8px 2px">
          Estimates assume remaining assessments can score between 0% and 100%.
          Likely scenarios assume 70% on outstanding work. These are planning estimates, not official grades.
        </div>`;
    },

    handleAction(act, btn) {
      if (act === "ins-grade-toggle") {
        const code = btn.dataset.course;
        if (!code) return false;

        state.expanded[code] = !state.expanded[code];
        window.InsightsRerender();
        return true;
      }

      if (act === "ins-grade-target") {
        const value = Number(btn.value);
        if (!Number.isFinite(value)) return false;

        state.target = clamp(value, 40, 100);
        window.InsightsRerender();
        return true;
      }

      return false;
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  const KEY = "clash";

  window.InsightsParts = window.InsightsParts || {};
  window.InsightsState = window.InsightsState || {};

  const esc = window.esc;
  const data = window.InsightsData;

  const part = {
    title: "Deadline Clash Finder",
    blurb: "Spot overloaded days in the next 14 days and decide what to tackle first.",

    render() {
      const state = window.InsightsState[KEY] || {
        priority: "earliest",
        showLectures: true
      };
      window.InsightsState[KEY] = state;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const days = {};

      function add(dayOffset, title, type, course, extra) {
        if (dayOffset === null || dayOffset < 0 || dayOffset > 13) return;

        const date = new Date(today);
        date.setDate(date.getDate() + dayOffset);
        const key = date.toISOString().slice(0, 10);

        if (!days[key]) days[key] = {
          date,
          items: []
        };

        days[key].items.push({
          title,
          type,
          course,
          extra: extra || ""
        });
      }

      data.courses.forEach(course => {
        (course.weights || []).forEach(item => {
          if (item.got !== null) return;
          add(
            item.dayOffset,
            item.item,
            "Assessment",
            course.code,
            item.max != null ? "Max " + item.max : ""
          );
        });
      });

      (data.finals || []).forEach(item => {
        add(
          item.dayOffset,
          item.title,
          "Final exam",
          item.code,
          [item.time, item.mode].filter(Boolean).join(" · ")
        );
      });

      (data.groups || []).forEach(group => {
        (group.tasks || []).forEach(task => {
          if (task.done) return;
          add(
            task.dayOffset,
            task.title,
            "Group task",
            group.course,
            task.owner ? "Owner: " + task.owner : ""
          );
        });
      });

      if (state.showLectures) {
        const schedule = data.schedule || {};
        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

        for (let offset = 0; offset < 14; offset++) {
          const date = new Date(today);
          date.setDate(date.getDate() + offset);
          const weekday = weekdays[date.getDay()];
          const lectures = schedule[weekday] || [];

          lectures.forEach(lecture => {
            add(
              offset,
              lecture.c + (lecture.t ? " · " + lecture.t : ""),
              "Lecture",
              lecture.c,
              lecture.room || ""
            );
          });
        }
      }

      const ordered = Object.values(days).sort(
        (a, b) => a.date - b.date
      );

      ordered.forEach(day => {
        day.items.sort((a, b) => {
          const rank = {
            "Final exam": 0,
            Assessment: 1,
            "Group task": 2,
            Lecture: 3
          };
          return rank[a.type] - rank[b.type];
        });
      });

      const clashes = ordered.filter(
        day => day.items.filter(i => i.type !== "Lecture").length >= 2
      );

      const busiest = ordered.reduce((max, day) => {
        const count = day.items.filter(i => i.type !== "Lecture").length;
        return Math.max(max, count);
      }, 0);

      const assessmentCount = ordered.reduce(
        (sum, day) => sum + day.items.filter(i => i.type !== "Lecture").length,
        0
      );

      const firstClash = clashes[0];
      const fmt = date => date.toLocaleDateString("en-IN", {
        weekday: "short",
        month: "short",
        day: "numeric"
      });

      const maxBar = Math.max(1, ...ordered.map(
        d => d.items.filter(i => i.type !== "Lecture").length
      ));

      const bars = ordered.map(day => {
        const count = day.items.filter(i => i.type !== "Lecture").length;
        const height = Math.max(3, count / maxBar * 65);
        const label = ["S", "M", "T", "W", "T", "F", "S"][day.date.getDay()];
        const fullDate = fmt(day.date).split(",")[0];

        return `
          <div style="
            flex:1;
            min-width:0;
            text-align:center;
            display:flex;
            flex-direction:column;
            justify-content:flex-end;
            align-items:center;
            gap:5px;
          ">
            <span class="small" style="
              color:var(--ink-secondary);
              font-weight:600;
              min-height:16px;
              white-space:nowrap;
            ">${count || ""}</span>
            <div style="
              width:65%;
              height:${height}px;
              min-height:3px;
              border-radius:5px 5px 2px 2px;
              background:${count >= 2 ? "var(--cherry)" :
                count === 1 ? "var(--accent-cobalt)" : "#DCE9E0"};
            "></div>
            <span title="${esc(fullDate)}" style="
              color:var(--ink-secondary);
              font-size:10px;
              font-weight:600;
              line-height:12px;
              white-space:nowrap;
            ">${label}</span>
          </div>
        `;
      }).join("");

      const dayRows = ordered.map(day => {
        const actual = day.items.filter(i => i.type !== "Lecture");
        const isClash = actual.length >= 2;

        return `
          <div class="rowline" style="
            padding:12px 0;
            border-bottom:1px solid #EEE6D9;
            border-left:3px solid ${isClash ? "var(--cherry)" : "#DCE9E0"};
            padding-left:11px;
          ">
            <div style="
              display:flex;
              justify-content:space-between;
              align-items:center;
              gap:8px;
              flex-wrap:wrap;
              margin-bottom:8px;
            ">
              <strong style="color:var(--ink-primary)">
                ${esc(fmt(day.date))}
              </strong>
              ${isClash
                ? `<span class="pill" style="color:var(--cherry);border:1px solid var(--cherry)">CLASH · ${actual.length}</span>`
                : `<span class="pill muted">${actual.length} deadline${actual.length === 1 ? "" : "s"}</span>`
              }
            </div>

            ${day.items.map(item => `
              <div style="
                display:flex;
                align-items:flex-start;
                gap:8px;
                padding:5px 0;
              ">
                <span style="
                  width:7px;
                  height:7px;
                  flex-shrink:0;
                  border-radius:50%;
                  margin-top:6px;
                  background:${item.type === "Lecture"
                    ? "#B9C8BE"
                    : isClash ? "var(--cherry)" : "var(--accent-cobalt)"};
                "></span>
                <div style="min-width:0;flex:1">
                  <div style="color:var(--ink-primary)">
                    ${esc(item.title)}
                  </div>
                  <div class="small muted">
                    ${esc(item.type)} · ${esc(item.course)}
                    ${item.extra ? " · " + esc(item.extra) : ""}
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        `;
      }).join("");

      const recommendation = firstClash
        ? `Start with ${firstClash.items.find(i => i.type !== "Lecture").title}, then tackle the remaining tasks in order of urgency. Reserve a separate revision block for any final exam.`
        : assessmentCount
          ? "No multi-deadline clashes detected. Start with the earliest assessment and keep a buffer for unexpected work."
          : "No upcoming dated assessments, finals or group tasks were found in the next 14 days. Check that your course deadlines are up to date.";

      return `
        <div class="ed-card" style="
          background:#FBF6EC;
          border:1px solid #EEE5D8;
          border-top:3px solid var(--cherry);
          padding:16px;
        ">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
            <span class="pill" style="color:var(--cherry)">NEXT 14 DAYS</span>
          </div>

          <h3 style="color:var(--ink-primary);margin:12px 0 5px">
            ${clashes.length
              ? `${clashes.length} deadline clash${clashes.length === 1 ? "" : "es"} detected`
              : "Your upcoming workload"}
          </h3>

          <p class="small muted" style="margin:0">
            ${assessmentCount} outstanding dated items ·
            Busiest day: ${busiest} items
          </p>

          <div style="
            display:grid;
            grid-template-columns:repeat(2,minmax(0,1fr));
            gap:10px;
            margin:16px 0;
          ">
            <div style="background:#fff;padding:12px;border-radius:9px">
              <div class="small muted">Clash days</div>
              <div style="font-size:27px;color:var(--cherry);font-weight:700">
                ${clashes.length}
              </div>
            </div>
            <div style="background:#fff;padding:12px;border-radius:9px">
              <div class="small muted">Peak deadlines</div>
              <div style="font-size:27px;color:var(--accent-cobalt);font-weight:700">
                ${busiest}
              </div>
            </div>
          </div>

          <div style="
            background:#fff;
            border-radius:9px;
            padding:12px 8px 8px;
          ">
            <div style="font-weight:600;color:var(--ink-primary);margin:0 5px 12px">
              Daily workload
            </div>
            <div style="
              height:112px;
              display:flex;
              align-items:flex-end;
              gap:3px;
              overflow:hidden;
            ">
              ${bars}
            </div>
            <div class="small muted" style="text-align:center;margin-top:8px">
              Outstanding deadlines per day · lectures excluded
            </div>
          </div>

          <div style="margin-top:16px">
            <div style="font-weight:700;color:var(--ink-primary);margin-bottom:8px">
              What-if: include lectures as context
            </div>
            <button
              class="btn-secondary"
              data-action="ins-clash-lectures"
              style="width:100%;text-align:left"
            >
              ${state.showLectures ? "✓ Lectures visible" : "＋ Show lectures"}
            </button>
            <p class="small muted" style="margin:6px 0 0">
              Lectures appear in the timeline but never count as deadline clashes.
            </p>
          </div>

          <div style="margin-top:16px">
            <div style="font-weight:700;color:var(--ink-primary);margin-bottom:8px">
              Suggested action
            </div>
            <div style="
              background:#fff;
              border-radius:9px;
              border-left:3px solid var(--green);
              padding:12px;
              color:var(--ink-primary);
              line-height:1.5;
            ">
              ${esc(recommendation)}
            </div>
          </div>
        </div>

        <div class="ed-card" style="
          background:#fff;
          border:1px solid #EEE5D8;
          padding:16px;
          margin-top:12px;
        ">
          <h3 style="margin:0 0 4px;color:var(--ink-primary)">
            Your 14-day timeline
          </h3>
          <p class="small muted" style="margin:0 0 12px">
            Assessments, finals and unfinished group tasks.
            Red marks two or more deadlines on one day.
          </p>

          ${dayRows || `
            <p class="muted small">
              No dated items found in this period.
            </p>
          `}
        </div>
      `;
    },

    handleAction(act, btn) {
      if (act === "lectures") {
        const state = window.InsightsState[KEY] || {};
        state.showLectures = !state.showLectures;
        window.InsightsState[KEY] = state;
        window.InsightsRerender();
        return true;
      }

      return false;
    }
  };

  window.InsightsParts[KEY] = part;
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  const KEY = "action";

  window.InsightsParts = window.InsightsParts || {};
  window.InsightsState = window.InsightsState || {};

  const state = window.InsightsState[KEY] || (window.InsightsState[KEY] = {
    dismissed: []
  });

  const esc = window.esc;
  const data = () => window.InsightsData;

  function dayLabel(offset) {
    if (offset === 0) return "Today";
    if (offset === 1) return "Tomorrow";
    if (offset === -1) return "Yesterday";
    return offset > 0 ? `In ${offset} days` : `${Math.abs(offset)} days ago`;
  }

  function attendanceActions(d) {
    return d.attendance.flatMap(a => {
      const total = a.present + a.absent;
      const planned = a.planned;
      if (!total && !planned) return [];

      const now = total ? a.present / total * 100 : 100;
      const best = (a.present + planned) / (total + planned) * 100;
      const min = d.policy.minPct;

      const misses = Math.max(
        0,
        Math.floor(a.present + planned - min / 100 * (total + planned))
      );

      if (best >= min + 3 && now >= min) return [];

      return [{
        id: `att-${a.code}`,
        type: "attendance",
        priority: now < min ? 1 : 2,
        title: `Attend ${a.code} lectures`,
        reason: now < min
          ? `Currently ${now.toFixed(1)}%. Below the ${min}% minimum.`
          : `Best possible finish is ${best.toFixed(1)}%, close to the ${min}% minimum.`,
        detail: misses === 0
          ? "Every remaining lecture matters."
          : `${misses} more lecture${misses === 1 ? "" : "s"} can be missed at most.`,
        metric: best,
        value: `${best.toFixed(1)}% best case`,
        action: "Protect attendance"
      }];
    });
  }

  function assessmentActions(d) {
    return d.courses.flatMap(course =>
      course.weights.flatMap((w, index) => {
        if (w.got !== null || w.dayOffset === null || w.dayOffset < 0) return [];

        const importance = Number(w.weight) || 0;
        if (importance <= 0) return [];

        return [{
          id: `assessment-${course.code}-${index}`,
          type: "assessment",
          priority: 0,
          urgency: w.dayOffset,
          importance,
          title: `Prepare for ${w.item}`,
          reason: `${course.code}: ${importance}% of the course grade, ${dayLabel(w.dayOffset).toLowerCase()}.`,
          detail: `${course.name} · ${w.max} marks`,
          value: `${importance}% weight`,
          action: "Start preparing"
        }];
      })
    );
  }

  function groupActions(d) {
    return d.groups.flatMap(group =>
      group.tasks.flatMap((task, index) => {
        if (task.done || task.dayOffset === null || task.dayOffset < 0) return [];

        return [{
          id: `group-${group.course}-${group.name}-${index}`,
          type: "group",
          priority: 3,
          urgency: task.dayOffset,
          title: `Complete ${task.title}`,
          reason: `${group.course}: assigned to ${task.owner}, due ${dayLabel(task.dayOffset).toLowerCase()}.`,
          detail: `${group.name} · ${group.members.length} members`,
          value: task.owner,
          action: "Work on task"
        }];
      })
    );
  }

  function collectActions() {
    const d = data();

    const actions = [
      ...assessmentActions(d),
      ...attendanceActions(d),
      ...groupActions(d)
    ];

    return actions.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return (a.urgency ?? 999) - (b.urgency ?? 999) ||
        (b.importance ?? 0) - (a.importance ?? 0);
    });
  }

  function renderAction(a, prominent) {
    const isMain = prominent;
    return `
      <div class="${isMain ? "ed-card" : "rowline"}"
           style="${isMain ? "padding:18px;border-left:4px solid var(--cherry);" : "padding:12px 0;"}">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
          <div style="min-width:0;flex:1;">
            <div style="font-family:var(--font-serif);color:var(--ink-primary);font-size:${isMain ? "21px" : "15px"};">
              ${esc(a.title)}
            </div>
            <div class="small muted" style="margin-top:5px;">
              ${esc(a.reason)}
            </div>
            ${isMain ? `
              <div class="pill-row" style="margin-top:12px;">
                <span class="pill on">${esc(a.value || a.action)}</span>
                <span class="pill">${esc(a.detail || a.type)}</span>
              </div>
            ` : `
              <div class="small muted" style="margin-top:4px;">
                ${esc(a.detail || a.value || a.type)}
              </div>
            `}
          </div>
          <button class="btn-secondary"
                  data-action="ins-action-done"
                  data-id="${esc(a.id)}"
                  style="flex-shrink:0;">
            Done
          </button>
        </div>
      </div>`;
  }

  function render() {
    const all = collectActions();
    const visible = all.filter(a => !state.dismissed.includes(a.id));
    const main = visible[0];
    const runners = visible.slice(1, 3);
    const others = Math.max(0, visible.length - 3);

    if (!main) {
      return `
        <section class="ed-card" style="padding:20px;">
          <div class="pill-row">
            <span class="pill on">All clear</span>
          </div>
          <h3 style="font-family:var(--font-serif);color:var(--green);">
            Nothing urgent today.
          </h3>
          <p class="small muted">
            No pending high-priority assessments, attendance risks, or upcoming group tasks.
          </p>
          <p class="small muted">Keep checking back as deadlines approach.</p>
        </section>`;
    }

    return `
      <section>
        <div class="pill-row" style="margin-bottom:12px;">
          <span class="pill on">Today's priority</span>
        </div>

        ${renderAction(main, true)}

        <div style="margin-top:18px;">
          <div class="small muted" style="margin-bottom:8px;">
            UP NEXT
          </div>
          ${runners.map(a => renderAction(a, false)).join("")}
        </div>

        ${others ? `<details style="margin-top:12px;"><summary class="small muted" style="min-height:44px;display:flex;align-items:center;cursor:pointer;">Show ${others} more ${others === 1 ? "action" : "actions"}</summary>${visible.slice(3).map(a => renderAction(a, false)).join("")}</details>` : ""}
      </section>`;
  }

  function handleAction(act, btn) {
    if (act !== "done") return false;

    const id = btn.dataset.id;
    if (!id) return false;

    if (!state.dismissed.includes(id)) {
      state.dismissed.push(id);
    }

    window.InsightsRerender();
    return true;
  }

  window.InsightsParts[KEY] = {
    title: "Next Best Action",
    blurb: "One clear priority based on your assessments, attendance, and group deadlines.",
    render,
    handleAction
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  'use strict';

  window.InsightsParts = window.InsightsParts || {};
  window.InsightsState = window.InsightsState || {};

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function getState() {
    var st = window.InsightsState.groups;
    if (!st || typeof st !== 'object') {
      st = { filter: 'all', simDays: 0, doneOverrides: {}, initialDone: {} };
      window.InsightsState.groups = st;
    }
    if (!st.doneOverrides) st.doneOverrides = {};
    if (!st.initialDone) st.initialDone = {};
    if (typeof st.simDays !== 'number' || isNaN(st.simDays)) st.simDays = 0;
    if (!st.filter) st.filter = 'all';
    return st;
  }

  function clean(val) {
    var str = val == null ? '' : String(val);
    return typeof esc === 'function'
      ? esc(str)
      : str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getToday() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function shiftDate(base, offsetDays) {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
  }

  function fmtDate(d, withDay) {
    var core = MONTHS[d.getMonth()] + ' ' + d.getDate();
    return withDay ? DAYS[d.getDay()] + ', ' + core : core;
  }

  function describeDue(dayOffset, simDays, isDone, today) {
    var hasOffset = typeof dayOffset === 'number' && !isNaN(dayOffset);
    var cal = hasOffset ? fmtDate(shiftDate(today, dayOffset), false) : '';
    if (isDone) {
      return { text: hasOffset ? 'Done | ' + cal : 'Done', color: 'var(--accent-bottle)', overdue: false };
    }
    if (!hasOffset) {
      return { text: 'No due date', color: 'var(--ink-secondary)', overdue: false };
    }
    var eff = dayOffset - simDays;
    if (eff < 0) {
      return { text: Math.abs(eff) + 'd overdue | ' + cal, color: 'var(--cherry)', overdue: true };
    }
    if (eff === 0) {
      return { text: 'Due today | ' + cal, color: 'var(--cherry)', overdue: false };
    }
    if (eff === 1) {
      return { text: 'Due tomorrow | ' + cal, color: 'var(--accent-cobalt)', overdue: false };
    }
    return { text: 'Due ' + cal + ' (' + eff + 'd)', color: 'var(--ink-secondary)', overdue: false };
  }

  function rankDebtors(mapObj) {
    var list = [];
    for (var k in mapObj) {
      if (Object.prototype.hasOwnProperty.call(mapObj, k)) list.push(mapObj[k]);
    }
    list.sort(function (a, b) {
      if (b.open !== a.open) return b.open - a.open;
      if (b.overdue !== a.overdue) return b.overdue - a.overdue;
      if (a.soonest !== b.soonest) return a.soonest - b.soonest;
      if (a.done !== b.done) return a.done - b.done;
      return a.name.localeCompare(b.name);
    });
    return list;
  }

  function ensureMember(map, name) {
    var label = name ? String(name) : 'Unassigned';
    if (!Object.prototype.hasOwnProperty.call(map, label)) {
      map[label] = { name: label, open: 0, overdue: 0, done: 0, total: 0, soonest: Infinity, groups: {} };
    }
    return map[label];
  }

  function render() {
    var data = window.InsightsData || {};
    var rawGroups = Array.isArray(data.groups) ? data.groups : [];
    var courses = Array.isArray(data.courses) ? data.courses : [];
    var st = getState();
    var today = getToday();

    if (!rawGroups.length) {
      return '<div class="ed-card" style="padding:18px;background:#faf8f4;">' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<strong style="font-family:var(--font-serif);font-size:1.15rem;color:var(--ink-primary);">Group Tracker</strong>' +
        '</div>' +
        '<p class="muted small" style="margin:8px 0 0;">No active group projects found right now.</p></div>';
    }

    var courseMap = {};
    for (var ci = 0; ci < courses.length; ci++) {
      if (courses[ci] && courses[ci].code) courseMap[courses[ci].code] = courses[ci];
    }

    var activeIdx = st.filter === 'all' ? -1 : parseInt(st.filter, 10);
    if (isNaN(activeIdx) || activeIdx < 0 || activeIdx >= rawGroups.length) {
      activeIdx = -1;
      st.filter = 'all';
    }

    var simDays = st.simDays;
    var memberTotals = {};
    var baseOverdueAll = 0;
    var simOverdueAll = 0;
    var totalTasks = 0;
    var doneTasks = 0;
    var openCandidates = [];
    var groupModels = [];

    for (var gi = 0; gi < rawGroups.length; gi++) {
      if (activeIdx !== -1 && gi !== activeIdx) continue;
      var g = rawGroups[gi] || {};
      var gMembers = Array.isArray(g.members) ? g.members : [];
      var gTasks = Array.isArray(g.tasks) ? g.tasks : [];
      var perGroupMap = {};
      for (var mi = 0; mi < gMembers.length; mi++) {
        ensureMember(perGroupMap, gMembers[mi]);
        ensureMember(memberTotals, gMembers[mi]);
      }

      var gDone = 0;
      var gOverdue = 0;
      var taskModels = [];

      for (var ti = 0; ti < gTasks.length; ti++) {
        var t = gTasks[ti] || {};
        var key = gi + '-' + ti;
        if (!Object.prototype.hasOwnProperty.call(st.initialDone, key)) {
          st.initialDone[key] = Boolean(t.done);
        }
        var isDone = Object.prototype.hasOwnProperty.call(st.doneOverrides, key)
          ? Boolean(st.doneOverrides[key])
          : Boolean(t.done);
        var owner = t.owner ? String(t.owner) : 'Unassigned';
        var gm = ensureMember(perGroupMap, owner);
        var tm = ensureMember(memberTotals, owner);
        var hasOff = typeof t.dayOffset === 'number' && !isNaN(t.dayOffset);
        var effOff = hasOff ? t.dayOffset - simDays : Infinity;
        var dueInfo = describeDue(t.dayOffset, simDays, isDone, today);

        gm.total += 1;
        tm.total += 1;
        totalTasks += 1;

        if (isDone) {
          gDone += 1;
          doneTasks += 1;
          gm.done += 1;
          tm.done += 1;
        } else {
          gm.open += 1;
          tm.open += 1;
          tm.groups[g.name || ('Group ' + (gi + 1))] = true;
          if (hasOff && t.dayOffset < 0) baseOverdueAll += 1;
          if (dueInfo.overdue) {
            gOverdue += 1;
            simOverdueAll += 1;
            gm.overdue += 1;
            tm.overdue += 1;
          }
          if (effOff < gm.soonest) gm.soonest = effOff;
          if (effOff < tm.soonest) tm.soonest = effOff;
          openCandidates.push({
            gi: gi,
            ti: ti,
            title: t.title || 'Untitled task',
            owner: owner,
            course: g.course || '',
            groupName: g.name || 'Group',
            effOff: effOff,
            overdue: dueInfo.overdue,
            dueText: dueInfo.text
          });
        }

        taskModels.push({
          gi: gi,
          ti: ti,
          title: t.title || 'Untitled task',
          owner: owner,
          isDone: isDone,
          dueInfo: dueInfo
        });
      }

      var gRanked = rankDebtors(perGroupMap);
      var gTop = gRanked.length && gRanked[0].open > 0 ? gRanked[0] : null;
      var gTie = gTop && gRanked.length > 1 && gRanked[1].open === gTop.open ? gRanked[1] : null;
      var cObj = courseMap[g.course] || null;

      groupModels.push({
        gi: gi,
        course: g.course || 'COURSE',
        courseShort: cObj ? (cObj.short || cObj.name || '') : '',
        name: g.name || ('Group ' + (gi + 1)),
        members: gMembers,
        tasks: taskModels,
        total: gTasks.length,
        done: gDone,
        overdue: gOverdue,
        top: gTop,
        tie: gTie
      });
    }

    var leaderboard = rankDebtors(memberTotals);
    var topDebtor = leaderboard.length && leaderboard[0].open > 0 ? leaderboard[0] : null;
    var tiedDebtor = topDebtor && leaderboard.length > 1 && leaderboard[1].open === topDebtor.open ? leaderboard[1] : null;
    var overallPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    var openTotal = totalTasks - doneTasks;

    var headline = '';
    if (!topDebtor) {
      headline = 'Every tracked task is complete (' + doneTasks + '/' + totalTasks + '), nobody owes work.';
    } else {
      var groupCount = Object.keys(topDebtor.groups).length;
      var isYou = topDebtor.name.toLowerCase() === 'you';
      var lateNote = topDebtor.overdue > 0 ? ' (' + topDebtor.overdue + ' overdue)' : '';
      var tieNote = tiedDebtor ? ', tied in count with ' + clean(tiedDebtor.name) : '';
      headline = clean(topDebtor.name) + (isYou ? ' owe' : ' owes') + ' the most: ' +
        topDebtor.open + ' open task' + (topDebtor.open === 1 ? '' : 's') + lateNote +
        (groupCount > 1 ? ' across ' + groupCount + ' groups' : '') + tieNote + '.';
    }

    openCandidates.sort(function (a, b) {
      var aTop = topDebtor && a.owner === topDebtor.name ? 0 : 1;
      var bTop = topDebtor && b.owner === topDebtor.name ? 0 : 1;
      if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
      if (aTop !== bTop) return aTop - bTop;
      return a.effOff - b.effOff;
    });
    var nextTask = openCandidates.length ? openCandidates[0] : null;

    var circ = 113.1;
    var doneArc = totalTasks ? (doneTasks / totalTasks) * circ : 0;
    var overArc = totalTasks ? Math.min(circ - doneArc, (simOverdueAll / totalTasks) * circ) : 0;
    var refDateStr = fmtDate(shiftDate(today, simDays), true);
    var hasEdits = simDays > 0 || Object.keys(st.doneOverrides).length > 0;

    var maxLoad = 1;
    for (var li = 0; li < leaderboard.length; li++) {
      if (leaderboard[li].total > maxLoad) maxLoad = leaderboard[li].total;
    }

    var html = '<div style="display:grid;gap:14px;width:100%;box-sizing:border-box;">';

    html += '<div class="ed-card" style="padding:16px;background:#faf8f4;border:1px solid rgba(0,0,0,0.08);">';
    html += '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">';
    html += '<div style="flex:1 1 220px;min-width:0;">';
    html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">';
    html += '<span class="muted small" style="font-weight:600;letter-spacing:0.04em;text-transform:uppercase;">Group Tracker</span>';
    html += '';
    html += '<span class="muted small">' + clean(refDateStr) + (simDays > 0 ? ' (+' + simDays + 'd preview)' : '') + '</span>';
    html += '</div>';
    html += '<div style="font-family:var(--font-serif);font-size:clamp(1.06rem,2.3vw,1.3rem);line-height:1.3;color:var(--ink-primary);font-weight:600;">' + headline + '</div>';
    html += '<div class="muted small" style="margin-top:4px;">' + doneTasks + ' of ' + totalTasks + ' tasks done (' + overallPct + '%) | ' +
      simOverdueAll + ' overdue, ' + Math.max(0, openTotal - simOverdueAll) + ' upcoming</div>';
    html += '</div>';

    html += '<svg width="52" height="52" viewBox="0 0 48 48" role="img" aria-label="Overall progress ' + overallPct + ' percent" style="flex:0 0 auto;">' +
      '<circle cx="24" cy="24" r="18" fill="none" stroke="#efeae1" stroke-width="5"></circle>' +
      '<circle cx="24" cy="24" r="18" fill="none" stroke="var(--accent-bottle)" stroke-width="5" stroke-linecap="round" transform="rotate(-90 24 24)" stroke-dasharray="' + doneArc.toFixed(1) + ' ' + circ + '"></circle>' +
      (overArc > 0 ? '<circle cx="24" cy="24" r="18" fill="none" stroke="var(--cherry)" stroke-width="5" transform="rotate(-90 24 24)" stroke-dasharray="' + overArc.toFixed(1) + ' ' + circ + '" stroke-dashoffset="-' + doneArc.toFixed(1) + '"></circle>' : '') +
      '<text x="24" y="24" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="var(--ink-primary)">' + overallPct + '%</text></svg>';
    html += '</div>';

    if (rawGroups.length > 1) {
      html += '<div class="pill-row" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">';
      html += '<button type="button" class="pill' + (activeIdx === -1 ? ' on' : '') + '" data-action="ins-groups-filter" data-filter="all" style="min-height:44px;padding:8px 14px;cursor:pointer;">All groups (' + rawGroups.length + ')</button>';
      for (var fi = 0; fi < rawGroups.length; fi++) {
        var fg = rawGroups[fi] || {};
        html += '<button type="button" class="pill' + (activeIdx === fi ? ' on' : '') + '" data-action="ins-groups-filter" data-filter="' + fi + '" style="min-height:44px;padding:8px 14px;cursor:pointer;">' +
          clean((fg.course ? fg.course + ': ' : '') + (fg.name || ('Group ' + (fi + 1)))) + '</button>';
      }
      html += '</div>';
    }

    if (leaderboard.length) {
      html += '<div style="margin-top:14px;padding:12px;background:#ffffff;border-radius:12px;border:1px solid rgba(0,0,0,0.06);">';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
        '<strong class="small" style="color:var(--ink-primary);">Who owes the most (open vs done load)</strong>' +
        '<span class="muted small">Red: overdue | Blue: due | Green: done</span></div>';
      html += '<div style="display:grid;gap:7px;">';
      for (var bi = 0; bi < leaderboard.length; bi++) {
        var m = leaderboard[bi];
        var overW = (m.overdue / maxLoad) * 100;
        var soonW = ((m.open - m.overdue) / maxLoad) * 100;
        var doneW = (m.done / maxLoad) * 100;
        var isLeader = topDebtor && m.name === topDebtor.name;
        html += '<div style="display:grid;grid-template-columns:minmax(74px,112px) minmax(0,1fr) auto;align-items:center;gap:8px;">' +
          '<span class="small" style="font-weight:' + (isLeader ? '700' : '500') + ';color:' + (isLeader ? 'var(--cherry)' : 'var(--ink-primary)') + ';overflow-wrap:anywhere;">' +
          clean(m.name) + '</span>' +
          '<svg width="100%" height="10" role="img" aria-label="' + clean(m.name) + ': ' + m.open + ' owed, ' + m.done + ' done" style="display:block;border-radius:999px;overflow:hidden;background:#efeae1;">' +
          '<rect x="0%" y="0" width="' + overW.toFixed(1) + '%" height="10" fill="var(--cherry)"></rect>' +
          '<rect x="' + overW.toFixed(1) + '%" y="0" width="' + soonW.toFixed(1) + '%" height="10" fill="var(--accent-cobalt)"></rect>' +
          '<rect x="' + (overW + soonW).toFixed(1) + '%" y="0" width="' + doneW.toFixed(1) + '%" height="10" fill="var(--accent-bottle)" opacity="0.55"></rect></svg>' +
          '<span class="small" style="white-space:nowrap;font-weight:' + (m.open > 0 ? '600' : '400') + ';color:' + (m.overdue > 0 ? 'var(--cherry)' : (m.open > 0 ? 'var(--ink-primary)' : 'var(--accent-bottle)')) + ';">' +
          m.open + ' owed' + (m.overdue > 0 ? ' (' + m.overdue + ' late)' : '') + '</span></div>';
      }
      html += '</div></div>';
    }

    html += '<div style="margin-top:12px;padding:12px;background:#ffffff;border-radius:12px;border:1px solid rgba(0,0,0,0.06);">';
    html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<label class="small" for="ins-groups-range" style="font-weight:600;color:var(--ink-primary);">What-if stall horizon: +' + simDays + ' day' + (simDays === 1 ? '' : 's') + ' with no handoffs</label>' +
      (simDays > 0 ? '' : '') + '</div>';
    html += '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:6px;">' +
      '<input id="ins-groups-range" type="range" min="0" max="10" step="1" value="' + simDays + '" data-action="ins-groups-simdays" style="flex:1 1 160px;min-height:44px;cursor:pointer;accent-color:var(--accent-cobalt);">' +
      '<div class="pill-row" style="display:flex;gap:6px;flex-wrap:wrap;">' +
      '<button type="button" class="pill' + (simDays === 0 ? ' on' : '') + '" data-action="ins-groups-step" data-days="0" style="min-height:44px;padding:6px 12px;cursor:pointer;">Today</button>' +
      '<button type="button" class="pill' + (simDays === 3 ? ' on' : '') + '" data-action="ins-groups-step" data-days="3" style="min-height:44px;padding:6px 12px;cursor:pointer;">+3d</button>' +
      '<button type="button" class="pill' + (simDays === 7 ? ' on' : '') + '" data-action="ins-groups-step" data-days="7" style="min-height:44px;padding:6px 12px;cursor:pointer;">+7d</button>' +
      (hasEdits ? '<button type="button" class="btn-secondary" data-action="ins-groups-reset" style="min-height:44px;padding:6px 12px;cursor:pointer;">Reset</button>' : '') +
      '</div></div>';
    html += '<div class="muted small" style="margin-top:4px;">' +
      (simDays === 0
        ? 'Slide forward to see which pending deliverables slip overdue if nobody finishes work.'
        : 'By ' + clean(refDateStr) + ', overdue tasks shift from ' + baseOverdueAll + ' today to ' + simOverdueAll + '.') + '</div>';
    html += '</div>';

    var actBg = nextTask ? (nextTask.overdue ? '#fdf3f3' : '#f2f5fb') : '#eff6f2';
    var actBorder = nextTask ? (nextTask.overdue ? 'var(--cherry)' : 'var(--accent-cobalt)') : 'var(--accent-bottle)';
    html += '<div style="margin-top:12px;padding:12px 14px;border-radius:12px;background:' + actBg + ';border-left:4px solid ' + actBorder + ';display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">';
    if (nextTask) {
      var selfTask = nextTask.owner.toLowerCase() === 'you';
      html += '<div class="small" style="flex:1 1 210px;color:var(--ink-primary);line-height:1.45;">' +
        '<strong>Suggested action:</strong> ' +
        (selfTask
          ? 'Finish your task "' + clean(nextTask.title) + '" (' + clean(nextTask.course) + ', ' + clean(nextTask.dueText) + ') first so your own handoff does not block ' + clean(nextTask.groupName) + '.'
          : 'Check in with ' + clean(nextTask.owner) + ' on "' + clean(nextTask.title) + '" (' + clean(nextTask.course) + ', ' + clean(nextTask.dueText) + ') to unblock ' + clean(nextTask.groupName) + '.') +
        '</div>' +
        '<button type="button" class="btn-secondary" data-action="ins-groups-toggle" data-gi="' + nextTask.gi + '" data-ti="' + nextTask.ti + '" style="min-height:44px;padding:8px 14px;cursor:pointer;background:#ffffff;">Mark done</button>';
    } else {
      html += '<div class="small" style="color:var(--ink-primary);"><strong>Suggested action:</strong> All tasks in view are done. Run one final formatting check before Moodle submission.</div>';
    }
    html += '</div></div>';

    html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px;">';
    for (var idx = 0; idx < groupModels.length; idx++) {
      var gmCard = groupModels[idx];
      var pct = gmCard.total ? Math.round((gmCard.done / gmCard.total) * 100) : 0;
      var overPct = gmCard.total ? Math.min(100 - pct, Math.round((gmCard.overdue / gmCard.total) * 100)) : 0;
      var oweSummary = !gmCard.top
        ? 'All caught up (0 owed)'
        : clean(gmCard.top.name) + (gmCard.tie ? ' +1' : '') + ' (' + gmCard.top.open + ' open' + (gmCard.top.overdue ? ', ' + gmCard.top.overdue + ' late' : '') + ')';

      html += '<div class="ed-card" style="padding:16px;background:#ffffff;border:1px solid rgba(0,0,0,0.08);display:flex;flex-direction:column;justify-content:space-between;">';
      html += '<div>';
      html += '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
        '<div style="min-width:0;">' +
        '<div class="muted small">' + clean(gmCard.course) + (gmCard.courseShort ? ' | ' + clean(gmCard.courseShort) : '') + '</div>' +
        '<div style="font-family:var(--font-serif);font-size:1.1rem;font-weight:600;color:var(--ink-primary);overflow-wrap:anywhere;">' + clean(gmCard.name) + '</div></div>' +
        '<span class="small" style="font-weight:700;padding:4px 10px;border-radius:999px;background:' + (pct === 100 ? '#eff6f2' : (gmCard.overdue > 0 ? '#fdf3f3' : '#f2f5fb')) + ';color:' + (pct === 100 ? 'var(--accent-bottle)' : (gmCard.overdue > 0 ? 'var(--cherry)' : 'var(--accent-cobalt)')) + ';">' + pct + '%</span></div>';

      html += '<div style="margin-top:10px;">' +
        '<div role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" style="height:10px;border-radius:999px;background:#efeae1;overflow:hidden;display:flex;">' +
        '<div style="width:' + pct + '%;background:var(--accent-bottle);transition:width 220ms ease-out;"></div>' +
        '<div style="width:' + overPct + '%;background:var(--cherry);transition:width 220ms ease-out;"></div></div>' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:6px;">' +
        '<span class="muted small">' + gmCard.done + '/' + gmCard.total + ' done</span>' +
        '<span class="small" style="color:' + (gmCard.top ? (gmCard.top.overdue ? 'var(--cherry)' : 'var(--ink-secondary)') : 'var(--accent-bottle)') + ';font-weight:600;">Most owed: ' + oweSummary + '</span></div></div>';

      if (gmCard.members.length) {
        html += '<div class="muted small" style="margin-top:6px;overflow-wrap:anywhere;">Team: ' + clean(gmCard.members.join(', ')) + '</div>';
      }

      html += '<div style="margin-top:10px;">';
      if (!gmCard.tasks.length) {
        html += '<div class="muted small" style="padding:8px 0;">No tasks logged for this group.</div>';
      }
      for (var tj = 0; tj < gmCard.tasks.length; tj++) {
        var tk = gmCard.tasks[tj];
        var ownerIsTop = !tk.isDone && gmCard.top && tk.owner === gmCard.top.name;
        html += '<div class="rowline" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 0;border-top:1px solid rgba(0,0,0,0.06);">' +
          '<div style="flex:1 1 170px;min-width:0;">' +
          '<div class="small" style="font-weight:600;color:var(--ink-primary);overflow-wrap:anywhere;' + (tk.isDone ? 'text-decoration:line-through;opacity:0.65;' : '') + '">' + clean(tk.title) + '</div>' +
          '<div class="small" style="margin-top:2px;">' +
          '<span style="font-weight:' + (ownerIsTop ? '700' : '500') + ';color:' + (ownerIsTop ? 'var(--cherry)' : 'var(--ink-secondary)') + ';">' + clean(tk.owner) + '</span>' +
          ' <span class="muted">|</span> <span style="color:' + tk.dueInfo.color + ';font-weight:' + (tk.dueInfo.overdue ? '600' : '400') + ';">' + clean(tk.dueInfo.text) + '</span></div></div>' +
          '<button type="button" class="btn-secondary" data-action="ins-groups-toggle" data-gi="' + tk.gi + '" data-ti="' + tk.ti + '" style="min-height:44px;min-width:96px;padding:8px 12px;cursor:pointer;">' +
          (tk.isDone ? 'Undo' : 'Mark done') + '</button></div>';
      }
      html += '</div></div></div>';
    }
    html += '</div></div>';

    return html;
  }

  function rerender() {
    if (typeof window.InsightsRerender === 'function') window.InsightsRerender();
  }

  function handleAction(act, btn) {
    if (!act || act.indexOf('ins-groups-') !== 0) return false;
    var st = getState();
    var data = window.InsightsData || {};
    var groups = Array.isArray(data.groups) ? data.groups : [];

    if (act === 'ins-groups-filter') {
      st.filter = (btn && btn.getAttribute('data-filter')) || 'all';
      rerender();
      return true;
    }
    if (act === 'ins-groups-toggle') {
      var gi = parseInt(btn && btn.getAttribute('data-gi'), 10);
      var ti = parseInt(btn && btn.getAttribute('data-ti'), 10);
      if (!isNaN(gi) && !isNaN(ti) && groups[gi] && Array.isArray(groups[gi].tasks) && groups[gi].tasks[ti]) {
        var task = groups[gi].tasks[ti];
        var key = gi + '-' + ti;
        if (!Object.prototype.hasOwnProperty.call(st.initialDone, key)) {
          st.initialDone[key] = Boolean(task.done);
        }
        var curr = Object.prototype.hasOwnProperty.call(st.doneOverrides, key)
          ? Boolean(st.doneOverrides[key])
          : Boolean(task.done);
        st.doneOverrides[key] = !curr;
        task.done = !curr;
        rerender();
      }
      return true;
    }
    if (act === 'ins-groups-simdays') {
      var v = parseInt(btn && btn.value, 10);
      st.simDays = isNaN(v) ? 0 : Math.max(0, Math.min(10, v));
      rerender();
      return true;
    }
    if (act === 'ins-groups-step') {
      var d = parseInt(btn && btn.getAttribute('data-days'), 10);
      st.simDays = isNaN(d) ? 0 : Math.max(0, Math.min(10, d));
      rerender();
      return true;
    }
    if (act === 'ins-groups-reset') {
      for (var k in st.initialDone) {
        if (Object.prototype.hasOwnProperty.call(st.initialDone, k)) {
          var parts = k.split('-');
          var rGi = parseInt(parts[0], 10);
          var rTi = parseInt(parts[1], 10);
          if (groups[rGi] && groups[rGi].tasks && groups[rGi].tasks[rTi]) {
            groups[rGi].tasks[rTi].done = st.initialDone[k];
          }
        }
      }
      st.doneOverrides = {};
      st.simDays = 0;
      rerender();
      return true;
    }
    return false;
  }

  window.InsightsParts.groups = {
    title: 'Group Tracker',
    blurb: 'See team progress, mark tasks done, spot who owes the most, and test deadline slip.',
    render: render,
    handleAction: handleAction
  };
})();


} catch (e) { console.warn("insights part failed", e); }
try {
/*
 * Campus One Insights - PIECE 4b: Announcement Digest (KEY = digest)
 * Responsive verification:
 * - 360px (portrait & landscape): fluid 100% width, wrapping 44px touch pills, stacked header controls, no horizontal scroll.
 * - 768px (tablet): headline and action buttons align side-by-side; per-course CSS bars expand with minmax(0, 1fr).
 * - 1024px & 1440px (desktop): balanced two-column header rhythm, crisp inline SVG signal bar, comfortable reading measure.
 */
(function () {
  'use strict';

  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var RULE_STRONG = /\b(rule|rules|policy|rubric|open[- ]book|closed[- ]book|no longer|instead of|from now on|waived|prohibited|not allowed|banned|mandatory|compulsory|late penalty|deduction|grace period|formula sheet|cheat sheet|crib sheet|word limit|page limit|time limit)\b/i;
  var CHANGE_VERB = /\b(chang(e|ed|es|ing)|updat(e|ed|es)|revis(e|ed|es)|modif(y|ied)|amend(ed)?|replac(e|ed)|shift(ed)?|mov(e|ed)|extend(ed)?|allow(ed|s)?|permit(ted|s)?|requir(e|ed|es)|enforc(e|ed)|cap(ped)?|count(s|ed)?|must|will not|cannot|can now|only)\b/i;
  var RULE_NOUN = /\b(weight(age|s)?|grading|grade|attendance|submission|format|calculator(s)?|attempt(s)?|proctor(ed|ing)?|mode|venue|room|hall|team(s)?|group size|citation|plagiarism|leave|medical|penalty|cutoff|minimum|threshold)\b|\d+\s*%/i;

  var HL_PRIMARY = new RegExp(
    '(' +
      '\\b(?:moved|shifted|extended|rescheduled|postponed|pushed|changed|revised|updated|reduced|increased|capped|enforced)\\s+(?:by\\s+[^.;,]+?\\s+)?(?:from\\s+[^.;,]+?\\s+)?(?:to|at|by|until)\\s+[^.;,]{1,48}' +
      '|\\bfrom\\s+[^.;,]{1,32}?\\s+to\\s+[^.;,]{1,36}' +
      '|\\binstead of\\s+[^.;,]{1,36}' +
      '|\\b(?:now|no longer|not)\\s+(?:counts?|allowed|permitted|mandatory|compulsory|required|accepted|graded|open[- ]book|closed[- ]book|online|in[- ]person)(?:\\s+[^.;,]{1,28})?' +
      '|\\bmust\\s+(?:be\\s+)?[^.;,]{1,42}' +
      '|\\b(?:waived|cancelled|canceled|mandatory|compulsory|open[- ]book|closed[- ]book)\\b' +
    ')',
    'gi'
  );
  var HL_FALLBACK = new RegExp(
    '(' +
      '\\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?\\s+\\d{1,2}(?:,\\s*\\d{1,2}:\\d{2}\\s*(?:AM|PM)?)?' +
      '|\\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:day)?(?:\\s+\\d{1,2}:\\d{2}(?:-\\d{1,2}:\\d{2})?)?\\b' +
      '|\\b\\d{1,2}:\\d{2}\\s*(?:AM|PM)?(?:-\\d{1,2}:\\d{2}\\s*(?:AM|PM)?)?' +
      '|\\b\\d+\\s*(?:%|(?:days?|hours?|mins?|minutes?|members?|attempts?|pages?|words?)\\b)' +
      '|\\b(?:Chanakya|Hall|Room)\\s*\\w+\\b' +
    ')',
    'gi'
  );

  function e(val) {
    var s = String(val == null ? '' : val);
    return typeof esc === 'function'
      ? esc(s)
      : s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function makeId(a, idx) {
    var raw = (a.course || '') + '|' + (a.title || '') + '|' + String(a.dayOffset) + '|' + idx;
    var h = 5381;
    for (var i = 0; i < raw.length; i++) h = ((h << 5) + h) ^ raw.charCodeAt(i);
    return 'dg' + (h >>> 0).toString(36);
  }

  function baseToday() {
    var u = window.InsightsUtil;
    var now = (u && u.today instanceof Date) ? u.today : new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function fmtCal(offset) {
    if (offset == null || isNaN(offset)) return 'Unscheduled';
    var d = baseToday();
    d.setDate(d.getDate() + Number(offset));
    return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
  }

  function fmtRel(offset) {
    if (offset == null || isNaN(offset)) return 'No date';
    var n = Number(offset);
    var cal = fmtCal(n);
    if (n === 0) return 'Today (' + cal + ')';
    if (n === -1) return 'Yesterday (' + cal + ')';
    if (n < -1) return Math.abs(n) + 'd ago (' + cal + ')';
    if (n === 1) return 'Tomorrow (' + cal + ')';
    return 'In ' + n + 'd (' + cal + ')';
  }

  function isRuleChange(a) {
    if (!a) return false;
    if (a.changesRule === true) return true;
    var txt = String(a.title || '') + ' ' + String(a.detail || '');
    return RULE_STRONG.test(txt) || (CHANGE_VERB.test(txt) && RULE_NOUN.test(txt));
  }

  function highlightChange(text, isDate) {
    var str = String(text == null ? '' : text);
    if (!str) return '';
    HL_PRIMARY.lastIndex = 0;
    HL_FALLBACK.lastIndex = 0;
    var re = HL_PRIMARY.test(str) ? HL_PRIMARY : (HL_FALLBACK.test(str) ? HL_FALLBACK : null);
    var st = isDate
      ? 'background:#fdecec;color:var(--cherry);padding:1px 6px;border-radius:4px;font-weight:600;border-bottom:1.5px solid var(--cherry);'
      : 'background:#eaf1ff;color:var(--accent-cobalt);padding:1px 6px;border-radius:4px;font-weight:600;border-bottom:1.5px solid var(--accent-cobalt);';
    if (!re) return '<mark style="' + st + '">' + e(str) + '</mark>';
    re.lastIndex = 0;
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(str)) !== null) {
      if (m.index > last) out += e(str.slice(last, m.index));
      out += '<mark style="' + st + '">' + e(m[0]) + '</mark>';
      last = m.index + m[0].length;
      if (!m[0].length) re.lastIndex++;
    }
    if (last < str.length) out += e(str.slice(last));
    return out;
  }

  function getState() {
    window.InsightsState = window.InsightsState || {};
    var st = window.InsightsState.digest;
    if (!st || typeof st !== 'object') {
      st = { course: 'ALL', windowDays: 'all', readMap: {} };
      window.InsightsState.digest = st;
    }
    if (!st.course) st.course = 'ALL';
    if (!st.windowDays) st.windowDays = 'all';
    if (!st.readMap || typeof st.readMap !== 'object') st.readMap = {};
    return st;
  }

  function buildModel(st) {
    var D = window.InsightsData || {};
    var courses = Array.isArray(D.courses) ? D.courses : [];
    var rawAnn = Array.isArray(D.announcements) ? D.announcements : [];
    var finals = Array.isArray(D.finals) ? D.finals : [];
    var groups = Array.isArray(D.groups) ? D.groups : [];
    var cMap = {};
    var cOrder = [];

    function ensureCourse(code, obj) {
      if (!code) return;
      if (!cMap[code]) {
        cMap[code] = {
          code: code,
          short: (obj && (obj.short || obj.name)) || code,
          name: (obj && obj.name) || code,
          openWeight: 0,
          soonest: null,
          dateCnt: 0,
          ruleCnt: 0,
          noiseCnt: 0,
          unreadCnt: 0
        };
        cOrder.push(code);
      }
    }

    function considerDeadline(info, label, off) {
      if (off == null || isNaN(off) || Number(off) < 0) return;
      var n = Number(off);
      if (!info.soonest || n < info.soonest.dayOffset) info.soonest = { label: label, dayOffset: n };
    }

    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      ensureCourse(c.code, c);
      var ws = Array.isArray(c.weights) ? c.weights : [];
      for (var w = 0; w < ws.length; w++) {
        if (ws[w].got === null) {
          cMap[c.code].openWeight += Number(ws[w].weight || 0);
          considerDeadline(cMap[c.code], ws[w].item + ' (' + ws[w].weight + '% wt)', ws[w].dayOffset);
        }
      }
    }
    for (var f = 0; f < finals.length; f++) {
      ensureCourse(finals[f].code, null);
      considerDeadline(cMap[finals[f].code], finals[f].title, finals[f].dayOffset);
    }
    for (var g = 0; g < groups.length; g++) {
      ensureCourse(groups[g].course, null);
      var ts = Array.isArray(groups[g].tasks) ? groups[g].tasks : [];
      for (var t = 0; t < ts.length; t++) {
        if (!ts[t].done) considerDeadline(cMap[groups[g].course], 'Team: ' + ts[t].title, ts[t].dayOffset);
      }
    }

    var lim = st.windowDays === 'all' ? null : Number(st.windowDays);
    var allQual = [];
    var winQual = [];
    var winNoise = 0;

    for (var aIdx = 0; aIdx < rawAnn.length; aIdx++) {
      var a = rawAnn[aIdx] || {};
      var code = a.course || 'GEN';
      ensureCourse(code, null);
      var inWin = lim === null || (a.dayOffset != null && Number(a.dayOffset) >= -lim);
      var isDate = Boolean(a.changesDate);
      var isRule = isRuleChange(a);
      if (!isDate && !isRule) {
        if (inWin) {
          cMap[code].noiseCnt++;
          winNoise++;
        }
        continue;
      }
      var id = makeId(a, aIdx);
      var item = {
        id: id,
        course: code,
        title: String(a.title || 'Course update'),
        detail: String(a.detail || ''),
        dayOffset: a.dayOffset,
        isDate: isDate,
        isRule: isRule,
        unread: !st.readMap[id]
      };
      allQual.push(item);
      if (inWin) {
        winQual.push(item);
        if (isDate) cMap[code].dateCnt++;
        else cMap[code].ruleCnt++;
        if (item.unread) cMap[code].unreadCnt++;
      }
    }

    winQual.sort(function (x, y) {
      var dx = x.dayOffset == null ? -9999 : Number(x.dayOffset);
      var dy = y.dayOffset == null ? -9999 : Number(y.dayOffset);
      if (dy !== dx) return dy - dx;
      return (y.isDate ? 1 : 0) - (x.isDate ? 1 : 0);
    });

    if (st.course !== 'ALL' && !cMap[st.course]) st.course = 'ALL';
    var visible = [];
    for (var v = 0; v < winQual.length; v++) {
      if (st.course === 'ALL' || winQual[v].course === st.course) visible.push(winQual[v]);
    }
    return { cMap: cMap, cOrder: cOrder, allQual: allQual, winQual: winQual, visible: visible, winNoise: winNoise, totalRaw: rawAnn.length };
  }

  function render() {
    var st = getState();
    var m = buildModel(st);
    var visUnread = [];
    var winUnread = 0;
    var allUnread = 0;
    var winDates = 0;
    var winRules = 0;
    var exposedCourses = {};
    var exposedWeight = 0;

    for (var i = 0; i < m.allQual.length; i++) if (m.allQual[i].unread) allUnread++;
    for (var j = 0; j < m.winQual.length; j++) {
      var wq = m.winQual[j];
      if (wq.isDate) winDates++;
      else winRules++;
      if (wq.unread) {
        winUnread++;
        if (!exposedCourses[wq.course]) {
          exposedCourses[wq.course] = true;
          exposedWeight += m.cMap[wq.course].openWeight;
        }
      }
    }
    for (var k = 0; k < m.visible.length; k++) if (m.visible[k].unread) visUnread.push(m.visible[k]);

    var winTotal = m.winQual.length + m.winNoise;
    var dPct = winTotal ? Math.round((winDates / winTotal) * 100) : 0;
    var rPct = winTotal ? Math.round((winRules / winTotal) * 100) : 0;
    var nPct = Math.max(0, 100 - dPct - rPct);

    var headline = visUnread.length > 0
      ? visUnread.length + ' unread rule or date ' + (visUnread.length === 1 ? 'change' : 'changes') +
        (st.course === 'ALL' ? ' across ' + Object.keys(exposedCourses).length + ' courses' : ' in ' + st.course) +
        ' (' + m.winNoise + ' routine ' + (m.winNoise === 1 ? 'post' : 'posts') + ' muted)'
      : 'All ' + m.visible.length + ' high-impact date and rule updates in this view are acknowledged';

    var maxBar = 1;
    for (var b = 0; b < m.cOrder.length; b++) {
      var ci = m.cMap[m.cOrder[b]];
      var tot = ci.dateCnt + ci.ruleCnt + ci.noiseCnt;
      if (tot > maxBar) maxBar = tot;
    }

    var barsHtml = '';
    for (var cIdx = 0; cIdx < m.cOrder.length; cIdx++) {
      var code = m.cOrder[cIdx];
      var info = m.cMap[code];
      var wD = Math.round((info.dateCnt / maxBar) * 100);
      var wR = Math.round((info.ruleCnt / maxBar) * 100);
      var wN = Math.round((info.noiseCnt / maxBar) * 100);
      var hi = st.course === code ? 'background:#fff9f2;border-radius:6px;padding:3px 6px;' : 'padding:2px 6px;';
      barsHtml +=
        '<div style="display:grid;grid-template-columns:minmax(78px,96px) minmax(0,1fr) auto;align-items:center;gap:8px;' + hi + '">' +
          '<span class="small" style="font-weight:600;color:var(--ink-primary);display:inline-flex;align-items:center;gap:5px;">' +
            (info.unreadCnt > 0 ? '<span style="width:7px;height:7px;border-radius:50%;background:var(--cherry);display:inline-block;flex-shrink:0;"></span>' : '') +
            e(code) +
          '</span>' +
          '<div style="height:9px;background:#efeae0;border-radius:99px;overflow:hidden;display:flex;">' +
            (wD ? '<span style="width:' + wD + '%;background:var(--cherry);"></span>' : '') +
            (wR ? '<span style="width:' + wR + '%;background:var(--accent-cobalt);"></span>' : '') +
            (wN ? '<span style="width:' + wN + '%;background:#d7d0c3;"></span>' : '') +
          '</div>' +
          '<span class="small muted" style="min-width:54px;text-align:right;">' + (info.dateCnt + info.ruleCnt) + ' chg</span>' +
        '</div>';
    }

    var winOpts = [['2', '2d ago'], ['5', '5d ago'], ['10', '10d ago'], ['all', 'All term']];
    var winPills = '';
    for (var wo = 0; wo < winOpts.length; wo++) {
      var isW = String(st.windowDays) === winOpts[wo][0];
      winPills +=
        '<button type="button" class="pill' + (isW ? ' on' : '') + '" aria-pressed="' + isW + '" ' +
        'data-action="ins-digest-window" data-days="' + winOpts[wo][0] + '" ' +
        'style="min-height:44px;padding:8px 14px;cursor:pointer;touch-action:manipulation;">' + e(winOpts[wo][1]) + '</button>';
    }

    var coursePills =
      '<button type="button" class="pill' + (st.course === 'ALL' ? ' on' : '') + '" aria-pressed="' + (st.course === 'ALL') + '" ' +
      'data-action="ins-digest-course" data-course="ALL" style="min-height:44px;padding:8px 14px;cursor:pointer;touch-action:manipulation;">' +
      'All (' + m.winQual.length + ')' +
      (winUnread > 0 ? ' <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--cherry);margin-left:4px;vertical-align:middle;"></span>' : '') +
      '</button>';
    for (var cp = 0; cp < m.cOrder.length; cp++) {
      var cc = m.cOrder[cp];
      var cf = m.cMap[cc];
      var onC = st.course === cc;
      coursePills +=
        '<button type="button" class="pill' + (onC ? ' on' : '') + '" aria-pressed="' + onC + '" ' +
        'data-action="ins-digest-course" data-course="' + e(cc) + '" ' +
        'style="min-height:44px;padding:8px 13px;cursor:pointer;touch-action:manipulation;">' +
        e(cc) + ' (' + (cf.dateCnt + cf.ruleCnt) + ')' +
        (cf.unreadCnt > 0 ? ' <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--cherry);margin-left:4px;vertical-align:middle;"></span>' : '') +
        '</button>';
    }

    var listHtml = '';
    if (!m.visible.length) {
      listHtml =
        '<div class="rowline" style="padding:16px;background:#faf8f3;border-radius:12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">' +
          '<span class="muted">No date shifts or rule changes match this filter window.</span>' +
          ((st.course !== 'ALL' || st.windowDays !== 'all')
            ? '<button type="button" class="btn-secondary small" data-action="ins-digest-reset-filters" style="min-height:44px;padding:8px 14px;cursor:pointer;">Show all updates</button>'
            : '') +
        '</div>';
    } else {
      for (var r = 0; r < m.visible.length; r++) {
        var it = m.visible[r];
        var ci2 = m.cMap[it.course];
        var badgeTxt = it.isDate && it.isRule ? 'DATE + RULE' : (it.isDate ? 'DATE SHIFT' : 'RULE CHANGE');
        var badgeStyle = it.isDate
          ? 'background:#fdecec;color:var(--cherry);border:1px solid rgba(185,28,44,0.22);'
          : 'background:#eaf1ff;color:var(--accent-cobalt);border:1px solid rgba(30,78,180,0.22);';
        var bodyHtml = it.detail ? highlightChange(it.detail, it.isDate) : '';
        var titleHtml = it.detail ? e(it.title) : highlightChange(it.title, it.isDate);
        listHtml +=
          '<div class="rowline" style="padding:13px 14px;margin-bottom:8px;border-radius:12px;background:' + (it.unread ? '#fffdf9' : '#f8f6f0') + ';' +
          'border:1px solid rgba(0,0,0,0.08);border-left:3.5px solid ' + (it.unread ? (it.isDate ? 'var(--cherry)' : 'var(--accent-cobalt)') : '#d5cfc2') + ';transition:background 180ms ease-out;">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:7px;">' +
                (it.unread ? '<span title="Unread update" aria-label="Unread" style="width:9px;height:9px;border-radius:50%;background:var(--cherry);box-shadow:0 0 0 3px rgba(190,30,45,0.14);display:inline-block;"></span>' : '') +
                '<span class="small" style="font-weight:700;padding:2px 8px;border-radius:99px;' + badgeStyle + '">' + badgeTxt + '</span>' +
                '<strong class="small" style="color:var(--ink-primary);">' + e(it.course) + ' - ' + e(ci2.short) + '</strong>' +
              '</div>' +
              '<span class="small muted">' + e(fmtRel(it.dayOffset)) + '</span>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px;">' +
              '<div style="flex:1 1 220px;min-width:0;overflow-wrap:anywhere;">' +
                '<div style="font-weight:600;color:var(--ink-primary);margin-bottom:4px;">' + titleHtml + '</div>' +
                (bodyHtml ? '<div class="small" style="color:var(--ink-secondary);line-height:1.5;">' + bodyHtml + '</div>' : '') +
                (ci2.soonest
                  ? '<div class="small muted" style="margin-top:6px;">Upcoming in ' + e(it.course) + ': ' + e(ci2.soonest.label) + ' on ' + e(fmtCal(ci2.soonest.dayOffset)) + '</div>'
                  : '') +
              '</div>' +
              (it.unread
                ? '<button type="button" class="btn-secondary small" data-action="ins-digest-read-one" data-id="' + e(it.id) + '" style="min-height:44px;padding:8px 13px;cursor:pointer;flex-shrink:0;touch-action:manipulation;">Clear dot</button>'
                : '<span class="small muted" style="align-self:center;padding:6px 8px;">Cleared</span>') +
            '</div>' +
          '</div>';
      }
    }

    var topUrgent = visUnread.slice().sort(function (x, y) {
      var sx = m.cMap[x.course].soonest ? m.cMap[x.course].soonest.dayOffset : 999;
      var sy = m.cMap[y.course].soonest ? m.cMap[y.course].soonest.dayOffset : 999;
      if (sx !== sy) return sx - sy;
      return (y.isDate ? 1 : 0) - (x.isDate ? 1 : 0);
    })[0];

    var actionHtml = '';
    if (topUrgent) {
      var tc = m.cMap[topUrgent.course];
      var hook = tc.soonest ? ' before ' + tc.soonest.label + ' (' + fmtCal(tc.soonest.dayOffset) + ')' : ' today (' + fmtCal(0) + ')';
      actionHtml =
        '<div style="flex:1 1 220px;"><strong style="color:var(--accent-bottle);">Suggested action:</strong> Update your plan for <strong>' +
        e(topUrgent.course) + '</strong> (' + e(topUrgent.title) + ')' + e(hook) + ', then clear its unread dot.</div>' +
        '<button type="button" class="btn-secondary small" data-action="ins-digest-read-one" data-id="' + e(topUrgent.id) + '" style="min-height:44px;padding:8px 14px;cursor:pointer;flex-shrink:0;">Acknowledge top item</button>';
    } else if (allUnread > 0) {
      actionHtml =
        '<div style="flex:1 1 220px;"><strong style="color:var(--accent-bottle);">Suggested action:</strong> This filter is clear, but ' + allUnread + ' unread ' +
        (allUnread === 1 ? 'change remains' : 'changes remain') + ' in other courses or dates.</div>' +
        '<button type="button" class="btn-secondary small" data-action="ins-digest-reset-filters" style="min-height:44px;padding:8px 14px;cursor:pointer;flex-shrink:0;">Review remaining (' + allUnread + ')</button>';
    } else {
      actionHtml =
        '<div style="flex:1 1 220px;"><strong style="color:var(--accent-bottle);">Suggested action:</strong> Calendar and rules are synced as of ' + e(fmtCal(0)) + '. Re-check digest before your next assessment window.</div>';
    }

    return (
      '<div style="width:100%;box-sizing:border-box;">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px;">' +
          '<div style="flex:1 1 240px;min-width:0;">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:5px;">' +
              '' +
              '<span class="small muted">Live as of ' + e(fmtCal(0)) + '</span>' +
            '</div>' +
            '<div style="font-family:var(--font-serif);font-size:clamp(1.06rem,2.3vw,1.3rem);font-weight:700;color:var(--ink-primary);line-height:1.3;">' + e(headline) + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
            (visUnread.length > 0
              ? '<button type="button" class="btn-secondary" data-action="ins-digest-clear-unread" style="min-height:44px;padding:8px 15px;cursor:pointer;touch-action:manipulation;">Clear unread (' + visUnread.length + ')</button>'
              : (m.allQual.length > 0 && allUnread === 0
                ? '<button type="button" class="btn-secondary small" data-action="ins-digest-reset-unread" style="min-height:44px;padding:8px 14px;cursor:pointer;touch-action:manipulation;">Restore unread dots</button>'
                : '')) +
          '</div>' +
        '</div>' +
        '<div class="ed-card" style="background:#faf7f0;padding:12px 14px;border-radius:14px;margin-bottom:12px;border:1px solid rgba(0,0,0,0.07);">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px;">' +
            '<span class="small" style="font-weight:600;color:var(--ink-primary);">Signal vs. routine noise (' + m.winQual.length + ' of ' + winTotal + ' posts actionable)</span>' +
            '<span class="small muted">' +
              '<span style="color:var(--cherry);font-weight:600;">Date: ' + winDates + '</span> | ' +
              '<span style="color:var(--accent-cobalt);font-weight:600;">Rule: ' + winRules + '</span> | ' +
              'Muted: ' + m.winNoise +
            '</span>' +
          '</div>' +
          '<svg role="img" aria-label="Announcement signal ratio" viewBox="0 0 100 6" preserveAspectRatio="none" style="width:100%;height:10px;border-radius:99px;display:block;overflow:hidden;background:#efeae0;margin-bottom:10px;">' +
            '<rect x="0" y="0" width="' + dPct + '" height="6" fill="var(--cherry)"></rect>' +
            '<rect x="' + dPct + '" y="0" width="' + rPct + '" height="6" fill="var(--accent-cobalt)"></rect>' +
            '<rect x="' + (dPct + rPct) + '" y="0" width="' + nPct + '" height="6" fill="#d7d0c3"></rect>' +
          '</svg>' +
          '<div style="display:grid;gap:5px;">' + barsHtml + '</div>' +
        '</div>' +
        '<div style="background:#f5f8ff;border:1px solid rgba(30,78,180,0.14);border-radius:12px;padding:10px 12px;margin-bottom:12px;">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">' +
            '<span class="small" style="font-weight:600;color:var(--ink-primary);">What if you last checked Moodle:</span>' +
            '<span class="small muted">' +
              (winUnread > 0 ? exposedWeight + '% open course grade weight sits in courses with unread changes' : '0% open grade weight exposed to unread updates') +
            '</span>' +
          '</div>' +
          '<div class="pill-row" style="display:flex;flex-wrap:wrap;gap:8px;">' + winPills + '</div>' +
        '</div>' +
        '<div class="pill-row" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' + coursePills + '</div>' +
        '<div>' + listHtml + '</div>' +
        '<div class="ed-card" style="margin-top:12px;padding:12px 14px;border-radius:12px;background:#f2faf5;border-left:3.5px solid var(--accent-bottle);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">' +
          actionHtml +
        '</div>' +
      '</div>'
    );
  }

  function handleAction(act, btn) {
    if (!act || typeof act !== 'string' || act.indexOf('ins-digest-') !== 0) return false;
    var st = getState();
    if (act === 'ins-digest-course') {
      st.course = (btn && btn.getAttribute('data-course')) || 'ALL';
    } else if (act === 'ins-digest-window') {
      st.windowDays = (btn && btn.getAttribute('data-days')) || 'all';
    } else if (act === 'ins-digest-read-one') {
      var id = btn && btn.getAttribute('data-id');
      if (id) st.readMap[id] = true;
    } else if (act === 'ins-digest-clear-unread') {
      var m = buildModel(st);
      var target = m.visible.length ? m.visible : m.allQual;
      for (var i = 0; i < target.length; i++) st.readMap[target[i].id] = true;
    } else if (act === 'ins-digest-reset-unread') {
      st.readMap = {};
    } else if (act === 'ins-digest-reset-filters') {
      st.course = 'ALL';
      st.windowDays = 'all';
    } else {
      return false;
    }
    if (typeof window.InsightsRerender === 'function') window.InsightsRerender();
    return true;
  }

  window.InsightsParts = window.InsightsParts || {};
  window.InsightsParts.digest = {
    title: 'Announcement Digest',
    blurb: 'Filters out routine notices to spotlight deadline shifts and rule changes, with unread tracking.',
    render: render,
    handleAction: handleAction
  };
})();


} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  const KEY = "exam";

  window.InsightsParts = window.InsightsParts || {};
  window.InsightsState = window.InsightsState || {};

  const state = window.InsightsState[KEY] || (window.InsightsState[KEY] = {
    selected: 0
  });

  const esc = window.esc;
  const data = window.InsightsData;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function dateFor(offset) {
    if (offset == null) return null;
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d;
  }

  function formatDate(offset) {
    const d = dateFor(offset);
    if (!d) return "Date TBA";
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
  }

  function plural(n, word) {
    return n + " " + word + (n === 1 ? "" : "s");
  }

  function modeTip(mode) {
    const m = String(mode || "").toLowerCase();

    if (m.includes("open")) {
      return "Open book: practise finding key concepts quickly. Build a one-page index of topics, formulas and page references.";
    }

    if (m.includes("viva")) {
      return "Viva: practise explaining concepts aloud in your own words. Prepare examples and likely follow-up questions.";
    }

    return "Closed book: use active recall and timed practice questions. Review mistakes rather than repeatedly rereading notes.";
  }

  function sortedExams() {
    return (data.finals || [])
      .map((exam, originalIndex) => ({ ...exam, originalIndex }))
      .sort((a, b) => {
        if (a.dayOffset == null) return 1;
        if (b.dayOffset == null) return -1;
        return a.dayOffset - b.dayOffset;
      });
  }

  function getGaps(exams) {
    return exams.map((exam, i) => {
      if (i === 0) return null;

      const previous = exams[i - 1];

      if (exam.dayOffset == null || previous.dayOffset == null) {
        return null;
      }

      const difference = exam.dayOffset - previous.dayOffset;

      return {
        days: Math.max(0, difference - 1),
        sameDay: difference === 0,
        consecutive: difference === 1,
        differentDates: difference > 0
      };
    });
  }

  function averageGap(exams, gaps) {
    const valid = gaps.filter(g => g && g.differentDates);
    if (!valid.length) return null;

    return valid.reduce((sum, g) => sum + g.days, 0) / valid.length;
  }

  function tightestStretch(exams) {
    let best = null;
    let start = 0;

    while (start < exams.length) {
      let end = start;

      while (
        end + 1 < exams.length &&
        exams[end].dayOffset != null &&
        exams[end + 1].dayOffset != null &&
        exams[end + 1].dayOffset - exams[end].dayOffset <= 1
      ) {
        end++;
      }

      const length = end - start + 1;

      if (length >= 2 && (!best || length > best.length)) {
        best = {
          length,
          first: exams[start],
          last: exams[end]
        };
      }

      start = end + 1;
    }

    return best;
  }

  function countdown(offset) {
    if (offset == null) return "Date not announced";
    if (offset < 0) return "Completed " + plural(Math.abs(offset), "day") + " ago";
    if (offset === 0) return "Today";
    return "In " + plural(offset, "day");
  }

  function prepPlan(exam, gap) {
    const days = gap && gap.days != null ? gap.days : 0;
    const tip = modeTip(exam.mode);

    if (gap && gap.sameDay) {
      return {
        heading: "Same-day exam strategy",
        blocks: [
          "Prioritise this subject's highest-weight topics.",
          "Prepare a short formula or concept review sheet.",
          "Avoid starting large new chapters between exams.",
          "Protect time for travel, food and a short reset."
        ],
        tip
      };
    }

    if (days === 0) {
      return {
        heading: "Focused preparation",
        blocks: [
          "Review the syllabus and identify weak topics.",
          "Complete one timed practice session.",
          "Revise key definitions and frequently tested concepts."
        ],
        tip
      };
    }

    const blocks = [];

    if (days >= 1) blocks.push("Day 1: revise core concepts and organise study notes.");
    if (days >= 2) blocks.push("Day 2: practise questions and work through difficult topics.");
    if (days >= 3) blocks.push("Day 3: complete a timed mock test and review mistakes.");
    if (days >= 4) blocks.push("Final day: active recall, quick revision and adequate rest.");

    return {
      heading: plural(days, "free day") + " available for preparation",
      blocks,
      tip
    };
  }

  function render() {
    const exams = sortedExams();
    const gaps = getGaps(exams);
    const next = exams.find(e => e.dayOffset != null && e.dayOffset >= 0);
    const stretch = tightestStretch(exams);
    const avg = averageGap(exams, gaps);

    const selectedIndex = Math.min(
      Math.max(0, state.selected),
      Math.max(0, exams.length - 1)
    );

    state.selected = selectedIndex;

    const selected = exams[selectedIndex];

    let html = `
      <section class="ed-card" style="
        background:#FBF6EC;
        border:1px solid #E9DCCB;
        border-left:4px solid var(--cherry);
        padding:16px;
        color:var(--ink-secondary);
      ">
        <div class="pill-row" style="justify-content:space-between;">
          <span class="pill on">EXAM WEEK PLANNER</span>
        </div>

        <div style="font-family:var(--font-serif);font-size:23px;
          color:var(--cherry);margin:12px 0 5px;">
          ${next ? esc(next.title) : "No upcoming exams"}
        </div>

        <div style="font-size:14px;">
          ${next
            ? esc(countdown(next.dayOffset)) + " · " + esc(next.code)
            : "Your upcoming exam schedule will appear here."}
        </div>

        <div style="margin-top:15px;padding-top:12px;
          border-top:1px solid #E9DCCB;">
          <div class="small muted">TIGHTEST EXAM STRETCH</div>
          <div style="font-size:16px;font-weight:600;margin-top:4px;">
            ${stretch
              ? esc(stretch.length + " exams within a back-to-back stretch")
              : "No consecutive exam stretch detected"}
          </div>
          ${stretch
            ? `<div class="small muted" style="margin-top:4px;">
                ${esc(formatDate(stretch.first.dayOffset))} to
                ${esc(formatDate(stretch.last.dayOffset))}
              </div>`
            : ""}
        </div>
      </section>

      <div style="margin:18px 0 10px;">
        <div style="font-family:var(--font-serif);font-size:20px;
          color:var(--ink-primary);">
          Your exam timeline
        </div>
        <div class="small muted">Select an exam to reveal its preparation plan.</div>
      </div>
    `;

    if (!exams.length) {
      return html + `
        <div class="ed-card" style="background:#FBF6EC;padding:16px;">
          No final exams have been added yet.
        </div>`;
    }

    exams.forEach((exam, i) => {
      const gap = gaps[i];
      const active = i === selectedIndex;

      html += `
        <div class="ed-card" style="
          background:${active ? "#FBF6EC" : "#FFFFFF"};
          border:1px solid ${active ? "var(--accent-cobalt)" : "#E9E2D7"};
          border-left:3px solid ${active ? "var(--accent-cobalt)" : "#D9CFC1"};
          padding:13px;
          margin-bottom:10px;
          color:var(--ink-secondary);
        ">
          <div class="small muted" style="margin-bottom:5px;">
            EXAM ${i + 1}
          </div>

          <div style="font-weight:650;font-size:16px;color:var(--ink-primary);">
            ${esc(exam.code)}
          </div>

          <div style="font-size:15px;margin-top:3px;">
            ${esc(exam.title)}
          </div>

          <div style="font-size:13px;margin-top:9px;line-height:1.8;">
            <div><span class="muted">Date:</span> ${esc(formatDate(exam.dayOffset))}</div>
            <div><span class="muted">Time:</span> ${esc(exam.time || "TBA")}</div>
            <div><span class="muted">Mode:</span> ${esc(exam.mode || "TBA")}</div>
          </div>

          <div class="pill-row" style="margin-top:9px;flex-wrap:wrap;">
            <span class="pill">${esc(countdown(exam.dayOffset))}</span>
            ${gap ? (
              gap.sameDay
                ? `<span class="pill" style="color:var(--cherry);border:1px solid var(--cherry);">Same day</span>`
                : `<span class="pill">${esc(plural(gap.days, "day"))} gap</span>`
            ) : ""}
          </div>

          <button
            class="btn-secondary"
            data-action="ins-exam-select"
            data-index="${i}"
            style="margin-top:12px;width:100%;"
          >
            ${active ? "Selected · View prep plan" : "Select exam"}
          </button>

          ${active ? (() => {
            const plan = prepPlan(exam, gap);
            return `
              <div style="margin-top:14px;padding-top:12px;
                border-top:1px solid #E9E2D7;">
                <div style="font-weight:650;color:var(--accent-cobalt);">
                  ${esc(plan.heading)}
                </div>
                <div style="margin-top:9px;">
                  ${plan.blocks.map((block, j) => `
                    <div class="rowline" style="
                      display:flex;gap:9px;align-items:flex-start;
                      padding:7px 0;font-size:13px;">
                      <span style="color:var(--accent-bottle);font-weight:700;">
                        ${j + 1}.
                      </span>
                      <span>${esc(block)}</span>
                    </div>
                  `).join("")}
                </div>

                <div style="margin-top:12px;padding:11px;
                  background:#EEF3F9;border-radius:9px;
                  border-left:3px solid var(--accent-cobalt);
                  font-size:13px;line-height:1.6;">
                  <strong>Mode-specific tip</strong><br>
                  ${esc(plan.tip)}
                </div>

                <div style="margin-top:12px;font-size:13px;">
                  <strong style="color:var(--accent-bottle);">
                    Suggested action
                  </strong>
                  <div style="margin-top:4px;">
                    Schedule your first focused revision block for
                    ${esc(exam.code)} and protect it from other tasks.
                  </div>
                </div>
              </div>
            `;
          })() : ""}
        </div>
      `;
    });

    return html;
  }

  function handleAction(act, btn) {
    if (act !== "select") return false;

    const index = Number(btn.dataset.index);

    if (!Number.isInteger(index) || index < 0) return false;

    state.selected = index;
    window.InsightsRerender();

    return true;
  }

  window.InsightsParts[KEY] = {
    title: "Exam Week Planner",
    blurb: "See upcoming finals, spot tight exam gaps and build a focused preparation plan.",
    render,
    handleAction
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.InsightsRerender = function () {
    if (typeof window.scheduleRender === "function") {
      window.scheduleRender();
    }
  };

  window.InsightsModule = {
    render: function (screen, arg) {
      var parts = window.InsightsParts || {};

      function safePartRender(key) {
        var part = parts[key];

        if (!part || typeof part.render !== "function") {
          return "";
        }

        try {
          return part.render();
        } catch (err) {
          console.error("Insights render error [" + key + "]:", err);
          return '<div class="ed-card"><span class="muted">This insight is temporarily unavailable.</span></div>';
        }
      }

      function safeHomeCard() {
        try {
          var part = parts.action;

          if (!part || typeof part.render !== "function") {
            return "";
          }

          var html = part.render();

          return '<div class="ed-card">' +
            '<div class="rowline">' +
              '<strong>Next Best Action</strong>' +
            '</div>' +
            html +
          '</div>';
        } catch (err) {
          console.error("Insights home card error:", err);
          return "";
        }
      }

      if (!screen || screen === "home") {
        var keys = [
          "radar",
          "attend",
          "grade",
          "clash",
          "action",
          "groups",
          "digest",
          "exam"
        ];

        var list = keys.map(function (key) {
          var part = parts[key];

          if (!part) return "";

          try {
            return '<button class="ed-card" type="button" ' +
              'data-action="app-screen" ' +
              'data-mod="insights" ' +
              'data-screen="' + esc(key) + '" ' +
              'style="display:block;width:100%;text-align:left;cursor:pointer;color:var(--ink-primary);">' +
                '<div class="rowline">' +
                  '<strong>' + esc(part.title || key) + '</strong>' +
                  '<span class="muted">View insight →</span>' +
                '</div>' +
                '<div class="small muted">' + esc(part.blurb || "") + '</div>' +
            '</button>';
          } catch (err) {
            console.error("Insights hub item error [" + key + "]:", err);
            return "";
          }
        }).join("");

        return safeHomeCard() +
          '<div class="pill-row">' +
            '<span class="pill on">Insights</span>' +
            '<span class="pill">Personal overview</span>' +
          '</div>' +
          '<div class="small muted">Small, changing recommendations based on your academic activity.</div>' +
          list;
      }

      if (Object.prototype.hasOwnProperty.call(parts, screen)) {
        return safePartRender(screen);
      }

      return '<div class="ed-card">' +
        '<strong>Insight unavailable</strong>' +
        '<div class="small muted">This feature could not be found.</div>' +
      '</div>';
    },

    handleAction: function (act, btn) {
      var parts = window.InsightsParts || {};
      var keys = [
        "radar",
        "attend",
        "grade",
        "clash",
        "action",
        "groups",
        "digest",
        "exam"
      ];

      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var part = parts[key];

        if (!part || typeof part.handleAction !== "function") {
          continue;
        }

        try {
          if (part.handleAction(act, btn) === true) {
            return true;
          }
        } catch (err) {
          console.error("Insights action error [" + key + "]:", err);
        }
      }

      return false;
    },

    handleInput: function (el) {
      if (!el || !el.dataset || !el.dataset.action) {
        return false;
      }

      if (el.dataset.action.indexOf("ins-") !== 0) {
        return false;
      }

      return this.handleAction(el.dataset.action, el);
    },

    renderHomeCard: function () {
      var parts = window.InsightsParts || {};
      var part = parts.action;

      try {
        var content = "";

        if (part && typeof part.render === "function") {
          content = part.render();
        }

        return '<div class="ed-card">' +
          '<div class="rowline">' +
            '<strong>Next Best Action</strong>' +
            '' +
          '</div>' +
          '<div>' + content + '</div>' +
          '<button class="btn-secondary" type="button" ' +
            'data-action="app-screen" ' +
            'data-mod="insights" ' +
            'data-screen="home">' +
            'Explore insights' +
          '</button>' +
        '</div>';
      } catch (err) {
        console.error("Insights home card error:", err);
        return "";
      }
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  'use strict';

  try {
    if (window.ServicesPrefs) return;

    var STORAGE_KEY = 'campusone_svc_prefs';
    var memoryFallback = {};
    var state = {
      svc: { order: [], hidden: [] },
      portal: { order: [], hidden: [] }
    };

    var editing = false;

    function safeId(t) {
      try {
        return String(t && (t.sheet || t.mod) || '');
      } catch (_) {
        return '';
      }
    }

    function escapeHtml(value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function validKind(kind) {
      return kind === 'svc' || kind === 'portal';
    }

    function getStorage() {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return parsed;
          }
        }
      } catch (_) {
        // Use the in-memory fallback.
      }

      return memoryFallback;
    }

    function persist() {
      var snapshot;

      try {
        snapshot = {
          svc: {
            order: state.svc.order.slice(),
            hidden: state.svc.hidden.slice()
          },
          portal: {
            order: state.portal.order.slice(),
            hidden: state.portal.hidden.slice()
          }
        };

        memoryFallback = snapshot;

        try {
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(snapshot)
          );
        } catch (_) {
          // Memory persistence remains available.
        }
      } catch (_) {
        // Never allow persistence errors to escape.
      }
    }

    function load() {
      try {
        var saved = getStorage();

        ['svc', 'portal'].forEach(function (kind) {
          var source = saved[kind];

          if (!source || typeof source !== 'object') return;

          state[kind].order = Array.isArray(source.order)
            ? source.order.map(String)
            : [];

          state[kind].hidden = Array.isArray(source.hidden)
            ? source.hidden.map(String)
            : [];
        });
      } catch (_) {
        state.svc = { order: [], hidden: [] };
        state.portal = { order: [], hidden: [] };
      }
    }

    function injectStyles() {
      try {
        if (document.getElementById('services-prefs-styles')) return;

        var style = document.createElement('style');
        style.id = 'services-prefs-styles';

        style.textContent = [
          '.sp-wrap {',
          '  min-width: 0;',
          '  max-width: 100%;',
          '  box-sizing: border-box;',
          '  display: flex;',
          '  flex-direction: column;',
          '  gap: 7px;',
          '  overflow: hidden;',
          '  border-radius: 12px;',
          '  background: #FBF6EC;',
          '  padding: 5px;',
          '}',
          '.sp-wrap > :first-child {',
          '  min-width: 0;',
          '  max-width: 100%;',
          '  box-sizing: border-box;',
          '}',
          '.sp-wrap.sp-editing > :first-child {',
          '  pointer-events: none;',
          '  user-select: none;',
          '}',
          '.sp-ctl {',
          '  display: flex;',
          '  flex-wrap: wrap;',
          '  align-items: center;',
          '  justify-content: center;',
          '  gap: 5px;',
          '  width: 100%;',
          '  min-width: 0;',
          '  box-sizing: border-box;',
          '}',
          '.sp-bar {',
          '  display: flex;',
          '  flex-wrap: wrap;',
          '  align-items: center;',
          '  gap: 8px;',
          '  width: 100%;',
          '  max-width: 100%;',
          '  box-sizing: border-box;',
          '  padding: 10px;',
          '  margin: 8px 0;',
          '  border-radius: 12px;',
          '  background: #FFFDF8;',
          '  color: #1F1A14;',
          '  overflow: hidden;',
          '  font-family: inherit;',
          '}',
          '.sp-bar-section {',
          '  display: flex;',
          '  flex-wrap: wrap;',
          '  align-items: center;',
          '  gap: 6px;',
          '  width: 100%;',
          '  min-width: 0;',
          '}',
          '.sp-bar-label {',
          '  width: 100%;',
          '  font-size: 13px;',
          '  font-weight: 700;',
          '  color: #165C4A;',
          '}',
          '.sp-btn {',
          '  display: inline-flex;',
          '  align-items: center;',
          '  justify-content: center;',
          '  box-sizing: border-box;',
          '  min-width: 40px;',
          '  min-height: 40px;',
          '  max-width: 100%;',
          '  padding: 7px 10px;',
          '  border: 1px solid #E6D9C5;',
          '  border-radius: 12px;',
          '  background: #FFFDF8;',
          '  color: #1F1A14;',
          '  font-family: inherit;',
          '  font-size: 13px;',
          '  font-weight: 600;',
          '  line-height: 1.25;',
          '  text-align: center;',
          '  white-space: normal;',
          '  overflow-wrap: anywhere;',
          '  cursor: pointer;',
          '  touch-action: manipulation;',
          '}',
          '.sp-btn:focus-visible {',
          '  outline: 2px solid #1F4FBF;',
          '  outline-offset: 2px;',
          '}',
          '.sp-btn[data-action="sp-edit"] {',
          '  background: #165C4A;',
          '  color: #FFFDF8;',
          '  border-color: #165C4A;',
          '}',
          '.sp-btn[data-action="sp-remove"] {',
          '  color: #C8102E;',
          '  border-color: #C8102E;',
          '}',
          '.sp-btn[data-action="sp-up"],',
          '.sp-btn[data-action="sp-down"] {',
          '  color: #1F4FBF;',
          '  border-color: #1F4FBF;',
          '}',
          '.sp-btn:disabled {',
          '  opacity: .4;',
          '  cursor: default;',
          '}',
          '.grid-2 {',
          '  display: grid;',
          '  grid-template-columns: repeat(2, minmax(0, 1fr));',
          '  gap: 10px;',
          '  width: 100%;',
          '  max-width: 100%;',
          '  box-sizing: border-box;',
          '}',
          '@media (max-width: 360px) {',
          '  .sp-btn { padding: 7px 8px; font-size: 12px; }',
          '  .sp-wrap { padding: 4px; }',
          '  .grid-2 { gap: 7px; }',
          '}'
        ].join('\n');

        (document.head || document.documentElement).appendChild(style);
      } catch (_) {
        // Styling is optional.
      }
    }

    function normalizeTiles(tiles) {
      var result = [];
      var seen = {};

      try {
        if (!Array.isArray(tiles)) return result;

        tiles.forEach(function (tile) {
          var id = safeId(tile);
          if (!id || seen[id]) return;

          seen[id] = true;
          result.push(tile);
        });
      } catch (_) {
        // Return whatever was collected.
      }

      return result;
    }

    function getTitle(tile) {
      try {
        var title =
          tile.title ||
          tile.name ||
          tile.label ||
          tile.text ||
          tile.sheet ||
          tile.mod ||
          'Untitled';

        return String(title);
      } catch (_) {
        return 'Untitled';
      }
    }

    function orderedTiles(tiles, kind) {
      var list = normalizeTiles(tiles);
      var prefs = state[kind];
      var byId = {};
      var used = {};
      var result = [];

      try {
        list.forEach(function (tile) {
          byId[safeId(tile)] = tile;
        });

        prefs.order.forEach(function (id) {
          if (byId[id] && !used[id]) {
            result.push(byId[id]);
            used[id] = true;
          }
        });

        list.forEach(function (tile) {
          var id = safeId(tile);

          if (!used[id]) {
            result.push(tile);
            used[id] = true;
          }
        });

        var normalizedOrder = result.map(function (tile) {
          return safeId(tile);
        });

        var validIds = {};
        list.forEach(function (tile) {
          validIds[safeId(tile)] = true;
        });

        prefs.order = normalizedOrder;

        prefs.hidden = prefs.hidden.filter(function (id, index, arr) {
          return validIds[id] && arr.indexOf(id) === index;
        });

        return result;
      } catch (_) {
        return list;
      }
    }

    function grid(tiles, kind, tileHtmlFn) {
      try {
        if (!validKind(kind) || typeof tileHtmlFn !== 'function') {
          return '<div class="grid-2"></div>';
        }

        var list = orderedTiles(tiles, kind);
        var hidden = state[kind].hidden;
        var output = [];

        persist();

        list.forEach(function (tile) {
          var id = safeId(tile);

          if (!id || hidden.indexOf(id) !== -1) return;

          var html = '';

          try {
            html = String(tileHtmlFn(tile) || '');
          } catch (_) {
            return;
          }

          if (!editing) {
            output.push(html);
            return;
          }

          var title = escapeHtml(getTitle(tile));

          output.push(
            '<div class="sp-wrap sp-editing" data-sp-id="' +
            escapeHtml(id) +
            '">' +
            html +
            '<div class="sp-ctl">' +
            '<button type="button" class="sp-btn" data-action="sp-up" data-id="' +
            escapeHtml(id) +
            '" data-kind="' + kind +
            '" aria-label="Move ' + title + ' earlier">↑</button>' +
            '<button type="button" class="sp-btn" data-action="sp-down" data-id="' +
            escapeHtml(id) +
            '" data-kind="' + kind +
            '" aria-label="Move ' + title + ' later">↓</button>' +
            '<button type="button" class="sp-btn" data-action="sp-remove" data-id="' +
            escapeHtml(id) +
            '" data-kind="' + kind +
            '">Remove</button>' +
            '</div></div>'
          );
        });

        return '<div class="grid-2">' + output.join('') + '</div>';
      } catch (_) {
        return '<div class="grid-2"></div>';
      }
    }

    function toolbar(allSvcTiles, allPortalTiles) {
      try {
        var output = [];

        output.push('<div class="sp-bar">');

        output.push(
          '<button type="button" class="sp-btn" data-action="sp-edit">' +
          (editing ? 'Done' : 'Customise') +
          '</button>'
        );

        if (editing) {
          output.push(
            '<button type="button" class="sp-btn" data-action="sp-reset">' +
            'Reset layout</button>'
          );

          var lists = [
            { kind: 'svc', tiles: allSvcTiles },
            { kind: 'portal', tiles: allPortalTiles }
          ];

          var hiddenItems = [];

          lists.forEach(function (entry) {
            var tiles = normalizeTiles(entry.tiles);
            var hidden = state[entry.kind].hidden;

            tiles.forEach(function (tile) {
              var id = safeId(tile);

              if (id && hidden.indexOf(id) !== -1) {
                hiddenItems.push({
                  id: id,
                  kind: entry.kind,
                  title: getTitle(tile)
                });
              }
            });
          });

          if (hiddenItems.length) {
            output.push(
              '<div class="sp-bar-section">' +
              '<span class="sp-bar-label">Add back</span>'
            );

            hiddenItems.forEach(function (item) {
              output.push(
                '<button type="button" class="sp-btn" data-action="sp-add" data-id="' +
                escapeHtml(item.id) +
                '" data-kind="' + item.kind + '">' +
                escapeHtml(item.title) +
                '</button>'
              );
            });

            output.push('</div>');
          }
        }

        output.push('</div>');
        return output.join('');
      } catch (_) {
        return '';
      }
    }

    function findIndex(order, id) {
      return order.indexOf(id);
    }

    function syncOrder(kind, tiles) {
      var list = orderedTiles(tiles, kind);
      var order = [];

      list.forEach(function (tile) {
        var id = safeId(tile);
        if (id) {
          order.push(id);
        }
      });

      state[kind].order = order;
      persist();

      return order;
    }

    function scheduleRender() {
      try {
        persist();

        if (typeof window.scheduleRender === 'function') {
          window.scheduleRender();
        }
      } catch (_) {
        // Rendering must never break the host application.
      }
    }

    function handleAction(act, btn) {
      try {
        var action = String(act || '');
        var kind = '';
        var id = '';

        if (btn) {
          kind = String(btn.getAttribute('data-kind') || '');
          id = String(btn.getAttribute('data-id') || '');
        }

        if (action === 'sp-edit') {
          editing = !editing;
          scheduleRender();
          return true;
        }

        if (action === 'sp-reset') {
          state.svc = { order: [], hidden: [] };
          state.portal = { order: [], hidden: [] };
          editing = false;
          scheduleRender();
          return true;
        }

        if (!validKind(kind) || !id) return false;

        var prefs = state[kind];

        if (action === 'sp-remove') {
          if (prefs.hidden.indexOf(id) === -1) {
            prefs.hidden.push(id);
          }

          scheduleRender();
          return true;
        }

        if (action === 'sp-add') {
          prefs.hidden = prefs.hidden.filter(function (item) {
            return item !== id;
          });

          scheduleRender();
          return true;
        }

        if (action === 'sp-up' || action === 'sp-down') {
          var index = findIndex(prefs.order, id);

          if (index === -1) {
            var tiles = kind === 'svc'
              ? (window.allSvcTiles || [])
              : (window.allPortalTiles || []);

            syncOrder(kind, tiles);
            index = findIndex(prefs.order, id);
          }

          if (index === -1) return true;

          var target = action === 'sp-up' ? index - 1 : index + 1;

          if (target >= 0 && target < prefs.order.length) {
            var temp = prefs.order[index];
            prefs.order[index] = prefs.order[target];
            prefs.order[target] = temp;
          }

          scheduleRender();
          return true;
        }

        return false;
      } catch (_) {
        return false;
      }
    }

    load();
    injectStyles();

    window.ServicesPrefs = {
      editing: false,

      grid: function (tiles, kind, tileHtmlFn) {
        try {
          return grid(tiles, kind, tileHtmlFn);
        } catch (_) {
          return '<div class="grid-2"></div>';
        }
      },

      toolbar: function (allSvcTiles, allPortalTiles) {
        try {
          return toolbar(allSvcTiles, allPortalTiles);
        } catch (_) {
          return '';
        }
      },

      handleAction: function (act, btn) {
        try {
          var result = handleAction(act, btn);
          window.ServicesPrefs.editing = editing;
          return result;
        } catch (_) {
          return false;
        }
      }
    };

    Object.defineProperty(window.ServicesPrefs, 'editing', {
      configurable: false,
      enumerable: true,
      get: function () {
        return editing;
      },
      set: function (value) {
        editing = value === true;
      }
    });

    persist();

  } catch (_) {
    // Fail safely without affecting the Services screen.
  }
})();

} catch (e) { console.warn("insights part failed", e); }
try {
// GLUE: Labs hub shell. Feature parts are authored by ChatGPT or Gemini and register into window.LabsParts.
(function () {
  "use strict";
  window.LabsParts = window.LabsParts || {};
  window.LabsRerender = function () { if (typeof window.scheduleRender === "function") window.scheduleRender(); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function keys() { return Object.keys(window.LabsParts); }
  window.LabsModule = {
    render: function (screen) {
      var P = window.LabsParts;
      if (screen && P[screen]) {
        try { return P[screen].render(); } catch (e) { console.error("labs render", screen, e); return '<div class="ed-card"><span class="muted">This feature is temporarily unavailable.</span></div>'; }
      }
      var list = keys().map(function (k) {
        var p = P[k];
        return '<button class="ed-card" type="button" data-action="app-screen" data-mod="labs" data-screen="' + esc(k) + '" style="display:block;width:100%;text-align:left;cursor:pointer;color:var(--ink-primary);">' +
          '<div class="rowline"><strong>' + esc(p.title || k) + '</strong><span class="muted">Open &rarr;</span></div>' +
          '<div class="small muted">' + esc(p.blurb || "") + '</div></button>';
      }).join("");
      return '<div class="pill-row"><span class="pill on">Labs</span><span class="pill">New ideas</span></div>' +
        '<div class="small muted">Extra campus tools. All data on these screens is.</div>' + list;
    },
    handleAction: function (act, btn) {
      var P = window.LabsParts, ks = keys();
      for (var i = 0; i < ks.length; i++) {
        var p = P[ks[i]];
        if (p && typeof p.handleAction === "function") {
          try { if (p.handleAction(act, btn) === true) return true; } catch (e) { console.error("labs action", ks[i], e); }
        }
      }
      return false;
    },
    handleInput: function (el) {
      var P = window.LabsParts, ks = keys();
      if (el && el.dataset && el.dataset.action && el.dataset.action.indexOf("lab-") === 0 && this.handleAction(el.dataset.action, el)) return true;
      for (var i = 0; i < ks.length; i++) {
        var p = P[ks[i]];
        if (p && typeof p.handleInput === "function") {
          try { if (p.handleInput(el) === true) return true; } catch (e) { console.error("labs input", ks[i], e); }
        }
      }
      return false;
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "rooms";
  const STUDENT = "Aditya Doshi";
  const STORAGE = "flame_labs_rooms_v1";
  const rooms = [
    { id: "r1", name: "Library Quiet Zone A", type: "Quiet", cap: 12, floor: "Library, Floor 2", amenities: ["Silent zone", "Charging", "Wi-Fi"] },
    { id: "r2", name: "Library Group Room 2", type: "Group", cap: 8, floor: "Library, Floor 1", amenities: ["Whiteboard", "Display", "Wi-Fi"] },
    { id: "r3", name: "Chanakya Discussion Room", type: "Group", cap: 10, floor: "Chanakya Block, Floor 1", amenities: ["Whiteboard", "Projector", "Wi-Fi"] },
    { id: "r4", name: "Hostel Common Study", type: "Quiet", cap: 16, floor: "Hostel Block, Ground Floor", amenities: ["Charging", "Wi-Fi", "Open seating"] },
    { id: "r5", name: "Silent Pod 1", type: "Quiet", cap: 2, floor: "Library, Floor 2", amenities: ["Soundproof", "Desk lamp", "Charging"] },
    { id: "r6", name: "Silent Pod 2", type: "Quiet", cap: 2, floor: "Library, Floor 2", amenities: ["Soundproof", "Desk lamp", "Charging"] }
  ];

  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);

  const today = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  const initial = () => ({
    date: today(),
    bookings: [],
    selected: "r1",
    filter: "All",
    message: ""
  });

  let state = initial();

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || "null");
    if (saved && Array.isArray(saved.bookings)) {
      state.bookings = saved.bookings.filter(b =>
        b && typeof b.id === "string" &&
        typeof b.room === "string" &&
        Number.isInteger(b.hour) &&
        b.hour >= 8 && b.hour <= 21 &&
        typeof b.date === "string"
      );
      if (rooms.some(r => r.id === saved.selected)) state.selected = saved.selected;
      if (["All", "Quiet", "Group", "Free now"].includes(saved.filter)) state.filter = saved.filter;
    }
  } catch (_) {}

  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify({
        bookings: state.bookings,
        selected: state.selected,
        filter: state.filter
      }));
    } catch (_) {}
  }

  function timeLabel(h) {
    return (h % 12 || 12) + ":00 " + (h < 12 ? "AM" : "PM");
  }

  function currentHour() {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  }

  function occupancy(room, index) {
    const h = new Date().getHours();
    const seated = Math.min(room.cap, Math.max(0,
      Math.floor((Math.abs(Math.sin((h + 2) * (index + 3))) * 0.72 + 0.12) * room.cap)
    ));
    return seated;
  }

  function demoBusy(room, hour) {
    return ((hour * 7 + Number(room.id.slice(1)) * 11) % 13) < 3;
  }

  function roomBookings(room, hour) {
    return state.bookings.some(b =>
      b.date === today() && b.room === room.id && b.hour === hour
    );
  }

  function ownOverlap(hour) {
    return state.bookings.some(b =>
      b.date === today() &&
      b.student === STUDENT &&
      hour < b.hour + 1 && hour + 1 > b.hour
    );
  }

  function freeNow(room) {
    const h = Math.floor(currentHour());
    return h >= 8 && h <= 21 &&
      !demoBusy(room, h) && !roomBookings(room, h) &&
      currentHour() < h + 1;
  }

  function visibleRooms() {
    return rooms.filter(r => {
      if (state.filter === "Quiet" || state.filter === "Group") return r.type === state.filter;
      if (state.filter === "Free now") return freeNow(r);
      return true;
    });
  }

  function activeBookings() {
    return state.bookings.filter(b =>
      b.student === STUDENT &&
      b.date === today() &&
      b.hour + 1 > currentHour()
    );
  }

  function button(action, attrs, content, cls) {
    const extra = Object.entries(attrs || {}).map(([k, v]) =>
      " data-" + k + '="' + esc(v) + '"'
    ).join("");
    return '<button type="button" class="' + (cls || "btn-secondary") +
      '" data-action="lab-rooms-' + action + '"' + extra + ">" + content + "</button>";
  }

  function render() {
    if (state.date !== today()) {
      state.date = today();
      state.message = "";
    }

    const list = visibleRooms();
    if (!list.some(r => r.id === state.selected) && list.length) {
      state.selected = list[0].id;
    }

    const selected = rooms.find(r => r.id === state.selected) || rooms[0];
    const bookings = activeBookings().sort((a, b) => a.hour - b.hour);
    const now = currentHour();
    const count = bookings.length;

    const html = `
      <div class="rm-wrap">
        <div class="rowline" style="justify-content:space-between;align-items:center">
          <span class="small muted">FLAME University · Pune</span>
        </div>

        <h2 class="rm-heading">Study Room Finder</h2>
        <p class="small muted">Find your space, settle in, and get things done.</p>

        <div class="ed-card rm-profile">
          <div>
            <div class="small muted">SIGNED IN AS</div>
            <strong>${STUDENT}</strong>
            <div class="small muted">MBA PGB1 · FLAME University</div>
          </div>
          <div class="rm-avatar">AD</div>
        </div>

        <div class="rowline" style="justify-content:space-between;align-items:center;margin:18px 0 9px">
          <h3 class="rm-sub">Find a room</h3>
          <span class="small muted">${list.length} available options</span>
        </div>

        <div class="rm-chips">
          ${["All", "Quiet", "Group", "Free now"].map(f =>
            button("filter", { filter: f },
              esc(f), "chip-btn" + (state.filter === f ? " rm-active" : ""))
          ).join("")}
        </div>

        <div class="rm-rooms">
          ${list.length ? list.map((r) => {
            const idx = rooms.indexOf(r);
            const seated = occupancy(r, idx);
            const pct = Math.round(seated / r.cap * 100);
            return `
              <div class="ed-card rm-room ${r.id === selected.id ? "rm-picked" : ""}">
                <div class="rowline" style="justify-content:space-between;align-items:flex-start">
                  <div style="min-width:0">
                    <strong>${esc(r.name)}</strong>
                    <div class="small muted">${esc(r.floor)}</div>
                  </div>
                  <span class="pill ${freeNow(r) ? "on" : ""}">${freeNow(r) ? "Free now" : "Check slots"}</span>
                </div>
                <div class="rowline rm-meta">
                  <span class="small muted">${r.cap} seats</span>
                  <span class="small muted">${esc(r.type)}</span>
                </div>
                <div class="small muted">Amenities: ${r.amenities.map(esc).join(" · ")}</div>
                <div class="rowline" style="justify-content:space-between;margin-top:12px">
                  <span class="small muted">Live occupancy</span>
                  <strong class="small">${seated}/${r.cap} seated</strong>
                </div>
                <div class="rm-track"><div class="rm-fill" style="width:${pct}%"></div></div>
                ${button("select", { room: r.id },
                  r.id === selected.id ? "Selected room" : "View availability",
                  "btn-secondary rm-select")}
              </div>`;
          }).join("") : '<div class="ed-card small muted">No rooms match this filter. Try another category.</div>'}
        </div>

        <div class="rowline" style="justify-content:space-between;align-items:center;margin:23px 0 10px">
          <h3 class="rm-sub">Hourly availability</h3>
          <span class="pill on">${esc(selected.name)}</span>
        </div>
        <div class="ed-card">
          <div class="rowline" style="justify-content:space-between">
            <strong>${esc(selected.name)}</strong>
            <span class="small muted">${esc(selected.floor)}</span>
          </div>
          <p class="small muted">Today · 8 AM to 10 PM · One-hour sessions</p>
          <div class="rm-slots">
            ${Array.from({ length: 14 }, (_, i) => i + 8).map(h => {
              const past = h <= now;
              const busy = demoBusy(selected, h) || roomBookings(selected, h);
              const overlap = ownOverlap(h);
              const disabled = past || busy || overlap || count >= 2;
              const label = past ? "Past" : busy ? "Booked" : overlap ? "Your booking" : "Available";
              return `
                <div class="rm-slot">
                  <div>
                    <strong>${timeLabel(h)}</strong>
                    <div class="small muted">${label}</div>
                  </div>
                  ${button("book", { room: selected.id, hour: h },
                    past ? "Ended" : busy ? "Taken" : overlap ? "Booked" : "Book",
                    "btn-secondary rm-book" + (disabled ? " rm-disabled" : " rm-bookable"))}
                  ${disabled ? '': ''}
                </div>`;
            }).join("")}
          </div>
          <div class="small muted" style="margin-top:12px">Bookings are for one hour. Past, reserved and overlapping slots cannot be selected.</div>
        </div>

        ${state.message ? `<div class="rm-message" role="status">${esc(state.message)}</div>` : ""}

        <div class="rowline" style="justify-content:space-between;align-items:center;margin:23px 0 10px">
          <h3 class="rm-sub">My bookings</h3>
          <span class="pill">${count}/2 active</span>
        </div>
        <div class="ed-card">
          ${bookings.length ? bookings.map(b => {
            const r = rooms.find(x => x.id === b.room);
            return `
              <div class="rm-booking">
                <div style="min-width:0">
                  <strong>${esc(r ? r.name : "Study room")}</strong>
                  <div class="small muted">${esc(timeLabel(b.hour))} - ${esc(timeLabel(b.hour + 1))}</div>
                  <div class="small muted">${STUDENT} · Today</div>
                </div>
                ${button("cancel", { id: b.id }, "Cancel", "btn-secondary rm-cancel")}
              </div>`;
          }).join("") : '<div class="small muted" style="padding:8px 0">No active bookings yet. Choose an available hourly slot to reserve your study space.</div>'}
        </div>

        <p class="small muted" style="text-align:center;margin:18px 0">Demo environment · All room occupancy and reservations are sample data.</p>
      </div>`;

    injectStyles();
    return html;
  }

  function injectStyles() {
    if (document.getElementById("rm-styles")) return;
    const style = document.createElement("style");
    style.id = "rm-styles";
    style.textContent = `
      .rm-wrap{background:#FBF6EC;color:#1F1A14;padding:12px 0 24px;width:100%;box-sizing:border-box;font-family:inherit}
      .rm-wrap *{box-sizing:border-box}
      .rm-heading{font-family:var(--font-serif,Georgia,serif);font-size:27px;line-height:1.2;margin:15px 0 5px;color:#1F1A14}
      .rm-sub{font-family:var(--font-serif,Georgia,serif);font-size:19px;margin:0;color:#1F1A14}
      .rm-profile{display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding:15px}
      .rm-avatar{width:43px;height:43px;border-radius:50%;background:#F5E3DC;color:#C8102E;display:grid;place-items:center;font-weight:700}
      .rm-chips{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:13px}
      .rm-chips button{min-height:40px}
      .rm-active{background:#1F4FBF!important;color:white!important;border-color:#1F4FBF!important}
      .rm-rooms{display:grid;grid-template-columns:1fr;gap:10px}
      .rm-room{padding:14px;border:1px solid #E9DFD0}
      .rm-picked{border:2px solid #1F4FBF}
      .rm-meta{gap:15px;margin:10px 0}
      .rm-track{height:8px;border-radius:8px;background:#E9DFD0;overflow:hidden;margin:7px 0 12px}
      .rm-fill{height:100%;background:#165C4A;border-radius:8px;transition:width .2s}
      .rm-select{width:100%;min-height:42px}
      .rm-slots{display:grid;grid-template-columns:1fr;gap:7px;margin-top:12px}
      .rm-slot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #E9DFD0;min-width:0}
      .rm-slot>div:first-child{min-width:0}
      .rm-slot button{min-width:90px;min-height:40px}
      .rm-bookable{background:#E4F0E8!important;color:#165C4A!important;border-color:#BBD6C4!important}
      .rm-disabled{opacity:.48;cursor:not-allowed}
      .rm-booking{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid #E9DFD0}
      .rm-booking:last-child{border-bottom:0}
      .rm-cancel{color:#C8102E!important;min-height:40px;flex-shrink:0}
      .rm-message{background:#FFF0E8;border:1px solid #E9DFD0;color:#7E321E;border-radius:10px;padding:12px;margin-top:13px;font-size:13px;line-height:1.5}
      .rm-wrap .ed-card{background:#FFFDF8;border-radius:13px;border:1px solid #E9DFD0}
      .rm-wrap .small{font-size:12px}
      .rm-wrap .muted{color:#5b5247}
      .rm-wrap .pill{font-size:11px;white-space:nowrap}
      .rm-wrap button{font:inherit;cursor:pointer;max-width:100%;overflow-wrap:anywhere}
      .rm-wrap button:focus-visible{outline:2px solid #1F4FBF;outline-offset:2px}
      .rm-wrap .btn-secondary{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:9px;padding:8px 12px;color:#1F1A14}
      @media(min-width:540px){.rm-rooms{grid-template-columns:1fr 1fr}.rm-slots{grid-template-columns:1fr 1fr}.rm-slot{gap:5px}}
    `;
    document.head.appendChild(style);
  }

  function handleAction(act, btn) {
    if (!act || !act.startsWith("lab-rooms-")) return false;
    const action = act.slice("lab-rooms-".length);
    const data = btn && btn.dataset ? btn.dataset : {};

    if (action === "filter") {
      if (!["All", "Quiet", "Group", "Free now"].includes(data.filter)) return false;
      state.filter = data.filter;
      state.message = "";
    } else if (action === "select") {
      if (!rooms.some(r => r.id === data.room)) return false;
      state.selected = data.room;
      state.message = "";
    } else if (action === "book") {
      const room = rooms.find(r => r.id === data.room);
      const hour = Number(data.hour);
      if (!room || !Number.isInteger(hour) || hour < 8 || hour > 21) return false;

      if (hour <= currentHour()) {
        state.message = "That time has already started or passed. Please choose a future slot.";
      } else if (demoBusy(room, hour) || roomBookings(room, hour)) {
        state.message = "Sorry, this slot is already reserved. Please choose another time.";
      } else if (activeBookings().length >= 2) {
        state.message = "You've reached the limit of 2 active bookings. Cancel an existing booking before making another.";
      } else if (ownOverlap(hour)) {
        state.message = "You already have a booking during this time. Choose a different hour.";
      } else {
        state.bookings.push({
          id: "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          room: room.id,
          hour: hour,
          date: today(),
          student: STUDENT
        });
        state.message = room.name + " reserved successfully for " + timeLabel(hour) + " to " + timeLabel(hour + 1) + ".";
      }
    } else if (action === "cancel") {
      const index = state.bookings.findIndex(b =>
        b.id === data.id && b.student === STUDENT && b.date === today()
      );
      if (index < 0) {
        state.message = "This booking could not be found.";
      } else {
        const removed = state.bookings.splice(index, 1)[0];
        const r = rooms.find(x => x.id === removed.room);
        state.message = "Booking for " + (r ? r.name : "your room") + " cancelled successfully.";
      }
    } else {
      return false;
    }

    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY] = {
    title: "Study Room Finder",
    blurb: "See which library and block rooms are free and book one",
    render,
    handleAction,
    handleInput: function (el) {
      return handleAction(el && el.dataset ? el.dataset.action : "", el);
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "jobs";
  const PREFIX = "lab-jobs-";
  const STAGES = ["Saved", "Applied", "Test", "Interview", "Offer", "Closed"];
  const DOCS = ["CV", "Cover letter", "Transcript", "LinkedIn", "References"];
  const COLORS = {
    cream: "#FBF6EC", card: "#FFFDF8", border: "#E9DFD0",
    text: "#1F1A14", muted: "#5b5247", cherry: "#C8102E",
    cobalt: "#1F4FBF", green: "#165C4A"
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dateAt = n => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  const dayDiff = date => {
    const d = new Date(date + "T00:00:00");
    return Number.isNaN(d.getTime()) ? 0 : Math.round((d - today) / 86400000);
  };
  const moneyDate = date => new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short"
  });

  const seed = () => [
    ["Northwind Consulting", "Strategy Intern", "Applied", 2],
    ["Contoso Foods", "Marketing Associate", "Interview", 5],
    ["Fabrikam Bank", "Finance Analyst Intern", "Test", 9],
    ["Globex Brands", "Brand Management Intern", "Saved", 14],
    ["Initech Analytics", "Business Analyst", "Applied", 2],
    ["Umbrella Retail", "Operations Intern", "Saved", 5]
  ].map(([company, role, stage, days]) => ({
    id: uid(), company, role, stage, deadline: dateAt(days)
  }));

  let state = {
    applications: seed(),
    docs: {},
    filter: "All",
    company: "",
    role: "",
    deadline: dateAt(14),
    stage: "Saved",
    error: ""
  };

  try {
    const saved = JSON.parse(localStorage.getItem("flame-jobs-demo"));
    if (saved && Array.isArray(saved.applications) && saved.docs) {
      state.applications = saved.applications;
      state.docs = saved.docs;
    }
  } catch (_) {}

  function persist() {
    try {
      localStorage.setItem("flame-jobs-demo", JSON.stringify({
        applications: state.applications,
        docs: state.docs
      }));
    } catch (_) {}
  }

  function style() {
    if (document.getElementById("jobs-style")) return;
    const el = document.createElement("style");
    el.id = "jobs-style";
    el.textContent = `
      .jobs-wrap{color:${COLORS.text};background:${COLORS.cream};font-family:inherit;display:grid;gap:14px;padding-bottom:24px;min-width:0}
      .jobs-wrap *{box-sizing:border-box}
      .jobs-wrap .ed-card{background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:16px;padding:15px;min-width:0}
      .jobs-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
      .jobs-wrap .small{font-size:12px}.jobs-wrap .muted{color:${COLORS.muted}}
      .jobs-wrap h2,.jobs-wrap h3{font-family:var(--font-serif,Georgia,serif);margin:0;color:${COLORS.text}}
      .jobs-wrap h2{font-size:25px}.jobs-wrap h3{font-size:18px}
      .jobs-wrap .pill{border:1px solid ${COLORS.border};border-radius:30px;padding:6px 10px;font-size:12px;background:${COLORS.cream};color:${COLORS.text}}
      .jobs-wrap .pill.on{background:#E9EDF9;color:${COLORS.cobalt};border-color:${COLORS.cobalt}}
      .jobs-wrap .tag{font-size:10px;letter-spacing:.07em;border-radius:5px;padding:4px 7px;display:inline-block}
      .jobs-wrap .tag-sim{background:#F9E8E8;color:${COLORS.cherry}}
      .jobs-wrap button{cursor:pointer;font:inherit;min-height:40px}
      .jobs-wrap .btn-secondary,.jobs-wrap .chip-btn{background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:9px;padding:8px 11px;color:${COLORS.text};font-size:12px}
      .jobs-wrap .chip-btn{min-height:36px}
      .jobs-wrap button:focus-visible,.jobs-wrap input:focus-visible,.jobs-wrap select:focus-visible{outline:2px solid ${COLORS.cobalt};outline-offset:2px}
      .jobs-wrap .actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
      .jobs-wrap .actions button{flex:1}
      .jobs-wrap .danger{color:${COLORS.cherry}}
      .jobs-wrap input,.jobs-wrap select{width:100%;min-width:0;min-height:43px;border:1px solid ${COLORS.border};border-radius:9px;padding:9px;background:white;color:${COLORS.text};font:inherit}
      .jobs-wrap label{font-size:12px;font-weight:600;display:grid;gap:6px}
      .jobs-wrap .fields{display:grid;grid-template-columns:1fr 1fr;gap:11px}
      .jobs-wrap .fields .full{grid-column:1/-1}
      .jobs-wrap .progress{height:9px;background:#E9DFD0;border-radius:20px;overflow:hidden}
      .jobs-wrap .progress>div{height:100%;background:${COLORS.green};border-radius:20px;transition:width .2s}
      .jobs-wrap .filters{display:flex;gap:6px;flex-wrap:wrap}
      .jobs-wrap .count{font-size:11px;color:${COLORS.muted};margin-left:3px}
      .jobs-wrap .error{color:${COLORS.cherry};font-size:12px;min-height:16px}
      .jobs-wrap .job-card{display:grid;gap:9px}
      .jobs-wrap .job-title{font-weight:700;overflow-wrap:anywhere}
      .jobs-wrap .badge{font-size:11px;padding:5px 9px;border-radius:20px;background:#E7F0E8;color:${COLORS.green};white-space:nowrap}
      .jobs-wrap .badge.urgent{background:#F9E5E5;color:${COLORS.cherry}}
      .jobs-wrap .doc{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid ${COLORS.border};font-size:13px}
      .jobs-wrap .doc:last-child{border:0}
      .jobs-wrap .doc input{width:19px;height:19px;min-height:19px;accent-color:${COLORS.green}}
      @media(max-width:390px){.jobs-wrap .fields{grid-template-columns:1fr}.jobs-wrap .fields .full{grid-column:auto}.jobs-wrap .actions button{font-size:11px;padding:7px 5px}}
    `;
    document.head.appendChild(el);
  }

  function action(name, extra) {
    return `data-action="${PREFIX + name}" ${extra || ""}`;
  }

  function render() {
    style();
    const apps = state.applications.slice().sort((a, b) =>
      a.deadline.localeCompare(b.deadline));
    const counts = Object.fromEntries(STAGES.map(s => [
      s, apps.filter(a => a.stage === s).length
    ]));
    const filtered = apps.filter(a =>
      state.filter === "All" || a.stage === state.filter
    );
    const checked = DOCS.filter(d => state.docs[d]).length;
    const upcoming = apps.filter(a => {
      const n = dayDiff(a.deadline);
      return n >= 0 && n <= 7;
    });
    const earliest = upcoming[0];

    return `
    <div class="jobs-wrap">
      <section class="ed-card" style="background:${COLORS.card}">
        <div class="rowline">
          <span class="small muted">FLAME University · Pune</span>
        </div>
        <div style="margin-top:12px">
          <h2>Internship & Placement Tracker</h2>
          <p class="small muted" style="margin:6px 0 0">MBA PGB1 · Aditya Doshi</p>
        </div>
        <div class="rowline" style="margin-top:16px">
          <div><div class="small muted">Total applications</div><h2>${apps.length}</h2></div>
          <div><div class="small muted">Upcoming this week</div><h2>${upcoming.length}</h2></div>
          <div><div class="small muted">Offers</div><h2>${counts.Offer}</h2></div>
        </div>
      </section>

      <section class="ed-card">
        <div class="rowline">
          <h3>This week</h3>
          <span class="pill">${upcoming.length} deadlines</span>
        </div>
        <p style="font-size:13px;margin:10px 0 0">
          ${earliest
            ? `Next deadline: <strong>${esc(earliest.company)}</strong> on ${moneyDate(earliest.deadline)}.`
            : "No upcoming deadlines in the next 7 days."}
        </p>
      </section>

      <section>
        <div class="rowline" style="margin-bottom:10px">
          <h3>Applications board</h3>
          <span class="small muted">${apps.length} records</span>
        </div>
        <div class="filters">
          <button type="button" class="chip-btn ${state.filter === "All" ? "pill on" : ""}" ${action("filter", 'data-stage="All"')}>All <span class="count">${apps.length}</span></button>
          ${STAGES.map(s => `
            <button type="button" class="chip-btn ${state.filter === s ? "pill on" : ""}" ${action("filter", `data-stage="${s}"`)}>${s} <span class="count">${counts[s]}</span></button>
          `).join("")}
        </div>
        <div style="display:grid;gap:10px;margin-top:12px">
          ${filtered.length ? filtered.map(a => {
            const days = dayDiff(a.deadline);
            const badge = days < 0 ? "Overdue" : days === 0 ? "Due today" : (days===1?"1 day left":`${days} days left`);
            const urgent = days <= 3;
            const index = STAGES.indexOf(a.stage);
            return `
              <article class="ed-card job-card">
                <div class="rowline">
                  <span class="pill">${esc(a.stage)}</span>
                  <span class="badge ${urgent ? "urgent" : ""}">${badge}</span>
                </div>
                <div>
                  <div class="job-title">${esc(a.company)}</div>
                  <div class="small muted">${esc(a.role)}</div>
                </div>
                <div class="rowline">
                  <span class="small muted">Deadline: ${moneyDate(a.deadline)}</span>
                  <span class="small muted">${esc(a.deadline)}</span>
                </div>
                <div class="actions">
                  <button type="button" class="btn-secondary" ${action("next", `data-id="${esc(a.id)}"`)} ${index >= STAGES.length - 1 ? "disabled" : ""}>Move next</button>
                  <button type="button" class="btn-secondary" ${action("back", `data-id="${esc(a.id)}"`)} ${index <= 0 ? "disabled" : ""}>Move back</button>
                  <button type="button" class="btn-secondary danger" ${action("delete", `data-id="${esc(a.id)}"`)}>Delete</button>
                </div>
              </article>`;
          }).join("") : `<div class="ed-card small muted">No applications in this stage. Try another filter or add an application.</div>`}
        </div>
      </section>

      <section class="ed-card">
        <h3>Add application</h3>
        <p class="small muted" style="margin:6px 0 14px">Keep your opportunities organized.</p>
        <form id="jobs-add-form" novalidate>
          <div class="fields">
            <label class="full">Company name
              <input type="text" maxlength="70" placeholder="e.g. Acme Consulting" value="${esc(state.company)}" ${action("company")} />
            </label>
            <label class="full">Role
              <input type="text" maxlength="70" placeholder="e.g. Business Analyst Intern" value="${esc(state.role)}" ${action("role")} />
            </label>
            <label>Deadline
              <input type="date" value="${esc(state.deadline)}" ${action("deadline")} />
            </label>
            <label>Stage
              <select ${action("stage")}>
                ${STAGES.map(s => `<option value="${s}" ${state.stage === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
            </label>
          </div>
          <div class="error" role="status" aria-live="polite">${esc(state.error)}</div>
          <button type="button" class="btn-secondary" style="width:100%;background:#E9EDF9;color:${COLORS.cobalt};font-weight:700" ${action("add")}>+ Add application</button>
        </form>
      </section>

      <section class="ed-card">
        <div class="rowline">
          <h3>Documents checklist</h3>
          <span class="pill">${checked}/${DOCS.length} complete</span>
        </div>
        <p class="small muted" style="margin:7px 0 13px">Get your application essentials ready.</p>
        <div class="progress"><div style="width:${checked / DOCS.length * 100}%"></div></div>
        ${DOCS.map(d => `
          <label class="doc">
            <input type="checkbox" ${state.docs[d] ? "checked" : ""} ${action("doc", `data-doc="${esc(d)}"`)} />
            <span style="${state.docs[d] ? "text-decoration:line-through;color:#5b5247" : ""}">${esc(d)}</span>
            <span style="margin-left:auto" class="small muted">${state.docs[d] ? "Ready" : "Pending"}</span>
          </label>
        `).join("")}
      </section>
      <p class="small muted" style="text-align:center">FLAME University · Placement Prep · Demo data only</p>
    </div>`;
  }

  function handleAction(act, btn) {
    if (!act || !act.startsWith(PREFIX)) return false;
    const name = act.slice(PREFIX.length);
    const data = btn.dataset || {};

    if (["company", "role"].includes(name)) {
      state[name] = btn.value;
      state.error = "";
      return true;
    }
    if (name === "deadline") {
      state.deadline = btn.value;
      state.error = "";
      return true;
    }
    if (name === "stage") {
      state.stage = btn.value;
      return true;
    }
    if (name === "filter") {
      state.filter = data.stage || "All";
    } else if (name === "next" || name === "back") {
      const a = state.applications.find(x => x.id === data.id);
      if (!a) return false;
      const i = STAGES.indexOf(a.stage);
      const next = i + (name === "next" ? 1 : -1);
      if (next >= 0 && next < STAGES.length) a.stage = STAGES[next];
    } else if (name === "delete") {
      state.applications = state.applications.filter(x => x.id !== data.id);
    } else if (name === "doc") {
      if (!DOCS.includes(data.doc)) return false;
      state.docs[data.doc] = !!btn.checked;
    } else if (name === "add") {
      const company = state.company.trim();
      const role = state.role.trim();
      const deadline = state.deadline;
      if (!company || !role) {
        state.error = "Please enter both company name and role.";
        window.LabsRerender();
        return true;
      }
      if (!deadline || Number.isNaN(new Date(deadline + "T00:00:00").getTime())) {
        state.error = "Please choose a valid deadline.";
        window.LabsRerender();
        return true;
      }
      if (!STAGES.includes(state.stage)) state.stage = "Saved";
      state.applications.push({
        id: uid(), company, role, deadline, stage: state.stage
      });
      state.company = "";
      state.role = "";
      state.error = "";
      state.filter = "All";
    } else {
      return false;
    }

    persist();
    window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY] = {
    title: "Internship and Placement Tracker",
    blurb: "Track applications, deadlines and documents in one board",
    render,
    handleAction,
    handleInput: function (el) {
      return handleAction(el.dataset.action, el);
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  window.LabsParts = window.LabsParts || {};

  const KEY = "split", PREFIX = "lab-split-";
  const members = ["Aditya Doshi", "Riya", "Karan", "Meera"];
  const seed = {
    mode: "equal",
    desc: "",
    amount: "",
    payer: "Aditya Doshi",
    custom: {},
    expenses: [
      { id: 1, desc: "Cab", amount: 120000, payer: "Aditya Doshi", splits: [30000,30000,30000,30000] },
      { id: 2, desc: "Dinner", amount: 240000, payer: "Riya", splits: [60000,60000,60000,60000] },
      { id: 3, desc: "Stay", amount: 600000, payer: "Karan", splits: [150000,150000,150000,150000] }
    ],
    payments: [],
    nextId: 4
  };

  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  let state = clone(seed);

  try {
    const saved = localStorage.getItem("flame-split-demo");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.expenses) && Array.isArray(parsed.payments)) {
        state = Object.assign(clone(seed), parsed);
      }
    }
  } catch (e) {}

  function persist() {
    try { localStorage.setItem("flame-split-demo", JSON.stringify(state)); } catch (e) {}
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[c]);
  }

  function paise(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
  }

  function money(v) {
    return "₹" + (Math.abs(v) / 100).toLocaleString("en-IN", {
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });
  }

  function equalSplit(total) {
    const base = Math.floor(total / 4);
    const remainder = total - base * 4;
    return members.map((_, i) => base + (i < remainder ? 1 : 0));
  }

  function balances() {
    const b = Object.fromEntries(members.map(m => [m, 0]));
    state.expenses.forEach(e => {
      const p = members.indexOf(e.payer);
      if (p < 0) return;
      b[e.payer] += e.amount;
      members.forEach((m, i) => { b[m] -= Number(e.splits[i]) || 0; });
    });
    state.payments.forEach(p => {
      if (b[p.from] !== undefined && b[p.to] !== undefined) {
        b[p.from] += p.amount;
        b[p.to] -= p.amount;
      }
    });
    return b;
  }

  function settlements() {
    const b = balances();
    const debtors = members.filter(m => b[m] < 0)
      .map(m => ({ name: m, amount: -b[m] }));
    const creditors = members.filter(m => b[m] > 0)
      .map(m => ({ name: m, amount: b[m] }));
    const result = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const amount = Math.min(debtors[i].amount, creditors[j].amount);
      if (amount > 0) result.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount
      });
      debtors[i].amount -= amount;
      creditors[j].amount -= amount;
      if (!debtors[i].amount) i++;
      if (!creditors[j].amount) j++;
    }
    return result;
  }

  function styles() {
    if (document.getElementById("split-styles")) return "";
    const s = document.createElement("style");
    s.id = "split-styles";
    s.textContent = `
      .sp-wrap{color:#1F1A14;font-size:14px;line-height:1.5}
      .sp-wrap .ed-card{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:16px;padding:15px;margin:12px 0}
      .sp-wrap h2,.sp-wrap h3{font-family:var(--font-serif);margin:0 0 9px;color:#1F1A14}
      .sp-wrap h2{font-size:23px}.sp-wrap h3{font-size:18px}
      .sp-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:9px}
      .sp-wrap .small{font-size:12px}.sp-wrap .muted{color:#5b5247}
      .sp-wrap .pill{display:inline-block;border:1px solid #E9DFD0;border-radius:30px;padding:4px 10px;font-size:12px}
      .sp-wrap .pill.on{background:#FCE9E9;border-color:#C8102E;color:#C8102E}
      .sp-wrap .tag{display:inline-block;border-radius:5px;padding:3px 7px;font-size:10px;font-weight:700}
      .sp-wrap .tag-sim{background:#F7EBD5;color:#80521D}
      .sp-wrap button{font:inherit;cursor:pointer;min-height:40px}
      .sp-wrap .btn-secondary{border:1px solid #E9DFD0;background:#FFFDF8;color:#1F1A14;border-radius:10px;padding:8px 12px}
      .sp-wrap .chip-btn{border:1px solid #E9DFD0;background:#FFFDF8;border-radius:22px;padding:7px 15px;min-height:38px}
      .sp-wrap .chip-btn.on{background:#E9EFFD;color:#1F4FBF;border-color:#1F4FBF}
      .sp-wrap .primary{background:#1F4FBF;color:white;border:0;border-radius:10px;padding:10px 16px;width:100%;font-weight:600}
      .sp-wrap input,.sp-wrap select{box-sizing:border-box;width:100%;min-width:0;min-height:42px;border:1px solid #E9DFD0;border-radius:9px;background:#FFFDF8;color:#1F1A14;padding:9px;font:inherit}
      .sp-wrap label{display:block;font-size:12px;font-weight:600;margin:10px 0 5px}
      .sp-wrap .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .sp-wrap .member{padding:10px 0;border-bottom:1px solid #EEE5D8}
      .sp-wrap .member:last-child{border:0}
      .sp-wrap .positive{color:#165C4A;font-weight:700}
      .sp-wrap .negative{color:#C8102E;font-weight:700}
      .sp-wrap .error{color:#C8102E;font-size:12px;margin-top:6px}
      .sp-wrap .success{color:#165C4A}
      .sp-wrap .expense{padding:11px 0;border-bottom:1px solid #EEE5D8}
      .sp-wrap .expense:last-child{border:0}
      .sp-wrap .right{text-align:right}
      .sp-wrap .empty{text-align:center;padding:18px;color:#5b5247}
      .sp-wrap .split-fields{display:grid;grid-template-columns:1fr 105px;gap:8px;align-items:center}
      .sp-wrap .split-fields label{margin:5px 0}
      .sp-wrap .split-fields input{min-height:38px}
      .sp-wrap .total{font-family:var(--font-serif);font-size:23px}
    `;
    document.head.appendChild(s);
    return "";
  }

  function customSplit() {
    return members.map(m => paise(state.custom[m]));
  }

  function customStatus() {
    const total = paise(state.amount);
    const values = customSplit();
    const sum = values.reduce((a, b) => a + b, 0);
    return {
      sum,
      remaining: total - sum,
      valid: total > 0 && values.every(v => v >= 0) && sum === total
    };
  }

  function render() {
    styles();
    const b = balances();
    const plans = settlements();
    const total = state.expenses.reduce((a, e) => a + e.amount, 0);
    const status = customStatus();

    const memberRows = members.map(m => {
      const value = b[m];
      return `<div class="rowline member">
        <span>${esc(m)}</span>
        <span class="${value > 0 ? "positive" : value < 0 ? "negative" : "muted"}">
          ${value > 0 ? "+" : value < 0 ? "-" : ""}${money(value)}
          <span class="small">${value > 0 ? "gets back" : value < 0 ? "owes" : "settled"}</span>
        </span>
      </div>`;
    }).join("");

    const expenses = state.expenses.map(e => `
      <div class="expense">
        <div class="rowline">
          <div style="min-width:0">
            <strong>${esc(e.desc)}</strong>
            <div class="small muted">Paid by ${esc(e.payer)}</div>
          </div>
          <div class="right">
            <strong>${money(e.amount)}</strong>
            <div><button type="button" class="btn-secondary" data-action="${PREFIX}delete" data-id="${e.id}" style="min-height:32px;padding:4px 9px;color:#C8102E">Delete</button></div>
          </div>
        </div>
      </div>`).join("");

    const settlementsHTML = plans.length ? plans.map((p, i) => `
      <div class="rowline member">
        <div style="min-width:0;flex:1">
          <strong>${esc(p.from)}</strong>
          <span class="muted"> pays </span>
          <strong>${esc(p.to)}</strong>
          <div class="small muted">${money(p.amount)}</div>
        </div>
        <button type="button" class="btn-secondary" data-action="${PREFIX}paid" data-index="${i}">Mark paid</button>
      </div>`).join("") : `<div class="empty success">All settled up! </div>`;

    const customHTML = state.mode === "custom" ? `
      <div style="margin-top:12px">
        <div class="small muted">Enter each member's share in rupees</div>
        ${members.map(m => `
          <div class="split-fields">
            <label>${esc(m)}</label>
            <input type="number" min="0" step="0.01" placeholder="0.00"
              value="${esc(state.custom[m] || "")}"
              data-action="${PREFIX}custom" data-member="${esc(m)}">
          </div>`).join("")}
        <div class="rowline" style="margin-top:10px">
          <span class="small muted">Remaining to allocate</span>
          <strong id="split-remaining" class="${status.remaining === 0 ? "success" : "negative"}">${money(status.remaining)}</strong>
        </div>
        <div id="split-custom-error" class="error">${state.amount && !status.valid ? (status.remaining < 0 ? "Shares exceed the expense total." : "Shares must add up exactly to the expense total.") : ""}</div>
      </div>` : "";

    return `
      <div class="sp-wrap">
        <div class="rowline" style="margin-bottom:12px">
          <span class="pill on">GOA TRIP</span>
        </div>
        <div class="ed-card">
          <div class="small muted">GROUP EXPENSES</div>
          <div class="rowline">
            <h2>Goa trip</h2>
            <span class="pill">${members.length} members</span>
          </div>
          <div class="total">${money(total)}</div>
          <div class="small muted">Total expenses recorded</div>
          <div class="rowline" style="margin-top:15px;gap:5px;flex-wrap:wrap">
            ${members.map(m => `<span class="pill">${esc(m)}</span>`).join("")}
          </div>
        </div>

        <div class="ed-card">
          <h3>Add an expense</h3>
          <label>Description</label>
          <input type="text" maxlength="70" placeholder="e.g. Beach shack lunch"
            value="${esc(state.desc)}" data-action="${PREFIX}desc">
          <div class="grid">
            <div>
              <label>Amount (₹)</label>
              <input type="number" min="0.01" step="0.01" placeholder="0.00"
                value="${esc(state.amount)}" data-action="${PREFIX}amount">
            </div>
            <div>
              <label>Paid by</label>
              <select data-action="${PREFIX}payer">
                ${members.map(m => `<option value="${esc(m)}" ${state.payer === m ? "selected" : ""}>${esc(m)}</option>`).join("")}
              </select>
            </div>
          </div>
          <label>Split mode</label>
          <div class="rowline" style="justify-content:flex-start;gap:8px">
            <button type="button" class="chip-btn ${state.mode === "equal" ? "on" : ""}" data-action="${PREFIX}mode" data-mode="equal">Equal</button>
            <button type="button" class="chip-btn ${state.mode === "custom" ? "on" : ""}" data-action="${PREFIX}mode" data-mode="custom">Custom</button>
          </div>
          ${customHTML}
          <div id="split-add-error" class="error"></div>
          <button type="button" class="primary" data-action="${PREFIX}add" style="margin-top:15px">+ Add expense</button>
        </div>

        <div class="ed-card">
          <h3>Member balances</h3>
          <div class="small muted">Net balance after expenses and recorded payments</div>
          ${memberRows}
        </div>

        <div class="ed-card">
          <div class="rowline">
            <h3>Settle up</h3>
            <span class="pill">${plans.length} payments needed</span>
          </div>
          <div class="small muted">Suggested minimum number of payments using greedy matching</div>
          ${settlementsHTML}
        </div>

        <div class="ed-card">
          <div class="rowline">
            <h3>Expense history</h3>
            <span class="pill">${state.expenses.length} items</span>
          </div>
          ${expenses || '<div class="empty">No expenses yet. Add your first expense above.</div>'}
        </div>
        <div class="small muted" style="text-align:center;padding:8px 0">FLAME University · MBA PGB1 · Demo data only</div>
      </div>`;
  }

  function rerender() {
    persist();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
  }

  function updateLive() {
    const remaining = document.getElementById("split-remaining");
    const error = document.getElementById("split-custom-error");
    if (!remaining || !error) return;
    const s = customStatus();
    remaining.textContent = money(s.remaining);
    remaining.className = s.remaining === 0 ? "success" : "negative";
    error.textContent = state.amount && !s.valid
      ? (s.remaining < 0 ? "Shares exceed the expense total." : "Shares must add up exactly to the expense total.")
      : "";
  }

  function handleAction(act, btn) {
    if (!act || act.indexOf(PREFIX) !== 0) return false;
    const action = act.slice(PREFIX.length);
    const d = btn.dataset || {};

    if (action === "desc") {
      state.desc = btn.value;
      persist();
      return true;
    }
    if (action === "amount") {
      state.amount = btn.value;
      persist();
      updateLive();
      return true;
    }
    if (action === "custom") {
      state.custom[d.member] = btn.value;
      persist();
      updateLive();
      return true;
    }
    if (action === "payer") {
      if (members.includes(btn.value)) state.payer = btn.value;
      persist();
      return true;
    }
    if (action === "mode") {
      if (d.mode !== "equal" && d.mode !== "custom") return false;
      state.mode = d.mode;
      if (state.mode === "custom" && !Object.keys(state.custom).length) {
        const shares = equalSplit(paise(state.amount));
        members.forEach((m, i) => {
          state.custom[m] = (shares[i] / 100).toFixed(2);
        });
      }
      rerender();
      return true;
    }
    if (action === "add") {
      const amount = paise(state.amount);
      const desc = state.desc.trim();
      const err = document.getElementById("split-add-error");
      if (!desc || !amount) {
        if (err) err.textContent = !desc ? "Please enter an expense description." : "Enter an amount greater than zero.";
        return true;
      }
      const splits = state.mode === "equal" ? equalSplit(amount) : customSplit();
      if (splits.some(v => !Number.isSafeInteger(v) || v < 0) ||
          splits.reduce((a, v) => a + v, 0) !== amount) {
        if (err) err.textContent = "Custom shares must add up exactly to the expense total.";
        return true;
      }
      state.expenses.push({
        id: state.nextId++,
        desc,
        amount,
        payer: members.includes(state.payer) ? state.payer : members[0],
        splits
      });
      state.desc = "";
      state.amount = "";
      state.custom = {};
      state.mode = "equal";
      rerender();
      return true;
    }
    if (action === "delete") {
      const id = Number(d.id);
      if (!Number.isSafeInteger(id)) return false;
      const before = state.expenses.length;
      state.expenses = state.expenses.filter(e => e.id !== id);
      if (before !== state.expenses.length) rerender();
      return before !== state.expenses.length;
    }
    if (action === "paid") {
      const index = Number(d.index);
      const plan = settlements()[index];
      if (!plan) return false;
      state.payments.push({
        from: plan.from,
        to: plan.to,
        amount: plan.amount
      });
      rerender();
      return true;
    }
    return false;
  }

  window.LabsParts[KEY] = {
    title: "Split Expenses",
    blurb: "Share costs with friends and settle up with fewest payments",
    render,
    handleAction,
    handleInput: function (el) {
      return handleAction(el.dataset.action, el);
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";
  window.LabsParts = window.LabsParts || {};

  const KEY = "swap", PREFIX = "lab-swap-";
  const courses = [
    "FIN-502 Financial Accounting",
    "MKT-510 Marketing Management",
    "OB-521 Organizational Behaviour",
    "STAT-530 Business Statistics",
    "ECO-540 Managerial Economics",
    "DM-555 Digital Marketing"
  ];
  const seed = [
    ["Offer","FIN-502","Journal entries and adjustments","Wed 6 PM","Library","Aarav Mehta"],
    ["Request","STAT-530","Probability and hypothesis testing","Thu 5 PM","Online","Riya Kapoor"],
    ["Offer","MKT-510","Segmentation and positioning","Fri 4 PM","Library","Kabir Shah"],
    ["Request","OB-521","Organisational behaviour case prep","Wed 7 PM","Online","Ananya Rao"],
    ["Offer","ECO-540","Demand elasticity and game theory","Sat 11 AM","Library","Ishaan Verma"],
    ["Request","FIN-502","Balance sheet and cash flow","Fri 6 PM","Online","Meera Joshi"],
    ["Offer","STAT-530","Regression and Excel basics","Thu 7 PM","Library","Vihaan Patel"],
    ["Request","DM-555","SEO and campaign strategy","Sat 3 PM","Online","Tara Nair"]
  ];
  const defaults = {
    posts: seed.map((p,i) => ({id:i+1,type:p[0],course:p[1],topic:p[2],slot:p[3],mode:p[4],name:p[5]})),
    sessions: [], filter:"All", course:"All", type:"Offer", karma:0, next:9,
    topic:"", slot:"Wed 6 PM", mode:"Library"
  };
  let state = defaults;
  const storageKey = "flame_swap_demo_v1";

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.posts) && Array.isArray(parsed.sessions)) {
        state = Object.assign({}, defaults, parsed);
      }
    }
  } catch (_) {}

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (_) {}
  }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, c =>
      ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function courseOptions(selected) {
    return '<option value="All">All courses</option>' + courses.map(c =>
      '<option value="'+esc(c)+'" '+(c===selected?'selected':'')+'>'+esc(c)+'</option>'
    ).join("");
  }
  function selectCourses(selected) {
    return courses.map(c => '<option value="'+esc(c)+'" '+(c===selected?'selected':'')+'>'+esc(c)+'</option>').join("");
  }
  function selectOptions(values, selected) {
    return values.map(v=>'<option '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join("");
  }
  function button(action,label,extra,cls) {
    return '<button type="button" class="'+(cls||'btn-secondary')+'" data-action="'+PREFIX+action+'" '+(extra||'')+'>'+label+'</button>';
  }
  function chip(label,value,active,action) {
    return button(action,label,'data-value="'+esc(value)+'"', 'chip-btn'+(active?' pill on':' pill'));
  }
  function card(content) {
    return '<div class="ed-card">'+content+'</div>';
  }
  function styles() {
    if (document.getElementById("swap-styles")) return;
    const s=document.createElement("style");
    s.id="swap-styles";
    s.textContent=`
      .swap-wrap{color:#1F1A14;background:#FBF6EC;padding:4px 0 24px;font-size:14px;line-height:1.5}
      .swap-wrap *{box-sizing:border-box}
      .swap-wrap h2,.swap-wrap h3{font-family:var(--font-serif,Georgia,serif);line-height:1.2}
      .swap-wrap h2{font-size:25px;margin:12px 0 5px}
      .swap-wrap h3{font-size:18px;margin:0}
      .swap-wrap .ed-card{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:15px;padding:13px;margin:10px 0}
      .swap-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .swap-wrap .small{font-size:12px}
      .swap-wrap .muted{color:#5b5247}
      .swap-wrap .tag{font-size:10px;font-weight:800;letter-spacing:.6px;padding:4px 8px;border-radius:20px;display:inline-block}
      .swap-wrap .tag-sim{background:#F7E8E6;color:#C8102E}
      .swap-wrap .pill{border-radius:30px;padding:6px 12px;background:#F3EDE2;color:#5b5247}
      .swap-wrap .pill.on{background:#E4EAF9;color:#1F4FBF;border:1px solid #C8D5F2}
      .swap-wrap button{font:inherit;cursor:pointer;min-height:40px;border:1px solid #E9DFD0;border-radius:10px;padding:8px 12px;background:#FFFDF8;color:#1F1A14}
      .swap-wrap button:focus-visible,.swap-wrap input:focus-visible,.swap-wrap select:focus-visible{outline:2px solid #1F4FBF;outline-offset:2px}
      .swap-wrap .btn-secondary{background:#FFFDF8}
      .swap-wrap .primary{background:#1F4FBF;color:white;border-color:#1F4FBF}
      .swap-wrap .chip-btn{min-height:36px;padding:6px 11px}
      .swap-wrap .field{display:block;margin:10px 0}
      .swap-wrap .field label{display:block;font-size:12px;font-weight:700;margin-bottom:5px}
      .swap-wrap input,.swap-wrap select{width:100%;min-width:0;min-height:42px;border:1px solid #E9DFD0;border-radius:9px;background:#FFFDF8;color:#1F1A14;padding:9px;font:inherit}
      .swap-wrap .filters{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}
      .swap-wrap .stat{background:#E8F1E9;color:#165C4A;padding:7px 11px;border-radius:10px;font-weight:700}
      .swap-wrap .post-title{font-weight:750;font-size:15px;margin:9px 0 4px}
      .swap-wrap .course-label{font-size:11px;color:#1F4FBF;font-weight:750}
      .swap-wrap .actions{display:flex;gap:7px;margin-top:12px}
      .swap-wrap .actions button{flex:1}
      .swap-wrap .empty{text-align:center;padding:20px 8px;color:#5b5247}
      .swap-wrap .section-head{margin:22px 0 8px}
      .swap-wrap .session-status{color:#165C4A;font-weight:700;font-size:12px}
      .swap-wrap .divider{height:1px;background:#E9DFD0;margin:12px 0}
    `;
    document.head.appendChild(s);
  }

  function render() {
    styles();
    const filtered=state.posts.filter(p=>
      (state.filter==="All" || p.type===state.filter) &&
      (state.course==="All" || p.course===state.course)
    );
    const posts=filtered.map(p=>{
      const mine=p.name==="You";
      const requested=state.sessions.some(s=>s.postId===p.id);
      return card(
        '<div class="rowline"><span class="course-label">'+esc(p.course)+'</span><span class="pill">'+esc(p.type)+'</span></div>'+
        '<div class="post-title">'+esc(p.topic)+'</div>'+
        '<div class="small muted">By '+esc(p.name)+'</div>'+
        '<div class="divider"></div>'+
        '<div class="rowline small muted"><span>'+esc(p.slot)+'</span><span>'+esc(p.mode)+'</span></div>'+
        (!mine?'<div class="actions">'+button('request',requested?'Requested':(p.type==="Offer"?'Send request':'Offer help'),'data-id="'+p.id+'"',requested?'':'primary')+'</div>':
        '<div class="small muted" style="margin-top:9px">Your listing</div>')
      );
    }).join("");

    const sessions=state.sessions.map(s=>{
      const p=state.posts.find(x=>x.id===s.postId);
      return card(
        '<div class="rowline"><h3>'+esc(p?p.topic:"Study session")+'</h3><span class="session-status">'+esc(s.status)+'</span></div>'+
        '<div class="small muted">'+esc(s.name)+' · '+esc(p?p.course:"")+'</div>'+
        '<div class="small muted">'+esc(p?p.slot:"")+' · '+esc(p?p.mode:"")+'</div>'+
        (s.status==="Pending"?'<div class="actions">'+button('confirm','Confirm','data-id="'+s.id+'"','primary')+button('cancel','Cancel','data-id="'+s.id+'"')+'</div>':
        s.status==="Confirmed"?'<div class="actions">'+button('cancel','Cancel session','data-id="'+s.id+'"')+'</div>':'')
      );
    }).join("");

    return '<div class="swap-wrap">'+
      '<div class="rowline"><span class="stat">Karma: '+state.karma+'</span></div>'+
      '<h2>Peer Tutor Board</h2>'+
      '<div class="small muted">FLAME University · Pune<br>Aditya Doshi · MBA PGB1</div>'+
      '<p class="muted">Share what you know. Find a study partner. Learn together.</p>'+
      '<div class="filters">'+
      ['All','Offers','Requests'].map(x=>chip(x,x,state.filter===x,'filter')).join('')+
      '</div>'+
      '<div class="field"><label>Filter by course</label><select data-action="'+PREFIX+'course">'+courseOptions(state.course)+'</select></div>'+
      '<div class="section-head rowline"><h3>Classmate listings</h3><span class="small muted">'+filtered.length+' results</span></div>'+
      (posts||'<div class="ed-card empty">No listings found. Try another filter or post your own!</div>')+
      '<div class="section-head"><h3>My sessions</h3></div>'+
      (sessions||'<div class="ed-card empty">No sessions yet. Send a request to get started.</div>')+
      '<div class="section-head"><h3>Post yours</h3></div>'+
      card(
        '<div class="small muted">Create a listing for classmates.</div>'+
        '<div class="filters">'+chip('Offer','Offer',state.type==='Offer','type')+chip('Request','Request',state.type==='Request','type')+'</div>'+
        '<div class="field"><label>Course</label><select data-action="'+PREFIX+'newcourse">'+selectCourses(state.newCourse||courses[0])+'</select></div>'+
        '<div class="field"><label>Topic or help needed</label><input maxlength="90" placeholder="e.g. Understanding financial statements" value="'+esc(state.topic)+'" data-action="'+PREFIX+'topic"></div>'+
        '<div class="field"><label>Preferred slot</label><select data-action="'+PREFIX+'slot">'+selectOptions(["Mon 5 PM","Tue 6 PM","Wed 6 PM","Thu 5 PM","Fri 4 PM","Fri 6 PM","Sat 11 AM","Sat 3 PM","Sun 4 PM"],state.slot)+'</select></div>'+
        '<div class="field"><label>Mode</label><select data-action="'+PREFIX+'mode">'+selectOptions(["Library","Online"],state.mode)+'</select></div>'+
        '<div class="actions">'+button('post','Publish listing','','primary')+'</div>'
      )+
      '<div class="small muted" style="text-align:center;margin-top:15px">Demo environment · All classmates and sessions are sample data.</div>'+
      '</div>';
  }

  function handleInput(el) {
    const action=el.dataset.action||"";
    if (!action.startsWith(PREFIX)) return false;
    const value=el.value;
    switch(action.slice(PREFIX.length)) {
      case "topic": state.topic=value; save(); return true;
      case "newcourse": state.newCourse=value; save(); return true;
      case "slot": state.slot=value; save(); return true;
      case "mode": state.mode=value; save(); return true;
      case "course": state.course=value; save(); window.LabsRerender(); return true;
    }
    return false;
  }

  function handleAction(act,btn) {
    if (!act.startsWith(PREFIX)) return false;
    const action=act.slice(PREFIX.length), id=Number(btn.dataset.id);
    if (action==="filter") state.filter=btn.dataset.value;
    else if (action==="type") state.type=btn.dataset.value;
    else if (action==="course") state.course=btn.value;
    else if (action==="newcourse") state.newCourse=btn.value;
    else if (action==="slot") state.slot=btn.value;
    else if (action==="mode") state.mode=btn.value;
    else if (action==="topic") {state.topic=btn.value;save();return true;}
    else if (action==="request") {
      const p=state.posts.find(x=>x.id===id);
      if (!p || state.sessions.some(s=>s.postId===id)) return true;
      state.sessions.unshift({
        id:Date.now()+Math.floor(Math.random()*1000),
        postId:id,name:p.name,status:"Pending"
      });
    } else if (action==="post") {
      const topic=state.topic.trim();
      if (!topic) return true;
      state.posts.unshift({
        id:state.next++,type:state.type,course:state.newCourse||courses[0],
        topic,slot:state.slot,mode:state.mode,name:"You"
      });
      state.topic="";
    } else if (action==="confirm" || action==="cancel") {
      const s=state.sessions.find(x=>x.id===id);
      if (!s) return true;
      if (action==="confirm" && s.status==="Pending") {
        s.status="Confirmed";
        const p=state.posts.find(x=>x.id===s.postId);
        if (p && p.name==="You" && p.type==="Offer") state.karma+=10;
      } else if (action==="cancel") s.status="Cancelled";
    } else return false;
    save();
    if (typeof window.LabsRerender==="function") window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY]={
    title:"Peer Tutor Board",
    blurb:"Offer or find help with a course from classmates",
    render,
    handleAction,
    handleInput
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "pass";
  const STORE = "flame_event_passes_v1";
  const C = {
    cream: "#FBF6EC", card: "#FFFDF8", border: "#E9DFD0",
    text: "#1F1A14", muted: "#5b5247", cherry: "#C8102E",
    blue: "#1F4FBF", green: "#165C4A"
  };

  const timetable = {
    Mon: [["09:00","10:30"],["11:00","12:30"],["14:00","15:30"]],
    Tue: [["09:00","10:30"],["11:00","12:30"],["15:45","17:15"]],
    Wed: [["09:00","10:30"],["11:00","12:30"],["14:00","15:30"]],
    Thu: [["09:00","10:30"],["11:00","12:30"],["14:00","15:30"]],
    Fri: [["09:00","10:30"],["11:00","12:30"],["14:00","15:30"]],
    Sat: [["10:00","11:30"],["12:00","13:30"]],
    Sun: []
  };

  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);

  const pad = n => String(n).padStart(2, "0");
  const dateKey = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const weekday = d => ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()];
  const minutes = t => {
    const p = t.split(":").map(Number);
    return (p[0] || 0)*60+(p[1] || 0);
  };
  const formatDate = d => d.toLocaleDateString("en-IN", {
    weekday:"short", day:"numeric", month:"short"
  });

  function makeEvents() {
    const definitions = [
      ["Open Mic Night",1,"18:00","Auditorium",42],
      ["Startup Pitch Hour",2,"11:30","Innovation Lab",28],
      ["Inter-batch Football Final",3,"16:00","Sports Ground",36],
      ["Career Fireside",5,"10:00","Seminar Hall",24],
      ["Film Club Screening",7,"17:00","Lecture Theatre 2",50],
      ["Cultural Fest Prelims",9,"14:30","Open Air Amphitheatre",65]
    ];
    return definitions.map((x,i) => {
      const d = new Date();
      d.setHours(0,0,0,0);
      d.setDate(d.getDate()+x[1]);
      return {
        id:"EV"+(100+i),
        name:x[0],
        date:dateKey(d),
        time:x[2],
        venue:x[3],
        seats:x[4]
      };
    });
  }

  let state = {
    events: makeEvents(),
    passes: [],
    filter: "all",
    tab: "events",
    pending: ""
  };

  try {
    const saved = localStorage.getItem(STORE);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.events) &&
          Array.isArray(parsed.passes)) {
        state.events = parsed.events;
        state.passes = parsed.passes;
        state.filter = ["all","week","free"].includes(parsed.filter) ? parsed.filter : "all";
        state.tab = parsed.tab === "passes" ? "passes" : "events";
        state.pending = "";
      }
    }
  } catch (_) {}

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch (_) {}
  }

  function clashes(event) {
    const d = new Date(event.date+"T12:00:00");
    const day = timetable[weekday(d)] || [];
    const start = minutes(event.time);
    const end = start + 90;
    return day.some(slot => start < minutes(slot[1]) && end > minutes(slot[0]));
  }

  function passCode(id) {
    let h = 0;
    for (let i=0;i<id.length;i++) h = (h*31+id.charCodeAt(i)) >>> 0;
    return "FL-"+String(h%9000+1000);
  }

  function qr(id) {
    let seed = 2166136261;
    for (let i=0;i<id.length;i++) {
      seed ^= id.charCodeAt(i);
      seed = Math.imul(seed,16777619) >>> 0;
    }
    const cells = [];
    function finder(x,y) {
      for (let r=0;r<7;r++) for (let c=0;c<7;c++) {
        const edge = r===0 || r===6 || c===0 || c===6;
        const center = r>=2 && r<=4 && c>=2 && c<=4;
        cells.push(`<rect x="${x+c}" y="${y+r}" width="1" height="1" fill="${edge||center?C.green:C.card}"/>`);
      }
    }
    for (let y=0;y<21;y++) for (let x=0;x<21;x++) {
      if ((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12)) continue;
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      if (seed%100<49) cells.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${C.green}"/>`);
    }
    finder(0,0);
    finder(14,0);
    finder(0,14);
    return `<svg viewBox="0 0 21 21" role="img" aria-label="QR code" style="width:112px;height:112px;display:block;background:${C.card};border:5px solid ${C.card};border-radius:5px">${cells.join("")}</svg>`;
  }

  if (!document.getElementById("pass-lab-styles")) {
    const style = document.createElement("style");
    style.id = "pass-lab-styles";
    style.textContent = `
      .pass-wrap{color:${C.text};font-size:14px;line-height:1.5}
      .pass-wrap *{box-sizing:border-box}
      .pass-wrap .ed-card{background:${C.card};border:1px solid ${C.border};border-radius:15px;padding:15px;margin:11px 0;min-width:0}
      .pass-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
      .pass-wrap .small{font-size:12px}
      .pass-wrap .muted{color:${C.muted}}
      .pass-wrap .pill{display:inline-flex;align-items:center;border:1px solid ${C.border};border-radius:30px;padding:5px 10px;font-size:12px;background:${C.cream}}
      .pass-wrap .pill.on{background:#E9EFE9;color:${C.green};border-color:#BFD3C5}
      .pass-wrap .tag{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.8px;border-radius:5px;padding:3px 7px}
      .pass-wrap .tag-sim{background:#F5E9D5;color:#79552B}
      .pass-wrap button{font:inherit;cursor:pointer;min-height:42px;border-radius:10px;padding:9px 13px}
      .pass-wrap .btn-secondary{background:${C.card};border:1px solid ${C.border};color:${C.text}}
      .pass-wrap .chip-btn{background:${C.cream};border:1px solid ${C.border};color:${C.muted};font-size:12px}
      .pass-wrap .chip-btn.active{background:#E7EDF9;color:${C.blue};border-color:${C.blue}}
      .pass-wrap .primary{background:${C.green};color:white;border:1px solid ${C.green};font-weight:650}
      .pass-wrap .warning{background:#FFF0EE;border:1px solid #EAC3BC;color:${C.cherry};border-radius:9px;padding:9px;margin:10px 0;font-size:12px}
      .pass-wrap .tabs{display:flex;gap:8px;margin:14px 0}
      .pass-wrap .tabs button{flex:1}
      .pass-wrap h2,.pass-wrap h3{font-family:var(--font-serif,Georgia,serif);margin:0 0 5px;line-height:1.25}
      .pass-wrap h2{font-size:25px}
      .pass-wrap h3{font-size:19px}
      .pass-wrap .meta{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}
      .pass-wrap .pass-qr{display:flex;align-items:center;gap:13px;background:${C.cream};padding:11px;border-radius:10px;flex-wrap:wrap}
      .pass-wrap button:focus-visible{outline:2px solid ${C.blue};outline-offset:2px}
      .pass-wrap .empty{text-align:center;padding:28px 12px}
      .pass-wrap .pass-title{font-family:var(--font-serif,Georgia,serif);font-size:27px}
    `;
    document.head.appendChild(style);
  }

  function eventCard(e) {
    const d = new Date(e.date+"T12:00:00");
    const clash = clashes(e);
    const booked = state.passes.some(p=>p.eventId===e.id);
    const pending = state.pending===e.id;
    const sold = e.seats<=0;
    return `<article class="ed-card">
      <div class="rowline">
        <span class="pill">${esc(formatDate(d))}</span>
        <span class="small muted">${esc(e.id)}</span>
      </div>
      <h3 style="margin-top:10px">${esc(e.name)}</h3>
      <div class="meta">
        <span class="pill">${esc(e.time)}</span>
        <span class="pill">${esc(e.venue)}</span>
      </div>
      <div class="rowline">
        <span class="small muted">${e.seats} seats remaining</span>
        ${clash?'<span class="small" style="color:'+C.cherry+';font-weight:700">Class clash</span>':''}
      </div>
      ${clash?'<div class="warning">Clashes with a class. You can still RSVP if you confirm.</div>':''}
      <div class="rowline" style="margin-top:10px">
        ${booked?'<span class="pill on">RSVP confirmed</span>':
          sold?'<span class="pill">Sold out</span>':
          `<button type="button" class="${pending?'primary':'btn-secondary'}" data-action="lab-pass-rsvp" data-id="${esc(e.id)}">${pending?'RSVP anyway':'RSVP'}</button>`}
      </div>
    </article>`;
  }

  function passCard(p) {
    const e = state.events.find(x=>x.id===p.eventId);
    if (!e) return "";
    return `<article class="ed-card">
      <div class="rowline">
        <span class="pill on">Confirmed</span>
        <span class="small muted">FLAME UNIVERSITY</span>
      </div>
      <h3 style="margin-top:12px">${esc(e.name)}</h3>
      <div class="small muted">${esc(formatDate(new Date(e.date+"T12:00:00")))} · ${esc(e.time)} · ${esc(e.venue)}</div>
      <div class="pass-qr" style="margin-top:13px">
        ${qr(p.id)}
        <div style="min-width:110px">
          <div class="small muted">YOUR PASS CODE</div>
          <div style="font-size:22px;font-weight:800;letter-spacing:1px;color:${C.green}">${esc(passCode(p.id))}</div>
          <div class="small muted">Aditya Doshi</div>
          <div class="small muted">MBA PGB1</div>
        </div>
      </div>
      <div class="rowline" style="margin-top:12px">
        <span class="small muted">Demo pass · Not valid for actual entry</span>
        <button type="button" class="btn-secondary" data-action="lab-pass-cancel" data-id="${esc(p.eventId)}">Cancel RSVP</button>
      </div>
    </article>`;
  }

  function render() {
    const upcoming = state.events.filter(e=>{
      const d = new Date(e.date+"T23:59:59");
      return d >= new Date();
    });
    const filtered = upcoming.filter(e=>{
      if (state.filter==="week") {
        const now = new Date();
        const end = new Date();
        end.setDate(end.getDate()+7);
        return new Date(e.date+"T12:00:00")>=new Date(now.getFullYear(),now.getMonth(),now.getDate()) &&
          new Date(e.date+"T12:00:00")<=end;
      }
      if (state.filter==="free") return !clashes(e);
      return true;
    });

    return `<div class="pass-wrap" style="background:${C.cream};padding:4px 0 20px">
      <div class="rowline" style="margin:5px 0 12px">
        <span class="small muted">FLAME University · Pune</span>
      </div>
      <div class="pass-title">Event Passes</div>
      <div class="small muted">Discover campus events. RSVP. Show up.</div>
      <div class="ed-card" style="margin-top:16px;background:${C.card}">
        <div class="small muted">STUDENT PROFILE</div>
        <div style="font-family:var(--font-serif,Georgia,serif);font-size:20px;font-weight:700">Aditya Doshi</div>
        <div class="rowline">
          <span class="small muted">MBA PGB1</span>
          <span class="pill">${state.passes.length} active ${state.passes.length===1?'pass':'passes'}</span>
        </div>
      </div>
      <div class="tabs">
        <button type="button" class="${state.tab==='events'?'primary':'btn-secondary'}" data-action="lab-pass-tab" data-tab="events">Explore events</button>
        <button type="button" class="${state.tab==='passes'?'primary':'btn-secondary'}" data-action="lab-pass-tab" data-tab="passes">My passes (${state.passes.length})</button>
      </div>
      ${state.tab==='events'?`
        <div class="rowline" style="margin:14px 0 10px">
          <h3>Upcoming events</h3>
          <span class="small muted">${filtered.length} events</span>
        </div>
        <div class="rowline" style="justify-content:flex-start;margin-bottom:12px">
          <button type="button" class="chip-btn ${state.filter==='all'?'active':''}" data-action="lab-pass-filter" data-filter="all">All</button>
          <button type="button" class="chip-btn ${state.filter==='week'?'active':''}" data-action="lab-pass-filter" data-filter="week">This week</button>
          <button type="button" class="chip-btn ${state.filter==='free'?'active':''}" data-action="lab-pass-filter" data-filter="free">Clash-free</button>
        </div>
        ${filtered.length?filtered.map(eventCard).join(""):'<div class="ed-card empty"><div style="font-size:28px"></div><h3>No events found</h3><div class="small muted">Try another filter to see campus events.</div></div>'}
      `:`
        <h3 style="margin:16px 0 10px">My passes</h3>
        <div class="small muted">Your confirmed campus event reservations.</div>
        ${state.passes.length?state.passes.map(passCard).join(""):'<div class="ed-card empty"><div style="font-size:30px"></div><h3>No passes yet</h3><div class="small muted">RSVP to an event and your scannable demo pass will appear here.</div><button type="button" class="primary" style="margin-top:14px" data-action="lab-pass-tab" data-tab="events">Explore events</button></div>'}
      `}
      <div class="small muted" style="text-align:center;margin:20px 5px 5px">FLAME University · Campus Life · Demo experience</div>
    </div>`;
  }

  function handleAction(act, btn) {
    if (!act || !act.startsWith("lab-pass-")) return false;
    const ds = btn.dataset || {};
    if (act==="lab-pass-tab") {
      state.tab = ds.tab==="passes"?"passes":"events";
      state.pending="";
    } else if (act==="lab-pass-filter") {
      state.filter = ["all","week","free"].includes(ds.filter)?ds.filter:"all";
      state.pending="";
    } else if (act==="lab-pass-rsvp") {
      const e = state.events.find(x=>x.id===ds.id);
      if (!e || e.seats<=0 || state.passes.some(p=>p.eventId===e.id)) {
        state.pending="";
      } else if (clashes(e) && state.pending!==e.id) {
        state.pending=e.id;
      } else {
        const id = "P"+e.id+"-"+dateKey(new Date()).replace(/-/g,"");
        state.passes.push({id,eventId:e.id});
        e.seats=Math.max(0,e.seats-1);
        state.pending="";
        state.tab="passes";
      }
    } else if (act==="lab-pass-cancel") {
      const i=state.passes.findIndex(p=>p.eventId===ds.id);
      if (i<0) return true;
      state.passes.splice(i,1);
      const e=state.events.find(x=>x.id===ds.id);
      if(e) e.seats++;
      state.pending="";
    } else {
      return false;
    }
    save();
    if (typeof window.LabsRerender==="function") window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY] = {
    title:"Event Passes",
    blurb:"RSVP to campus events and get a scannable pass",
    render,
    handleAction,
    handleInput:function () { return false; }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "lost";
  const STORE = "flame_lost_found_v1";
  const C = {
    cream: "#FBF6EC", card: "#FFFDF8", border: "#E9DFD0",
    text: "#1F1A14", muted: "#5b5247", cherry: "#C8102E",
    cobalt: "#1F4FBF", green: "#165C4A"
  };
  const categories = ["Bottle", "ID card", "Earphones", "Charger", "Notebook", "Keys"];
  const locations = ["Library", "Cafe", "Academic Block", "Hostel", "Sports Complex"];

  const seed = [
    { id: 1, category: "Bottle", kind: "Lost", date: "2026-12-07", status: "Lost", location: "Library", description: "Blue insulated water bottle, silver cap.", owner: "Placeholder Student", mine: false },
    { id: 2, category: "ID card", kind: "Found", date: "2026-12-08", status: "Found", location: "Cafe", description: "Student ID card found near the counter.", owner: "Placeholder Student", mine: false },
    { id: 3, category: "Earphones", kind: "Lost", date: "2026-12-06", status: "Lost", location: "Hostel", description: "White wireless earphones in a small case.", owner: "Aditya Doshi", mine: true },
    { id: 4, category: "Charger", kind: "Found", date: "2026-12-08", status: "Found", location: "Academic Block", description: "Black USB-C charger left in a classroom.", owner: "Placeholder Student", mine: false },
    { id: 5, category: "Notebook", kind: "Lost", date: "2026-12-05", status: "Lost", location: "Sports Complex", description: "Green spiral notebook with handwritten notes.", owner: "Placeholder Student", mine: false },
    { id: 6, category: "Keys", kind: "Found", date: "2026-12-07", status: "Found", location: "Library", description: "A set of two keys with a small keychain.", owner: "Placeholder Student", mine: false }
  ];

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE));
      if (v && Array.isArray(v.items)) return v;
    } catch (e) {}
    return { items: seed.map(x => ({ ...x })), filter: "All", draft: { kind: "Lost", category: "Bottle", location: "Library", description: "" }, pending: null, serial: 7 };
  }

  let state = load();

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function style() {
    if (document.getElementById("lost-styles")) return "";
    return `<style id="lost-styles">
    .lost-wrap{color:${C.text};font-family:inherit;min-width:0}
    .lost-wrap *{box-sizing:border-box}
    .lost-wrap .ed-card{background:${C.card};border:1px solid ${C.border};border-radius:16px;padding:14px;margin:10px 0;min-width:0}
    .lost-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}
    .lost-wrap .small{font-size:12px}.lost-wrap .muted{color:${C.muted}}
    .lost-wrap .pill{display:inline-flex;align-items:center;border:1px solid ${C.border};border-radius:30px;padding:5px 10px;font-size:12px;background:${C.cream};color:${C.muted}}
    .lost-wrap .pill.on{background:#FCE8EA;color:${C.cherry};border-color:#E9B9C1}
    .lost-wrap .tag{font-size:10px;letter-spacing:.7px;font-weight:700;border-radius:5px;padding:4px 7px}
    .lost-wrap .tag-sim{background:#F3E8D3;color:#76552A}
    .lost-wrap .btn-secondary{background:${C.card};border:1px solid ${C.border};border-radius:10px;padding:10px 13px;min-height:40px;color:${C.text};font-weight:600;cursor:pointer}
    .lost-wrap button{font:inherit;cursor:pointer}
    .lost-wrap .chip-btn{border:1px solid ${C.border};background:${C.card};color:${C.muted};border-radius:30px;padding:8px 14px;min-height:40px;font-size:13px}
    .lost-wrap .chip-btn.active{background:#FCE8EA;color:${C.cherry};border-color:#E9B9C1;font-weight:700}
    .lost-wrap .lost-title{font-family:var(--font-serif,Georgia,serif);font-size:24px;line-height:1.2;margin:12px 0 5px}
    .lost-wrap .lost-input{width:100%;min-width:0;background:${C.card};border:1px solid ${C.border};border-radius:9px;padding:11px;color:${C.text};font:inherit;min-height:43px}
    .lost-wrap label{display:block;font-size:12px;color:${C.muted};font-weight:600;margin:12px 0 6px}
    .lost-wrap .primary{background:${C.cherry};color:white;border:0;border-radius:10px;padding:11px 17px;min-height:44px;font-weight:700}
    .lost-wrap .art{height:112px;border-radius:12px;display:flex;align-items:center;justify-content:center;margin-bottom:12px}
    .lost-wrap .art svg{width:76px;height:76px}
    .lost-wrap .item-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .lost-wrap .item-grid .ed-card{margin:0;padding:10px}
    .lost-wrap .desc{font-size:13px;line-height:1.5;overflow-wrap:anywhere;min-height:40px}
    .lost-wrap .lost-count{font-family:var(--font-serif,Georgia,serif);font-size:28px;font-weight:700}
    .lost-wrap .filter-row{display:flex;gap:7px;overflow-x:auto;padding:4px 0 10px}
    .lost-wrap .filter-row button{flex-shrink:0}
    .lost-wrap .lost-card-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
    .lost-wrap .empty{text-align:center;padding:25px 12px;color:${C.muted}}
    @media(max-width:360px){.lost-wrap .item-grid{gap:7px}.lost-wrap .ed-card{padding:9px}.lost-wrap .art{height:95px}}
    </style>`;
  }

  const art = {
    "Bottle": ["#E4F1EC", `<rect x="29" y="13" width="18" height="12" rx="4" fill="#72A997"/><rect x="24" y="22" width="28" height="48" rx="10" fill="#8DC8B3"/><rect x="29" y="35" width="18" height="4" rx="2" fill="#E4F1EC"/>`],
    "ID card": ["#E9EDFA", `<rect x="15" y="18" width="50" height="44" rx="7" fill="#91A9E4"/><circle cx="30" cy="35" r="7" fill="#FFFDF8"/><rect x="41" y="29" width="16" height="4" rx="2" fill="#FFFDF8"/><rect x="41" y="38" width="13" height="3" rx="2" fill="#FFFDF8"/><rect x="24" y="49" width="33" height="4" rx="2" fill="#FFFDF8"/>`],
    "Earphones": ["#F8E8E9", `<path d="M20 45V31a20 20 0 0 1 40 0v14" stroke="#C9828C" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="15" y="41" width="13" height="20" rx="6" fill="#D9A2A9"/><rect x="52" y="41" width="13" height="20" rx="6" fill="#D9A2A9"/>`],
    "Charger": ["#F5EBD9", `<rect x="22" y="26" width="36" height="34" rx="8" fill="#D4B88C"/><path d="M33 26V15m14 11V15M40 60v9" stroke="#A68C60" stroke-width="5" stroke-linecap="round"/>`],
    "Notebook": ["#EAE8F7", `<rect x="22" y="13" width="39" height="55" rx="5" fill="#A9A2D3"/><path d="M31 13v55" stroke="#FFFDF8" stroke-width="3"/><path d="M36 29h17m-17 9h17m-17 9h17" stroke="#FFFDF8" stroke-width="2" stroke-linecap="round"/>`],
    "Keys": ["#E6EFE6", `<circle cx="28" cy="32" r="12" stroke="#76A184" stroke-width="7" fill="none"/><path d="M38 41l20 20m-8-8l7-7m-1 15l7-7" stroke="#76A184" stroke-width="6" stroke-linecap="round"/>`]
  };

  function illustration(category) {
    const a = art[category] || art.Bottle;
    return `<div class="art" style="background:${a[0]}"><svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">${a[1]}</svg></div>`;
  }

  function chip(label, active, action) {
    return `<button type="button" class="chip-btn${active ? " active" : ""}" data-action="lab-lost-filter" data-filter="${esc(label)}">${esc(label)}</button>`;
  }

  function render() {
    const items = state.items.filter(x => {
      if (state.filter === "Mine") return x.mine;
      if (state.filter === "Lost" || state.filter === "Found") return x.kind === state.filter;
      return true;
    });
    const open = state.items.filter(x => x.status === "Lost" || x.status === "Found").length;

    const cards = items.length ? items.map(x => {
      const claimed = x.status === "Claim sent";
      const resolved = x.status === "Resolved";
      return `<div class="ed-card">
        ${illustration(x.category)}
        <div class="rowline" style="margin-bottom:8px;flex-wrap:wrap">
          <span class="pill ${x.kind === "Lost" ? "on" : ""}">${esc(x.kind)}</span>
          <span class="small muted">${esc(x.date)}</span>
        </div>
        <div style="font-weight:700;font-size:16px;margin-bottom:5px">${esc(x.category)}</div>
        <div class="desc muted">${esc(x.description)}</div>
        <div class="small muted" style="margin-top:9px">${esc(x.location)}</div>
        <div class="small muted" style="margin-top:4px">Reported by ${esc(x.owner)}</div>
        <div style="margin-top:10px"><span class="pill">${esc(x.status)}</span></div>
        ${claimed ? `<div style="margin-top:9px;font-size:12px;color:${C.green};font-weight:700">Pickup code: ${esc(x.code || "")}</div>` : ""}
        ${resolved ? `<div class="small muted" style="margin-top:8px">This item has been resolved.</div>` : ""}
        <div class="lost-card-actions">
          ${!x.mine && x.kind === "Found" && !claimed && !resolved ? `<button type="button" class="primary" data-action="lab-lost-claim" data-id="${x.id}">Claim this</button>` : ""}
          ${x.mine && !resolved ? `<button type="button" class="btn-secondary" data-action="lab-lost-resolve" data-id="${x.id}">Mark resolved</button>` : ""}
          ${state.pending === x.id ? `<div style="width:100%;padding:10px;background:${C.cream};border-radius:9px">
            <div style="font-size:13px;font-weight:700;margin-bottom:8px">Send a claim request?</div>
            <div class="small muted" style="margin-bottom:9px">The campus desk will coordinate the handover.</div>
            <button type="button" class="primary" data-action="lab-lost-confirm" data-id="${x.id}">Confirm claim</button>
            <button type="button" class="btn-secondary" data-action="lab-lost-cancel">Cancel</button>
          </div>` : ""}
        </div>
      </div>`;
    }).join("") : `<div class="ed-card empty">No items found in this category.<div class="small muted" style="margin-top:5px">Try another filter or report an item.</div></div>`;

    return `${style()}<div class="lost-wrap">
      <div class="rowline">
        <span class="small muted">FLAME University · Pune</span>
      </div>
      <h2 class="lost-title">Lost and Found</h2>
      <div class="small muted">A little help goes a long way. Find what you've lost or reunite someone with their belongings.</div>

      <div class="ed-card" style="margin-top:16px;background:#F5EFE3">
        <div class="rowline">
          <div><div class="small muted">Open campus reports</div><div class="lost-count">${open}</div></div>
          <div style="font-size:29px"></div>
        </div>
        <div class="small muted">Items currently awaiting their owners</div>
      </div>

      <div class="rowline" style="margin:18px 0 6px">
        <h3 style="font-family:var(--font-serif,Georgia,serif);font-size:19px;margin:0">Campus items</h3>
        <span class="small muted">${items.length} results</span>
      </div>
      <div class="filter-row">
        ${["All", "Lost", "Found", "Mine"].map(f => chip(f, state.filter === f)).join("")}
      </div>
      <div class="item-grid">${cards}</div>

      <div class="ed-card" style="margin-top:20px">
        <h3 style="font-family:var(--font-serif,Georgia,serif);font-size:20px;margin:0 0 5px">Report an item</h3>
        <div class="small muted">Help the campus community by sharing a lost or found item.</div>
        <label>I'm reporting a</label>
        <select class="lost-input" data-action="lab-lost-kind">
          <option value="Lost" ${state.draft.kind === "Lost" ? "selected" : ""}>Lost item</option>
          <option value="Found" ${state.draft.kind === "Found" ? "selected" : ""}>Found item</option>
        </select>
        <label>Category</label>
        <select class="lost-input" data-action="lab-lost-category">
          ${categories.map(c => `<option ${state.draft.category === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
        </select>
        <label>Last seen / Found at</label>
        <select class="lost-input" data-action="lab-lost-location">
          ${locations.map(c => `<option ${state.draft.location === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
        </select>
        <label>Description</label>
        <textarea class="lost-input" rows="3" maxlength="240" placeholder="Describe the item, colour, distinctive details..." data-action="lab-lost-description" style="resize:vertical">${esc(state.draft.description)}</textarea>
        <div class="small muted" style="margin:6px 0 12px">Avoid sharing sensitive personal information.</div>
        <button type="button" class="primary" style="width:100%" data-action="lab-lost-post">Post report →</button>
      </div>
      <div class="small muted" style="text-align:center;padding:10px 0 18px">FLAME University · Student Campus Services</div>
    </div>`;
  }

  function handleAction(act, btn) {
    const d = btn && btn.dataset ? btn.dataset : {};
    if (!act || !act.startsWith("lab-lost-")) return false;

    if (act === "lab-lost-kind") state.draft.kind = btn.value;
    else if (act === "lab-lost-category") state.draft.category = categories.includes(btn.value) ? btn.value : "Bottle";
    else if (act === "lab-lost-location") state.draft.location = locations.includes(btn.value) ? btn.value : "Library";
    else if (act === "lab-lost-description") {
      state.draft.description = String(btn.value || "").slice(0, 240);
      save();
      return true;
    }
    else if (act === "lab-lost-filter") {
      state.filter = ["All", "Lost", "Found", "Mine"].includes(d.filter) ? d.filter : "All";
    }
    else if (act === "lab-lost-post") {
      const desc = state.draft.description.trim();
      if (!desc) {
        state.message = "Please add a short description before posting.";
        window.LabsRerender();
        return true;
      }
      const date = new Date();
      const today = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
      state.items.unshift({
        id: state.serial++, category: categories.includes(state.draft.category) ? state.draft.category : "Bottle",
        kind: state.draft.kind === "Found" ? "Found" : "Lost",
        date: today, status: state.draft.kind === "Found" ? "Found" : "Lost",
        location: locations.includes(state.draft.location) ? state.draft.location : "Library",
        description: desc, owner: "Aditya Doshi", mine: true
      });
      state.draft.description = "";
      state.filter = "All";
      state.message = "";
    }
    else if (act === "lab-lost-claim") {
      const id = Number(d.id);
      if (!Number.isFinite(id)) return false;
      const item = state.items.find(x => x.id === id && !x.mine && x.kind === "Found" && x.status === "Found");
      if (!item) return true;
      state.pending = id;
    }
    else if (act === "lab-lost-confirm") {
      const id = Number(d.id);
      const item = state.items.find(x => x.id === id && x.status === "Found" && !x.mine);
      if (item && state.pending === id) {
        item.status = "Claim sent";
        item.code = "LF-" + String(1000 + Math.floor(Math.random() * 9000));
      }
      state.pending = null;
    }
    else if (act === "lab-lost-cancel") state.pending = null;
    else if (act === "lab-lost-resolve") {
      const id = Number(d.id);
      const item = state.items.find(x => x.id === id && x.mine);
      if (item) item.status = "Resolved";
    }
    else return false;

    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY] = {
    title: "Lost and Found",
    blurb: "Report or claim lost items across campus",
    render,
    handleAction,
    handleInput: function (el) {
      return handleAction(el.dataset.action, el);
    }
  };

  save();
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "clubs";
  const PREFIX = "lab-clubs-";
  const STORAGE = "flame_club_recruitment_v1";

  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const seed = [
    { id: "debate", name: "Debate Society", area: "Culture", roles: ["Research Associate", "Speaker", "Content Writer"], days: 2, hours: 3 },
    { id: "finance", name: "Finance Club", area: "Business", roles: ["Equity Research Analyst", "Events Associate", "Treasury Associate"], days: 5, hours: 4 },
    { id: "design", name: "Design Collective", area: "Tech and Design", roles: ["UI Designer", "Creative Strategist", "Visual Designer"], days: 8, hours: 3 },
    { id: "football", name: "Football Team", area: "Sport", roles: ["Team Coordinator", "Match Analyst", "Team Member"], days: 12, hours: 6 },
    { id: "music", name: "Music Society", area: "Culture", roles: ["Vocalist", "Event Coordinator", "Instrumentalist"], days: 16, hours: 2 },
    { id: "ecell", name: "Entrepreneurship Cell", area: "Business", roles: ["Startup Relations Associate", "Operations Associate", "Marketing Associate"], days: 20, hours: 4 },
    { id: "photo", name: "Photography Club", area: "Tech and Design", roles: ["Photographer", "Photo Editor", "Social Media Associate"], days: 24, hours: 2 }
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = days => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  let state = {
    area: "All",
    fits: false,
    tab: "clubs",
    open: null,
    applications: [],
    drafts: {}
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || "null");
    if (saved && typeof saved === "object") {
      state = Object.assign(state, saved);
      if (!Array.isArray(state.applications)) state.applications = [];
      if (!state.drafts || typeof state.drafts !== "object") state.drafts = {};
    }
  } catch (e) {}

  const persist = () => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
    } catch (e) {}
  };

  const clubs = seed.map((c, i) => ({
    ...c,
    deadline: deadline(c.days)
  }));

  const daysLeft = date => {
    const d = new Date(date + "T00:00:00");
    return Math.ceil((d.getTime() - today.getTime()) / 86400000);
  };

  const appFor = id => state.applications.find(a => a.clubId === id);

  const style = `
  <style>
  .rm-wrap{color:#1F1A14;font-family:inherit;width:100%;box-sizing:border-box}
  .rm-wrap *{box-sizing:border-box}
  .rm-head{font-family:var(--font-serif,Georgia,serif);font-size:25px;line-height:1.2;margin:13px 0 5px}
  .rm-sub{font-size:13px;color:#5b5247;line-height:1.5}
  .rm-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:17px 0}
  .rm-stat{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:13px;padding:12px 8px;min-width:0}
  .rm-stat strong{display:block;font-size:21px;font-family:var(--font-serif,Georgia,serif)}
  .rm-stat span{font-size:11px;color:#5b5247}
  .rm-filters{display:flex;gap:7px;overflow-x:auto;padding:3px 0 9px;scrollbar-width:none}
  .rm-filters::-webkit-scrollbar{display:none}
  .rm-wrap button,.rm-wrap select,.rm-wrap textarea{font:inherit}
  .rm-wrap button{cursor:pointer;min-height:40px}
  .rm-chip{white-space:nowrap;border:1px solid #E9DFD0;border-radius:30px;background:#FFFDF8;padding:7px 12px;font-size:12px;color:#5b5247}
  .rm-chip.active{background:#F8E9E8;border-color:#C8102E;color:#C8102E;font-weight:700}
  .rm-toggle{display:flex;align-items:center;gap:9px;font-size:13px;margin:8px 0 15px}
  .rm-toggle input{accent-color:#165C4A;width:18px;height:18px}
  .rm-tabs{display:flex;border-bottom:1px solid #E9DFD0;margin:14px 0;gap:20px}
  .rm-tab{border:0;border-bottom:2px solid transparent;background:none;color:#5b5247;padding:10px 2px;font-size:13px}
  .rm-tab.active{border-color:#C8102E;color:#C8102E;font-weight:700}
  .rm-card{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:15px;padding:15px;margin-bottom:11px;min-width:0}
  .rm-name{font-family:var(--font-serif,Georgia,serif);font-size:19px;line-height:1.25;margin:8px 0 3px}
  .rm-meta{font-size:12px;color:#5b5247;line-height:1.65}
  .rm-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .rm-area{font-size:11px;font-weight:700;color:#165C4A;background:#EAF3EB;padding:5px 9px;border-radius:20px}
  .rm-deadline{font-size:12px;color:#5b5247}
  .rm-urgent{color:#C8102E;font-weight:700}
  .rm-roles{display:flex;flex-wrap:wrap;gap:6px;margin:11px 0}
  .rm-role{background:#F6F0E7;border-radius:7px;padding:6px 8px;font-size:11px;color:#5b5247}
  .rm-btn{background:#C8102E;color:white;border:0;border-radius:9px;padding:9px 15px;font-size:13px;font-weight:700}
  .rm-secondary{background:#FFFDF8;color:#1F4FBF;border:1px solid #1F4FBF;border-radius:9px;padding:8px 12px;font-size:12px;font-weight:600}
  .rm-green{color:#165C4A!important;border-color:#165C4A!important}
  .rm-form{border-top:1px solid #E9DFD0;margin-top:13px;padding-top:13px}
  .rm-form label{display:block;font-size:12px;font-weight:700;margin:11px 0 5px}
  .rm-form textarea,.rm-form select{width:100%;background:#FBF6EC;border:1px solid #E9DFD0;border-radius:9px;padding:10px;color:#1F1A14;min-height:42px;outline-color:#1F4FBF}
  .rm-form textarea{min-height:78px;resize:vertical}
  .rm-status{display:inline-block;border-radius:20px;padding:5px 9px;font-size:11px;font-weight:700;background:#EAF0FC;color:#1F4FBF}
  .rm-status.short{background:#E8F2E9;color:#165C4A}
  .rm-status.withdraw{background:#F4EDE5;color:#5b5247}
  .rm-empty{text-align:center;padding:32px 15px;color:#5b5247;font-size:13px;background:#FFFDF8;border:1px dashed #E9DFD0;border-radius:13px}
  .rm-empty strong{display:block;font-family:var(--font-serif,Georgia,serif);font-size:19px;color:#1F1A14;margin-bottom:7px}
  .rm-sim{display:inline-block;background:#F8E9E8;color:#C8102E;border-radius:5px;padding:4px 7px;font-size:9px;font-weight:800;letter-spacing:.5px}
  .rm-muted{color:#5b5247;font-size:11px}
  </style>`;

  if (!document.getElementById("rm-clubs-style")) {
    const holder = document.createElement("div");
    holder.id = "rm-clubs-style";
    holder.innerHTML = style;
    document.head.appendChild(holder.firstElementChild);
  }

  const areas = ["All", "Culture", "Sport", "Business", "Tech and Design"];

  function render() {
    const appliedCount = state.applications.filter(a => a.status !== "Withdrawn").length;
    const visible = clubs.filter(c =>
      (state.area === "All" || c.area === state.area) &&
      (!state.fits || c.hours <= 4)
    );

    let html = `<div class="rm-wrap">
      <div class="rm-head">Find your people.</div>
      <div class="rm-sub">Discover campus communities, explore open roles and make your next move at FLAME.</div>
      <div class="rm-stats">
        <div class="rm-stat"><strong>${clubs.length}</strong><span>Active clubs</span></div>
        <div class="rm-stat"><strong>${clubs.reduce((n,c)=>n+c.roles.length,0)}</strong><span>Open roles</span></div>
        <div class="rm-stat"><strong>${appliedCount}</strong><span>Applications</span></div>
      </div>
      <div class="rm-tabs">
        <button type="button" class="rm-tab ${state.tab==="clubs"?"active":""}" data-action="lab-clubs-tab" data-tab="clubs">Explore clubs</button>
        <button type="button" class="rm-tab ${state.tab==="apps"?"active":""}" data-action="lab-clubs-tab" data-tab="apps">My applications (${state.applications.length})</button>
      </div>`;

    if (state.tab === "clubs") {
      html += `<div class="small muted">FILTER BY AREA</div>
        <div class="rm-filters">`;
      areas.forEach(a => {
        html += `<button type="button" class="rm-chip ${state.area===a?"active":""}" data-action="lab-clubs-area" data-area="${esc(a)}">${esc(a)}</button>`;
      });
      html += `</div>
        <label class="rm-toggle">
          <input type="checkbox" data-action="lab-clubs-fits" ${state.fits?"checked":""}>
          Fits my timetable <span class="rm-muted">(maximum 4 hrs/week)</span>
        </label>
        <div class="rm-row" style="margin-bottom:12px">
          <span class="rm-muted">${visible.length} clubs found</span>
          <span class="rm-muted">Recruitment board</span>
        </div>`;

      if (!visible.length) {
        html += `<div class="rm-empty"><strong>No clubs found</strong>Try another area or switch off the timetable filter.</div>`;
      }

      visible.forEach(c => {
        const app = appFor(c.id);
        const left = daysLeft(c.deadline);
        const draft = state.drafts[c.id] || {};
        const isOpen = state.open === c.id;
        html += `<div class="rm-card">
          <div class="rm-row">
            <span class="rm-area">${esc(c.area)}</span>
            <span class="rm-deadline ${left < 3 ? "rm-urgent" : ""}">${left < 0 ? "Deadline passed" : left === 0 ? "Last day to apply" : (left===1?"1 day left":left + " days left")}</span>
          </div>
          <div class="rm-name">${esc(c.name)}</div>
          <div class="rm-meta">${c.hours} hrs/week &nbsp;·&nbsp; ${esc(c.roles.length)} open positions</div>
          <div class="rm-roles">${c.roles.map(r=>`<span class="rm-role">${esc(r)}</span>`).join("")}</div>
          <div class="rm-row">
            <span class="rm-muted">Deadline: ${esc(c.deadline)}</span>
            ${app && app.status !== "Withdrawn"
              ? `<span class="rm-status ${app.status==="Shortlisted"?"short":""}">${esc(app.status)}</span>`
              : `<button type="button" class="rm-btn" data-action="lab-clubs-apply" data-id="${c.id}">${app?"Apply again":"Apply now"} →</button>`}
          </div>`;

        if (isOpen) {
          html += `<div class="rm-form">
            <div style="font-weight:700;font-size:14px">Your application</div>
            <label for="rm-role-${c.id}">Choose a role</label>
            <select id="rm-role-${c.id}" data-action="lab-clubs-role" data-id="${c.id}">
              ${c.roles.map(r=>`<option value="${esc(r)}" ${draft.role===r?"selected":""}>${esc(r)}</option>`).join("")}
            </select>
            <label for="rm-why-${c.id}">Why should we pick you?</label>
            <textarea id="rm-why-${c.id}" maxlength="400" placeholder="Share a little about your interests and what you bring to the club..." data-action="lab-clubs-why" data-id="${c.id}">${esc(draft.why||"")}</textarea>
            <div class="rm-row" style="margin-top:10px">
              <button type="button" class="rm-secondary" data-action="lab-clubs-cancel">Cancel</button>
              <button type="button" class="rm-btn" data-action="lab-clubs-submit" data-id="${c.id}">Submit application</button>
            </div>
          </div>`;
        }
        html += `</div>`;
      });
    } else {
      html += `<div class="rm-sub" style="margin-bottom:13px">Track your applications and recruitment updates.</div>`;
      if (!state.applications.length) {
        html += `<div class="rm-empty"><strong>Your journey starts here.</strong>You haven't applied to any clubs yet.<br><br><button type="button" class="rm-secondary" data-action="lab-clubs-tab" data-tab="clubs">Explore clubs</button></div>`;
      } else {
        state.applications.slice().reverse().forEach(a => {
          const c = clubs.find(x=>x.id===a.clubId);
          if (!c) return;
          const statusClass = a.status==="Shortlisted"?"short":a.status==="Withdrawn"?"withdraw":"";
          html += `<div class="rm-card">
            <div class="rm-row">
              <span class="rm-area">${esc(c.area)}</span>
              <span class="rm-status ${statusClass}">${esc(a.status==="Shortlisted"?"Shortlisted":a.status)}</span>
            </div>
            <div class="rm-name">${esc(c.name)}</div>
            <div class="rm-meta">Role: ${esc(a.role)}<br>Applicant: Aditya Doshi<br>Programme: MBA PGB1</div>
            ${a.why?`<div style="background:#FBF6EC;border-radius:8px;padding:10px;margin-top:10px;font-size:12px;color:#5b5247">${esc(a.why)}</div>`:""}
            ${a.status==="Applied"?`<div class="rm-row" style="margin-top:12px">
              <span class="rm-muted">Application received</span>
              <button type="button" class="rm-secondary rm-green" data-action="lab-clubs-shortlist" data-id="${esc(a.clubId)}">Simulate shortlist</button>
              <button type="button" class="rm-secondary" data-action="lab-clubs-withdraw" data-id="${esc(a.clubId)}">Withdraw</button>
            </div>`:""}
            ${a.status==="Shortlisted"?`<div class="rm-muted" style="margin-top:10px">Congratulations! Your application has been shortlisted.</div>`:""}
            ${a.status==="Withdrawn"?`<div class="rm-muted" style="margin-top:10px">This application has been withdrawn.</div>`:""}
          </div>`;
        });
      }
    }
    html += `</div>`;
    return html;
  }

  function handleAction(act, btn) {
    if (!act || act.indexOf(PREFIX) !== 0) return false;
    const action = act.slice(PREFIX.length);
    const data = btn.dataset || {};
    const id = data.id;
    const club = clubs.find(c=>c.id===id);

    if (action === "tab") {
      state.tab = data.tab === "apps" ? "apps" : "clubs";
    } else if (action === "area") {
      state.area = areas.includes(data.area) ? data.area : "All";
    } else if (action === "fits") {
      state.fits = !!btn.checked;
    } else if (action === "apply") {
      if (!club || daysLeft(club.deadline) < 0) return true;
      const existing = appFor(id);
      if (existing && existing.status !== "Withdrawn") return true;
      state.open = state.open === id ? null : id;
      state.drafts[id] = state.drafts[id] || { role: club.roles[0], why: "" };
    } else if (action === "cancel") {
      state.open = null;
    } else if (action === "role") {
      if (club && club.roles.includes(btn.value)) {
        state.drafts[id] = state.drafts[id] || {};
        state.drafts[id].role = btn.value;
        persist();
        return true;
      }
    } else if (action === "why") {
      if (club) {
        state.drafts[id] = state.drafts[id] || {};
        state.drafts[id].why = String(btn.value || "").slice(0,400);
        persist();
        return true;
      }
    } else if (action === "submit") {
      if (!club || daysLeft(club.deadline) < 0) return true;
      const draft = state.drafts[id] || {};
      const role = club.roles.includes(draft.role) ? draft.role : club.roles[0];
      if (appFor(id) && appFor(id).status !== "Withdrawn") return true;
      state.applications.push({
        clubId: id,
        role: role,
        why: String(draft.why || "").slice(0,400),
        status: "Applied",
        submitted: new Date().toISOString()
      });
      state.open = null;
      state.tab = "apps";
    } else if (action === "withdraw") {
      const app = appFor(id);
      if (app && app.status === "Applied") app.status = "Withdrawn";
    } else if (action === "shortlist") {
      const app = appFor(id);
      if (app && app.status === "Applied") app.status = "Shortlisted";
    } else {
      return false;
    }

    persist();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY] = {
    title: "Club Recruitment Board",
    blurb: "Find clubs that are hiring and apply in one tap",
    render,
    handleAction,
    handleInput: function (el) {
      return handleAction(el.dataset.action, el);
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  window.LabsParts = window.LabsParts || {};

  const KEY = "goals";
  const COURSES = ["FIN-502", "MKT-510", "OB-521", "STAT-530", "ECO-540", "DM-555"];
  const STORE = "flame_labs_goals_v1";
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);

  const today = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const dateOffset = n => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const seed = () => {
    const log = [];
    const pattern = [
      [0, 45, 30], [1, 50], [2, 35, 40], [3, 60],
      [4, 45, 30], [5, 55], [6, 35, 40], [7, 45],
      [8, 60, 30], [9, 40], [10, 50, 35], [11, 45],
      [12, 60, 30], [13, 45, 40]
    ];
    pattern.forEach((p, i) => {
      const courses = [0, 2, 3, 5, 1, 4, 0, 2, 5, 1, 3, 4, 0, 2];
      log.push({ date: dateOffset(i - 13), course: COURSES[courses[i]], minutes: p[1] });
      if (p[2]) log.push({ date: dateOffset(i - 13), course: COURSES[(courses[i] + 2) % 6], minutes: p[2] });
    });
    return {
      log,
      goals: Object.fromEntries(COURSES.map(c => [c, 3])),
      course: COURSES[0],
      minutes: "45"
    };
  };

  let state;
  try {
    const saved = localStorage.getItem(STORE);
    state = saved ? JSON.parse(saved) : seed();
    if (!state || !Array.isArray(state.log) || !state.goals) state = seed();
    COURSES.forEach(c => {
      if (!Number.isFinite(Number(state.goals[c]))) state.goals[c] = 3;
    });
    if (!COURSES.includes(state.course)) state.course = COURSES[0];
  } catch (e) {
    state = seed();
  }

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  function weeklyLog() {
    const d = new Date();
    const day = (d.getDay() + 6) % 7;
    const monday = new Date(d);
    monday.setDate(d.getDate() - day);
    const start = monday.getFullYear() + "-" +
      String(monday.getMonth() + 1).padStart(2, "0") + "-" +
      String(monday.getDate()).padStart(2, "0");
    return state.log.filter(x => x.date >= start && x.date <= today());
  }

  function courseMinutes(course, log) {
    return log.filter(x => x.course === course)
      .reduce((sum, x) => sum + Math.max(0, Number(x.minutes) || 0), 0);
  }

  function streak() {
    const days = new Set(state.log.map(x => x.date));
    let count = 0;
    for (let i = 0; i < 365; i++) {
      if (!days.has(dateOffset(-i))) break;
      count++;
    }
    return count;
  }

  function addSession() {
    const minutes = Number(state.minutes);
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) return;
    if (!COURSES.includes(state.course)) return;
    state.log.push({ date: today(), course: state.course, minutes: Math.floor(minutes) });
    state.minutes = "45";
    save();
    window.LabsRerender();
  }

  function render() {
    const log = weeklyLog();
    const total = log.reduce((s, x) => s + (Number(x.minutes) || 0), 0);
    const days = new Set(state.log.map(x => x.date));
    const currentStreak = streak();
    const progress = COURSES.map(c => {
      const done = courseMinutes(c, log);
      const goal = Math.max(0, Number(state.goals[c]) || 0);
      const pct = goal > 0 ? Math.min(100, done / (goal * 60) * 100) : 100;
      return { c, done, goal, pct };
    });
    const behind = progress.filter(x => x.done < x.goal * 60)
      .sort((a, b) => a.pct - b.pct);
    const nudge = behind.length
      ? "A little extra time on " + behind[0].c + " could help you reach this week's goal."
      : "Wonderful work! All your course goals are on track.";

    if (!document.getElementById("goals-style")) {
      const style = document.createElement("style");
      style.id = "goals-style";
      style.textContent = `
        .goals-wrap{color:#1F1A14;font-family:inherit;min-width:0}
        .goals-wrap h2,.goals-wrap h3{font-family:var(--font-serif,Georgia,serif);font-weight:600}
        .goals-wrap h2{font-size:25px;margin:12px 0 5px}
        .goals-wrap h3{font-size:18px;margin:0 0 12px}
        .goals-wrap .ed-card{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:16px;padding:15px;margin:12px 0;min-width:0}
        .goals-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:9px;min-width:0}
        .goals-wrap .small{font-size:12px}
        .goals-wrap .muted{color:#5b5247}
        .goals-wrap .pill{display:inline-block;padding:5px 10px;border-radius:20px;background:#F3EBDD;color:#5b5247;font-size:12px}
        .goals-wrap .pill.on{background:#E6F0E9;color:#165C4A}
        .goals-wrap .tag{font-size:10px;font-weight:700;letter-spacing:.6px}
        .goals-wrap .tag-sim{display:inline-block;padding:5px 8px;border-radius:5px;background:#F4E8D5;color:#79572D}
        .goals-wrap button{min-height:40px;cursor:pointer;font:inherit}
        .goals-wrap .btn-secondary{border:1px solid #E9DFD0;background:#FFFDF8;color:#1F1A14;border-radius:10px;padding:7px 12px}
        .goals-wrap .chip-btn{border:1px solid #E9DFD0;background:#FFFDF8;color:#1F1A14;border-radius:9px;padding:5px 11px}
        .goals-wrap .goalbar{height:9px;border-radius:20px;background:#EEE8DC;overflow:hidden;margin:8px 0 5px}
        .goals-wrap .goalbar>span{display:block;height:100%;background:#1F4FBF;border-radius:20px;transition:width .2s}
        .goals-wrap .field{width:100%;box-sizing:border-box;border:1px solid #E9DFD0;border-radius:10px;background:#FBF6EC;color:#1F1A14;padding:11px;font:inherit;min-height:42px}
        .goals-wrap .dot{width:29px;height:29px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#F0EADF;color:#8A8174;font-size:11px}
        .goals-wrap .dot.filled{background:#165C4A;color:white}
        .goals-wrap .day{text-align:center;flex:1;min-width:0}
        .goals-wrap .day .dot{margin:0 auto 5px}
        .goals-wrap .metric{font-family:var(--font-serif,Georgia,serif);font-size:30px;color:#165C4A}
        .goals-wrap .nudge{background:#F1F4EA;border-radius:11px;padding:12px;color:#365B42;font-size:13px;line-height:1.5}
        .goals-wrap .action-primary{background:#165C4A;color:white;border:0;border-radius:10px;padding:10px 16px;min-height:44px;font-weight:600}
        .goals-wrap .goal-actions{display:flex;gap:6px}
        .goals-wrap .goal-actions button{min-width:40px}
        @media(max-width:380px){.goals-wrap .ed-card{padding:12px}.goals-wrap .metric{font-size:26px}}
      `;
      document.head.appendChild(style);
    }

    return `
      <div class="goals-wrap" style="background:#FBF6EC;padding:2px 0;color:#1F1A14">
        <div style="margin:13px 0 17px">
          <div class="small muted">FLAME UNIVERSITY · PUNE</div>
          <h2>Study Streak & Goals</h2>
          <div class="small muted">Aditya Doshi · MBA PGB1</div>
          <p class="muted" style="font-size:13px;line-height:1.5;margin:9px 0 0">Small, consistent study sessions make big academic progress. Keep showing up for yourself.</p>
        </div>

        <div class="ed-card">
          <div class="rowline">
            <div>
              <div class="small muted">YOUR CURRENT STREAK</div>
              <div class="metric">${currentStreak} ${currentStreak === 1 ? "day" : "days"}</div>
            </div>
            <span class="pill on">Study streak</span>
          </div>
          <div class="small muted" style="margin:14px 0 9px">Your last 7 days</div>
          <div class="rowline" style="gap:5px">
            ${Array.from({ length: 7 }, (_, i) => {
              const date = dateOffset(i - 6);
              const filled = days.has(date);
              return `<div class="day">
                <div class="dot ${filled ? "filled" : ""}">${filled ? "" : "·"}</div>
                <div class="small muted">${new Date(date + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short" })}</div>
              </div>`;
            }).join("")}
          </div>
        </div>

        <div class="ed-card">
          <div class="rowline">
            <div>
              <div class="small muted">THIS WEEK</div>
              <div class="metric">${(total / 60).toFixed(1)}h</div>
              <div class="small muted">${total} minutes studied</div>
            </div>
            <span class="pill">${log.length} sessions</span>
          </div>
        </div>

        <div class="ed-card">
          <div class="rowline" style="margin-bottom:12px">
            <h3 style="margin:0">Weekly course goals</h3>
            <span class="small muted">Hours / week</span>
          </div>
          ${progress.map(x => `
            <div style="margin:15px 0">
              <div class="rowline">
                <strong style="font-size:14px">${esc(x.c)}</strong>
                <span class="small muted">${(x.done / 60).toFixed(1)} / ${x.goal}h</span>
              </div>
              <div class="goalbar"><span style="width:${x.pct}%"></span></div>
              <div class="rowline">
                <span class="small muted">${Math.round(x.pct)}% complete</span>
                <div class="goal-actions">
                  <button type="button" class="chip-btn" data-action="lab-goals-down" data-course="${esc(x.c)}" aria-label="Decrease ${esc(x.c)} goal">−</button>
                  <button type="button" class="chip-btn" data-action="lab-goals-up" data-course="${esc(x.c)}" aria-label="Increase ${esc(x.c)} goal">+</button>
                </div>
              </div>
            </div>
          `).join("")}
          <div class="small muted">Use + and − to adjust each weekly target. Goals range from 0 to 20 hours.</div>
        </div>

        <div class="ed-card">
          <h3>Log a study session</h3>
          <label class="small muted" for="goals-course">Select course</label>
          <select id="goals-course" class="field" data-action="lab-goals-course" style="margin:6px 0 12px">
            ${COURSES.map(c => `<option value="${esc(c)}" ${state.course === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
          </select>
          <label class="small muted" for="goals-minutes">Study duration (minutes)</label>
          <input id="goals-minutes" class="field" type="number" min="1" max="1440" step="5" value="${esc(state.minutes)}" data-action="lab-goals-minutes" style="margin:6px 0 13px" />
          <button type="button" class="action-primary" data-action="lab-goals-add" style="width:100%">+ Add study session</button>
          <div class="small muted" style="margin-top:8px">Log between 1 and 1,440 minutes per session.</div>
        </div>

        <div class="ed-card">
          <h3>A little encouragement</h3>
          <div class="nudge">${esc(nudge)}</div>
        </div>

        <div class="ed-card">
          <div class="rowline">
            <div>
              <strong style="font-size:14px">Reset demo data</strong>
              <div class="small muted" style="margin-top:4px">Restore the original sample history and goals.</div>
            </div>
            <button type="button" class="btn-secondary" data-action="lab-goals-reset">Reset</button>
          </div>
        </div>
        <div class="small muted" style="text-align:center;padding:8px 0 18px">Your learning journey, one session at a time.</div>
      </div>
    `;
  }

  function handleAction(act, btn) {
    if (!act || !btn) return false;
    const action = String(act).replace(/^lab-goals-/, "");
    const course = btn.dataset.course;

    if (action === "minutes") {
      state.minutes = btn.value;
      save();
      return true;
    }
    if (action === "course") {
      if (COURSES.includes(btn.value)) {
        state.course = btn.value;
        save();
      }
      return true;
    }
    if (action === "add") {
      addSession();
      return true;
    }
    if (action === "up" || action === "down") {
      if (!COURSES.includes(course)) return false;
      const current = Math.max(0, Number(state.goals[course]) || 0);
      state.goals[course] = Math.min(20, Math.max(0, current + (action === "up" ? 1 : -1)));
      save();
      window.LabsRerender();
      return true;
    }
    if (action === "reset") {
      state = seed();
      save();
      window.LabsRerender();
      return true;
    }
    return false;
  }

  window.LabsParts[KEY] = {
    title: "Study Streak and Goals",
    blurb: "Set weekly study goals and keep a streak",
    render,
    handleAction,
    handleInput: function (el) {
      if (!el || !el.dataset || !el.dataset.action) return false;
      return handleAction(el.dataset.action, el);
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "cafe";
  const STORAGE = "flame-cafe-ratings-v1";
  const venues = ["Main Mess", "Cafe Brew", "Juice Counter", "Late Night Snacks"];

  const seed = [
    { id: "m1", name: "Paneer Butter Masala", venue: "Main Mess", avg: 4.5, count: 42, price: 95, tag: "Veg" },
    { id: "m2", name: "Dal Khichdi", venue: "Main Mess", avg: 4.1, count: 31, price: 65, tag: "Jain option" },
    { id: "m3", name: "Chole Bhature", venue: "Main Mess", avg: 4.7, count: 56, price: 85, tag: "Spicy" },
    { id: "m4", name: "Veg Pulao", venue: "Main Mess", avg: 3.9, count: 24, price: 70, tag: "Veg" },
    { id: "c1", name: "Grilled Veg Sandwich", venue: "Cafe Brew", avg: 4.4, count: 38, price: 90, tag: "Veg" },
    { id: "c2", name: "Cold Coffee", venue: "Cafe Brew", avg: 4.8, count: 63, price: 110, tag: "Veg" },
    { id: "j1", name: "Watermelon Cooler", venue: "Juice Counter", avg: 4.6, count: 29, price: 55, tag: "Veg" },
    { id: "j2", name: "Mango Smoothie", venue: "Juice Counter", avg: 4.2, count: 22, price: 85, tag: "Veg" },
    { id: "l1", name: "Masala Maggi", venue: "Late Night Snacks", avg: 4.3, count: 45, price: 50, tag: "Spicy" },
    { id: "l2", name: "Cheese Garlic Toast", venue: "Late Night Snacks", avg: 4.5, count: 34, price: 75, tag: "Veg" }
  ];

  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  let state = {
    items: seed.map(x => ({ ...x })),
    mine: {},
    sort: "top",
    venue: "All",
    active: "",
    draft: { stars: 5, comment: "" }
  };

  try {
    const saved = localStorage.getItem(STORAGE);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.items) && parsed.mine) {
        state = { ...state, ...parsed };
      }
    }
  } catch (_) {}

  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
    } catch (_) {}
  }

  function styles() {
    if (document.getElementById("cafe-lab-styles")) return;
    const s = document.createElement("style");
    s.id = "cafe-lab-styles";
    s.textContent = `
      .cafe-lab{color:#1F1A14;background:#FBF6EC;font-family:inherit;width:100%;box-sizing:border-box}
      .cafe-lab *{box-sizing:border-box}
      .cafe-lab h2,.cafe-lab h3{font-family:var(--font-serif,Georgia,serif);margin:0}
      .cafe-lab .ed-card{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:15px;padding:14px;margin:10px 0}
      .cafe-lab .rowline{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
      .cafe-lab .small{font-size:12px}
      .cafe-lab .muted{color:#5b5247}
      .cafe-lab .pill{border:1px solid #E9DFD0;background:#FFFDF8;border-radius:30px;padding:5px 10px;font-size:11px;display:inline-block}
      .cafe-lab .pill.on{background:#EAF0FC;border-color:#1F4FBF;color:#1F4FBF}
      .cafe-lab .tag{font-size:10px;padding:4px 8px;border-radius:20px;background:#F5EEE2;color:#5b5247;display:inline-block}
      .cafe-lab .tag-sim{background:#FCE9E9;color:#C8102E;font-weight:700;letter-spacing:.5px}
      .cafe-lab button{font:inherit;cursor:pointer;min-height:40px}
      .cafe-lab .btn-secondary{background:#FFFDF8;border:1px solid #E9DFD0;color:#1F1A14;border-radius:10px;padding:8px 12px}
      .cafe-lab .chip-btn{background:#FFFDF8;border:1px solid #E9DFD0;color:#5b5247;border-radius:22px;padding:7px 12px;font-size:12px;min-height:36px}
      .cafe-lab .chip-btn.on{background:#1F4FBF;color:white;border-color:#1F4FBF}
      .cafe-lab .primary{background:#C8102E;color:white;border:0;border-radius:10px;padding:10px 16px;font-weight:650}
      .cafe-lab .stars{display:flex;gap:5px;flex-wrap:wrap}
      .cafe-lab .star{border:0;background:transparent;color:#C7BDAF;font-size:27px;padding:2px;min-width:35px;min-height:40px}
      .cafe-lab .star.selected{color:#D99A20}
      .cafe-lab input{width:100%;border:1px solid #E9DFD0;border-radius:9px;padding:11px;background:#FFFDF8;color:#1F1A14;font:inherit;min-height:42px}
      .cafe-lab .price{color:#165C4A;font-weight:700}
      .cafe-lab .pick{border-color:#E7C9A4;background:#FFF9ED}
      .cafe-lab .empty{text-align:center;padding:24px 12px;color:#5b5247}
      .cafe-lab .filters{display:flex;gap:7px;flex-wrap:wrap;margin:9px 0}
      .cafe-lab .rating{color:#B47C12;font-weight:700}
      .cafe-lab .metric{background:#F7F0E5;border-radius:10px;padding:10px;flex:1;min-width:0}
    `;
    document.head.appendChild(s);
  }

  function render() {
    styles();

    const items = state.items.filter(x =>
      state.venue === "All" || x.venue === state.venue
    );

    const sorted = [...items].sort((a, b) => {
      if (state.sort === "cheap") return a.price - b.price || b.avg - a.avg;
      if (state.sort === "popular") return b.count - a.count || b.avg - a.avg;
      return b.avg - a.avg || b.count - a.count;
    });

    const best = [...state.items].sort((a, b) =>
      b.avg - a.avg || b.count - a.count
    )[0];

    const myCount = Object.keys(state.mine).length;

    const button = (label, action, extra = "", cls = "btn-secondary") =>
      `<button type="button" class="${cls}" data-action="lab-cafe-${action}" ${extra}>${label}</button>`;

    const chips = (values, current, action) =>
      `<div class="filters">${values.map(v =>
        `<button type="button" class="chip-btn ${v === current ? "on" : ""}" data-action="lab-cafe-${action}" data-value="${esc(v)}">${esc(v)}</button>`
      ).join("")}</div>`;

    const itemCard = x => {
      const mine = state.mine[x.id];
      const active = state.active === x.id;
      return `
        <div class="ed-card">
          <div class="rowline">
            <span class="tag">${esc(x.venue)}</span>
            <span class="tag">${esc(x.tag)}</span>
          </div>
          <div style="margin-top:10px" class="rowline">
            <h3 style="font-size:17px">${esc(x.name)}</h3>
            <span class="price">₹${Number(x.price) || 0}</span>
          </div>
          <div class="rowline" style="margin-top:8px">
            <span class="rating">★ ${Number(x.avg).toFixed(1)} <span class="small muted">(${Number(x.count) || 0} ratings)</span></span>
            ${button(mine ? "Edit rating" : "Rate this", "edit", `data-id="${esc(x.id)}"`)}
          </div>
          ${mine ? `<div class="small muted" style="margin-top:7px">Your rating: ${mine.stars} ★${mine.comment ? " · " + esc(mine.comment) : ""}</div>` : ""}
          ${active ? `
            <div style="border-top:1px solid #E9DFD0;margin-top:12px;padding-top:12px">
              <div style="font-weight:650;font-size:13px;margin-bottom:7px">Your rating</div>
              <div class="stars">
                ${[1,2,3,4,5].map(n =>
                  `<button type="button" class="star ${n <= state.draft.stars ? "selected" : ""}" aria-label="Rate ${n} out of 5 stars" data-action="lab-cafe-star" data-value="${n}">${n <= state.draft.stars ? "★" : "☆"}</button>`
                ).join("")}
              </div>
              <label class="small muted" for="cafe-comment-${esc(x.id)}">Optional comment (max 120 characters)</label>
              <input id="cafe-comment-${esc(x.id)}" maxlength="120" placeholder="Share a quick thought..." value="${esc(state.draft.comment)}" data-action="lab-cafe-comment" />
              <div class="rowline" style="margin-top:10px">
                ${button("Submit rating", "submit", "", "primary")}
                ${button("Cancel", "cancel")}
              </div>
            </div>` : ""}
        </div>`;
    };

    return `
      <div class="cafe-lab">
        <div class="rowline" style="margin-bottom:12px">
          <div>
            <h2 style="font-size:25px;margin-top:8px">Mess & Cafe Ratings</h2>
            <div class="small muted">FLAME University · Pune</div>
          </div>
          <span class="pill on">MBA PGB1</span>
        </div>

        <div class="ed-card">
          <div class="rowline">
            <div class="small muted">STUDENT PROFILE</div>
            <span class="pill">Campus community</span>
          </div>
          <h3 style="font-size:19px;margin-top:7px">Aditya Doshi</h3>
          <div class="small muted">Your campus food guide starts here.</div>
          <div class="rowline" style="margin-top:13px">
            <div class="metric">
              <div class="small muted">Your ratings</div>
              <div style="font-size:23px;font-weight:750">${myCount}</div>
            </div>
            <div class="metric">
              <div class="small muted">Menu items</div>
              <div style="font-size:23px;font-weight:750">${state.items.length}</div>
            </div>
            <div class="metric">
              <div class="small muted">Venues</div>
              <div style="font-size:23px;font-weight:750">${venues.length}</div>
            </div>
          </div>
        </div>

        <div class="ed-card pick">
          <div class="rowline">
            <span class="pill on">TODAY'S BEST PICK</span>
            <span class="rating">★ ${Number(best.avg).toFixed(1)}</span>
          </div>
          <h3 style="font-size:21px;margin-top:10px">${esc(best.name)}</h3>
          <div class="small muted" style="margin-top:4px">${esc(best.venue)} · ${esc(best.tag)}</div>
          <div class="rowline" style="margin-top:12px">
            <span class="price">₹${Number(best.price) || 0}</span>
            <span class="small muted">${Number(best.count) || 0} community ratings</span>
          </div>
        </div>

        <h3 style="font-size:19px;margin:18px 0 7px">Explore the menu</h3>
        <div class="small muted">Filter by your favourite campus spot.</div>
        ${chips(["All", ...venues], state.venue, "venue")}

        <div class="rowline" style="margin-top:16px">
          <h3 style="font-size:17px">Food leaderboard</h3>
          <span class="small muted">${sorted.length} items</span>
        </div>
        ${chips([
          {v:"top", t:"Top rated"},
          {v:"cheap", t:"Cheapest"},
          {v:"popular", t:"Most rated"}
        ].map(x => x.v + "|" + x.t), state.sort, "sort").replace(/\|/g, "|")}
        ${sorted.length ? sorted.map(itemCard).join("") :
          `<div class="ed-card empty">No menu items in this venue yet.</div>`}
        <div class="small muted" style="text-align:center;padding:14px 4px">
          Demo data only · Ratings are stored locally on this device.
        </div>
      </div>`;
  }

  function handleAction(act, btn) {
    if (!act || !btn || !act.startsWith("lab-cafe-")) return false;
    const action = act.slice(9);
    const d = btn.dataset || {};

    if (action === "venue") {
      state.venue = venues.includes(d.value) ? d.value : "All";
      state.active = "";
    } else if (action === "sort") {
      state.sort = ["top", "cheap", "popular"].includes(d.value) ? d.value : "top";
    } else if (action === "edit") {
      const item = state.items.find(x => x.id === d.id);
      if (!item) return true;
      state.active = item.id;
      const mine = state.mine[item.id];
      state.draft = mine
        ? { stars: mine.stars, comment: mine.comment || "" }
        : { stars: 5, comment: "" };
    } else if (action === "star") {
      state.draft.stars = Math.max(1, Math.min(5, Number(d.value) || 5));
    } else if (action === "comment") {
      state.draft.comment = String(btn.value || "").slice(0, 120);
      return true;
    } else if (action === "cancel") {
      state.active = "";
      state.draft = { stars: 5, comment: "" };
    } else if (action === "submit") {
      const item = state.items.find(x => x.id === state.active);
      if (!item) return true;
      const stars = Math.max(1, Math.min(5, Number(state.draft.stars) || 5));
      const old = state.mine[item.id];
      if (old) {
        item.avg = (item.avg * item.count - old.stars + stars) / Math.max(1, item.count);
      } else {
        item.avg = (item.avg * item.count + stars) / (item.count + 1);
        item.count++;
      }
      item.avg = Math.max(1, Math.min(5, item.avg));
      state.mine[item.id] = {
        stars,
        comment: String(state.draft.comment || "").slice(0, 120)
      };
      state.active = "";
      state.draft = { stars: 5, comment: "" };
      save();
    } else {
      return false;
    }

    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY] = {
    title: "Mess and Cafe Ratings",
    blurb: "Rate meals and see what is worth queueing for",
    render,
    handleAction,
    handleInput: function (el) {
      if (el && el.dataset && el.dataset.action === "lab-cafe-comment") {
        state.draft.comment = String(el.value || "").slice(0, 120);
        return true;
      }
      return false;
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "ride";
  const DESTS = ["All", "Pune Station", "Airport", "Koregaon Park", "Hinjewadi", "Viman Nagar"];
  const STORE = "flame_ride_board_v1";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = n => "₹" + Math.round(Number(n) || 0);
  const pad = n => String(n).padStart(2, "0");
  const dateAt = h => {
    const d = new Date(Date.now() + h * 3600000);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  };
  const fmt = s => {
    const d = new Date(s);
    if (isNaN(d.getTime())) return "Time unavailable";
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const day = d.toDateString() === today.toDateString() ? "Today" :
      d.toDateString() === tomorrow.toDateString() ? "Tomorrow" :
      d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    return day + " · " + d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  };
  const makeRide = (id, driver, to, hours, seats, fare) => ({
    id, driver, to, time: dateAt(hours), seats, total: seats, fare, mine: false
  });

  const initial = () => ({
    rides: [
      makeRide(1, "Rohan M.", "Pune Station", 1, 3, 450),
      makeRide(2, "Aarav K.", "Airport", 4, 2, 1100),
      makeRide(3, "Ishita P.", "Koregaon Park", 7, 3, 300),
      makeRide(4, "Kabir S.", "Hinjewadi", 25, 2, 750),
      makeRide(5, "Meera R.", "Viman Nagar", 36, 3, 550),
      makeRide(6, "Dev A.", "Pune Station", 55, 2, 400)
    ],
    joined: {},
    tab: "board",
    filter: "All",
    period: "week",
    form: { to: "Pune Station", hours: "4", seats: "2", fare: "600" },
    notice: ""
  });

  let state = initial();

  try {
    const saved = localStorage.getItem(STORE);
    if (saved) {
      const data = JSON.parse(saved);
      if (data && Array.isArray(data.rides) && data.joined) {
        state = Object.assign(initial(), data);
        state.rides = data.rides;
      }
    }
  } catch (_) {}

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (_) {}
  }

  function injectStyle() {
    if (document.getElementById("ride-board-style")) return;
    const style = document.createElement("style");
    style.id = "ride-board-style";
    style.textContent = `
      .rm-wrap{color:#1F1A14;background:#FBF6EC;padding:14px;box-sizing:border-box;width:100%;font-family:inherit}
      .rm-wrap *{box-sizing:border-box}
      .rm-wrap h2,.rm-wrap h3{font-family:var(--font-serif,Georgia,serif);margin:8px 0}
      .rm-wrap h2{font-size:26px;line-height:1.2}
      .rm-wrap h3{font-size:18px}
      .rm-wrap .ed-card{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:15px;padding:14px;margin:11px 0}
      .rm-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
      .rm-wrap .small{font-size:12px}
      .rm-wrap .muted{color:#5b5247}
      .rm-wrap .tag{display:inline-block;border-radius:20px;padding:4px 9px;font-size:10px;font-weight:800;letter-spacing:.5px}
      .rm-wrap .tag-sim{background:#f8e9e5;color:#C8102E}
      .rm-wrap .pill{display:inline-flex;padding:6px 10px;border:1px solid #E9DFD0;border-radius:20px;background:#FFFDF8;color:#5b5247;font-size:12px}
      .rm-wrap .pill.on{background:#e9edf9;color:#1F4FBF;border-color:#1F4FBF}
      .rm-wrap button{font:inherit;cursor:pointer;min-height:40px}
      .rm-wrap .chip-btn{border:1px solid #E9DFD0;background:#FFFDF8;color:#5b5247;border-radius:22px;padding:7px 12px;font-size:12px;white-space:nowrap}
      .rm-wrap .chip-btn.on{background:#e9edf9;border-color:#1F4FBF;color:#1F4FBF}
      .rm-wrap .btn-secondary{border:1px solid #1F4FBF;color:#1F4FBF;background:#FFFDF8;border-radius:10px;padding:9px 13px;font-weight:700}
      .rm-wrap .primary{border:0;background:#165C4A;color:white;border-radius:10px;padding:10px 16px;font-weight:700}
      .rm-wrap .danger{color:#C8102E;border-color:#C8102E}
      .rm-wrap button:disabled{opacity:.45;cursor:default}
      .rm-wrap .rm-filters{display:flex;gap:7px;overflow-x:auto;padding:5px 0 9px}
      .rm-wrap .rm-field{display:block;margin:12px 0;font-size:13px;font-weight:700}
      .rm-wrap select,.rm-wrap input[type=range]{display:block;width:100%;margin-top:7px;min-height:42px;border:1px solid #E9DFD0;border-radius:9px;padding:8px;background:#FFFDF8;color:#1F1A14;font:inherit}
      .rm-wrap input[type=range]{padding:8px}
      .rm-wrap .rm-stat{font-size:13px;color:#5b5247}
      .rm-wrap .rm-warning{color:#C8102E;background:#fff0ed;border-radius:8px;padding:8px 10px;font-size:12px;margin-top:10px}
      .rm-wrap .rm-price{font-size:20px;font-weight:800;color:#165C4A}
      .rm-wrap .rm-empty{text-align:center;padding:25px 10px;color:#5b5247}
      .rm-wrap .rm-tabs{display:flex;gap:8px;margin:15px 0}
      .rm-wrap .rm-tabs button{flex:1}
      .rm-wrap .rm-notice{padding:10px;border-radius:9px;background:#e8f2ec;color:#165C4A;font-size:13px;margin:10px 0}
      .rm-wrap .rm-footer{font-size:11px;color:#5b5247;text-align:center;margin:18px 0 4px}
    `;
    document.head.appendChild(style);
  }

  function card(r) {
    const joined = !!state.joined[r.id];
    const d = new Date(r.time);
    const diff = d.getTime() - Date.now();
    const soon = diff >= 0 && diff <= 7200000;
    const expired = diff < 0;
    const perHead = Math.ceil(r.fare / (r.total + 1));
    const canJoin = !joined && r.seats > 0 && !expired;
    return `
      <div class="ed-card">
        <div class="rowline">
          <span class="pill">${esc(r.to)}</span>
          <span class="small muted">${esc(fmt(r.time))}</span>
        </div>
        <h3>${esc(r.to)} ride</h3>
        <div class="rowline">
          <div>
            <div style="font-weight:700">${esc(r.driver)}</div>
            <div class="small muted">FLAME student · Ride poster</div>
          </div>
          <div style="text-align:right">
            <div class="rm-price">${money(perHead)}</div>
            <div class="small muted">per person</div>
          </div>
        </div>
        <div class="rowline" style="margin-top:13px">
          <span class="rm-stat">${r.seats} seat${r.seats === 1 ? "" : "s"} left</span>
          <span class="rm-stat">Total fare: ${money(r.fare)}</span>
        </div>
        ${soon ? '<div class="rm-warning">Leaving within 2 hours. Be ready!</div>' : ""}
        ${expired ? '<div class="rm-warning">This departure time has passed.</div>' : ""}
        ${joined ? `
          <div class="rm-notice">
            You're on this ride! Split: <b>${money(perHead)}</b> per person.
            <br>Confirmation: <b>${esc(state.joined[r.id])}</b>
          </div>
          <button type="button" class="btn-secondary danger" data-action="lab-ride-leave" data-id="${r.id}">Leave ride</button>
        ` : `
          <div style="margin-top:12px">
            <button type="button" class="primary" data-action="lab-ride-join" data-id="${r.id}" ${canJoin ? "" : "disabled"}>
              ${r.seats === 0 ? "Fully booked" : expired ? "Departure passed" : "Join ride"}
            </button>
          </div>
        `}
      </div>`;
  }

  function render() {
    injectStyle();
    const now = Date.now();
    const rides = state.rides.filter(r => {
      if (state.tab === "mine") return !!state.joined[r.id] || r.mine;
      const t = new Date(r.time).getTime();
      if (!Number.isFinite(t) || t < now) return false;
      if (state.period === "today") {
        return new Date(r.time).toDateString() === new Date().toDateString();
      }
      return t <= now + 7 * 86400000;
    }).filter(r => state.tab === "mine" || state.filter === "All" || r.to === state.filter)
      .sort((a, b) => new Date(a.time) - new Date(b.time));

    const filters = DESTS.map(d => `
      <button type="button" class="chip-btn ${state.filter === d ? "on" : ""}"
        data-action="lab-ride-filter" data-filter="${esc(d)}">${esc(d)}</button>`).join("");

    const form = `
      <div class="ed-card">
        <h3>Post a ride</h3>
        <p class="small muted">Heading somewhere? Invite classmates and share the fare.</p>
        <label class="rm-field">Destination
          <select data-action="lab-ride-form-to">
            ${DESTS.slice(1).map(d => `<option ${state.form.to === d ? "selected" : ""} value="${esc(d)}">${esc(d)}</option>`).join("")}
          </select>
        </label>
        <label class="rm-field">Departure
          <select data-action="lab-ride-form-hours">
            ${[1,2,4,6,8,12,24,36,48,72].map(h => `<option value="${h}" ${String(h) === state.form.hours ? "selected" : ""}>${h < 24 ? "In " + h + " hours" : "In " + h / 24 + " day(s)"}</option>`).join("")}
          </select>
        </label>
        <label class="rm-field">Available seats: <b>${esc(state.form.seats)}</b>
          <input type="range" min="1" max="4" step="1" value="${esc(state.form.seats)}" data-action="lab-ride-form-seats">
        </label>
        <label class="rm-field">Total fare (₹): <b>${esc(state.form.fare)}</b>
          <input type="range" min="200" max="2000" step="50" value="${esc(state.form.fare)}" data-action="lab-ride-form-fare">
        </label>
        <div class="rm-notice">Estimated split: <b>${money(Number(state.form.fare) / (Number(state.form.seats) + 1))}</b> per person, including driver.</div>
        <button type="button" class="primary" data-action="lab-ride-post" style="width:100%">Post ride</button>
      </div>`;

    return `
      <div class="rm-wrap">
        <div class="rowline">
          <span class="pill">FLAME University · Pune</span>
        </div>
        <h2>Ride Share Board</h2>
        <p class="muted small">Find classmates going your way and split the fare.</p>
        <div class="ed-card" style="background:#f0eee4">
          <div class="small muted">WELCOME BACK</div>
          <div style="font-family:var(--font-serif,Georgia,serif);font-size:20px;margin:5px 0">Aditya Doshi</div>
          <div class="small muted">MBA PGB1 · Your campus commute hub</div>
        </div>
        ${state.notice ? `<div class="rm-notice">${esc(state.notice)}</div>` : ""}
        <div class="rm-tabs">
          <button type="button" class="${state.tab === "board" ? "primary" : "btn-secondary"}" data-action="lab-ride-tab" data-tab="board">Find rides</button>
          <button type="button" class="${state.tab === "mine" ? "primary" : "btn-secondary"}" data-action="lab-ride-tab" data-tab="mine">My rides (${Object.keys(state.joined).length})</button>
        </div>
        ${state.tab === "board" ? `
          <div class="rowline">
            <h3>Upcoming rides</h3>
            <span class="small muted">${rides.length} available</span>
          </div>
          <div class="rowline" style="margin:7px 0">
            <button type="button" class="chip-btn ${state.period === "today" ? "on" : ""}" data-action="lab-ride-period" data-period="today">Today</button>
            <button type="button" class="chip-btn ${state.period === "week" ? "on" : ""}" data-action="lab-ride-period" data-period="week">This week</button>
          </div>
          <div class="rm-filters">${filters}</div>
        ` : `<h3>My rides</h3><p class="small muted">Rides you've joined or posted.</p>`}
        ${rides.length ? rides.map(card).join("") : `
          <div class="ed-card rm-empty">
            <div style="font-size:27px"></div>
            <h3>No rides found</h3>
            <p class="small">Try another destination or time period, or post a ride to get started.</p>
          </div>`}
        ${state.tab === "board" ? form : ""}
        <div class="rm-footer">Demo experience · All rides, fares and confirmations are sample data.</div>
      </div>`;
  }

  function handleAction(act, btn) {
    if (!act || act.indexOf("lab-ride-") !== 0) return false;
    const ds = btn && btn.dataset ? btn.dataset : {};
    const action = act.slice(9);
    state.notice = "";

    if (action === "form-to") state.form.to = btn.value;
    else if (action === "form-hours") state.form.hours = btn.value;
    else if (action === "form-seats") state.form.seats = String(Math.max(1, Math.min(4, Number(btn.value) || 1)));
    else if (action === "form-fare") state.form.fare = String(Math.max(200, Math.min(2000, Number(btn.value) || 200)));
    else if (action === "filter") state.filter = DESTS.includes(ds.filter) ? ds.filter : "All";
    else if (action === "period") state.period = ds.period === "today" ? "today" : "week";
    else if (action === "tab") state.tab = ds.tab === "mine" ? "mine" : "board";
    else if (action === "join") {
      const r = state.rides.find(x => String(x.id) === String(ds.id));
      if (!r || r.seats <= 0 || new Date(r.time).getTime() <= Date.now() || state.joined[r.id]) {
        state.notice = "Sorry, this ride is no longer available.";
      } else {
        r.seats--;
        const code = "FL" + Math.random().toString(36).slice(2, 6).toUpperCase();
        state.joined[r.id] = code;
        state.notice = "Ride joined successfully! Confirmation " + code + ". Your estimated share is " + money(r.fare / (r.total + 1)) + ".";
      }
    } else if (action === "leave") {
      const r = state.rides.find(x => String(x.id) === String(ds.id));
      if (!r || !state.joined[r.id]) return false;
      r.seats = Math.min(r.total, r.seats + 1);
      delete state.joined[r.id];
      state.notice = "You've left the ride. Your seat is available again.";
    } else if (action === "post") {
      const seats = Math.max(1, Math.min(4, Number(state.form.seats) || 1));
      const fare = Math.max(200, Math.min(2000, Number(state.form.fare) || 200));
      const hours = Math.max(1, Math.min(72, Number(state.form.hours) || 4));
      if (!DESTS.includes(state.form.to) || state.form.to === "All") return false;
      const id = Math.max(0, ...state.rides.map(r => Number(r.id) || 0)) + 1;
      state.rides.push({
        id, driver: "Aditya Doshi", to: state.form.to,
        time: dateAt(hours), seats, total: seats, fare, mine: true
      });
      state.tab = "mine";
      state.joined[id] = "FL" + Math.random().toString(36).slice(2, 6).toUpperCase();
      state.notice = "Your ride has been posted! You're listed as the ride organiser.";
    } else return false;

    save();
    if (typeof window.LabsRerender === "function") window.LabsRerender();
    return true;
  }

  window.LabsParts[KEY] = {
    title: "Ride Share Board",
    blurb: "Find classmates going your way and split the fare",
    render,
    handleAction,
    handleInput: function (el) {
      if (el && el.dataset && el.dataset.action) return handleAction(el.dataset.action, el);
      return false;
    }
  };
})();

} catch (e) { console.warn("insights part failed", e); }
try {
(function () {
  "use strict";

  window.LabsParts = window.LabsParts || {};

  const KEY = "mentor";
  const STORE = "flame_mentor_demo_v1";
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });
  const dateLabel = d => d.toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short"
  });

  const people = [
    { id: 1, name: "Neha Rao", industry: "Consulting", company: "Apex Strategy", year: 2020, topics: ["Case Interviews", "Career Switch", "Strategy"], slots: [0, 1, 3] },
    { id: 2, name: "Kabir Shah", industry: "FMCG", company: "Northstar Consumer", year: 2019, topics: ["Brand Management", "Leadership", "Sales"], slots: [1, 2, 4] },
    { id: 3, name: "Mira Kapoor", industry: "Finance", company: "Summit Capital", year: 2021, topics: ["Investment Banking", "Financial Modelling", "Careers"], slots: [0, 2, 5] },
    { id: 4, name: "Arjun Mehta", industry: "Tech", company: "Pixel Labs", year: 2018, topics: ["Product Management", "Startups", "Technology"], slots: [2, 3, 6] },
    { id: 5, name: "Tara Sen", industry: "Marketing", company: "Brightside Media", year: 2022, topics: ["Digital Marketing", "Brand Strategy", "Networking"], slots: [0, 4, 6] },
    { id: 6, name: "Rohan Iyer", industry: "Consulting", company: "Vertex Advisory", year: 2020, topics: ["Consulting Careers", "Case Interviews", "MBA Life"], slots: [1, 3, 5] }
  ];

  const times = ["10:00 AM", "11:30 AM", "2:00 PM", "3:30 PM", "4:30 PM"];
  const allSlots = p => p.slots.map((n, i) => ({
    value: `${days[n].toISOString().slice(0, 10)}|${times[(p.id + i) % times.length]}`,
    label: `${dateLabel(days[n])}, ${times[(p.id + i) % times.length]}`
  }));

  function initial() {
    return {
      tab: "discover",
      filter: "All",
      search: "",
      selected: null,
      slot: "",
      note: "",
      chats: [],
      checks: {}
    };
  }

  let state = initial();

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE));
      if (v && Array.isArray(v.chats)) {
        state.chats = v.chats;
        state.checks = v.checks || {};
      }
    } catch (_) {}
  }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        chats: state.chats,
        checks: state.checks
      }));
    } catch (_) {}
  }

  load();

  if (!document.getElementById("mentor-styles")) {
    const style = document.createElement("style");
    style.id = "mentor-styles";
    style.textContent = `
      .mentor-wrap{color:#1F1A14;background:#FBF6EC;padding:2px 0 20px;font-size:14px;line-height:1.45}
      .mentor-wrap h2,.mentor-wrap h3{font-family:var(--font-serif,Georgia,serif);margin:0 0 7px;color:#1F1A14}
      .mentor-wrap h2{font-size:24px}.mentor-wrap h3{font-size:19px}
      .mentor-wrap .ed-card{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:15px;padding:14px;margin:11px 0}
      .mentor-wrap .rowline{display:flex;align-items:center;justify-content:space-between;gap:9px}
      .mentor-wrap .small{font-size:12px}.mentor-wrap .muted{color:#5b5247}
      .mentor-wrap .pill{display:inline-block;border:1px solid #E9DFD0;border-radius:30px;padding:4px 9px;font-size:11px;color:#5b5247}
      .mentor-wrap .pill.on{background:#e9f0ff;border-color:#1F4FBF;color:#1F4FBF}
      .mentor-wrap .tag{font-size:10px;letter-spacing:.5px;border-radius:5px;padding:4px 7px}
      .mentor-wrap .tag-sim{background:#fce9e8;color:#C8102E}
      .mentor-wrap button{font:inherit;cursor:pointer;min-height:40px}
      .mentor-wrap .btn-secondary{background:#FFFDF8;border:1px solid #E9DFD0;border-radius:9px;padding:8px 12px;color:#1F1A14}
      .mentor-wrap .primary{background:#1F4FBF;color:white;border:0;border-radius:9px;padding:9px 14px}
      .mentor-wrap .chip-btn{border:1px solid #E9DFD0;background:#FFFDF8;border-radius:30px;padding:7px 12px;min-height:34px;color:#5b5247;font-size:12px}
      .mentor-wrap .chip-btn.on{background:#e9f0ff;border-color:#1F4FBF;color:#1F4FBF}
      .mentor-wrap input,.mentor-wrap select,.mentor-wrap textarea{box-sizing:border-box;width:100%;max-width:100%;background:#FFFDF8;color:#1F1A14;border:1px solid #E9DFD0;border-radius:9px;padding:10px;font:inherit;margin:5px 0 10px}
      .mentor-wrap textarea{min-height:70px;resize:vertical}
      .mentor-wrap .topics{display:flex;flex-wrap:wrap;gap:5px;margin:9px 0}
      .mentor-wrap .avatar{width:42px;height:42px;border-radius:50%;background:#f7e7dc;color:#C8102E;display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0}
      .mentor-wrap .filters{display:flex;gap:6px;flex-wrap:wrap;margin:9px 0}
      .mentor-wrap .section-gap{margin-top:15px}
      .mentor-wrap .checkline{display:flex;align-items:flex-start;gap:9px;margin:10px 0}
      .mentor-wrap .checkline input{width:17px;height:17px;margin:2px 0;flex-shrink:0;accent-color:#165C4A}
      .mentor-wrap .tabrow{display:flex;gap:8px;margin:13px 0}
      .mentor-wrap .tabrow button{flex:1}
      .mentor-wrap .empty{text-align:center;padding:25px 12px}
      .mentor-wrap .note{background:#f5f0e6;border-radius:9px;padding:10px;margin:9px 0}
      .mentor-wrap .green{color:#165C4A}.mentor-wrap .red{color:#C8102E}
    `;
    document.head.appendChild(style);
  }

  function button(action, label, cls, extra) {
    return `<button type="button" class="${cls || "btn-secondary"}" data-action="lab-mentor-${action}" ${extra || ""}>${label}</button>`;
  }

  function tabs() {
    return `<div class="tabrow">
      ${button("tab", "Discover", "btn-secondary" + (state.tab === "discover" ? " " : ""), 'data-tab="discover"')}
      ${button("tab", "My chats (" + state.chats.length + ")", "btn-secondary", 'data-tab="chats"')}
    </div>`;
  }

  function mentorCard(p) {
    const topics = p.topics.map(t => `<span class="pill">${esc(t)}</span>`).join("");
    const active = state.selected === p.id;
    let form = "";

    if (active) {
      const slots = allSlots(p);
      form = `<div class="note">
        <h3>Request a 20-minute chat</h3>
        <label class="small muted" for="mentor-slot">Choose an available slot</label>
        <select id="mentor-slot" data-action="lab-mentor-slot">
          <option value="">Select a time</option>
          ${slots.map(s => `<option value="${esc(s.value)}" ${state.slot === s.value ? "selected" : ""}>${esc(s.label)}</option>`).join("")}
        </select>
        <label class="small muted" for="mentor-note">A short introduction or question</label>
        <textarea id="mentor-note" maxlength="240" placeholder="Hi! I'd love to learn about your career journey..." data-action="lab-mentor-note">${esc(state.note)}</textarea>
        <div class="rowline">
          ${button("close", "Close", "btn-secondary")}
          ${button("send", "Send request", "primary", `data-person="${p.id}"`)}
        </div>
      </div>`;
    }

    return `<div class="ed-card">
      <div class="rowline" style="align-items:flex-start">
        <div class="rowline" style="justify-content:flex-start;min-width:0">
          <div class="avatar">${esc(p.name.split(" ").map(x => x[0]).join(""))}</div>
          <div style="min-width:0">
            <h3>${esc(p.name)}</h3>
            <div class="small muted">${esc(p.company)} · FLAME Batch ${esc(p.year)}</div>
          </div>
        </div>
        <span class="pill">${esc(p.industry)}</span>
      </div>
      <div class="topics">${topics}</div>
      <div class="small muted">Available this week · 20 minutes</div>
      <div style="margin-top:10px">${button("request", active ? "Request open" : "Request a slot", "primary", `data-person="${p.id}"`)}</div>
      ${form}
    </div>`;
  }

  function discover() {
    const industries = ["All", "Consulting", "FMCG", "Finance", "Tech", "Marketing"];
    const q = state.search.trim().toLowerCase();
    const filtered = people.filter(p =>
      (state.filter === "All" || p.industry === state.filter) &&
      (!q || [p.name, p.company, p.industry, ...p.topics].join(" ").toLowerCase().includes(q))
    );

    return `<div class="ed-card">
      <h3>Find your mentor</h3>
      <div class="small muted">Explore alumni and start a conversation about your next career move.</div>
      <input type="search" placeholder="Search topics, industries or mentors..." value="${esc(state.search)}" data-action="lab-mentor-search" aria-label="Search mentors">
      <div class="filters">${industries.map(x => button("filter", esc(x), "chip-btn" + (state.filter === x ? " on" : ""), `data-filter="${esc(x)}"`)).join("")}</div>
      <div class="small muted">${filtered.length} alumni found</div>
    </div>
    ${filtered.length ? filtered.map(mentorCard).join("") : `<div class="ed-card empty"><h3>No mentors found</h3><p class="muted">Try another industry or search term.</p>${button("clear", "Clear filters", "btn-secondary")}</div>`}`;
  }

  function chatCard(c) {
    const p = people.find(x => x.id === c.person);
    if (!p) return "";
    const slot = allSlots(p).find(s => s.value === c.slot);
    const checks = [
      "Read about the mentor's industry and company",
      "Prepare two thoughtful questions",
      "Write down one career goal for the conversation"
    ];

    return `<div class="ed-card">
      <div class="rowline">
        <div><h3>${esc(p.name)}</h3><div class="small muted">${esc(p.industry)} · ${esc(p.company)}</div></div>
        <span class="pill on">${esc(c.status)}</span>
      </div>
      <div class="note">
        <div><strong>20-minute career chat</strong></div>
        <div class="small muted">${esc(slot ? slot.label : c.slot)}</div>
        ${c.note ? `<p class="small">${esc(c.note)}</p>` : ""}
      </div>
      ${c.status === "Requested" ? `<p class="small muted">Your request has been recorded in this demo.</p>${button("refresh", "Refresh status", "primary", `data-chat="${esc(c.id)}"`)} ` : `<div class="green small">Your chat is confirmed.</div>`}
      <div class="section-gap">
        <h3>Before your chat</h3>
        <div class="small muted">A quick preparation checklist</div>
        ${checks.map((x, i) => `<label class="checkline"><input type="checkbox" data-action="lab-mentor-check" data-chat="${esc(c.id)}" data-check="${i}" ${state.checks[c.id + "_" + i] ? "checked" : ""}><span>${esc(x)}</span></label>`).join("")}
      </div>
      <div style="margin-top:12px">${button("cancel", "Cancel chat", "btn-secondary", `data-chat="${esc(c.id)}"`)}</div>
    </div>`;
  }

  function chats() {
    return state.chats.length
      ? state.chats.map(chatCard).join("")
      : `<div class="ed-card empty"><h3>No chats yet</h3><p class="muted">Your requested and confirmed chats will appear here.</p>${button("tab", "Explore alumni", "primary", 'data-tab="discover"')}</div>`;
  }

  function render() {
    return `<div class="mentor-wrap">
      <div class="rowline">
        <span class="small muted">FLAME University · Pune</span>
      </div>
      <div style="padding:12px 2px 4px">
        <h2>Alumni Mentor Connect</h2>
        <p class="muted small">Make meaningful connections. Learn from alumni who have been where you want to go.</p>
        <div class="rowline" style="justify-content:flex-start;margin-top:12px">
          <div class="avatar" style="background:#e5eddf;color:#165C4A">AD</div>
          <div><strong>Aditya Doshi</strong><div class="small muted">MBA PGB1 · Student</div></div>
        </div>
      </div>
      ${tabs()}
      ${state.tab === "discover" ? discover() : chats()}
      <div class="small muted" style="text-align:center;padding:12px 4px">Demo experience · All mentors, availability and confirmations are sample data.</div>
    </div>`;
  }

  function handleAction(act, btn) {
    const d = btn.dataset || {};
    const id = Number(d.person);
    const chatId = d.chat;

    switch (act) {
      case "lab-mentor-tab":
        state.tab = d.tab === "chats" ? "chats" : "discover";
        state.selected = null;
        window.LabsRerender();
        return true;

      case "lab-mentor-filter":
        state.filter = d.filter || "All";
        window.LabsRerender();
        return true;

      case "lab-mentor-clear":
        state.filter = "All";
        state.search = "";
        window.LabsRerender();
        return true;

      case "lab-mentor-search":
        state.search = btn.value || "";
        return true;

      case "lab-mentor-note":
        state.note = btn.value || "";
        return true;

      case "lab-mentor-slot":
        state.slot = btn.value || "";
        return true;

      case "lab-mentor-request":
        if (!people.some(p => p.id === id)) return false;
        state.selected = state.selected === id ? null : id;
        state.slot = "";
        state.note = "";
        window.LabsRerender();
        return true;

      case "lab-mentor-close":
        state.selected = null;
        state.slot = "";
        state.note = "";
        window.LabsRerender();
        return true;

      case "lab-mentor-send": {
        const p = people.find(x => x.id === id);
        if (!p || !state.slot || !allSlots(p).some(s => s.value === state.slot)) return true;
        if (state.chats.some(c => c.person === id && c.status !== "Cancelled")) return true;
        state.chats.push({
          id: "chat_" + Date.now() + "_" + id,
          person: id,
          slot: state.slot,
          note: state.note.trim().slice(0, 240),
          status: "Requested"
        });
        state.selected = null;
        state.slot = "";
        state.note = "";
        state.tab = "chats";
        save();
        window.LabsRerender();
        return true;
      }

      case "lab-mentor-refresh": {
        const c = state.chats.find(x => x.id === chatId);
        if (c && c.status === "Requested") {
          c.status = "Confirmed";
          save();
        }
        window.LabsRerender();
        return true;
      }

      case "lab-mentor-cancel": {
        const c = state.chats.find(x => x.id === chatId);
        if (c) {
          c.status = "Cancelled";
          save();
        }
        window.LabsRerender();
        return true;
      }

      case "lab-mentor-check": {
        const key = chatId + "_" + d.check;
        if (chatId && ["0", "1", "2"].includes(d.check)) {
          state.checks[key] = !!btn.checked;
          save();
        }
        return true;
      }

      default:
        return false;
    }
  }

  function handleInput(el) {
    const act = el.dataset.action;
    if (act === "lab-mentor-search") {
      state.search = el.value || "";
      return true;
    }
    if (act === "lab-mentor-note") {
      state.note = (el.value || "").slice(0, 240);
      return true;
    }
    return handleAction(act, el);
  }

  window.LabsParts[KEY] = {
    title: "Alumni Mentor Connect",
    blurb: "Book a short career chat with a FLAME alumnus",
    render,
    handleAction,
    handleInput
  };
})();

} catch (e) { console.warn("insights part failed", e); }
  