/**
 * ============================================================
 *  PHUONG NAM — Skeleton Loader System v2.0
 *  Zero-dependency · Shimmer · Dark mode · ARIA · Responsive
 * ============================================================
 *
 *  Usage: Add data-skeleton attribute to any section/div.
 *
 *    <section data-skeleton>
 *      ... real content (images, text, cards) ...
 *    </section>
 *
 *  Optional attributes:
 *    data-sk-template="card-grid"  → use a named template
 *    data-sk-count="8"             → number of items in template
 *    data-no-skeleton              → exclude this element from capture
 */

(function () {
  'use strict';

  /* ── Config ─────────────────────────────────────────────── */
  var CFG = {
    color:       '#E8ECF0',
    darkColor:   '#1e2a3a',
    shimmer:     '#f4f6f9',
    darkShimmer: '#243040',
    bgLight:     '#F4F6F9',
    bgDark:      '#0A1628',
    duration:    '1.5s',
    radius:      8,
    fadeMs:      320,
    safetyMs:    1200,
    retryMs:     120,
  };

  /* ── State ───────────────────────────────────────────────── */
  var TEMPLATES = {};
  var stylesInjected = false;

  /* ── Utilities ───────────────────────────────────────────── */
  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  function getColors() {
    return {
      bg:      isDark() ? CFG.bgDark      : CFG.bgLight,
      bone:    isDark() ? CFG.darkColor   : CFG.color,
      shimmer: isDark() ? CFG.darkShimmer : CFG.shimmer,
    };
  }

  /* ── Inject styles ───────────────────────────────────────── */
  function injectStyles() {
    if (stylesInjected) return;
    stylesInjected = true;

    var style = document.createElement('style');
    style.id = 'sk-system-styles';
    style.textContent = [
      /* Wrapper must be positioned for overlay to anchor */
      '[data-skeleton] { position: relative; }',

      /* Full-section overlay */
      '.sk-overlay {',
      '  position: absolute;',
      '  top: 0; left: 0; right: 0;',
      '  min-height: 100%;',
      '  z-index: 30;',
      '  pointer-events: none;',
      '  opacity: 1;',
      '  transition: opacity ' + CFG.fadeMs + 'ms cubic-bezier(0.4,0,0.2,1);',
      '  overflow: hidden;',
      '}',

      /* Fade out on .sk-loaded */
      '[data-skeleton].sk-loaded > .sk-overlay { opacity: 0; }',

      /* Each bone block */
      '.sk-bone {',
      '  position: absolute;',
      '  overflow: hidden;',
      '  border-radius: ' + CFG.radius + 'px;',
      '}',

      /* Shimmer sweep */
      '.sk-bone::after {',
      '  content: "";',
      '  position: absolute;',
      '  top: 0; bottom: 0;',
      '  width: 60%;',
      '  background: linear-gradient(',
      '    90deg,',
      '    transparent 0%,',
      '    rgba(255,255,255,0.6) 50%,',
      '    transparent 100%',
      '  );',
      '  animation: sk-shimmer ' + CFG.duration + ' ease-in-out infinite;',
      '}',

      '@keyframes sk-shimmer {',
      '  0%   { transform: translateX(-150%); }',
      '  100% { transform: translateX(250%); }',
      '}',

      /* Reduced motion: pulse only */
      '@media (prefers-reduced-motion: reduce) {',
      '  .sk-bone { animation: sk-pulse 2s ease-in-out infinite; }',
      '  .sk-bone::after { display: none; }',
      '  @keyframes sk-pulse {',
      '    0%,100% { opacity: 1; }',
      '    50%     { opacity: 0.55; }',
      '  }',
      '}',
    ].join('\n');

    document.head.appendChild(style);
  }

  /* ── DOM snapshot: auto-reads rendered layout ─────────────── */
  var SKIP_TAGS = { nav:1, header:1, footer:1, script:1, style:1,
                    noscript:1, iframe:1, button:1, a:1, form:1,
                    input:1, select:1, textarea:1, svg:1, path:1, symbol:1 };

  var LEAF_TAGS = { img:1, video:1, canvas:1, picture:1,
                    h1:1, h2:1, h3:1, h4:1, h5:1, h6:1,
                    p:1, span:1, li:1, td:1, th:1 };

  function isVisible(el) {
    var s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') return false;
    /* Elements staged at opacity:0 by GSAP .fade-in-up are still layout-visible */
    if (el.classList.contains('fade-in-up') || el.closest('.fade-in-up')) return true;
    return parseFloat(s.opacity) > 0;
  }

  function autoSnapshot(rootEl) {
    var rootRect = rootEl.getBoundingClientRect();
    if (rootRect.width < 10 || rootRect.height < 10) return [];
    var bones = [];

    function addBone(el) {
      var r = el.getBoundingClientRect();
      var w = r.width;
      var h = r.height;
      if (w < 16 || h < 8) return;
      var top  = r.top  - rootRect.top;
      var left = r.left - rootRect.left;
      if (top  < -10) return;
      if (left < -10) return;
      var s  = getComputedStyle(el);
      var br = Math.min(parseFloat(s.borderRadius) || CFG.radius, 20);
      bones.push({ top: top, left: left, width: w, height: h, radius: br });
    }

    function hasBackground(el) {
      var s = getComputedStyle(el);
      var bg = s.backgroundColor;
      var hasBg = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
      var hasBorder = parseFloat(s.borderTopWidth) > 0 &&
                      parseFloat(s.borderRadius) > 0;
      return hasBg || hasBorder;
    }

    function walk(el, depth) {
      if (depth > 7) return;
      var tag = el.tagName.toLowerCase();
      if (SKIP_TAGS[tag]) return;
      if (el.hasAttribute('data-no-skeleton')) return;
      if (!isVisible(el)) return;

      var isLeaf = LEAF_TAGS[tag] ||
                   el.children.length === 0 ||
                   tag === 'img';

      if (isLeaf) {
        addBone(el);
        return;
      }

      /* Card-like container: render as a single bone */
      if (hasBackground(el) && el.children.length > 0) {
        addBone(el);
        return;
      }

      /* Recurse */
      var children = el.children;
      for (var i = 0; i < children.length; i++) {
        walk(children[i], depth + 1);
      }
    }

    var children = rootEl.children;
    for (var i = 0; i < children.length; i++) {
      walk(children[i], 0);
    }

    return bones;
  }

  /* ── Render bones into overlay ──────────────────────────── */
  function renderBones(bones, overlayEl) {
    var c = getColors();
    overlayEl.style.background = c.bg;

    for (var i = 0; i < bones.length; i++) {
      var b = bones[i];
      var div = document.createElement('div');
      div.className = 'sk-bone';
      div.style.top    = b.top    + 'px';
      div.style.left   = b.left   + 'px';
      div.style.width  = b.width  + 'px';
      div.style.height = b.height + 'px';
      div.style.background    = c.bone;
      div.style.borderRadius  = (b.radius || CFG.radius) + 'px';
      overlayEl.appendChild(div);
    }
  }

  /* ── Wait for eager, visible local images only ──────────── */
  function shouldWaitForImage(img) {
    /* Native lazy images inside carousels or below fold do not load until scrolled */
    if (img.loading === 'lazy' || img.getAttribute('loading') === 'lazy') return false;
    /* Offscreen carousel slides (2..N) should never block initial section reveal */
    var slide = img.closest('.pn-carousel-item');
    if (slide && slide.previousElementSibling) return false;
    /* Skip 3rd-party external icons/trackers so network/adblockers cannot stall UI */
    var rawSrc = img.getAttribute('src') || '';
    if (/^https?:\/\//i.test(rawSrc) && rawSrc.indexOf(window.location.host) === -1) return false;
    return true;
  }

  function waitForImages(el) {
    return new Promise(function (resolve) {
      var allImgs = el.querySelectorAll('img');
      var imgs = [];
      for (var k = 0; k < allImgs.length; k++) {
        if (shouldWaitForImage(allImgs[k])) imgs.push(allImgs[k]);
      }
      if (!imgs.length) { resolve(); return; }
      var done = 0;
      var total = imgs.length;
      function check() { if (++done >= total) resolve(); }
      for (var i = 0; i < imgs.length; i++) {
        var img = imgs[i];
        if (img.complete) { check(); }
        else {
          img.addEventListener('load',  check, { once: true });
          img.addEventListener('error', check, { once: true });
        }
      }
    });
  }

  /* ── Reveal: fade out skeleton ───────────────────────────── */
  function reveal(sectionEl) {
    if (sectionEl.classList.contains('sk-loaded')) return;
    sectionEl.classList.add('sk-loaded');
    var overlay = sectionEl.querySelector(':scope > .sk-overlay');
    if (!overlay) return;
    var removed = false;
    function removeOverlay() {
      if (removed) return;
      removed = true;
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    }
    overlay.addEventListener('transitionend', removeOverlay, { once: true });
    setTimeout(removeOverlay, CFG.fadeMs + 300);
  }

  /* ── Mount overlay for one section ──────────────────────── */
  function mountSkeleton(sectionEl, bones) {
    var rect = sectionEl.getBoundingClientRect();
    var h    = Math.max(rect.height, 200);

    var overlay = document.createElement('div');
    overlay.className   = 'sk-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('role', 'presentation');
    overlay.style.height = h + 'px';

    renderBones(bones, overlay);
    sectionEl.appendChild(overlay);

    /* Safety timer */
    var safetyTimer = setTimeout(function () { reveal(sectionEl); }, CFG.safetyMs);

    waitForImages(sectionEl).then(function () {
      clearTimeout(safetyTimer);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { reveal(sectionEl); });
      } else {
        reveal(sectionEl);
      }
    });
  }

  /* ── Init one section ────────────────────────────────────── */
  function initSection(sectionEl) {
    if (sectionEl.hasAttribute('data-sk-active')) return;
    sectionEl.setAttribute('data-sk-active', '');

    /* Ensure relative positioning */
    var pos = getComputedStyle(sectionEl).position;
    if (pos === 'static') sectionEl.style.position = 'relative';

    var templateName = sectionEl.getAttribute('data-sk-template');
    var count = parseInt(sectionEl.getAttribute('data-sk-count') || '1', 10);

    var bones = [];

    if (templateName && TEMPLATES[templateName]) {
      var rect = sectionEl.getBoundingClientRect();
      bones = TEMPLATES[templateName](count, rect.width, rect.height);
    } else {
      bones = autoSnapshot(sectionEl);
    }

    if (bones.length === 0) {
      /* Retry once — fonts/images may not be laid out yet */
      setTimeout(function () {
        bones = autoSnapshot(sectionEl);
        if (bones.length === 0) { reveal(sectionEl); return; }
        mountSkeleton(sectionEl, bones);
      }, CFG.retryMs);
      return;
    }

    mountSkeleton(sectionEl, bones);
  }

  /* ── Public API ──────────────────────────────────────────── */
  window.SkeletonLoader = {
    /** Initialize all [data-skeleton] sections on the page */
    init: function () {
      injectStyles();
      var sections = document.querySelectorAll('[data-skeleton]');
      for (var i = 0; i < sections.length; i++) {
        initSection(sections[i]);
      }
    },
    /** Initialize a single section element */
    initSection: function (el) {
      injectStyles();
      initSection(el);
    },
    /** Manually reveal a section (skip remaining wait) */
    reveal: reveal,
    /** Register a named template:
     *  fn(count, containerWidth, containerHeight) → Array of bone objects
     *  bone: { top, left, width, height, radius? }  (all in px)
     */
    registerTemplate: function (name, fn) {
      TEMPLATES[name] = fn;
    },
  };

  /* ── Auto-init on DOMContentLoaded ──────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      window.SkeletonLoader.init();
    });
  } else {
    window.SkeletonLoader.init();
  }

}());
