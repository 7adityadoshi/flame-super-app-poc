
(function () {
  'use strict';

  if (window.__campusOneTour3) return;
  window.__campusOneTour3 = true;

  const SEEN_KEY = 'co-tour3-seen';

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {}
  }

  /* Disable the legacy tour. */
  storageSet('co-tour-student', '1');
  storageSet('co-tour-admin', '1');

  function removeOldTour() {
    const old = document.getElementById('tourOverlay');
    if (old) old.remove();

    document.querySelectorAll('.tour-overlay').forEach(el => {
      if (!el.closest('.co-tour')) el.remove();
    });
  }

  removeOldTour();

  const steps = [
    {
      title: 'Welcome to Campus One',
      body: 'Your campus life, all in one place. Find updates, services and useful tools without hunting through five different apps.',
      tab: 'home'
    },
    {
      title: 'Your Home feed',
      body: 'Start here for the latest campus updates, useful reminders and things worth knowing today.',
      tab: 'home',
      target: '.app-main .ed-card',
      fallback: '#mainViewport .ed-card'
    },
    {
      title: 'Customise Home',
      body: 'Make this space yours. Choose what matters to you and make your most useful campus information easier to find.',
      tab: 'home',
      text: 'Customise',
      fallback: '#mainViewport button'
    },
    {
      title: 'The Feed',
      body: 'Catch up on campus news, student posts and announcements. Your campus conversation lives here.',
      tab: 'feed',
      target: '[data-tab="feed"]'
    },
    {
      title: 'Campus Services',
      body: 'Find one-tap campus services in one place. Explore Labs too, where useful student tools come together.',
      tab: 'services',
      target: '[data-tab="services"]'
    },
    {
      title: 'Meet Gyaan',
      body: 'Gyaan is your AI study assistant. Ask about attendance, grades and your schedule whenever you need a hand.',
      tab: 'gyaan',
      target: '[data-tab="gyaan"]'
    },
    {
      title: 'Wallet and orders',
      body: 'Your Wallet lives under Services. That is also where you can find your orders and other handy campus tools.',
      tab: 'services',
      text: 'Wallet',
      fallback: '#mainViewport .ed-card'
    },
    {
      title: 'Profile and privacy',
      body: 'Manage your profile, replay this tour whenever you like and control your feed preferences, including revoking feed access.',
      tab: 'profile',
      target: '[data-tab="profile"]'
    },
    {
      title: 'Ready to explore?',
      body: 'That is the tour! Use the full screen button for a more app-like experience. You are all set. Enjoy Campus One.',
      tab: 'home',
      target: '.co-fullscreen'
    }
  ];

  let overlay = null;
  let stepIndex = 0;
  let previousFocus = null;
  let renderToken = 0;
  let autoStarted = false;

  function switchTab(tab) {
    const button = document.querySelector('[data-tab="' + tab + '"]');
    if (button) button.click();
  }

  function findTextTarget(text) {
    if (!text) return null;

    const selectors = [
      '#mainViewport button',
      '#mainViewport a',
      '#mainViewport [role="button"]',
      '#mainViewport h1',
      '#mainViewport h2',
      '#mainViewport h3',
      '#mainViewport .ed-card'
    ].join(',');

    for (const el of document.querySelectorAll(selectors)) {
      if (el.closest('.co-tour')) continue;

      const content = (el.innerText || el.textContent || '').trim();

      if (content.toLowerCase().includes(text.toLowerCase())) {
        return el;
      }
    }

    return null;
  }

  function findTarget(step) {
    if (step.text) {
      const match = findTextTarget(step.text);
      if (match) return match;
    }

    if (step.target) {
      const match = document.querySelector(step.target);
      if (match && !match.closest('.co-tour')) return match;
    }

    if (step.fallback) {
      for (const el of document.querySelectorAll(step.fallback)) {
        if (el.closest('.co-tour')) continue;
        if (el.offsetWidth || el.offsetHeight) return el;
      }
    }

    return null;
  }

  function createOverlay() {
    const el = document.createElement('div');
    el.className = 'co-tour';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Campus tour');

    el.innerHTML = `
      <div class="co-tour-backdrop"></div>
      <div class="co-tour-spotlight" aria-hidden="true"></div>
      <section class="co-tour-card" tabindex="-1">
        <div class="co-tour-eyebrow">Campus tour</div>
        <h2></h2>
        <p></p>
        <div class="co-tour-progress">
          <span class="co-tour-counter"></span>
          <div class="co-tour-dots" aria-hidden="true"></div>
        </div>
        <div class="co-tour-actions">
          <button type="button" class="co-tour-back">Back</button>
          <button type="button" class="co-tour-skip">Skip</button>
          <button type="button" class="co-tour-next">Next</button>
        </div>
      </section>
    `;

    document.body.appendChild(el);
    return el;
  }

  function positionCard(target) {
    if (!overlay) return;

    const card = overlay.querySelector('.co-tour-card');
    const spotlight = overlay.querySelector('.co-tour-spotlight');

    card.classList.remove('co-tour-center');
    spotlight.style.display = 'none';

    if (!target) {
      card.classList.add('co-tour-center');
      card.style.top = '';
      return;
    }

    const rect = target.getBoundingClientRect();

    if (
      !rect.width ||
      !rect.height ||
      rect.bottom < 0 ||
      rect.top > window.innerHeight
    ) {
      card.classList.add('co-tour-center');
      card.style.top = '';
      return;
    }

    const padding = 7;

    spotlight.style.display = 'block';
    spotlight.style.left = Math.max(4, rect.left - padding) + 'px';
    spotlight.style.top = Math.max(4, rect.top - padding) + 'px';
    spotlight.style.width = Math.min(
      window.innerWidth - 8,
      rect.width + padding * 2
    ) + 'px';
    spotlight.style.height = Math.min(
      window.innerHeight - 8,
      rect.height + padding * 2
    ) + 'px';

    const cardHeight = card.offsetHeight || 280;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top;

    if (spaceBelow >= cardHeight + 24) {
      top = rect.bottom + 16;
    } else if (spaceAbove >= cardHeight + 24) {
      top = rect.top - cardHeight - 16;
    } else {
      top = Math.max(
        12,
        Math.min(window.innerHeight - cardHeight - 12, rect.bottom + 16)
      );
    }

    card.style.top = top + 'px';
  }

  function renderStep() {
    if (!overlay) return;

    const token = ++renderToken;
    const step = steps[stepIndex];

    switchTab(step.tab);

    window.setTimeout(function () {
      if (!overlay || token !== renderToken) return;

      const card = overlay.querySelector('.co-tour-card');

      card.querySelector('h2').textContent = step.title;
      card.querySelector('p').textContent = step.body;
      card.querySelector('.co-tour-counter').textContent =
        (stepIndex + 1) + ' of ' + steps.length;

      const back = card.querySelector('.co-tour-back');
      const next = card.querySelector('.co-tour-next');
      const dots = card.querySelector('.co-tour-dots');

      back.disabled = stepIndex === 0;
      back.style.opacity = stepIndex === 0 ? '.4' : '1';

      next.textContent = stepIndex === steps.length - 1
        ? 'Finish'
        : 'Next';

      dots.replaceChildren();

      steps.forEach(function (_, index) {
        const dot = document.createElement('span');
        dot.className = 'co-tour-dot' +
          (index === stepIndex ? ' active' : '');
        dots.appendChild(dot);
      });

      const target = findTarget(step);

      if (target) {
        target.scrollIntoView({
          behavior: window.matchMedia(
            '(prefers-reduced-motion: reduce)'
          ).matches ? 'auto' : 'smooth',
          block: 'center',
          inline: 'nearest'
        });
      }

      window.setTimeout(function () {
        if (!overlay || token !== renderToken) return;

        positionCard(findTarget(step));
        card.focus({ preventScroll: true });
      }, 180);

    }, 250);
  }

  function finishTour() {
    if (!overlay) return;

    renderToken++;
    overlay.remove();
    overlay = null;

    storageSet(SEEN_KEY, '1');

    switchTab('home');

    if (previousFocus && document.contains(previousFocus)) {
      try {
        previousFocus.focus({ preventScroll: true });
      } catch (_) {}
    }

    previousFocus = null;
  }

  function startTour() {
    if (overlay) {
      stepIndex = 0;
      renderStep();
      return;
    }

    previousFocus = document.activeElement;
    stepIndex = 0;
    overlay = createOverlay();

    const back = overlay.querySelector('.co-tour-back');
    const skip = overlay.querySelector('.co-tour-skip');
    const next = overlay.querySelector('.co-tour-next');

    back.addEventListener('click', function () {
      if (stepIndex > 0) {
        stepIndex--;
        renderStep();
      }
    });

    skip.addEventListener('click', finishTour);

    next.addEventListener('click', function () {
      if (stepIndex === steps.length - 1) {
        finishTour();
      } else {
        stepIndex++;
        renderStep();
      }
    });

    overlay.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        finishTour();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = Array.from(
        overlay.querySelectorAll('button:not([disabled])')
      );

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    renderStep();
  }

  /* Capture phase overrides the legacy replay click handler. */
  document.addEventListener('click', function (event) {
    const replay = event.target.closest('[data-tour-replay]');

    if (!replay) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    startTour();
  }, true);

  /* Keep old overlays removed after app re-renders. */
  let cleanupPending = false;

  const observer = new MutationObserver(function () {
    if (cleanupPending) return;

    cleanupPending = true;

    requestAnimationFrame(function () {
      cleanupPending = false;
      removeOldTour();

      if (overlay) {
        positionCard(findTarget(steps[stepIndex]));
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });

  window.addEventListener('resize', function () {
    if (overlay) positionCard(findTarget(steps[stepIndex]));
  });

  window.addEventListener('orientationchange', function () {
    if (!overlay) return;

    window.setTimeout(function () {
      positionCard(findTarget(steps[stepIndex]));
    }, 250);
  });

  /* Start automatically after completed student sign-in. */
  function studentReady() {
    const auth = window.store && window.store.auth;

    return !!(
      auth &&
      auth.signedIn === true &&
      auth.consented === true &&
      auth.step === 'done'
    );
  }

  function checkFirstTour() {
    if (autoStarted || overlay) return;
    if (!studentReady()) return;
    if (storageGet(SEEN_KEY) === '1') return;

    autoStarted = true;

    window.setTimeout(function () {
      if (
        studentReady() &&
        storageGet(SEEN_KEY) !== '1'
      ) {
        startTour();
      }
    }, 700);
  }

  checkFirstTour();

  const authTimer = window.setInterval(function () {
    if (autoStarted || storageGet(SEEN_KEY) === '1') {
      window.clearInterval(authTimer);
      return;
    }

    checkFirstTour();
  }, 1000);

})();

