
    function runGyaanCommand(rawText) {
      const q = (rawText || '').trim();
      if (!q) return;
      store.gyaanHistory.push({ id: 'gy-u-' + Date.now(), sender: 'user', text: q });
      const low = q.toLowerCase();
      let reply = '';

      if (window.GyaanModule && GyaanModule.tryCafeIntent(q)) return;

      if (low.includes('laundry') && (low.includes('collect') || low.includes('pick') || low.includes('done'))) {
        const bag = store.laundry.find(l => l.status !== 'Collected');
        if (bag) {
          bag.status = 'Collected';
          bag.updatedAt = Date.now();
          reply = `Done! Marked ${bag.bagNumber} as Collected in the shared Hostel Laundry queue. Admin A's console is updated.`;
          pushFeedCard({ bucket: 'Jobs', badge: 'Gyaan Action • Laundry', headline: `${bag.bagNumber} marked Collected via Gyaan`, detail: 'State synced across Aditya Doshi and Admin A.', refType: 'laundry', refId: bag.id });
        } else {
          reply = 'All your laundry bags are already marked Collected!';
        }
      } else if (low.includes('attendance')) {
        if (!store.permissions.attendance) {
          reply = 'Attendance access is currently revoked under your privacy settings. Re-enable it in Profile > Privacy settings.';
        } else {
          const m = computeCourseMetrics();
          const danger = m.courses.find(c => c.pct < 75);
          reply = `Your overall attendance is ${m.overallPct}%. ` + (danger ? `Heads up: ${danger.name} is at ${danger.pct}%, attend the next ${danger.classesNeeded75} classes to reach 75%.` : 'Every course is safely above 75%.');
        }
      } else if (low.includes('parcel') || low.includes('otp')) {
        const p = store.parcels.find(x => x.status === 'Pending');
        reply = p ? `You have ${store.parcels.filter(x => x.status === 'Pending').length} pending parcel(s). Next pickup: ${p.courier} at ${p.gate}, OTP ${p.otp} (by ${p.collectBy}).` : 'No pending parcels waiting at the gate.';
      } else if (low.includes('remind')) {
        store.customReminders.unshift(q);
        reply = `Reminder scheduled! Added "${q}" and pushed an alert card to your Academic feed.`;
        pushFeedCard({ bucket: 'Academics', badge: 'Gyaan Reminder', headline: 'Reminder set: Course 1 Accounting & Valuation Quiz', detail: `Scheduled via Gyaan AI ("${q}").`, simulatedLabel: DEMO_ACADEMIC_LABEL, refType: 'schedule' });
      } else if (low.includes('mess') || low.includes('lunch') || low.includes('dinner') || low.includes('food')) {
        reply = `Today at the FLAME Mess: ${store.messMenu.highlight}. Dinner features Veg Hakka Noodles & Moong Dal Halwa.`;
      } else if (low.includes('grade') || low.includes('cgpa') || low.includes('performance')) {
        const m = computeCourseMetrics();
        reply = store.permissions.grades ? `Current CGPA is ${m.cgpa}. Strongest: ${m.strongest.name} (${m.strongest.letter}); focus area: ${m.weakest.name} (${m.weakest.letter}).` : 'Grades permission is paused in Privacy settings.';
      } else {
        reply = 'I checked the FLAME Campus KB: you can ask me "what is my attendance", "show parcel OTP", "mark laundry collected", "mess menu", or "remind me about the accounting quiz".';
      }

      store.gyaanHistory.push({ id: 'gy-a-' + Date.now(), sender: 'ai', text: reply });
      saveStore();
      scheduleRender();
    }

    function triggerSimulatedVoice() {
      const btn = document.getElementById('btnGyaanMic');
      const inp = document.getElementById('gyaanInput');
      const samples = [
        'Mark laundry collected',
        'What is my attendance?',
        'Remind me about the accounting quiz',
        'Show parcel OTP'
      ];
      const phrase = samples[voiceCycleIdx % samples.length];
      voiceCycleIdx++;
      if (btn) btn.classList.add('listening');
      if (inp) inp.value = 'Listening...';
      announceA11y('Voice capture active');
      setTimeout(() => {
        if (btn) btn.classList.remove('listening');
        if (inp) inp.value = phrase;
        runGyaanCommand(phrase);
      }, 650);
    }

    function fireConfiguredReminders(isManual) {
      const rs = store.reminderSettings;
      let fired = 0;
      const m = computeCourseMetrics();

      if (rs.dailySchedule.enabled) {
        pushFeedCard({ bucket: 'Academics', badge: `Reminder • ${rs.dailySchedule.time}`, headline: 'Daily Class Schedule Summary: 3 sessions today', detail: `${store.courses[0].name} (${store.courses[0].nextSlot}) leads today's timetable.`, simulatedLabel: DEMO_ACADEMIC_LABEL, refType: 'schedule' });
        fired++;
      }
      if (rs.lowAttendance.enabled && store.permissions.attendance) {
        const lowC = m.courses.find(c => c.pct < Number(rs.lowAttendance.threshold || 75));
        if (lowC) {
          pushFeedCard({ bucket: 'Academics', badge: 'Attendance Threshold', headline: `${lowC.name} is at ${lowC.pct}% (below ${rs.lowAttendance.threshold}%)`, detail: `Attend ${lowC.classesNeeded75} consecutive sessions to recover threshold.`, simulatedLabel: DEMO_ACADEMIC_LABEL, refType: 'attendance' });
          fired++;
        }
      }
      if (rs.assessmentLead.enabled && store.exams[0]) {
        pushFeedCard({ bucket: 'Academics', badge: `Assessment (${rs.assessmentLead.leadHours})`, headline: `Upcoming: ${store.exams[0].title}`, detail: `${store.exams[0].dateLabel}.`, simulatedLabel: DEMO_ACADEMIC_LABEL, refType: 'schedule' });
        fired++;
      }
      if (rs.testPrepLinks.enabled && store.exams[0]) {
        pushFeedCard({ bucket: 'Academics', badge: 'Exam Prep Pack', headline: `Prep link ready: ${store.exams[0].prepUrlLabel}`, detail: `Curated for ${store.exams[0].courseCode}.`, simulatedLabel: DEMO_ACADEMIC_LABEL, refType: 'schedule' });
        fired++;
      }
      if (rs.internshipAlerts.enabled) {
        pushFeedCard({ bucket: 'Campus', badge: 'Career Services', headline: 'Summer Internship Slot Sign-Up closes Friday 5 PM', detail: 'Submit preferences via Career Portal.', refType: 'calendar' });
        fired++;
      }
      if (isManual && fired === 0) {
        showToast('No reminder rules enabled', 'Enable at least one toggle above to fire alerts.', 'reminders');
      }
    }

    function toggleBoxBreathing() {
      if (breathState.running) {
        clearInterval(breathInterval);
        breathInterval = null;
        breathState.running = false;
        refreshActiveSheet();
        return;
      }
      breathState.running = true;
      breathState.phaseIndex = 0;
      breathState.secondsLeft = 4;
      refreshActiveSheet();
      breathInterval = setInterval(() => {
        breathState.secondsLeft--;
        if (breathState.secondsLeft <= 0) {
          breathState.phaseIndex = (breathState.phaseIndex + 1) % 4;
          breathState.secondsLeft = 4;
        }
        const orb = document.getElementById('breathOrb');
        const pLbl = document.getElementById('breathPhaseLabel');
        const sLbl = document.getElementById('breathSecLabel');
        const phases = ['Inhale', 'Hold', 'Exhale', 'Hold'];
        const classes = ['inhale', 'hold-in', 'exhale', 'hold-out'];
        if (orb && pLbl && sLbl) {
          orb.className = 'breath-orb ' + classes[breathState.phaseIndex];
          pLbl.textContent = phases[breathState.phaseIndex];
          sLbl.textContent = breathState.secondsLeft + 's';
        }
      }, 1000);
    }
  