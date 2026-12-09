
    const STORE_KEY = 'campus_one_flame_v2';
    console.log('%cCampus One \u2022 Proof of concept made by Aditya Doshi: MBA PGB1', 'font-weight:700;color:#0B6B4F;');
    const DEMO_ACADEMIC_LABEL = 'Connects to live MyFLAME and Moodle in production';
    const DEMO_WA_LABEL = 'Mirrors official WhatsApp groups';

    let toastTimeout = null;
    let activeSheetDescriptor = null;
    let lastFocusedTrigger = null;
    let breathInterval = null;
    let breathState = { running: false, phaseIndex: 0, secondsLeft: 4, cycles: 0 };
    let voiceCycleIdx = 0;
    let rafRenderPending = false;
    let saveTimer = null;

    function createSeedStore() {
      const now = Date.now();
      return {
        auth: { signedIn: false, step: 'cover', email: '', studentLabel: 'Aditya Doshi', consented: false, consentedAt: null, mobile: null, adminOk: false, adminIntent: false },
        permissions: { attendance: true, grades: true, whatsapp: true, location: true },
        ui: { role: 'student', tab: 'home', feedFilter: 'All', feedLimit: 4, adminTab: 'parcels', scheduleView: 'today', lostFoundFilter: 'All' },
        parcels: [
          { id: 'prc-1', student: 'Aditya Doshi', courier: 'Courier Service A', gate: 'Main Gate Parcel Desk', collectBy: 'Today, 8:00 PM', otp: '4829', note: 'Academic Textbooks Box', status: 'Pending', createdAt: now - 15 * 60 * 1000 },
          { id: 'prc-2', student: 'Aditya Doshi', courier: 'Express Parcel B', gate: 'Hostel Block A Desk', collectBy: 'Tomorrow, 6:00 PM', otp: '7314', note: 'Stationery & Lab Kit', status: 'Pending', createdAt: now - 3 * 3600 * 1000 }
        ],
        alterations: [
          { id: 'alt-1', student: 'Aditya Doshi', garment: 'Formal Presentation Blazer', instructions: 'Shorten sleeves by 1 inch and press seams', neededBy: 'Tomorrow, 5:00 PM', price: null, status: 'Submitted', createdAt: now - 4 * 3600 * 1000 }
        ],
        laundry: [
          { id: 'lnd-1', student: 'Aditya Doshi', bagNumber: 'BAG-104', itemsCount: 12, notes: 'Standard wash & fold', status: 'Ready for Pickup', updatedAt: now - 45 * 60 * 1000 }
        ],
        tickets: [
          { id: 'tkt-1', student: 'Aditya Doshi', category: 'Wi-Fi & IT', location: 'Hostel Block A, Room 204', issue: 'Router drop in study corner during evening lectures', status: 'Open', resolutionNote: '', createdAt: now - 5 * 3600 * 1000 }
        ],
        wardenMeetings: [
          { id: 'wm-1', warden: 'Warden A', title: 'Hostel Block A Monthly Townhall', block: 'Hostel Block A Common Lounge', time: 'Tomorrow, 6:30 PM', agenda: 'Quiet study hours before exams, mess feedback, and night-pass guidelines.', rsvp: null },
          { id: 'wm-2', warden: 'Warden A', title: 'End-Term Floor Readiness Briefing', block: 'Hostel Block A Courtyard', time: 'Friday, 5:30 PM', agenda: 'Maintenance check schedule and vacation luggage room allocation.', rsvp: 'Going' }
        ],
        wardenRequests: [
          { id: 'wr-1', student: 'Aditya Doshi', type: 'Late Library Study Pass', date: 'Tonight until 1:30 AM', reason: 'Group case preparation for Course 1 (FIN-101)', status: 'Pending' }
        ],
        whatsappPosts: [
          { id: 'wa-1', groupName: 'Official Group 1', category: 'Academics', author: 'Admin A', message: 'Course 2 (ECO-102) tutorial room shifted to Academic Spine LH-4 for tomorrow morning.', timestamp: now - 28 * 60 * 1000 },
          { id: 'wa-2', groupName: 'Hostel Group A', category: 'Hostel', author: 'Warden A', message: 'Solar hot-water line maintenance completed for Hostel Block A wings.', timestamp: now - 2 * 3600 * 1000 },
          { id: 'wa-3', groupName: 'Official Group 1', category: 'Placements', author: 'Admin A', message: 'Summer Internship Orientation deck uploaded; slot sign-ups close Friday 5 PM.', timestamp: now - 6 * 3600 * 1000 }
        ],
        courses: [
          { id: 'c1', code: 'FIN-101', name: 'Course 1 (FIN-101)', attended: 22, total: 25, gradePoint: 8.9, letter: 'A', trend: [8.2, 8.5, 8.9], nextSlot: 'Today, 11:00 AM • Room LH-2', daySlots: { Mon: '11:00 AM (LH-2)', Wed: '11:00 AM (LH-2)', Fri: '10:00 AM (LH-2)' } },
          { id: 'c2', code: 'ECO-102', name: 'Course 2 (ECO-102)', attended: 20, total: 26, gradePoint: 8.1, letter: 'B+', trend: [8.4, 8.2, 8.1], nextSlot: 'Today, 2:00 PM • Room LH-4', daySlots: { Mon: '2:00 PM (LH-4)', Tue: '11:00 AM (LH-4)', Thu: '2:00 PM (LH-4)' } },
          { id: 'c3', code: 'PSY-103', name: 'Course 3 (PSY-103)', attended: 18, total: 26, gradePoint: 7.4, letter: 'B', trend: [7.9, 7.6, 7.4], nextSlot: 'Tomorrow, 9:30 AM • Seminar Hall 1', daySlots: { Tue: '9:30 AM (SH-1)', Thu: '9:30 AM (SH-1)', Fri: '2:00 PM (SH-1)' } },
          { id: 'c4', code: 'CS-104', name: 'Course 4 (CS-104)', attended: 23, total: 25, gradePoint: 9.2, letter: 'A+', trend: [8.8, 9.0, 9.2], nextSlot: 'Today, 4:00 PM • Computing Lab 3', daySlots: { Mon: '4:00 PM (Lab-3)', Wed: '4:00 PM (Lab-3)', Thu: '4:00 PM (Lab-3)' } }
        ],
        performanceHistory: {
          termLabels: ['Term 1', 'Term 2', 'Term 3', 'Current'],
          cgpaSeries: [7.9, 8.1, 8.3, 8.4],
          weekLabels: ['W1', 'W2', 'W3', 'W4', 'W5'],
          attendanceSeries: [86, 84, 83, 80, 81]
        },
        exams: [
          { id: 'ex-1', courseCode: 'ECO-102', title: 'Course 2 (ECO-102) Mid-Term Quiz', daysLeft: 2, dateLabel: 'In 2 days • 10:00 AM • Exam Hall B', prepUrlLabel: 'Practice Problem Set #4 & Past Rubric' },
          { id: 'ex-2', courseCode: 'FIN-101', title: 'Course 1 (FIN-101) Accounting & Valuation Quiz', daysLeft: 5, dateLabel: 'In 5 days • 2:00 PM • Exam Hall A', prepUrlLabel: 'Balance Sheet Workbook & Mock Quiz' },
          { id: 'ex-3', courseCode: 'PSY-103', title: 'Course 3 (PSY-103) Research Methods Paper', daysLeft: 9, dateLabel: 'In 9 days • 11:59 PM • Moodle Submission', prepUrlLabel: 'APA Citation Checklist & Sample Brief' }
        ],
        libraryBooks: [
          { id: 'lib-1', title: 'Principles of Corporate Finance (14th Ed.)', course: 'Course 1 (FIN-101)', dueInDays: 3, renewedCount: 0 },
          { id: 'lib-2', title: 'Behavioral Decision Making Reader', course: 'Course 3 (PSY-103)', dueInDays: 8, renewedCount: 0 }
        ],
        bookings: [
          { id: 'bk-1', facility: 'Library Study Pod B', date: 'Today', slot: '6:00 PM – 8:00 PM', purpose: 'Course 1 Case Prep' }
        ],
        clubs: [
          { id: 'clb-1', name: 'Club 1', focus: 'Finance & Markets Society', joined: true, nextEvent: 'Mock Trading Pit Simulation • Thu 5:30 PM', rsvp: 'Going', latestAnnouncement: 'Team registrations open for Inter-College Valuation Challenge.' },
          { id: 'clb-2', name: 'Club 2', focus: 'Design & Performing Arts Collective', joined: true, nextEvent: 'Amphitheatre Acoustic Night • Sat 7:00 PM', rsvp: null, latestAnnouncement: 'Stage rehearsal slots posted for Club 2 members.' },
          { id: 'clb-3', name: 'Club 3', focus: 'AI & Computational Thinking Club', joined: false, nextEvent: 'Open-Source Sprint • Sun 11:00 AM', rsvp: null, latestAnnouncement: 'Beginner workshop slides shared for Course 4 peers.' }
        ],
        studyTracker: {
          streakDays: 5,
          sessions: [
            { id: 'st-1', courseCode: 'FIN-101', courseName: 'Course 1 (FIN-101)', minutes: 95, topic: 'Cash flow statements', ts: now - 86400000 },
            { id: 'st-2', courseCode: 'CS-104', courseName: 'Course 4 (CS-104)', minutes: 120, topic: 'Graph traversal lab', ts: now - 54000000 },
            { id: 'st-3', courseCode: 'ECO-102', courseName: 'Course 2 (ECO-102)', minutes: 60, topic: 'Elasticity problem set', ts: now - 21000000 },
            { id: 'st-4', courseCode: 'PSY-103', courseName: 'Course 3 (PSY-103)', minutes: 25, topic: 'Lecture 7 summary notes', ts: now - 7200000 }
          ]
        },
        messMenu: {
          highlight: 'Lunch Today • Paneer Lababdar, Dal Tadka, Jeera Rice & Fresh Fruit Bowl',
          meals: [
            { meal: 'Breakfast (7:30–9:30 AM)', items: 'Masala Dosa, Sambar, Coconut Chutney, Boiled Eggs / Sprouts, Filter Coffee' },
            { meal: 'Lunch (12:30–2:30 PM)', items: 'Paneer Lababdar, Dal Tadka, Multigrain Roti, Jeera Rice, Boondi Raita' },
            { meal: 'Snacks (4:30–6:00 PM)', items: 'Baked Veg Puff, Masala Chai & Nimbu Pani' },
            { meal: 'Dinner (7:30–9:30 PM)', items: 'Veg Hakka Noodles, Manchurian Gravy, Clear Soup & Moong Dal Halwa' }
          ]
        },
        cabPools: [
          { id: 'cab-1', poster: 'Student 2', route: 'FLAME Main Gate → Pune Airport', departure: 'Friday, 4:30 PM', seatsLeft: 2, joined: false },
          { id: 'cab-2', poster: 'Aditya Doshi', route: 'Bavdhan / Kothrud → FLAME Campus', departure: 'Sunday, 7:00 PM', seatsLeft: 3, joined: true }
        ],
        lostFound: [
          { id: 'lf-1', type: 'Found', item: 'Silver Insulated Water Bottle', location: 'Library Reading Hall Desk 12', postedBy: 'Student 2', claimed: false },
          { id: 'lf-2', type: 'Lost', item: 'Graphing Calculator (Black Cover)', location: 'Academic Spine LH-2', postedBy: 'Aditya Doshi', claimed: false }
        ],
        marketplace: [
          { id: 'mk-1', seller: 'Student 2', item: 'Desk Study Lamp (Warm LED)', price: 450, condition: 'Like New', contacted: false },
          { id: 'mk-2', seller: 'Student 2', item: 'Financial Markets Textbook Bundle', price: 600, condition: 'Good', contacted: false }
        ],
        wellness: {
          moodLogs: [{ id: 'md-1', mood: 'Focused', note: 'Completed Course 4 lab ahead of deadline.', ts: now - 36000000 }]
        },
        gyaanHistory: [
          { id: 'gy-1', sender: 'ai', text: 'Namaste Aditya Doshi! I am Gyaan AI. Ask me "what is my attendance", "show parcel otp", "mark laundry collected", "mess menu", or "remind me about the accounting quiz", or tap the mic.' }
        ],
        reminderSettings: {
          dailySchedule: { enabled: true, time: '08:00', lastFiredAt: null },
          assessmentLead: { enabled: true, leadHours: '24h', lastFiredAt: null },
          lowAttendance: { enabled: true, threshold: 75, lastFiredAt: null },
          testPrepLinks: { enabled: true, lastFiredAt: null },
          internshipAlerts: { enabled: true, lastFiredAt: null }
        },
        customReminders: [],
        connectedAI: { gemini: true, chatgpt: false, claude: false },
        feed: [
          { id: 'fd-prc-1', bucket: 'Desks', badge: 'Parcel Desk', headline: 'Parcel arrived at Main Gate Parcel Desk', detail: 'Courier Service A (Academic Textbooks Box) • Collect by Today, 8:00 PM using 4-digit OTP.', refType: 'parcels', refId: 'prc-1', unread: true, ts: now - 15 * 60 * 1000 },
          { id: 'fd-wa-1', bucket: 'WhatsApp', badge: 'Official Group 1 • Academics', headline: 'Course 2 (ECO-102) room shifted to LH-4 tomorrow', detail: 'Posted by Admin A in Official Group 1.', simulatedLabel: DEMO_WA_LABEL, refType: 'whatsapp', refId: 'wa-1', unread: true, ts: now - 28 * 60 * 1000 },
          { id: 'fd-lnd-1', bucket: 'Desks', badge: 'Laundry Desk', headline: 'Laundry BAG-104 is Ready for Pickup', detail: '12 items washed & folded at Hostel Laundry Counter.', refType: 'laundry', refId: 'lnd-1', unread: true, ts: now - 45 * 60 * 1000 },
          { id: 'fd-wm-1', bucket: 'Campus', badge: 'Warden A', headline: 'Hostel Block A Monthly Townhall, Tomorrow 6:30 PM', detail: 'Venue: Hostel Block A Common Lounge • Agenda: Quiet study hours & mess feedback.', refType: 'warden', refId: 'wm-1', unread: true, ts: now - 90 * 60 * 1000 },
          { id: 'fd-rem-1', bucket: 'Academics', badge: 'Reminder Engine', headline: 'Course 3 (PSY-103) attendance is 69% (below 75%)', detail: 'Attend the next 6 consecutive classes to reach the 75% safe threshold.', simulatedLabel: DEMO_ACADEMIC_LABEL, refType: 'attendance', refId: 'c3', unread: false, ts: now - 3 * 3600 * 1000 }
        ],
        cafeCart: { cafeId: null, items: {}, readyBy: null, autopay: false },
        cafeOrders: [],
        wallet: { balance: 850, txns: [ { id: 'w-seed-1', what: 'Top-up', amt: 500, when: 'Dec 6', kind: 'credit', ts: now } ] },
        gyaanPending: null
      };
    }

    function normalizeFilterName(f) {
      if (f === 'Jobs & Desks') return 'Desks';
      if (f === 'Warden & Clubs') return 'Campus';
      if (f === 'Academics & Reminders') return 'Academics';
      return ['All', 'Desks', 'WhatsApp', 'Campus', 'Academics'].includes(f) ? f : 'All';
    }

    function bucketMatchesFilter(bucket, filter) {
      if (filter === 'All') return true;
      if (filter === 'Desks') return bucket === 'Desks' || bucket === 'Jobs & Desks';
      if (filter === 'WhatsApp') return bucket === 'WhatsApp';
      if (filter === 'Campus') return bucket === 'Campus' || bucket === 'Warden & Clubs';
      if (filter === 'Academics') return bucket === 'Academics' || bucket === 'Academics & Reminders';
      return true;
    }

    let store = loadStore();

    function flushStoreNow(target = store) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(target)); } catch (e) { console.warn(e); }
    }

    function loadStore() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.auth && parsed.permissions && Array.isArray(parsed.feed)) {
            parsed.ui = parsed.ui || {};
            parsed.ui.feedFilter = normalizeFilterName(parsed.ui.feedFilter);
            parsed.ui.feedLimit = Number(parsed.ui.feedLimit) || 4;
            if (!parsed.cafeCart) parsed.cafeCart = { cafeId: null, items: {}, readyBy: null, autopay: false };
            if (!parsed.cafeOrders) parsed.cafeOrders = [];
            if (!parsed.wallet) parsed.wallet = { balance: 850, txns: [ { id: 'w-seed-1', what: 'Top-up', amt: 500, when: 'Dec 6', kind: 'credit', ts: Date.now() } ] };
            if (parsed.gyaanPending === undefined) parsed.gyaanPending = null;
            return parsed;
          }
        }
      } catch (e) { console.warn(e); }
      const seed = createSeedStore();
      flushStoreNow(seed);
      return seed;
    }

    function saveStore(target = store) {
      if (target !== store) { flushStoreNow(target); return; }
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { saveTimer = null; flushStoreNow(store); }, 60);
    }

    window.addEventListener('pagehide', () => {
      if (saveTimer) { clearTimeout(saveTimer); flushStoreNow(store); }
    });

    function scheduleRender() {
      if (rafRenderPending) return;
      rafRenderPending = true;
      requestAnimationFrame(() => {
        rafRenderPending = false;
        if (typeof commitRender === 'function') commitRender();
      });
    }

    function esc(val) {
      if (val === null || val === undefined) return '';
      return String(val).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function relTime(ts) {
      const s = Math.max(2, Math.floor((Date.now() - (ts || Date.now())) / 1000));
      if (s < 60) return 'Just now';
      const m = Math.floor(s / 60);
      if (m < 60) return m + 'm ago';
      const h = Math.floor(m / 60);
      if (h < 24) return h + 'h ago';
      return Math.floor(h / 24) + 'd ago';
    }

    function announceA11y(msg) {
      const el = document.getElementById('ariaLiveRegion');
      if (el) { el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 30); }
    }

    function showToast(title, sub, targetSheet) {
      const toast = document.getElementById('liveToast');
      const tEl = document.getElementById('liveToastTitle');
      const sEl = document.getElementById('liveToastSub');
      const btn = document.getElementById('liveToastBtn');
      if (!toast) return;
      tEl.textContent = title;
      sEl.textContent = sub || 'Synced to Campus One store';
      btn.onclick = () => {
        toast.classList.remove('visible');
        if (targetSheet) openSheet(targetSheet);
        else { store.ui.role = 'student'; store.ui.tab = 'feed'; saveStore(); scheduleRender(); }
      };
      toast.classList.add('visible');
      announceA11y(title + '. ' + (sub || ''));
      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => toast.classList.remove('visible'), 3600);
    }

    function pushFeedCard({ bucket, badge, headline, detail, refType, refId, simulatedLabel, toastSub }) {
      const card = {
        id: 'fd-' + Date.now() + '-' + Math.floor(Math.random() * 999),
        bucket: bucket || 'Jobs',
        badge: badge || 'Campus Update',
        headline,
        detail: detail || '',
        simulatedLabel: simulatedLabel || '',
        refType: refType || 'notif',
        refId: refId || '',
        unread: true,
        ts: Date.now()
      };
      store.feed.unshift(card);
      saveStore();
      showToast(headline, toastSub || badge, refType);
      scheduleRender();
    }

    function getVisibleFeed() {
      return store.feed.filter(item => {
        if (!store.permissions.whatsapp && item.bucket === 'WhatsApp') return false;
        if (!store.permissions.attendance && item.refType === 'attendance') return false;
        return true;
      });
    }

    function computeCourseMetrics() {
      const studyByCourse = {};
      store.studyTracker.sessions.forEach(s => {
        studyByCourse[s.courseCode] = (studyByCourse[s.courseCode] || 0) + Number(s.minutes || 0);
      });
      const courses = store.courses.map(c => {
        const pct = Math.round((c.attended / c.total) * 100);
        const state = pct >= 80 ? 'Safe' : (pct >= 75 ? 'Warning' : 'Danger');
        const classesNeeded75 = pct < 75 ? Math.max(1, Math.ceil((0.75 * c.total - c.attended) / 0.25)) : 0;
        const studyMins = studyByCourse[c.code] || 0;
        return { ...c, pct, state, classesNeeded75, studyMins };
      });
      const totAtt = courses.reduce((a, c) => a + c.attended, 0);
      const totCls = courses.reduce((a, c) => a + c.total, 0);
      const overallPct = Math.round((totAtt / Math.max(1, totCls)) * 100);
      const cgpa = (courses.reduce((a, c) => a + c.gradePoint, 0) / Math.max(1, courses.length)).toFixed(2);
      const sortedByGrade = [...courses].sort((a, b) => b.gradePoint - a.gradePoint);
      const strongest = sortedByGrade[0];
      const weakest = sortedByGrade[sortedByGrade.length - 1];

      const recs = [];
      courses.forEach(c => {
        if (c.pct < 75) {
          recs.push(`Attendance Priority: ${c.name} is at ${c.pct}% (below 75%). Attend the next ${c.classesNeeded75} consecutive lectures to restore safe standing.`);
        } else if (c.pct < 80) {
          recs.push(`Buffer Watch: ${c.name} is at ${c.pct}%. Avoid skipping the next session to keep your 75% buffer.`);
        }
        const delta = c.trend[c.trend.length - 1] - c.trend[0];
        if (delta < 0 && c.studyMins < 60) {
          recs.push(`Study Gap Detected: ${c.name} grade trend dipped (${c.trend[0]} → ${c.trend[c.trend.length - 1]}) with only ${c.studyMins}m logged self-study. Schedule two 45m problem blocks.`);
        }
      });
      const urgentExam = [...store.exams].sort((a, b) => a.daysLeft - b.daysLeft)[0];
      if (urgentExam) {
        const exStudy = studyByCourse[urgentExam.courseCode] || 0;
        recs.push(`Upcoming Exam (${urgentExam.daysLeft}d): ${urgentExam.title}, ${exStudy}m logged so far. Open "${urgentExam.prepUrlLabel}" today.`);
      }
      return { courses, overallPct, cgpa, strongest, weakest, recs };
    }
  