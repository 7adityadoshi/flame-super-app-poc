
(function () {
  'use strict';

  if (window.__campusOneCore) return;
  window.__campusOneCore = true;

  /* 1. Remove simulated wording */

  function sanitise(value) {
    if (typeof value !== 'string') return value;

    return value
      .replace(/\s*\(\s*simulated\s*\)/gi, '')
      .replace(/\b(is|are)\s+simulated\s+in\s+(this build|the demo)\b/gi,
        function (_, verb) {
          return verb.toLowerCase() === 'are' ? 'are previews' : 'is a preview';
        })
      .replace(/\bSimulated\s+/g, '')
      .replace(/\bsimulated\s+(?=[a-z])/gi, '')
      .replace(/\bSIMULATED\b/gi, '')
      .replace(/\(\s*\)|\[\s*\]/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.!?;:])/g, '$1')
      .trim();
  }

  function sanitiseDOM(root) {
    if (!root) return;

    const excluded = 'SCRIPT,STYLE,TEXTAREA,INPUT,SELECT,OPTION,[contenteditable="true"],[contenteditable=""]';

    if (root.nodeType === Node.TEXT_NODE) {
      if (root.parentElement && !root.parentElement.closest(excluded)) {
        root.nodeValue = sanitise(root.nodeValue);
      }
      return;
    }

    if (root.nodeType !== Node.ELEMENT_NODE &&
        root.nodeType !== Node.DOCUMENT_NODE &&
        root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;

    if (root.nodeType === Node.ELEMENT_NODE && root.closest(excluded)) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];

    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement && !node.parentElement.closest(excluded)) {
        nodes.push(node);
      }
    }

    nodes.forEach(node => {
      node.nodeValue = sanitise(node.nodeValue);
    });

    const elements = root.querySelectorAll
      ? root.querySelectorAll('[aria-label],[title],[placeholder],[data-t]')
      : [];

    elements.forEach(el => {
      if (el.closest(excluded)) return;

      ['aria-label', 'title', 'placeholder', 'data-t'].forEach(attr => {
        if (el.hasAttribute(attr)) {
          el.setAttribute(attr, sanitise(el.getAttribute(attr)));
        }
      });
    });

    if (root.nodeType === Node.ELEMENT_NODE) {
      ['aria-label', 'title', 'placeholder', 'data-t'].forEach(attr => {
        if (root.hasAttribute(attr)) {
          root.setAttribute(attr, sanitise(root.getAttribute(attr)));
        }
      });
    }
  }

  sanitiseDOM(document.body);

  /* Sanitise future mutations, with animation-frame debounce. */

  let pending = false;

  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = true;

    requestAnimationFrame(() => {
      pending = false;
      sanitiseDOM(document.body);
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });

  /* Wrap toast function without changing its calling context. */

  if (typeof window.showToast === 'function' &&
      !window.showToast.__campusSanitised) {
    const original = window.showToast;

    function safeToast() {
      const args = Array.from(arguments).map(arg => {
        if (typeof arg === 'string') return sanitise(arg);

        if (arg && typeof arg === 'object' && !Array.isArray(arg)) {
          const copy = Object.assign({}, arg);

          ['title', 'subtitle', 'message', 'description', 'text'].forEach(key => {
            if (typeof copy[key] === 'string') {
              copy[key] = sanitise(copy[key]);
            }
          });

          return copy;
        }

        return arg;
      });

      return original.apply(this, args);
    }

    safeToast.__campusSanitised = true;
    window.showToast = safeToast;
  }

  /* 2. Full screen button and fallback instructions */

  const expandSVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true">
      <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3"/>
      <path d="M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3"/>
    </svg>`;

  const compressSVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true">
      <path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/>
    </svg>`;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'co-fullscreen';
  button.setAttribute('aria-label', 'Full screen');
  button.innerHTML = expandSVG;

  const sheet = document.createElement('section');
  sheet.className = 'co-fullscreen-sheet';
  sheet.hidden = true;
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', 'How to open full screen');

  sheet.innerHTML = `
    <strong>Open Campus One full screen</strong>
    <p>iPhone Safari: Tap Share, then Add to Home Screen. Open Campus One from your Home Screen.</p>
    <p>Android Chrome: Open the menu, then choose Add to Home screen or Install app.</p>
    <button type="button" data-co-close>Got it</button>
  `;

  document.body.append(button, sheet);

  function activeFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateButton() {
    const active = activeFullscreen();

    button.innerHTML = active ? compressSVG : expandSVG;
    button.setAttribute('aria-label',
      active ? 'Exit full screen' : 'Full screen');
    button.title = active ? 'Exit full screen' : 'Full screen';

    if (active) sheet.hidden = true;
  }

  function showFallback() {
    sheet.hidden = false;
  }

  button.addEventListener('click', async function () {
    const root = document.documentElement;

    if (activeFullscreen()) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        } else {
          showFallback();
        }
      } catch (_) {
        showFallback();
      }
      return;
    }

    const request = root.requestFullscreen || root.webkitRequestFullscreen;

    if (typeof request !== 'function') {
      showFallback();
      return;
    }

    try {
      const result = request.call(root);
      if (result && typeof result.then === 'function') {
        await result;
      }
      updateButton();
    } catch (_) {
      showFallback();
    }
  });

  sheet.addEventListener('click', function (event) {
    if (event.target.closest('[data-co-close]')) {
      sheet.hidden = true;
    }
  });

  document.addEventListener('fullscreenchange', updateButton);
  document.addEventListener('webkitfullscreenchange', updateButton);

  updateButton();

})();
;(function(){var t;function h(){document.body.classList.add('v3-scrolling');clearTimeout(t);t=setTimeout(function(){document.body.classList.remove('v3-scrolling')},700)}window.addEventListener('scroll',h,true);window.addEventListener('touchmove',h,{passive:true,capture:true});})();

