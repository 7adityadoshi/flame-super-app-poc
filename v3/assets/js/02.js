
    function buildLineSvg(values, labels, strokeHex, minY, maxY) {
      const w = 310, h = 92, padX = 24, padY = 16;
      const pts = values.map((v, idx) => {
        const x = padX + (idx / Math.max(1, values.length - 1)) * (w - padX * 2);
        const norm = (v - minY) / Math.max(0.1, (maxY - minY));
        const y = h - padY - Math.max(0, Math.min(1, norm)) * (h - padY * 2);
        return { x: Math.round(x), y: Math.round(y), v, label: labels[idx] || '' };
      });
      const poly = pts.map(p => `${p.x},${p.y}`).join(' ');
      return `
        <svg viewBox="0 0 ${w} ${h}" width="100%" height="92" role="img" aria-label="Performance trend chart" style="display:block;overflow:visible;">
          <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="rgba(28,25,23,0.12)" stroke-width="1"/>
          <polyline fill="none" stroke="${strokeHex}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />
          ${pts.map(p => `
            <circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#FFFDF8" stroke="${strokeHex}" stroke-width="2"/>
            <text x="${p.x}" y="${p.y - 7}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1C1917">${p.v}</text>
            <text x="${p.x}" y="${h - 2}" text-anchor="middle" font-size="9" fill="#57534E">${esc(p.label)}</text>
          `).join('')}
        </svg>`;
    }

    function renderAuthGate() {
      const gate = document.getElementById('authGate');
      if (store.auth.signedIn && !store.auth.consented) { store.auth.consented = true; store.auth.step = 'done'; }
      if (store.auth.signedIn && store.auth.consented && store.auth.step !== 'signin') {
        gate.hidden = true;
        return false;
      }
      gate.hidden = false;
      if (store.auth.step === 'signin') {
        gate.innerHTML = `
          <div class="stack-12" style="max-width:380px;margin:auto 0;">
            <div>
              <span class="pill cobalt">FLAME SSO</span>
              <h1 style="font-family:var(--font-serif);font-size:1.55rem;margin:10px 0 4px;">Sign in to Campus One</h1>
              <p class="card-caption">One tap, no typing, no password, no network request.</p>
            </div>
            <div class="ed-card form-stack">
              <button type="button" class="btn-primary bottle" data-action="sso-student">Continue as Aditya Doshi<br /><span style="font-weight:400;font-size:11px;opacity:0.85;">aditya.doshi@flame.edu.in • Student</span></button>
              <button type="button" class="btn-secondary" data-action="sso-admin">Continue as Admin (master panel demo)</button>
              <span class="demo-source-label">Local sign-in, no external network request or password stored. In this proof of concept any @flame.edu.in email opens the master admin panel, a demo of role-based access.</span>
            </div>
            <button type="button" class="btn-ghost" data-action="back-to-cover">&lsaquo; Back</button>
          </div>`;
      } else if (!store.auth.signedIn) {
        gate.innerHTML = `
          <div class="stack-12 cover-page" style="max-width:400px;margin:auto 0;text-align:center;">
            <div>
              <span class="pill cobalt">FLAME UNIVERSITY • PROTOTYPE</span>
              <h1 style="font-family:var(--font-serif);font-size:2.4rem;margin:16px 0 8px;">Campus One</h1>
              <p class="card-caption" style="font-size:1rem;">Push, not pull. Every parcel, cafe order, class, grade and club update arrives in one calm feed.</p>
            </div>
            <button type="button" class="btn-primary bottle" data-action="cover-signin" style="max-width:240px;margin:10px auto 0;">Sign in</button>
            <p class="demo-source-label" style="margin-top:26px;">Proof of concept made by Aditya Doshi: MBA PGB1</p>
          </div>`;
      } else {
        const p = store.permissions;
        gate.innerHTML = `
          <div class="stack-12" style="max-width:380px;margin:auto 0;">
            <div>
              <span class="pill bottle">Privacy</span>
              <h1 style="font-family:var(--font-serif);font-size:1.38rem;margin:8px 0 4px;">Your Data, Your Consent</h1>
              <p class="card-caption">Signed in as <strong>${esc(store.auth.email)}</strong> (${esc(store.auth.studentLabel)}). Choose which campus feeds Campus One may process. Revoke anytime in Profile &gt; Privacy settings.</p>
            </div>
            <div class="ed-card">
              ${renderConsentToggleRow('attendance', 'Attendance & Schedule Sync', 'Purpose: Low-attendance alerts & daily 8 AM class summary.', p.attendance)}
              ${renderConsentToggleRow('grades', 'Grades & Performance Analytics', 'Purpose: CGPA chart & study-gap recommendations.', p.grades)}
              ${renderConsentToggleRow('whatsapp', 'Official WhatsApp Aggregation', 'Purpose: Mirror official FLAME announcement groups.', p.whatsapp)}
              ${renderConsentToggleRow('location', 'Campus Location & Cab Pool', 'Purpose: Gate parcel desk cues & airport cab pooling.', p.location)}
            </div>
            <div class="ed-card">
              <label for="mobileConnector" style="font-size:12.5px;font-weight:700;display:block;">Mobile number for WhatsApp reminders</label>
              <span style="font-size:11px;color:var(--ink-secondary);display:block;margin:2px 0 8px;">Production uses this for WhatsApp reminders. In this demo it is stored only on this device. Optional, you can skip it.</span>
              <input id="mobileConnector" name="mobile" type="tel" class="input" inputmode="tel" placeholder="98765 43210" value="${esc(store.auth.mobile || '')}" />
              <span class="field-err" id="errMobile" role="alert">Enter a valid mobile number, or leave it empty to skip.</span>
            </div>
            <button type="button" class="btn-primary bottle" data-action="complete-consent">Agree &amp; Enter Campus One</button>
            <button type="button" class="btn-ghost" data-action="back-to-signin">Back to sign-in options</button>
          </div>`;
      }
      return true;
    }

    function renderConsentToggleRow(key, title, purpose, checked) {
      const id = 'perm_' + key + '_' + Math.floor(Math.random() * 9999);
      return `
        <div class="toggle-row">
          <div style="min-width:0;">
            <label for="${id}" style="font-size:12.5px;font-weight:700;display:block;cursor:pointer;">${esc(title)}</label>
            <span style="font-size:11px;color:var(--ink-secondary);display:block;">${esc(purpose)}</span>
          </div>
          <label class="switch-wrap" for="${id}">
            <input id="${id}" type="checkbox" data-perm-toggle="${esc(key)}" ${checked ? 'checked' : ''} />
            <span class="switch-track"><span class="switch-thumb"></span></span>
          </label>
        </div>`;
    }

    function commitRender() {
      const locked = renderAuthGate();
      const visFeed = getVisibleFeed();
      const unreadCount = visFeed.filter(f => f.unread).length;

      // Header role states & bell badge
      const isStudent = store.ui.role === 'student';
      const bStu = document.getElementById('btnRoleStudent');
      const bHnd = document.getElementById('btnRoleAdmin');
      bStu.classList.toggle('active', isStudent);
      bStu.setAttribute('aria-pressed', String(isStudent));
      bHnd.classList.toggle('active', !isStudent);
      bHnd.setAttribute('aria-pressed', String(!isStudent));

      const badge = document.getElementById('bellCountBadge');
      badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
      badge.classList.toggle('is-zero', unreadCount === 0);

      const feedDot = document.getElementById('feedTabDot');
      if (feedDot) feedDot.hidden = unreadCount === 0;

      const bottomNav = document.getElementById('studentBottomNav');
      bottomNav.style.display = isStudent ? 'grid' : 'none';
      bottomNav.querySelectorAll('.nav-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === store.ui.tab);
      });

      if (locked) return;

      const main = document.getElementById('mainViewport');
      if (!isStudent) {
        main.innerHTML = renderAdminConsole();
      } else {
        if (store.ui.screen) main.innerHTML = renderModuleScreen();
        else if (store.ui.tab === 'home') main.innerHTML = renderStudentHome();
        else if (store.ui.tab === 'feed') main.innerHTML = renderStudentFeed();
        else if (store.ui.tab === 'services') main.innerHTML = renderStudentServices();
        else if (store.ui.tab === 'gyaan') main.innerHTML = renderStudentGyaan();
        else if (store.ui.tab === 'profile') main.innerHTML = renderStudentProfile();
      }

      if (activeSheetDescriptor) refreshActiveSheet();
    }

    /* ------------------------------------------------------------------------
       STUDENT HOME, STRICTLY DECLUTTERED (TAGLINE + AT MOST 3 NEUTRAL CARDS)
       Palette restraint: Bottle Green primary + Pale Mint secondary
       ------------------------------------------------------------------------ */
    function renderStudentHome() {
      const m = computeCourseMetrics();
      const attAllowed = store.permissions.attendance;
      const grdAllowed = store.permissions.grades;
      const pendingParcels = store.parcels.filter(p => p.status === 'Pending').length;
      const readyLaundry = store.laundry.filter(l => l.status === 'Ready for Pickup').length;
      const nextExam = [...store.exams].sort((a, b) => a.daysLeft - b.daysLeft)[0];
      const urgentBook = [...store.libraryBooks].sort((a, b) => a.dueInDays - b.dueInDays)[0];

      const hpSections = [
        { id: 'tagline', title: 'Quote and Ask Gyaan', html: `<div class="tagline-strip">
          <span class="tagline-quote">“Push, not pull. Everything comes to you.”</span>
          <button type="button" class="gyaan-quick-pill" data-action="switch-tab" data-tab="gyaan">Ask Gyaan AI</button>
        </div>` },
        { id: 'insights', title: 'Next Best Action and insights', html: `${window.InsightsModule ? InsightsModule.renderHomeCard() : ''}` },
        { id: 'allsvc', title: 'All Services search', html: `<button type="button" class="ed-card all-services-entry" data-action="switch-tab" data-tab="services">
          <span style="font-family:var(--font-serif);font-weight:600;font-size:1rem;color:var(--ink-primary);">All Services</span>
          <span style="font-size:11.5px;font-weight:700;color:var(--accent-cobalt);">Search every desk and portal &rsaquo;</span>
        </button>` },
        { id: 'today', title: 'Today at FLAME', html: `<div class="section-header">
          <h1 class="section-title">Today at FLAME</h1>
          <span class="section-kicker">${esc(store.auth.studentLabel)}</span>
        </div>

        <div class="stack-12">
          <!-- CARD 1: Attendance & Performance -->
          <article class="ed-card">
            <div class="status-line">
              <span>MyFLAME • Academic Pulse</span>
              <span class="pill bottle">${attAllowed ? m.overallPct + '% Attendance' : 'Consent Paused'}</span>
            </div>
            <div class="metric-hero accent-bottle-text">
              ${attAllowed ? `${m.overallPct}% Overall` : 'Attendance Hidden'}
              ${grdAllowed ? ` • ${m.cgpa} CGPA` : ''}
            </div>
            <p class="card-caption">
              ${attAllowed
                ? (m.courses.some(c => c.pct < 75)
                    ? `Action needed: ${esc(m.courses.find(c => c.pct < 75).name)} is below 75%.`
                    : 'All 4 enrolled courses are above safe attendance thresholds.')
                : 'Re-enable Attendance permission in Privacy settings to view live standing.'}
            </p>
            <div class="card-bottom-bar">
              <span class="demo-source-label" style="margin:0;">${DEMO_ACADEMIC_LABEL}</span>
              <button type="button" class="chev-btn" data-action="open-sheet" data-sheet="attendance" aria-label="Expand attendance details">&rsaquo;</button>
            </div>
          </article>

          <!-- CARD 2: Today's Schedule & Exams -->
          <article class="ed-card">
            <div class="status-line">
              <span>Moodle • Schedule &amp; Assessments</span>
              <span class="pill">${nextExam ? `Quiz in ${nextExam.daysLeft}d` : 'On Track'}</span>
            </div>
            <h2 class="card-headline">${attAllowed ? esc(store.courses[0].name + ', ' + store.courses[0].nextSlot) : 'Timetable paused via privacy settings'}</h2>
            <p class="card-caption">${nextExam ? `Next exam: ${esc(nextExam.title)} (${esc(nextExam.dateLabel)})` : 'No exams scheduled this week.'}</p>
            <div class="card-bottom-bar">
              <span class="demo-source-label" style="margin:0;">${DEMO_ACADEMIC_LABEL}</span>
              <button type="button" class="chev-btn" data-action="open-sheet" data-sheet="schedule" aria-label="Expand timetable details">&rsaquo;</button>
            </div>
          </article>

          <!-- CARD 3: Campus Desk & Library -->
          <article class="ed-card">
            <div class="status-line">
              <span>Campus Desks &amp; Library</span>
              <span class="pill bottle">${pendingParcels + readyLaundry} Ready</span>
            </div>
            <h2 class="card-headline">${pendingParcels} Parcel${pendingParcels === 1 ? '' : 's'} (OTP) • ${readyLaundry} Laundry Ready</h2>
            <p class="card-caption">Library due soonest: ${urgentBook ? `${esc(urgentBook.title)} in ${urgentBook.dueInDays} days` : 'No books due'} • ${store.bookings.length} active facility slot.</p>
            <div class="card-bottom-bar">
              <button type="button" class="btn-ghost" data-action="open-sheet" data-sheet="parcels">Parcel OTP</button>
              <button type="button" class="chev-btn" data-action="open-sheet" data-sheet="library" aria-label="Expand library details">&rsaquo;</button>
            </div>
          </article>
        </div>` }
      ];
      if (window.HomePrefs) { try { return HomePrefs.arrange(hpSections); } catch (e) {} }
      return hpSections.map(s => s.html).join('\n');
    }

    /* ------------------------------------------------------------------------
       STUDENT FEED, PAGINATED (4 AT A TIME) + CHERRY RED UNREAD ACCENT
       ------------------------------------------------------------------------ */
    function renderStudentFeed() {
      const filters = ['All', 'Jobs', 'WhatsApp', 'Campus', 'Academics'];
      const activeF = normalizeFilterName(store.ui.feedFilter);
      const vis = getVisibleFeed().filter(item => bucketMatchesFilter(item.bucket, activeF));
      const unreadTotal = getVisibleFeed().filter(f => f.unread).length;
      const limit = store.ui.feedLimit || 4;
      const slice = vis.slice(0, limit);
      const remaining = Math.max(0, vis.length - slice.length);

      return `
        <div class="section-header">
          <div>
            <h1 class="section-title">Campus Push Feed</h1>
            <span class="section-kicker">${unreadTotal} unread • Reverse chronological</span>
          </div>
          ${unreadTotal > 0 ? `<button type="button" class="btn-ghost" data-action="mark-all-read">Mark all read</button>` : ''}
        </div>

        <div class="chip-strip" role="tablist" aria-label="Filter push feed">
          ${filters.map(f => `
            <button type="button" role="tab" aria-selected="${activeF === f}" class="chip-btn feed-chip ${activeF === f ? 'active' : ''}" data-action="set-feed-filter" data-filter="${esc(f)}">${esc(f)}</button>
          `).join('')}
        </div>

        ${!store.permissions.whatsapp && activeF === 'WhatsApp' ? `
          <div class="ed-card blush">
            <h2 class="card-headline">WhatsApp Aggregation Paused</h2>
            <p class="card-caption">You revoked WhatsApp permission in your privacy settings.</p>
            <div class="card-bottom-bar">
              <button type="button" class="know-more-btn cherry" data-action="open-sheet" data-sheet="privacy">Manage Privacy</button>
            </div>
          </div>` : ''}

        <div class="stack-12">
          ${slice.length === 0 ? `
            <div class="ed-card">
              <h2 class="card-headline">All caught up in ${esc(activeF)}</h2>
              <p class="card-caption">Switch to Admin in the header to post a parcel, WhatsApp notice, or meeting and watch it arrive live.</p>
            </div>
          ` : slice.map(item => `
            <article class="ed-card ${item.unread ? 'unread-card' : ''}">
              <div class="status-line">
                <span style="display:inline-flex;align-items:center;gap:6px;">
                  ${item.unread ? '<span class="unread-pip" aria-label="Unread"></span>' : ''}
                  <span>${esc(item.badge)}</span>
                </span>
                <span>${relTime(item.ts)}</span>
              </div>
              <h2 class="card-headline">${esc(item.headline)}</h2>
              ${item.simulatedLabel ? `<span class="demo-source-label">${esc(item.simulatedLabel)}</span>` : ''}
              <div class="card-bottom-bar">
                <span class="card-caption" style="font-size:11.5px;">${esc(item.bucket)}</span>
                <button type="button" class="chev-btn ${item.unread ? 'cherry' : ''}" data-action="open-feed-item" data-feed-id="${esc(item.id)}" aria-label="Open feed item">&rsaquo;</button>
              </div>
            </article>
          `).join('')}

          ${remaining > 0 ? `
            <button type="button" class="btn-secondary" data-action="show-more-feed">Show older (${remaining} more)</button>
          ` : ''}
        </div>`;
    }

    /* ------------------------------------------------------------------------
       STUDENT SERVICES DIRECTORY, ALL 14 END-TO-END MODULES IN CLEAN 2-COL GRID
       ------------------------------------------------------------------------ */
    function renderStudentServices() {
      const pendingPrc = store.parcels.filter(p => p.status === 'Pending').length;
      const openAlt = store.alterations.filter(a => a.status !== 'Picked Up').length;
      const readyLnd = store.laundry.filter(l => l.status === 'Ready for Pickup').length;
      const openTkt = store.tickets.filter(t => t.status !== 'Resolved').length;
      const studyTot = store.studyTracker.sessions.reduce((a, s) => a + Number(s.minutes || 0), 0);

      const tilesAll = [
        { sheet: 'parcels', title: 'Parcel Desk', stat: `${pendingPrc} waiting • OTP` },
        { sheet: 'alterations', title: 'Tailor & Alterations', stat: `${openAlt} active job` },
        { sheet: 'laundry', title: 'Laundry Counter', stat: readyLnd ? 'BAG-104 Ready' : 'All collected' },
        { sheet: 'tickets', title: 'Assist Tickets', stat: `${openTkt} open` },
        { sheet: 'warden', title: 'Warden & Passes', stat: `${store.wardenMeetings.length} meetings` },
        { sheet: 'whatsapp', title: 'WhatsApp Groups', stat: store.permissions.whatsapp ? `${store.whatsappPosts.length} official posts` : 'Paused' },
        { sheet: 'performance', title: 'Performance Charts', stat: store.permissions.grades ? 'CGPA & AI Advice' : 'Paused' },
        { sheet: 'clubs', title: 'Campus Clubs', stat: `${store.clubs.filter(c => c.joined).length} joined` },
        { sheet: 'study', title: 'Self-Study Tracker', stat: `${studyTot}m • ${store.studyTracker.streakDays}d streak` },
        { sheet: 'mess', title: 'Mess Menu Today', stat: '4 meals listed' },
        { sheet: 'cabpool', title: 'Airport Cab Pool', stat: store.permissions.location ? `${store.cabPools.length} rides` : 'Location Paused' },
        { sheet: 'lostfound', title: 'Lost & Found', stat: `${store.lostFound.filter(l => !l.claimed).length} active` },
        { sheet: 'marketplace', title: 'Marketplace', stat: `${store.marketplace.length} listings` },
        { sheet: 'calendar', title: 'Event Calendar', stat: 'Exams & Townhalls' },
        { sheet: 'wellness', title: 'Wellness Corner', stat: 'Box Breath & Mood' },
        { sheet: 'reminders', title: 'Reminder Engine', stat: '5 automated rules' }
      ];

      const portalTilesAll = [
        { mod: 'cafe', screen: 'list', title: 'Campus Cafes', stat: 'Order ahead • 9 cafes' },
        { mod: 'wallet', screen: 'home', title: 'Campus Wallet', stat: 'Balance ₹' + (store.wallet ? store.wallet.balance : 0) },
        { mod: 'myflame', screen: 'home', title: 'MyFLAME', stat: 'ERP, attendance & hostel' },
        { mod: 'moodle', screen: 'home', title: 'Moodle', stat: 'Courses, quizzes & grades' },
        { mod: 'insights', screen: 'home', title: 'Insights', stat: 'Load, attendance, grades & more' },
        { mod: 'labs', screen: 'home', title: 'Labs', stat: 'New campus tools' }
      ];

      const svcQ = (store.ui.serviceQuery || '').trim().toLowerCase();
      const svcMatch = (t) => !svcQ || t.title.toLowerCase().indexOf(svcQ) >= 0;
      const tiles = tilesAll.filter(svcMatch);
      const portalTiles = portalTilesAll.filter(svcMatch);

      return `
        <div class="section-header">
          <h1 class="section-title">Campus Services</h1>
          <span class="section-kicker">Tap any desk to act</span>
        </div>
        ${window.ServicesPrefs ? ServicesPrefs.toolbar(tilesAll, portalTilesAll) : ''}
        <input id="serviceSearch" class="input service-search" type="search" placeholder="Search all services and portals" value="${esc(store.ui.serviceQuery || '')}" data-service-search="1" aria-label="Search all services and portals" />
        ${window.ServicesPrefs ? ServicesPrefs.grid(tiles,'svc',t => `
            <button type="button" class="ed-card" style="text-align:left;cursor:pointer;min-height:84px;display:flex;flex-direction:column;justify-content:space-between;" data-action="open-sheet" data-sheet="${esc(t.sheet)}">
              <span style="font-family:var(--font-serif);font-weight:600;font-size:0.95rem;color:var(--ink-primary);">${esc(t.title)}</span>
              <span style="font-size:11.5px;font-weight:700;color:var(--accent-bottle);margin-top:6px;">${esc(t.stat)} →</span>
            </button>
          `) : ''}

        <div class="section-header" style="margin-top:18px;">
          <h2 class="section-title" style="font-size:1.15rem;">Campus Portals</h2>
          <span class="section-kicker">Cafes, wallet &amp; college systems</span>
        </div>
        ${window.ServicesPrefs ? ServicesPrefs.grid(portalTiles,'portal',t => `
            <button type="button" class="ed-card" style="text-align:left;cursor:pointer;min-height:84px;display:flex;flex-direction:column;justify-content:space-between;" data-action="app-screen" data-mod="${esc(t.mod)}" data-screen="${esc(t.screen)}">
              <span style="font-family:var(--font-serif);font-weight:600;font-size:0.95rem;color:var(--ink-primary);">${esc(t.title)}</span>
              <span style="font-size:11.5px;font-weight:700;color:var(--accent-bottle);margin-top:6px;">${esc(t.stat)} &rsaquo;</span>
            </button>
          `) : ''}
        ${tiles.length + portalTiles.length === 0 ? `
          <div class="ed-card">
            <h2 class="card-headline">No matches</h2>
            <p class="card-caption">No service or portal matches your search. Try a shorter word.</p>
          </div>` : ''}`;
    }

    /* ------------------------------------------------------------------------
       SIMULATED GYAAN AI, COBALT BLUE PRIMARY + POWDER BLUE SECONDARY
       ------------------------------------------------------------------------ */
    function renderStudentGyaan() {
      const prompts = [
        'What is my attendance?',
        'Show parcel OTP',
        'Mark laundry collected',
        'Remind me about the accounting quiz',
        'Mess menu today',
        'Americano ready after accounts lecture'
      ];
      return `
        <div class="section-header">
          <div>
            <h1 class="section-title">Gyaan Command Bar</h1>
            <span class="section-kicker">Answers campus KB &amp; mutates live app state</span>
          </div>
          <span class="pill cobalt">Gyaan AI</span>
        </div>

        <div class="chip-strip" aria-label="Suggested Gyaan commands">
          ${prompts.map(p => `
            <button type="button" class="chip-btn gyaan-chip" data-action="gyaan-chip" data-prompt="${esc(p)}">${esc(p)}</button>
          `).join('')}
        </div>

        <div class="gyaan-log" id="gyaanLog">
          ${store.gyaanHistory.slice(-8).map(m => `
            <div class="gyaan-bubble ${m.sender === 'user' ? 'user' : 'ai'}">${m.sender === 'user' ? esc(m.text) : m.text}</div>
          `).join('')}
        </div>

        ${window.GyaanModule ? GyaanModule.renderPendingCard() : ''}

        <form id="formGyaan" class="gyaan-composer" novalidate>
          <label for="gyaanInput" class="sr-only">Ask Gyaan AI</label>
          <input id="gyaanInput" name="query" type="text" placeholder="Ask or command Gyaan..." autocomplete="off" required />
          <button type="button" class="icon-action-btn" id="btnGyaanMic" data-action="gyaan-voice" aria-label="Voice to Text">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
          </button>
          <button type="submit" class="btn-primary cobalt" style="width:auto;padding:0 14px;">Send</button>
        </form>`;
    }

    /* ------------------------------------------------------------------------
       PROFILE, CONNECTED AI (GEMINI/CHATGPT/CLAUDE) & PRIVACY DASHBOARD
       ------------------------------------------------------------------------ */
    function renderStudentProfile() {
      const grantedCount = Object.values(store.permissions).filter(Boolean).length;
      const aiList = [
        { key: 'gemini', name: 'Gemini', desc: 'Course notes & schedule reasoning' },
        { key: 'chatgpt', name: 'ChatGPT', desc: 'Drafting & case study synthesis' },
        { key: 'claude', name: 'Claude', desc: 'Long-form reading summaries' }
      ];
      return `
        <div class="stack-12">
          <div class="ed-card">
            <div class="status-line">
              <span>FLAME Student Profile</span>
              <span class="pill bottle">SSO</span>
            </div>
            <h1 class="card-headline" style="font-size:1.15rem;">${esc(store.auth.studentLabel)}</h1>
            <p class="card-caption">${esc(store.auth.email || 'aditya.doshi@flame.edu.in')} • Hostel Block A</p>
          </div>

          <div class="ed-card">
            <div class="status-line" style="margin-bottom:6px;">
              <span style="font-family:var(--font-serif);font-size:1rem;font-weight:600;color:var(--ink-primary);">Connected AI</span>
              
            </div>
            <p class="card-caption" style="margin-bottom:8px;">Toggle assistant routing for Gyaan.</p>
            ${aiList.map(ai => {
              const id = 'ai_' + ai.key;
              return `
                <div class="toggle-row">
                  <div>
                    <label for="${id}" style="font-weight:700;font-size:13px;cursor:pointer;">${esc(ai.name)}</label>
                    <span class="demo-source-label" style="margin-top:1px;">${esc(ai.desc)}</span>
                  </div>
                  <label class="switch-wrap" for="${id}">
                    <input id="${id}" type="checkbox" data-ai-toggle="${esc(ai.key)}" ${store.connectedAI[ai.key] ? 'checked' : ''} />
                    <span class="switch-track"><span class="switch-thumb"></span></span>
                  </label>
                </div>`;
            }).join('')}
          </div>

          <div class="ed-card">
            <div class="status-line">
              <span>Privacy settings</span>
              <span class="pill bottle">${grantedCount}/4 Active</span>
            </div>
            <p class="card-caption" style="margin-top:4px;">Revoking any permission immediately hides or redacts that feed across Campus One.</p>
            <div class="card-bottom-bar">
              <button type="button" class="know-more-btn bottle" data-action="open-sheet" data-sheet="privacy">Manage Permissions</button>
              <button type="button" class="know-more-btn" data-action="open-sheet" data-sheet="reminders">Reminder Rules</button>
            </div>
          </div>

          <div class="ed-card">
            <div class="status-line"><span>About Campus One</span><span class="pill">Prototype</span></div>
            <p class="card-caption" style="margin-top:4px;">Campus One v3. Proof of concept designed and built by<strong style="margin-left:5px">Aditya Doshi</strong>, MBA PGB1, FLAME University. Every feed, balance and record in this build is sample data.</p>
          </div>

          <div class="grid-2">
            <button type="button" class="btn-secondary" data-tour-replay="1">Replay App Tour</button>
            <button type="button" class="btn-secondary" data-action="sign-out">Sign Out</button>
            <button type="button" class="btn-ghost" style="color:var(--accent-cherry);border-color:var(--border-blush);" data-action="reset-demo">Reset data</button>
          </div>
        </div>`;
    }

    /* ------------------------------------------------------------------------
       LIVE ADMIN CONSOLE, LIGHT PALE-MINT HEADER BAND & ALL 7 CAMPUS DESKS
       ------------------------------------------------------------------------ */
    function renderAdminConsole() {
      const tabs = [
        { id: 'parcels', label: 'Parcels' },
        { id: 'alterations', label: 'Alterations' },
        { id: 'laundry', label: 'Laundry' },
        { id: 'tickets', label: 'Assist' },
        { id: 'warden', label: 'Warden' },
        { id: 'whatsapp', label: 'WhatsApp' },
        { id: 'clubs', label: 'Clubs' }
      ];
      const cur = store.ui.adminTab || 'parcels';

      let body = '';
      if (cur === 'parcels') {
        const pending = store.parcels.filter(p => p.status === 'Pending').length;
        const collected = store.parcels.filter(p => p.status === 'Collected').length;
        body = `
          <div class="ed-card">
            <div class="status-line"><span>Gate Queue</span><span class="pill bottle">${pending} Pending • ${collected} Collected</span></div>
            <form id="formAdminParcel" class="form-stack" style="margin-top:10px;" novalidate>
              <div class="field">
                <label for="hpStudent">Recipient Placeholder</label>
                <select id="hpStudent" name="student" class="select"><option value="Aditya Doshi">Aditya Doshi</option><option value="Student 2">Student 2</option></select>
              </div>
              <div class="grid-2">
                <div class="field">
                  <label for="hpCourier">Courier</label>
                  <input id="hpCourier" name="courier" class="input" placeholder="Courier Service A" required />
                </div>
                <div class="field">
                  <label for="hpGate">Pickup Desk</label>
                  <select id="hpGate" name="gate" class="select">
                    <option>Main Gate Parcel Desk</option>
                    <option>Hostel Block A Desk</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label for="hpCollectBy">Collect-By Window</label>
                <input id="hpCollectBy" name="collectBy" class="input" placeholder="Today, 9:00 PM" required />
                <span class="field-err" id="errHpParcel" role="alert">Please enter both Courier and Collect-By time.</span>
              </div>
              <button type="submit" class="btn-primary bottle">Log Parcel &amp; Push OTP to Student</button>
            </form>
          </div>
          <div class="stack-12">
            ${store.parcels.map(p => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(p.student)} • OTP <strong>${esc(p.otp)}</strong></span><span class="pill ${p.status === 'Collected' ? 'bottle' : ''}">${esc(p.status)}</span></div>
                <div class="card-headline">${esc(p.courier)}, ${esc(p.gate)}</div>
                <div class="card-caption">Collect by ${esc(p.collectBy)}</div>
              </div>`).join('')}
          </div>`;
      } else if (cur === 'alterations') {
        body = `
          <div class="stack-12">
            ${store.alterations.map(a => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(a.student)} • Needed ${esc(a.neededBy)}</span><span class="pill bottle">${esc(a.status)}</span></div>
                <div class="card-headline">${esc(a.garment)}</div>
                <p class="card-caption">${esc(a.instructions)} ${a.price ? `• Quoted ₹${esc(a.price)}` : ''}</p>
                ${a.status === 'Submitted' ? `
                  <form class="form-stack" data-form="admin-alt-quote" data-alt-id="${esc(a.id)}" style="margin-top:10px;" novalidate>
                    <div class="field">
                      <label for="altPrice_${esc(a.id)}">Set Alteration Fee (₹) &amp; Mark Ready</label>
                      <input id="altPrice_${esc(a.id)}" name="price" type="number" min="20" class="input" placeholder="180" required />
                    </div>
                    <button type="submit" class="btn-primary bottle">Quote Price &amp; Notify Student</button>
                  </form>
                ` : ''}
              </div>`).join('')}
          </div>`;
      } else if (cur === 'laundry') {
        body = `
          <div class="ed-card">
            <form id="formAdminLaundry" class="form-stack" novalidate>
              <div class="grid-2">
                <div class="field"><label for="hlBag">Bag Number</label><input id="hlBag" name="bag" class="input" placeholder="BAG-109" required /></div>
                <div class="field"><label for="hlCount">Items Count</label><input id="hlCount" name="count" type="number" min="1" class="input" value="10" required /></div>
              </div>
              <span class="field-err" id="errHlBag" role="alert">Enter a valid bag number and item count.</span>
              <button type="submit" class="btn-primary bottle">Receive Laundry Bag &amp; Push Update</button>
            </form>
          </div>
          <div class="stack-12">
            ${store.laundry.map(l => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(l.student)} • ${l.itemsCount} items</span><span class="pill bottle">${esc(l.status)}</span></div>
                <div class="card-headline">${esc(l.bagNumber)}</div>
                <div class="card-bottom-bar">
                  ${l.status === 'Received' ? `<button type="button" class="know-more-btn bottle" data-action="laundry-step" data-id="${esc(l.id)}" data-next="Washing">Move to Washing</button>` : ''}
                  ${l.status === 'Washing' ? `<button type="button" class="know-more-btn bottle" data-action="laundry-step" data-id="${esc(l.id)}" data-next="Ready for Pickup">Mark Ready for Pickup</button>` : ''}
                  ${l.status === 'Ready for Pickup' ? `<span class="card-caption">Awaiting student pickup confirmation</span>` : ''}
                  ${l.status === 'Collected' ? `<span class="card-caption">Completed</span>` : ''}
                </div>
              </div>`).join('')}
          </div>`;
      } else if (cur === 'tickets') {
        body = `
          <div class="stack-12">
            ${store.tickets.map(t => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(t.category)} • ${esc(t.location)}</span><span class="pill bottle">${esc(t.status)}</span></div>
                <div class="card-headline">${esc(t.issue)}</div>
                ${t.status !== 'Resolved' ? `
                  <form data-form="admin-ticket-resolve" data-tkt-id="${esc(t.id)}" class="form-stack" style="margin-top:10px;" novalidate>
                    <div class="field">
                      <label for="tktNote_${esc(t.id)}">Admin A Resolution Note</label>
                      <input id="tktNote_${esc(t.id)}" name="note" class="input" placeholder="Replaced AP switch & verified signal" required />
                    </div>
                    <button type="submit" class="btn-primary bottle">Resolve Ticket &amp; Push Alert</button>
                  </form>
                ` : `<p class="card-caption">Resolution: ${esc(t.resolutionNote)}</p>`}
              </div>`).join('')}
          </div>`;
      } else if (cur === 'warden') {
        body = `
          <div class="ed-card">
            <h2 class="card-headline">Schedule Hostel Meeting (Warden A)</h2>
            <form id="formAdminWarden" class="form-stack" style="margin-top:8px;" novalidate>
              <div class="field"><label for="hwTitle">Meeting Title</label><input id="hwTitle" name="title" class="input" placeholder="Hostel Block A Quiet-Hours Check-in" required /></div>
              <div class="grid-2">
                <div class="field"><label for="hwTime">Time</label><input id="hwTime" name="time" class="input" placeholder="Thu, 7:00 PM" required /></div>
                <div class="field"><label for="hwVenue">Venue</label><input id="hwVenue" name="venue" class="input" placeholder="Block A Common Room" required /></div>
              </div>
              <div class="field"><label for="hwAgenda">Agenda</label><input id="hwAgenda" name="agenda" class="input" placeholder="Exam curfews & facility timings" required /></div>
              <span class="field-err" id="errHwForm" role="alert">Complete all meeting fields before publishing.</span>
              <button type="submit" class="btn-primary bottle">Schedule &amp; Notify Residents</button>
            </form>
          </div>
          <div class="stack-12">
            ${store.wardenRequests.map(r => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(r.student)} • ${esc(r.date)}</span><span class="pill bottle">${esc(r.status)}</span></div>
                <div class="card-headline">${esc(r.type)}</div>
                <p class="card-caption">${esc(r.reason)}</p>
                ${r.status === 'Pending' ? `
                  <div class="card-bottom-bar">
                    <button type="button" class="know-more-btn bottle" data-action="warden-req-status" data-id="${esc(r.id)}" data-status="Approved">Approve Pass</button>
                    <button type="button" class="know-more-btn" data-action="warden-req-status" data-id="${esc(r.id)}" data-status="Declined">Decline</button>
                  </div>` : ''}
              </div>`).join('')}
          </div>`;
      } else if (cur === 'whatsapp') {
        body = `
          <div class="ed-card">
            <span class="pill">${DEMO_WA_LABEL}</span>
            <h2 class="card-headline" style="margin-top:6px;">Broadcast Official WhatsApp Notice</h2>
            <form id="formAdminWA" class="form-stack" style="margin-top:8px;" novalidate>
              <div class="grid-2">
                <div class="field">
                  <label for="hwaGroup">Official Group</label>
                  <select id="hwaGroup" name="group" class="select"><option>Official Group 1</option><option>Hostel Group A</option></select>
                </div>
                <div class="field">
                  <label for="hwaCat">Category</label>
                  <select id="hwaCat" name="category" class="select"><option>Academics</option><option>Hostel</option><option>Placements</option><option>Events</option></select>
                </div>
              </div>
              <div class="field">
                <label for="hwaMsg">Announcement Message</label>
                <textarea id="hwaMsg" name="message" class="textarea" placeholder="Write official notice to mirror into student feeds..." required></textarea>
                <span class="field-err" id="errHwaMsg" role="alert">Enter an announcement message (min 6 characters).</span>
              </div>
              <button type="submit" class="btn-primary bottle">Post to Feed</button>
            </form>
          </div>`;
      } else if (cur === 'clubs') {
        body = `
          <div class="ed-card">
            <h2 class="card-headline">Club Admin Update</h2>
            <form id="formAdminClub" class="form-stack" style="margin-top:8px;" novalidate>
              <div class="field">
                <label for="hclName">Select Club</label>
                <select id="hclName" name="clubId" class="select">
                  ${store.clubs.map(c => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(c.focus)})</option>`).join('')}
                </select>
              </div>
              <div class="field"><label for="hclEvent">Upcoming Event Slot</label><input id="hclEvent" name="event" class="input" placeholder="Open Case Workshop • Fri 6:00 PM" required /></div>
              <div class="field"><label for="hclAnn">Announcement</label><input id="hclAnn" name="announcement" class="input" placeholder="Room & registration details for members" required /></div>
              <span class="field-err" id="errHclForm" role="alert">Provide both the event slot and announcement text.</span>
              <button type="submit" class="btn-primary bottle">Publish Club Push Card</button>
            </form>
          </div>`;
      }

      return `
        <div class="stack-12">
          <!-- Light Pale-Mint Admin Banner (Strictly light scheme, never dark) -->
          <div class="ed-card mint">
            <div class="status-line">
              <span style="color:var(--accent-bottle);font-weight:800;letter-spacing:0.04em;">LIVE ADMIN CONSOLE • ADMIN A / WARDEN A</span>
              <span class="pill bottle">Shared Store</span>
            </div>
            <p class="card-caption" style="color:var(--accent-bottle);margin-top:4px;">Every update posted here pushes an instant notification card to Aditya Doshi. Master panel: demo of role-based access, any @flame.edu.in email signs in during this proof of concept.</p>
          </div>

          <div class="chip-strip" role="tablist" aria-label="Admin Desk Selector">
            ${tabs.map(t => `
              <button type="button" role="tab" aria-selected="${cur === t.id}" class="chip-btn ${cur === t.id ? 'active' : ''}" data-action="set-admin-tab" data-atab="${esc(t.id)}">${esc(t.label)}</button>
            `).join('')}
          </div>

          ${body}
          ${renderAdminModuleSections()}
        </div>`;
    }

    /* ------------------------------------------------------------------------
       BOTTOM SHEET CONTROLLER & ALL MODULE SHEET VIEWS
       ------------------------------------------------------------------------ */
    function openSheet(type, extraId) {
      lastFocusedTrigger = document.activeElement;
      activeSheetDescriptor = { type, extraId: extraId || null };
      const bd = document.getElementById('sheetBackdrop');
      bd.hidden = false;
      refreshActiveSheet();
      requestAnimationFrame(() => {
        bd.classList.add('open');
        const closeBtn = bd.querySelector('.sheet-close-btn');
        if (closeBtn) closeBtn.focus();
      });
    }

    function closeSheet() {
      const bd = document.getElementById('sheetBackdrop');
      bd.classList.remove('open');
      activeSheetDescriptor = null;
      if (breathInterval) { clearInterval(breathInterval); breathInterval = null; breathState.running = false; }
      setTimeout(() => {
        bd.hidden = true;
        if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') lastFocusedTrigger.focus();
      }, 170);
    }

    function refreshActiveSheet() {
      if (!activeSheetDescriptor) return;
      const { type, extraId } = activeSheetDescriptor;
      const titleEl = document.getElementById('sheetTitle');
      const bodyEl = document.getElementById('sheetBody');

      if (window.CafeModule && CafeModule.handlesSheet(type)) { titleEl.textContent = CafeModule.sheetTitle(type); bodyEl.innerHTML = CafeModule.sheetBody(type, extraId); return; }
      if (window.WalletModule && WalletModule.handlesSheet(type)) { titleEl.textContent = WalletModule.sheetTitle(type); bodyEl.innerHTML = WalletModule.sheetBody(type, extraId); return; }
      if (window.MyflameModule && MyflameModule.handlesSheet(type)) { titleEl.textContent = MyflameModule.sheetTitle(type); bodyEl.innerHTML = MyflameModule.sheetBody(type, extraId); return; }
      if (window.MoodleModule && MoodleModule.handlesSheet(type)) { titleEl.textContent = MoodleModule.sheetTitle(type); bodyEl.innerHTML = MoodleModule.sheetBody(type, extraId); return; }

      if (type === 'notif') {
        titleEl.textContent = 'Notification Center';
        const vis = getVisibleFeed();
        bodyEl.innerHTML = `
          <div class="stack-12">
            <div class="card-bottom-bar" style="margin-top:0;">
              <button type="button" class="btn-secondary" data-action="mark-all-read">Mark All Read</button>
              <button type="button" class="know-more-btn bottle" data-action="open-sheet" data-sheet="reminders">Reminder Settings</button>
            </div>
            ${vis.slice(0, 12).map(f => `
              <div class="ed-card ${f.unread ? 'unread-card' : ''}">
                <div class="status-line"><span>${esc(f.badge)}</span><span>${relTime(f.ts)}</span></div>
                <div class="card-headline">${esc(f.headline)}</div>
                <p class="card-caption">${esc(f.detail)}</p>
              </div>`).join('')}
          </div>`;
      } else if (type === 'feedDetail') {
        const item = store.feed.find(f => f.id === extraId);
        titleEl.textContent = item ? item.badge : 'Push Detail';
        if (!item) { bodyEl.innerHTML = `<p class="card-caption">Item no longer available.</p>`; return; }
        bodyEl.innerHTML = `
          <div class="stack-12">
            <div class="ed-card">
              <div class="status-line"><span>${esc(item.bucket)}</span><span>${relTime(item.ts)}</span></div>
              <h3 class="card-headline" style="font-size:1.1rem;">${esc(item.headline)}</h3>
              <p class="card-caption" style="margin-top:6px;">${esc(item.detail)}</p>
              ${item.simulatedLabel ? `<span class="demo-source-label">${esc(item.simulatedLabel)}</span>` : ''}
            </div>
            ${item.refType && item.refType !== 'notif' ? `<button type="button" class="btn-primary bottle" data-action="open-sheet" data-sheet="${esc(item.refType)}">Open ${esc(item.badge)} Workspace</button>` : ''}
          </div>`;
      } else if (type === 'attendance' || type === 'performance') {
        titleEl.textContent = 'Attendance & Performance';
        const m = computeCourseMetrics();
        bodyEl.innerHTML = `
          <div class="stack-12">
            <span class="demo-source-label" style="margin:0;">${DEMO_ACADEMIC_LABEL}</span>
            ${!store.permissions.attendance ? `<div class="ed-card blush"><p class="card-caption">Attendance data redacted under privacy settings.</p></div>` :
              m.courses.map(c => `
                <div class="ed-card">
                  <div class="status-line"><span>${esc(c.name)}</span><span class="pill ${c.pct < 75 ? 'cherry' : 'bottle'}">${c.pct}% • ${esc(c.state)}</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${c.pct}%;background:${c.pct < 75 ? 'var(--accent-cherry)' : 'var(--accent-bottle)'};"></div></div>
                  <p class="card-caption" style="margin-top:6px;">${c.attended}/${c.total} classes • ${c.studyMins}m logged study ${c.classesNeeded75 ? `• Need ${c.classesNeeded75} classes for 75%` : ''}</p>
                </div>`).join('')}

            ${store.permissions.grades ? `
              <div class="ed-card">
                <div class="status-line"><span>CGPA Trajectory</span><span class="pill bottle">${m.cgpa} Current</span></div>
                ${buildLineSvg(store.performanceHistory.cgpaSeries, store.performanceHistory.termLabels, '#165B49', 7.0, 9.5)}
                <p class="card-caption" style="margin-top:6px;">Strongest: <strong>${esc(m.strongest.name)} (${m.strongest.letter})</strong> • Needs Focus: <strong>${esc(m.weakest.name)} (${m.weakest.letter})</strong></p>
              </div>
              <div class="ed-card">
                <div class="status-line"><span>Weekly Attendance (%)</span><span class="pill">${m.overallPct}% Avg</span></div>
                ${buildLineSvg(store.performanceHistory.attendanceSeries, store.performanceHistory.weekLabels, '#1D4ED8', 65, 95)}
              </div>
              <div class="ed-card mint">
                <h3 class="card-headline">Computed Subject Recommendations</h3>
                <ul style="padding-left:16px;margin-top:6px;font-size:12.5px;color:var(--ink-primary);display:flex;flex-direction:column;gap:6px;">
                  ${m.recs.map(r => `<li>${esc(r)}</li>`).join('')}
                </ul>
              </div>
            ` : `<div class="ed-card blush"><p class="card-caption">Grades &amp; CGPA charts paused via privacy settings.</p></div>`}
          </div>`;
      } else if (type === 'schedule') {
        titleEl.textContent = 'Schedule & Exam Countdowns';
        const view = store.ui.scheduleView || 'today';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <span class="demo-source-label" style="margin:0;">${DEMO_ACADEMIC_LABEL}</span>
            <div class="chip-strip" style="padding-bottom:4px;">
              <button type="button" class="chip-btn ${view === 'today' ? 'active' : ''}" data-action="set-schedule-view" data-view="today">Today</button>
              <button type="button" class="chip-btn ${view === 'week' ? 'active' : ''}" data-action="set-schedule-view" data-view="week">Full Week</button>
            </div>
            ${view === 'today' ? store.courses.map(c => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(c.code)}</span><span>${esc(c.letter)}</span></div>
                <div class="card-headline">${esc(c.name)}</div>
                <p class="card-caption">${esc(c.nextSlot)}</p>
              </div>`).join('') : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => `
              <div class="ed-card">
                <div class="status-line"><strong>${day}</strong></div>
                <p class="card-caption" style="margin-top:4px;">
                  ${store.courses.filter(c => c.daySlots[day]).map(c => `${esc(c.code)}: ${esc(c.daySlots[day])}`).join(' • ') || 'Self-study day'}
                </p>
              </div>`).join('')}

            <h3 class="section-title" style="margin-top:4px;">Exam Countdowns</h3>
            ${store.exams.map(ex => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(ex.courseCode)}</span><span class="pill cherry">In ${ex.daysLeft} days</span></div>
                <div class="card-headline">${esc(ex.title)}</div>
                <p class="card-caption">${esc(ex.dateLabel)} • Prep: ${esc(ex.prepUrlLabel)}</p>
              </div>`).join('')}
          </div>`;
      } else if (type === 'library') {
        titleEl.textContent = 'Library & Facility Bookings';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <span class="demo-source-label" style="margin:0;">${DEMO_ACADEMIC_LABEL}</span>
            ${store.libraryBooks.map(b => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(b.course)}</span><span class="pill bottle">Due in ${b.dueInDays}d</span></div>
                <div class="card-headline">${esc(b.title)}</div>
                <div class="card-bottom-bar">
                  <span class="card-caption">Renewed ${b.renewedCount}x</span>
                  <button type="button" class="know-more-btn bottle" data-action="renew-book" data-id="${esc(b.id)}">+7d Renew</button>
                </div>
              </div>`).join('')}

            <div class="ed-card">
              <h3 class="card-headline">Book a Campus Facility Slot</h3>
              <form id="formBooking" class="form-stack" style="margin-top:8px;" novalidate>
                <div class="field">
                  <label for="bkFac">Facility</label>
                  <select id="bkFac" name="facility" class="select">
                    <option>Library Study Pod A</option>
                    <option>Bloomberg Finance Terminal 2</option>
                    <option>Sports Complex Badminton Court 1</option>
                  </select>
                </div>
                <div class="grid-2">
                  <div class="field"><label for="bkSlot">Time Slot</label><input id="bkSlot" name="slot" class="input" placeholder="Tomorrow, 5–7 PM" required /></div>
                  <div class="field"><label for="bkPurp">Purpose</label><input id="bkPurp" name="purpose" class="input" placeholder="Group Revision" required /></div>
                </div>
                <span class="field-err" id="errBkForm" role="alert">Enter a time slot and purpose.</span>
                <button type="submit" class="btn-primary bottle">Confirm Slot Booking</button>
              </form>
            </div>
            ${store.bookings.map(bk => `
              <div class="ed-card sand">
                <div class="status-line"><span>${esc(bk.date)} • ${esc(bk.slot)}</span><span class="pill bottle">Booked</span></div>
                <div class="card-headline">${esc(bk.facility)}, ${esc(bk.purpose)}</div>
              </div>`).join('')}
          </div>`;
      } else if (type === 'parcels') {
        titleEl.textContent = 'Parcel Desk (OTP Pickup)';
        bodyEl.innerHTML = `
          <div class="stack-12">
            ${store.parcels.map(p => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(p.gate)}</span><span class="pill ${p.status === 'Collected' ? 'bottle' : 'cherry'}">${esc(p.status)}</span></div>
                <div class="card-headline">${esc(p.courier)} (${esc(p.note || 'Parcel')})</div>
                <p class="card-caption">Collect by ${esc(p.collectBy)} • Pickup OTP: <strong style="color:var(--accent-bottle);font-size:14px;">${esc(p.otp)}</strong></p>
                ${p.status === 'Pending' ? `
                  <div class="card-bottom-bar">
                    <button type="button" class="btn-primary bottle" data-action="collect-parcel" data-id="${esc(p.id)}">Verify OTP ${esc(p.otp)} &amp; Mark Collected</button>
                  </div>` : ''}
              </div>`).join('')}
          </div>`;
      } else if (type === 'alterations') {
        titleEl.textContent = 'Tailor & Alterations';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <form id="formStudentAlt" class="ed-card form-stack" novalidate>
              <h3 class="card-headline">New Alteration Request</h3>
              <div class="field"><label for="saGarment">Garment</label><input id="saGarment" name="garment" class="input" placeholder="Kurta / Formal Trousers" required /></div>
              <div class="field"><label for="saInst">Tailoring Instructions</label><input id="saInst" name="instructions" class="input" placeholder="Hem length by 1.5 inches" required /></div>
              <div class="field"><label for="saDate">Needed-By Date</label><input id="saDate" name="neededBy" class="input" placeholder="Friday, 4:00 PM" required /></div>
              <span class="field-err" id="errSaForm" role="alert">Fill in garment, instructions, and needed-by date.</span>
              <button type="submit" class="btn-primary bottle">Submit to Tailor Queue</button>
            </form>
            ${store.alterations.map(a => `
              <div class="ed-card">
                <div class="status-line"><span>Needed ${esc(a.neededBy)}</span><span class="pill bottle">${esc(a.status)}</span></div>
                <div class="card-headline">${esc(a.garment)} ${a.price ? `• ₹${esc(a.price)}` : ''}</div>
                <p class="card-caption">${esc(a.instructions)}</p>
                ${a.status === 'Ready for Pickup' ? `
                  <div class="card-bottom-bar"><button type="button" class="btn-primary bottle" data-action="pickup-alteration" data-id="${esc(a.id)}">Confirm Garment Pickup</button></div>
                ` : ''}
              </div>`).join('')}
          </div>`;
      } else if (type === 'laundry') {
        titleEl.textContent = 'Hostel Laundry Counter';
        bodyEl.innerHTML = `
          <div class="stack-12">
            ${store.laundry.map(l => `
              <div class="ed-card">
                <div class="status-line"><span>${l.itemsCount} garments</span><span class="pill bottle">${esc(l.status)}</span></div>
                <div class="card-headline">${esc(l.bagNumber)}</div>
                <p class="card-caption">${esc(l.notes || 'Standard wash & fold')}</p>
                ${l.status === 'Ready for Pickup' ? `
                  <div class="card-bottom-bar"><button type="button" class="btn-primary bottle" data-action="collect-laundry" data-id="${esc(l.id)}">Mark Laundry Collected</button></div>
                ` : ''}
              </div>`).join('')}
          </div>`;
      } else if (type === 'tickets') {
        titleEl.textContent = 'FLAME Assist Tickets';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <span class="demo-source-label" style="margin:0;">${DEMO_ACADEMIC_LABEL}</span>
            <form id="formStudentTicket" class="ed-card form-stack" novalidate>
              <h3 class="card-headline">Raise New Assist Ticket</h3>
              <div class="grid-2">
                <div class="field"><label for="stCat">Category</label><select id="stCat" name="category" class="select"><option>Wi-Fi &amp; IT</option><option>Hostel Maintenance</option><option>Academic Records</option></select></div>
                <div class="field"><label for="stLoc">Location</label><input id="stLoc" name="location" class="input" placeholder="Block A, Room 204" required /></div>
              </div>
              <div class="field"><label for="stIssue">Issue Summary</label><input id="stIssue" name="issue" class="input" placeholder="Describe issue for Admin A" required /></div>
              <span class="field-err" id="errStForm" role="alert">Please provide both location and issue summary.</span>
              <button type="submit" class="btn-primary bottle">Submit Ticket</button>
            </form>
            ${store.tickets.map(t => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(t.category)} • ${esc(t.location)}</span><span class="pill ${t.status === 'Resolved' ? 'bottle' : ''}">${esc(t.status)}</span></div>
                <div class="card-headline">${esc(t.issue)}</div>
                ${t.resolutionNote ? `<p class="card-caption">Admin A: ${esc(t.resolutionNote)}</p>` : ''}
              </div>`).join('')}
          </div>`;
      } else if (type === 'warden') {
        titleEl.textContent = 'Warden Meetings & Passes';
        bodyEl.innerHTML = `
          <div class="stack-12">
            ${store.wardenMeetings.map(m => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(m.warden)} • ${esc(m.time)}</span><span class="pill bottle">${esc(m.rsvp || 'RSVP Open')}</span></div>
                <div class="card-headline">${esc(m.title)}</div>
                <p class="card-caption">${esc(m.block)}, ${esc(m.agenda)}</p>
                <div class="card-bottom-bar">
                  <button type="button" class="know-more-btn ${m.rsvp === 'Going' ? 'bottle' : ''}" data-action="rsvp-warden" data-id="${esc(m.id)}" data-rsvp="Going">RSVP Going</button>
                  <button type="button" class="know-more-btn" data-action="rsvp-warden" data-id="${esc(m.id)}" data-rsvp="Unable">Can't Attend</button>
                </div>
              </div>`).join('')}
            <form id="formWardenReq" class="ed-card form-stack" novalidate>
              <h3 class="card-headline">Request Late / Night Pass</h3>
              <div class="grid-2">
                <div class="field"><label for="wrType">Pass Type</label><select id="wrType" name="type" class="select"><option>Late Library Study Pass</option><option>Weekend Home Pass</option></select></div>
                <div class="field"><label for="wrDate">Date / Window</label><input id="wrDate" name="date" class="input" placeholder="Friday, 11 PM" required /></div>
              </div>
              <div class="field"><label for="wrReason">Reason</label><input id="wrReason" name="reason" class="input" placeholder="Academic project work" required /></div>
              <span class="field-err" id="errWrForm" role="alert">Enter date window and reason.</span>
              <button type="submit" class="btn-primary bottle">Send to Warden A</button>
            </form>
            ${store.wardenRequests.map(r => `
              <div class="ed-card sand">
                <div class="status-line"><span>${esc(r.date)}</span><span class="pill bottle">${esc(r.status)}</span></div>
                <div class="card-headline">${esc(r.type)}</div>
                <p class="card-caption">${esc(r.reason)}</p>
              </div>`).join('')}
          </div>`;
      } else if (type === 'whatsapp') {
        titleEl.textContent = 'Official WhatsApp Feed';
        bodyEl.innerHTML = !store.permissions.whatsapp
          ? `<div class="ed-card blush"><p class="card-caption">WhatsApp mirroring is paused in your Privacy settings.</p></div>`
          : `<div class="stack-12">
              <span class="pill">${DEMO_WA_LABEL}</span>
              ${store.whatsappPosts.map(w => `
       
         <div class="ed-card">
                  <div class="status-line"><span>${esc(w.groupName)} • ${esc(w.category)}</span><span>${relTime(w.timestamp)}</span></div>
                  <p class="card-headline" style="font-family:var(--font-sans);font-size:13.5px;">${esc(w.message)}</p>
                  <span class="demo-source-label">Posted by ${esc(w.author)} • ${DEMO_WA_LABEL}</span>
                </div>`).join('')}
            </div>`;
      } else if (type === 'clubs') {
        titleEl.textContent = 'Campus Clubs';
        bodyEl.innerHTML = `
          <div class="stack-12">
            ${store.clubs.map(c => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(c.focus)}</span><span class="pill ${c.joined ? 'bottle' : ''}">${c.joined ? 'Member' : 'Open'}</span></div>
                <div class="card-headline">${esc(c.name)}</div>
                <p class="card-caption">Next: ${esc(c.nextEvent)}</p>
                <p class="card-caption" style="margin-top:3px;">Update: ${esc(c.latestAnnouncement)}</p>
                <div class="card-bottom-bar">
                  <button type="button" class="know-more-btn ${c.joined ? 'bottle' : ''}" data-action="toggle-club" data-id="${esc(c.id)}">${c.joined ? 'Joined ✓' : 'Join Club'}</button>
                  <button type="button" class="know-more-btn" data-action="rsvp-club" data-id="${esc(c.id)}">${c.rsvp === 'Going' ? 'Going ✓' : 'RSVP Event'}</button>
                </div>
              </div>`).join('')}
          </div>`;
      } else if (type === 'study') {
        titleEl.textContent = 'Self-Study Tracker';
        const total = store.studyTracker.sessions.reduce((a, s) => a + Number(s.minutes || 0), 0);
        const bySub = {};
        store.studyTracker.sessions.forEach(s => { bySub[s.courseName] = (bySub[s.courseName] || 0) + Number(s.minutes || 0); });
        bodyEl.innerHTML = `
          <div class="stack-12">
            <div class="ed-card mint">
              <div class="status-line"><span>Weekly Self-Study</span><span class="pill bottle">${store.studyTracker.streakDays}-Day Streak</span></div>
              <div class="metric-hero accent-bottle-text">${total} mins (${(total / 60).toFixed(1)} hrs)</div>
            </div>
            <form id="formStudyLog" class="ed-card form-stack" novalidate>
              <h3 class="card-headline">Log Study Session</h3>
              <div class="grid-2">
                <div class="field">
                  <label for="slCourse">Course</label>
                  <select id="slCourse" name="courseCode" class="select">
                    ${store.courses.map(c => `<option value="${esc(c.code)}">${esc(c.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="field"><label for="slMins">Minutes</label><input id="slMins" name="minutes" type="number" min="5" max="360" class="input" value="45" required /></div>
              </div>
              <div class="field"><label for="slTopic">Focus Topic</label><input id="slTopic" name="topic" class="input" placeholder="Chapter review / practice set" required /></div>
              <span class="field-err" id="errSlForm" role="alert">Enter between 5 and 360 minutes and a topic.</span>
              <button type="submit" class="btn-primary bottle">Save Session</button>
            </form>
            <div class="ed-card">
              <h3 class="card-headline">Per-Subject Breakdown</h3>
              ${Object.entries(bySub).map(([k, v]) => `
                <div style="margin-top:8px;">
                  <div class="status-line"><span>${esc(k)}</span><span>${v}m</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.round((v / Math.max(1, total)) * 100))}%;"></div></div>
                </div>`).join('')}
            </div>
          </div>`;
      } else if (type === 'mess') {
        titleEl.textContent = 'FLAME Mess Menu Today';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <div class="ed-card mint"><div class="card-headline">${esc(store.messMenu.highlight)}</div></div>
            ${store.messMenu.meals.map(ml => `
              <div class="ed-card">
                <div class="status-line"><strong>${esc(ml.meal)}</strong></div>
                <p class="card-caption" style="margin-top:4px;">${esc(ml.items)}</p>
              </div>`).join('')}
          </div>`;
      } else if (type === 'cabpool') {
        titleEl.textContent = 'Airport & City Cab Pool';
        bodyEl.innerHTML = !store.permissions.location
          ? `<div class="ed-card blush"><p class="card-caption">Location &amp; Cab Pool consent is disabled. Enable it in Privacy settings.</p></div>`
          : `<div class="stack-12">
              <form id="formCabPool" class="ed-card form-stack" novalidate>
                <h3 class="card-headline">Post a Shared Ride</h3>
                <div class="field"><label for="cpRoute">Route</label><input id="cpRoute" name="route" class="input" placeholder="FLAME Gate → Pune Station" required /></div>
                <div class="grid-2">
                  <div class="field"><label for="cpTime">Departure</label><input id="cpTime" name="departure" class="input" placeholder="Sat, 3:00 PM" required /></div>
                  <div class="field"><label for="cpSeats">Open Seats</label><input id="cpSeats" name="seats" type="number" min="1" max="4" class="input" value="2" required /></div>
                </div>
                <span class="field-err" id="errCpForm" role="alert">Provide route and departure window.</span>
                <button type="submit" class="btn-primary bottle">Publish Ride</button>
              </form>
              ${store.cabPools.map(c => `
                <div class="ed-card">
                  <div class="status-line"><span>By ${esc(c.poster)} • ${esc(c.departure)}</span><span class="pill bottle">${c.seatsLeft} seats</span></div>
                  <div class="card-headline">${esc(c.route)}</div>
                  <div class="card-bottom-bar">
                    <button type="button" class="know-more-btn ${c.joined ? 'bottle' : ''}" data-action="toggle-cab" data-id="${esc(c.id)}">${c.joined ? 'Joined Ride ✓' : 'Join Cab Pool'}</button>
                  </div>
                </div>`).join('')}
            </div>`;
      } else if (type === 'lostfound') {
        titleEl.textContent = 'Lost & Found Board';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <form id="formLostFound" class="ed-card form-stack" novalidate>
              <h3 class="card-headline">Report Lost or Found Item</h3>
              <div class="grid-2">
                <div class="field"><label for="lfType">Type</label><select id="lfType" name="type" class="select"><option>Lost</option><option>Found</option></select></div>
                <div class="field"><label for="lfLoc">Location</label><input id="lfLoc" name="location" class="input" placeholder="Library / Spine" required /></div>
              </div>
              <div class="field"><label for="lfItem">Item Description</label><input id="lfItem" name="item" class="input" placeholder="Blue Notebook / Charger" required /></div>
              <span class="field-err" id="errLfForm" role="alert">Enter item and location.</span>
              <button type="submit" class="btn-primary bottle">Post to Board</button>
            </form>
            ${store.lostFound.map(l => `
              <div class="ed-card">
                <div class="status-line"><span>${esc(l.type)} • ${esc(l.location)}</span><span class="pill ${l.claimed ? 'bottle' : ''}">${l.claimed ? 'Resolved' : 'Active'}</span></div>
                <div class="card-headline">${esc(l.item)}</div>
                ${!l.claimed ? `<div class="card-bottom-bar"><button type="button" class="know-more-btn bottle" data-action="claim-lf" data-id="${esc(l.id)}">Mark Claimed / Found</button></div>` : ''}
              </div>`).join('')}
          </div>`;
      } else if (type === 'marketplace') {
        titleEl.textContent = 'Campus Marketplace';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <form id="formMarket" class="ed-card form-stack" novalidate>
              <h3 class="card-headline">List an Item</h3>
              <div class="grid-2">
                <div class="field"><label for="mkItem">Item</label><input id="mkItem" name="item" class="input" placeholder="Study Chair / Kettle" required /></div>
                <div class="field"><label for="mkPrice">Price (₹)</label><input id="mkPrice" name="price" type="number" min="10" class="input" placeholder="350" required /></div>
              </div>
              <span class="field-err" id="errMkForm" role="alert">Enter item title and valid ₹ price.</span>
              <button type="submit" class="btn-primary bottle">List on Marketplace</button>
            </form>
            ${store.marketplace.map(mk => `
              <div class="ed-card">
                <div class="status-line"><span>Seller: ${esc(mk.seller)} • ${esc(mk.condition)}</span><span class="pill bottle">₹${esc(mk.price)}</span></div>
                <div class="card-headline">${esc(mk.item)}</div>
                <div class="card-bottom-bar">
                  <button type="button" class="know-more-btn ${mk.contacted ? 'bottle' : ''}" data-action="contact-seller" data-id="${esc(mk.id)}">${mk.contacted ? 'Chat Sent ✓' : 'Contact Seller'}</button>
                </div>
              </div>`).join('')}
          </div>`;
      } else if (type === 'calendar') {
        titleEl.textContent = 'Unified Campus Calendar';
        bodyEl.innerHTML = `
          <div class="stack-12">
            ${store.exams.map(e => `<div class="ed-card"><div class="status-line"><span>Exam</span><span class="pill cherry">In ${e.daysLeft}d</span></div><div class="card-headline">${esc(e.title)}</div><p class="card-caption">${esc(e.dateLabel)}</p></div>`).join('')}
            ${store.wardenMeetings.map(w => `<div class="ed-card"><div class="status-line"><span>Hostel Meeting</span><span class="pill bottle">${esc(w.rsvp || 'Open')}</span></div><div class="card-headline">${esc(w.title)}</div><p class="card-caption">${esc(w.time)} • ${esc(w.block)}</p></div>`).join('')}
            ${store.clubs.map(c => `<div class="ed-card"><div class="status-line"><span>${esc(c.name)}</span></div><div class="card-headline">${esc(c.nextEvent)}</div></div>`).join('')}
          </div>`;
      } else if (type === 'wellness') {
        titleEl.textContent = 'Wellness Corner';
        const phases = ['Inhale', 'Hold', 'Exhale', 'Hold'];
        const classes = ['inhale', 'hold-in', 'exhale', 'hold-out'];
        const pLabel = breathState.running ? phases[breathState.phaseIndex] : 'Ready';
        const pClass = breathState.running ? classes[breathState.phaseIndex] : '';
        bodyEl.innerHTML = `
          <div class="stack-12">
            <div class="breath-stage">
              <span class="pill bottle">4-4-4-4 Box Breathing</span>
              <div class="breath-orb ${pClass}" id="breathOrb">
                <strong style="font-family:var(--font-serif);font-size:1.05rem;" id="breathPhaseLabel">${pLabel}</strong>
                <span style="font-size:12px;color:var(--ink-secondary);" id="breathSecLabel">${breathState.running ? breathState.secondsLeft + 's' : 'Tap Start'}</span>
              </div>
              <button type="button" class="btn-primary bottle" style="max-width:200px;" data-action="toggle-breathing">${breathState.running ? 'Pause Exercise' : 'Start Breathing'}</button>
            </div>
            <form id="formMood" class="ed-card form-stack" novalidate>
              <h3 class="card-headline">Local Mood Check-In</h3>
              <div class="grid-2">
                <div class="field"><label for="mdSel">How do you feel?</label><select id="mdSel" name="mood" class="select"><option>Calm</option><option>Focused</option><option>Stretched</option><option>Energised</option></select></div>
                <div class="field"><label for="mdNote">Quick Note</label><input id="mdNote" name="note" class="input" placeholder="Stored locally only" /></div>
              </div>
              <button type="submit" class="btn-secondary">Log Check-In Locally</button>
            </form>
            ${store.wellness.moodLogs.slice(0, 4).map(m => `
              <div class="ed-card sand"><div class="status-line"><strong>${esc(m.mood)}</strong><span>${relTime(m.ts)}</span></div><p class="card-caption">${esc(m.note || 'Checked in')}</p></div>
            `).join('')}
          </div>`;
      } else if (type === 'reminders') {
        titleEl.textContent = 'Reminder Engine';
        const rs = store.reminderSettings;
        bodyEl.innerHTML = `
          <div class="stack-12">
            <div class="ed-card">
              <p class="card-caption" style="margin-bottom:8px;">Configure automated push rules. Active rules evaluate on schedule or can be test-fired immediately.</p>
              <div class="toggle-row">
                <div><label for="rmDaily" style="font-weight:700;font-size:13px;">Daily Schedule Summary</label><input type="time" aria-label="Daily summary time" value="${esc(rs.dailySchedule.time)}" data-rem-input="dailyTime" class="input" style="min-height:36px;padding:4px 8px;margin-top:4px;width:120px;" /></div>
                <label class="switch-wrap" for="rmDaily"><input id="rmDaily" type="checkbox" data-rem-toggle="dailySchedule" ${rs.dailySchedule.enabled ? 'checked' : ''} /><span class="switch-track"><span class="switch-thumb"></span></span></label>
              </div>
              <div class="toggle-row">
                <div><label for="rmAss" style="font-weight:700;font-size:13px;">Assessment Lead Alert</label>
                  <select aria-label="Assessment lead window" data-rem-input="leadHours" class="select" style="min-height:36px;padding:4px 8px;margin-top:4px;width:130px;">
                    <option value="24h" ${rs.assessmentLead.leadHours === '24h' ? 'selected' : ''}>24h before</option>
                    <option value="48h" ${rs.assessmentLead.leadHours === '48h' ? 'selected' : ''}>48h before</option>
                  </select>
                </div>
                <label class="switch-wrap" for="rmAss"><input id="rmAss" type="checkbox" data-rem-toggle="assessmentLead" ${rs.assessmentLead.enabled ? 'checked' : ''} /><span class="switch-track"><span class="switch-thumb"></span></span></label>
              </div>
              <div class="toggle-row">
                <div><label for="rmAtt" style="font-weight:700;font-size:13px;">Attendance Below Threshold (%)</label><input type="number" min="60" max="90" aria-label="Attendance threshold percentage" value="${esc(rs.lowAttendance.threshold)}" data-rem-input="threshold" class="input" style="min-height:36px;padding:4px 8px;margin-top:4px;width:100px;" /></div>
                <label class="switch-wrap" for="rmAtt"><input id="rmAtt" type="checkbox" data-rem-toggle="lowAttendance" ${rs.lowAttendance.enabled ? 'checked' : ''} /><span class="switch-track"><span class="switch-thumb"></span></span></label>
              </div>
              <div class="toggle-row">
                <div><label for="rmPrep" style="font-weight:700;font-size:13px;">Exam Test-Prep Resource Links</label></div>
                <label class="switch-wrap" for="rmPrep"><input id="rmPrep" type="checkbox" data-rem-toggle="testPrepLinks" ${rs.testPrepLinks.enabled ? 'checked' : ''} /><span class="switch-track"><span class="switch-thumb"></span></span></label>
              </div>
              <div class="toggle-row">
                <div><label for="rmInt" style="font-weight:700;font-size:13px;">Internship &amp; Placement Deadlines</label></div>
                <label class="switch-wrap" for="rmInt"><input id="rmInt" type="checkbox" data-rem-toggle="internshipAlerts" ${rs.internshipAlerts.enabled ? 'checked' : ''} /><span class="switch-track"><span class="switch-thumb"></span></span></label>
              </div>
            </div>
            <button type="button" class="btn-primary bottle" data-action="fire-reminders-now">Fire Enabled Reminders Now</button>
            ${store.customReminders.length ? `<div class="ed-card sand"><h3 class="card-headline">Gyaan Custom Reminders</h3>${store.customReminders.map(r => `<p class="card-caption">• ${esc(r)}</p>`).join('')}</div>` : ''}
          </div>`;
      } else if (type === 'privacy') {
        titleEl.textContent = 'Privacy settings';
        const p = store.permissions;
        bodyEl.innerHTML = `
          <div class="stack-12">
            <div class="ed-card mint">
              <span class="pill bottle">Privacy</span>
              <p class="card-caption" style="margin-top:6px;">Toggle any permission below. Revoking immediately removes that data from Home, Feed, and Services.</p>
            </div>
            <div class="ed-card">
              ${renderConsentToggleRow('attendance', 'Attendance & Schedule Sync', 'Controls Home card 1, timetable & low-attendance alerts.', p.attendance)}
              ${renderConsentToggleRow('grades', 'Grades & Performance Charts', 'Controls CGPA trend chart & subject recommendations.', p.grades)}
              ${renderConsentToggleRow('whatsapp', 'Official WhatsApp Aggregation', 'Controls mirrored WhatsApp group cards in Feed.', p.whatsapp)}
              ${renderConsentToggleRow('location', 'Campus Location & Cab Pool', 'Controls Airport Cab Pool board & gate proximity.', p.location)}
            </div>
          </div>`;
      }
    }
  