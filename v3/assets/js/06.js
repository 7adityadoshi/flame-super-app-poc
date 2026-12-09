
    function flagError(errId, inputs, show) {
      const err = document.getElementById(errId);
      if (err) err.classList.toggle('visible', show);
      inputs.forEach(el => { if (el) el.classList.toggle('is-invalid', show); });
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (e.target.id === 'sheetBackdrop') { closeSheet(); return; }
      if (!btn) return;
      const act = btn.dataset.action;

      if (act === 'cover-signin') {
        store.auth.step = 'signin'; saveStore(); scheduleRender();
        return;
      }
      if (act === 'back-to-cover') {
        store.auth.step = 'cover'; store.auth.adminIntent = false; saveStore(); scheduleRender();
        return;
      }
      if (act === 'sso-student') {
        store.auth.email = 'aditya.doshi@flame.edu.in';
        store.auth.studentLabel = 'Aditya Doshi';
        store.auth.signedIn = true; store.auth.adminOk = false;
        store.ui.role = 'student'; store.auth.consented = true; store.auth.consentedAt = Date.now(); store.auth.step = 'done';
        saveStore(); scheduleRender();
        return;
      }
      if (act === 'sso-admin') {
        store.auth.email = 'aditya.doshi@flame.edu.in';
        store.auth.signedIn = true; store.auth.adminOk = true; store.auth.adminIntent = false;
        store.auth.consented = true; store.auth.consentedAt = store.auth.consentedAt || Date.now();
        store.ui.role = 'admin'; store.auth.step = 'done';
        saveStore(); scheduleRender();
        showToast('Master admin panel', 'Any @flame.edu.in email signs in during this proof of concept');
        return;
      }
      if (act === 'toggle-fullscreen') {
        const doc = document, el = doc.documentElement;
        const req = el.requestFullscreen || el.webkitRequestFullscreen;
        const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
        const active = doc.fullscreenElement || doc.webkitFullscreenElement;
        try { if (active) { if (exit) exit.call(doc); } else if (req) { req.call(el); } } catch (err) {}
        return;
      }
      if (act === 'app-screen') {
        store.ui.screen = { mod: btn.dataset.mod, screen: btn.dataset.screen || 'home', arg: btn.dataset.arg || null };
        saveStore(); scheduleRender();
        window.scrollTo(0, 0);
        return;
      }
      if (act === 'app-back') {
        store.ui.screen = null; saveStore(); scheduleRender();
        return;
      }
      if (act === 'cafe-open') {
        store.ui.screen = { mod: 'cafe', screen: btn.dataset.cafe ? 'detail' : 'list', arg: btn.dataset.cafe || null };
        saveStore(); scheduleRender();
        window.scrollTo(0, 0);
        return;
      }
      const moNav = {
        'moodle-course': ['course', btn.dataset.c],
        'moodle-parts': ['participants', btn.dataset.c],
        'moodle-grades': ['grades', btn.dataset.c || null],
        'moodle-assignment': ['assignment', btn.dataset.id],
        'moodle-quiz': ['quiz', btn.dataset.id]
      };
      if (moNav[act]) {
        store.ui.screen = { mod: 'moodle', screen: moNav[act][0], arg: moNav[act][1] };
        saveStore(); scheduleRender();
        window.scrollTo(0, 0);
        return;
      }
      if (act === 'moodle-grades-back') {
        store.ui.screen = { mod: 'moodle', screen: 'grades', arg: null };
        saveStore(); scheduleRender();
        return;
      }
      if (window.CafeModule && CafeModule.handleAction(act, btn, e)) return;
      if (window.WalletModule && WalletModule.handleAction(act, btn, e)) return;
      if (window.GyaanModule && GyaanModule.handleAction(act, btn)) return;
      if (window.MyflameModule && MyflameModule.handleAction(act, btn)) return;
      if (window.MoodleModule && MoodleModule.handleAction(act, btn)) return;
      if (window.InsightsModule && InsightsModule.handleAction(act, btn)) return;
      if (window.HomePrefs && HomePrefs.handleAction(act, btn)) return;
      if (window.ServicesPrefs && ServicesPrefs.handleAction(act, btn)) return;
      if (window.LabsModule && LabsModule.handleAction(act, btn)) return;

      if (act === 'quick-fill-email') {
        const inp = document.getElementById('signinEmail');
        if (inp) { inp.value = 'aditya.doshi@flame.edu.in'; inp.focus(); }
      } else if (act === 'back-to-signin') {
        store.auth.step = 'signin'; store.auth.signedIn = false; saveStore(); scheduleRender();
      } else if (act === 'complete-consent') {
        const mEl = document.getElementById('mobileConnector');
        const mVal = mEl ? mEl.value.trim() : '';
        if (mVal && !/^\+?[0-9][0-9\s-]{7,14}$/.test(mVal)) {
          flagError('errMobile', [mEl], true);
          return;
        }
        flagError('errMobile', mEl ? [mEl] : [], false);
        store.auth.mobile = mVal || null;
        store.auth.consented = true; store.auth.consentedAt = Date.now(); saveStore();
        showToast('Welcome to Campus One', 'You are signed in');
        scheduleRender();
      } else if (act === 'switch-role') {
        const targetRole = btn.dataset.setRole;
        if (targetRole === 'admin' && !store.auth.adminOk) {
          store.auth.adminIntent = true; store.auth.step = 'signin';
          showToast('Admin sign-in required', 'One-tap SSO, demo of role-based access');
        } else {
          store.ui.role = targetRole;
        }
        saveStore(); scheduleRender();
      } else if (act === 'switch-tab') {
        store.ui.role = 'student'; store.ui.tab = btn.dataset.tab; saveStore(); scheduleRender();
      } else if (act === 'go-home') {
        store.ui.role = 'student'; store.ui.tab = 'home'; saveStore(); scheduleRender();
      } else if (act === 'open-notif-center') {
        openSheet('notif');
      } else if (act === 'open-sheet') {
        openSheet(btn.dataset.sheet);
      } else if (act === 'close-sheet') {
        closeSheet();
      } else if (act === 'set-feed-filter') {
        store.ui.feedFilter = btn.dataset.filter; store.ui.feedLimit = 4; saveStore(); scheduleRender();
      } else if (act === 'show-more-feed') {
        store.ui.feedLimit = (store.ui.feedLimit || 4) + 6; saveStore(); scheduleRender();
      } else if (act === 'mark-all-read') {
        store.feed.forEach(f => { f.unread = false; }); saveStore(); scheduleRender();
      } else if (act === 'open-feed-item') {
        const item = store.feed.find(f => f.id === btn.dataset.feedId);
        if (item) { item.unread = false; saveStore(); openSheet('feedDetail', item.id); scheduleRender(); }
      } else if (act === 'set-admin-tab') {
        store.ui.adminTab = btn.dataset.atab; saveStore(); scheduleRender();
      } else if (act === 'set-schedule-view') {
        store.ui.scheduleView = btn.dataset.view; saveStore(); refreshActiveSheet();
      } else if (act === 'collect-parcel') {
        const p = store.parcels.find(x => x.id === btn.dataset.id);
        if (p) { p.status = 'Collected'; saveStore(); showToast('Parcel Collected', `${p.courier} verified via OTP ${p.otp}`); scheduleRender(); }
      } else if (act === 'pickup-alteration') {
        const a = store.alterations.find(x => x.id === btn.dataset.id);
        if (a) { a.status = 'Picked Up'; saveStore(); showToast('Garment Picked Up', `${a.garment} closed on Tailor queue`); scheduleRender(); }
      } else if (act === 'collect-laundry') {
        const l = store.laundry.find(x => x.id === btn.dataset.id);
        if (l) { l.status = 'Collected'; saveStore(); showToast('Laundry Collected', `${l.bagNumber} synced with Admin A`); scheduleRender(); }
      } else if (act === 'laundry-step') {
        const l = store.laundry.find(x => x.id === btn.dataset.id);
        if (l) {
          l.status = btn.dataset.next; saveStore();
          pushFeedCard({ bucket: 'Jobs', badge: 'Laundry Desk', headline: `Laundry ${l.bagNumber} is now ${l.status}`, detail: `${l.itemsCount} items updated by Admin A.`, refType: 'laundry', refId: l.id });
        }
      } else if (act === 'warden-req-status') {
        const r = store.wardenRequests.find(x => x.id === btn.dataset.id);
        if (r) {
          r.status = btn.dataset.status; saveStore();
          pushFeedCard({ bucket: 'Campus', badge: 'Warden A', headline: `${r.type} ${r.status}`, detail: `${r.date} (${r.reason}) reviewed by Warden A.`, refType: 'warden', refId: r.id });
        }
      } else if (act === 'rsvp-warden') {
        const m = store.wardenMeetings.find(x => x.id === btn.dataset.id);
        if (m) { m.rsvp = btn.dataset.rsvp; saveStore(); showToast('RSVP Updated', `${m.title}: ${m.rsvp}`, 'warden'); scheduleRender(); }
      } else if (act === 'renew-book') {
        const b = store.libraryBooks.find(x => x.id === btn.dataset.id);
        if (b) { b.dueInDays += 7; b.renewedCount += 1; saveStore(); showToast('Book Renewed +7 Days', `${b.title} now due in ${b.dueInDays} days`, 'library'); scheduleRender(); }
      } else if (act === 'toggle-club') {
        const c = store.clubs.find(x => x.id === btn.dataset.id);
        if (c) { c.joined = !c.joined; saveStore(); scheduleRender(); }
      } else if (act === 'rsvp-club') {
        const c = store.clubs.find(x => x.id === btn.dataset.id);
        if (c) { c.rsvp = c.rsvp === 'Going' ? null : 'Going'; saveStore(); scheduleRender(); }
      } else if (act === 'toggle-cab') {
        const c = store.cabPools.find(x => x.id === btn.dataset.id);
        if (c) {
          c.joined = !c.joined;
          c.seatsLeft = Math.max(0, c.seatsLeft + (c.joined ? -1 : 1));
          saveStore(); scheduleRender();
        }
      } else if (act === 'claim-lf') {
        const l = store.lostFound.find(x => x.id === btn.dataset.id);
        if (l) { l.claimed = true; saveStore(); scheduleRender(); }
      } else if (act === 'contact-seller') {
        const mk = store.marketplace.find(x => x.id === btn.dataset.id);
        if (mk) { mk.contacted = true; saveStore(); showToast('Message Sent', `Notified ${mk.seller} about ${mk.item}`, 'marketplace'); scheduleRender(); }
      } else if (act === 'toggle-breathing') {
        toggleBoxBreathing();
      } else if (act === 'fire-reminders-now') {
        fireConfiguredReminders(true);
      } else if (act === 'gyaan-chip') {
        runGyaanCommand(btn.dataset.prompt);
      } else if (act === 'gyaan-voice') {
        triggerSimulatedVoice();
      } else if (act === 'sign-out') {
        closeSheet();
        store.auth.signedIn = false; store.auth.consented = false; store.auth.step = 'cover';
        store.auth.adminOk = false; store.auth.adminIntent = false;
        saveStore(); scheduleRender();
      } else if (act === 'reset-demo') {
        closeSheet();
        store = createSeedStore();
        flushStoreNow(store);
        scheduleRender();
      }
    });

    (function hideFullscreenWhenUnsupported() {
      const b = document.getElementById('btnFullscreen');
      if (b && !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) b.hidden = true;
    })();

    /* Swipe-to-expand on cards: a horizontal swipe over a card triggers its
       expand action; tap/click remains available everywhere. */
    let swipeStart = null;
    document.addEventListener('touchstart', (e) => {
      const t = e.touches && e.touches[0];
      if (t) swipeStart = { x: t.clientX, y: t.clientY, el: e.target };
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      if (!swipeStart) return;
      const t = e.changedTouches && e.changedTouches[0];
      const sx = swipeStart.x, sy = swipeStart.y, el = swipeStart.el;
      swipeStart = null;
      if (!t) return;
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const card = el && el.closest ? el.closest('.ed-card, .svc-tile, .rowlink') : null;
      if (!card) return;
      let btn = card.querySelector('.chev-btn, [data-action="open-sheet"], [data-action="open-feed-item"], [data-action="app-screen"], [data-action="cafe-open"], [data-action="moodle-course"]');
      if (!btn && card.dataset && card.dataset.action) btn = card;
      if (btn) btn.click();
    }, { passive: true });

    document.addEventListener('input', (e) => {
      const t = e.target;
      if (!t || !t.dataset) return;
      let handled = false;
      if (window.CafeModule && CafeModule.handleInput && CafeModule.handleInput(t)) handled = true;
      if (!handled && window.MyflameModule && MyflameModule.handleInput && MyflameModule.handleInput(t)) handled = true;
      if (!handled && window.MoodleModule && MoodleModule.handleInput && MoodleModule.handleInput(t)) handled = true;
      if (!handled && window.LabsModule && LabsModule.handleInput && LabsModule.handleInput(t)) handled = true;
      if (!handled && window.InsightsModule && InsightsModule.handleInput && InsightsModule.handleInput(t)) handled = true;
      if (handled && t.id) {
        const tid = t.id, selS = t.selectionStart, selE = t.selectionEnd;
        let tries = 0;
        const refocus = () => {
          const el = document.getElementById(tid);
          if (el) {
            if (document.activeElement !== el) el.focus();
            try { el.setSelectionRange(selS, selE); } catch (err) {}
            return;
          }
          if (++tries < 12) requestAnimationFrame(refocus);
        };
        requestAnimationFrame(refocus);
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target;
      if (!t || !t.dataset) return;
      if (window.CafeModule && CafeModule.handleInput && CafeModule.handleInput(t)) return;
      if (window.MyflameModule && MyflameModule.handleInput && MyflameModule.handleInput(t)) return;
      if (window.MoodleModule && MoodleModule.handleInput && MoodleModule.handleInput(t)) return;
      if (window.LabsModule && LabsModule.handleInput && LabsModule.handleInput(t)) return;
      if (window.InsightsModule && InsightsModule.handleInput && InsightsModule.handleInput(t)) return;
      if (t.dataset.permToggle) {
        const k = t.dataset.permToggle;
        store.permissions[k] = t.checked;
        saveStore();
        if (store.auth.consented) showToast(`${k} ${t.checked ? 'enabled' : 'revoked'}`, t.checked ? 'Data restored to views' : 'Data immediately redacted');
        scheduleRender();
      } else if (t.dataset.aiToggle) {
        store.connectedAI[t.dataset.aiToggle] = t.checked;
        saveStore();
        showToast(`${t.dataset.aiToggle.toUpperCase()} ${t.checked ? 'Connected' : 'Disconnected'}`, 'Saved to Profile > Connected AI');
      } else if (t.dataset.remToggle) {
        const k = t.dataset.remToggle;
        if (store.reminderSettings[k]) { store.reminderSettings[k].enabled = t.checked; saveStore(); }
      } else if (t.dataset.remInput) {
        const k = t.dataset.remInput;
        if (k === 'dailyTime') store.reminderSettings.dailySchedule.time = t.value || '08:00';
        if (k === 'leadHours') store.reminderSettings.assessmentLead.leadHours = t.value;
        if (k === 'threshold') store.reminderSettings.lowAttendance.threshold = Math.min(95, Math.max(50, Number(t.value) || 75));
        saveStore();
      }
    });

    document.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;

      if (window.CafeModule && CafeModule.handleSubmit && CafeModule.handleSubmit(f)) return;
      if (window.WalletModule && WalletModule.handleSubmit(f)) return;
      if (window.MyflameModule && MyflameModule.handleSubmit(f)) return;
      if (window.MoodleModule && MoodleModule.handleSubmit(f)) return;

      if (f.id === 'formSignIn') {
        const inp = f.querySelector('#signinEmail');
        const val = (inp.value || '').trim().toLowerCase();
        const ok = /^[a-z0-9._%+-]+@flame\.edu\.in$/.test(val);
        flagError('errSigninEmail', [inp], !ok);
        if (!ok) return;
        store.auth.email = val;
        store.auth.signedIn = true;
        store.auth.consented = true; store.auth.step = 'done';
        saveStore(); scheduleRender();
      } else if (f.id === 'formGyaan') {
        const inp = f.querySelector('#gyaanInput');
        if (!inp || !inp.value.trim()) return;
        const txt = inp.value; inp.value = '';
        runGyaanCommand(txt);
      } else if (f.id === 'formAdminParcel') {
        const cEl = f.querySelector('[name="courier"]'), bEl = f.querySelector('[name="collectBy"]');
        const ok = cEl.value.trim().length > 1 && bEl.value.trim().length > 1;
        flagError('errHpParcel', [cEl, bEl], !ok);
        if (!ok) return;
        const otp = String(Math.floor(1000 + Math.random() * 9000));
        const item = { id: 'prc-' + Date.now(), student: f.student.value, courier: cEl.value.trim(), gate: f.gate.value, collectBy: bEl.value.trim(), otp, note: 'Campus Delivery', status: 'Pending', createdAt: Date.now() };
        store.parcels.unshift(item);
        pushFeedCard({ bucket: 'Jobs', badge: 'Parcel Desk', headline: `Parcel arrived at ${item.gate} (OTP ${otp})`, detail: `${item.courier} for ${item.student} • Collect by ${item.collectBy}.`, refType: 'parcels', refId: item.id });
        f.reset();
      } else if (f.dataset.form === 'admin-alt-quote') {
        const pEl = f.querySelector('[name="price"]');
        const price = Number(pEl.value);
        if (!price || Number.isNaN(price) || price < 20) {
          showToast('Invalid fee', 'Enter an alteration fee of ₹20 or more');
          return;
        }
        const alt = store.alterations.find(a => String(a.id) === String(f.dataset.altId));
        if (!alt) { showToast('Request not found', 'Alteration request is missing'); return; }
        alt.price = price;
        alt.status = 'Ready for Pickup';
        saveStore();
        f.reset();
        pushFeedCard({ bucket: 'Jobs', badge: 'Tailor Studio', headline: `${alt.garment} ready for pickup`, detail: `Alteration fee set at ₹${price} for ${alt.student}.`, refType: 'alterations', refId: alt.id });
      }
    });

    /* Boot: paint the app (auth gate or signed-in view) now that wiring is in place. */
    scheduleRender();
  