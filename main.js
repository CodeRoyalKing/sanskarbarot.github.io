/**
 * Sanskar Barot Portfolio — Progressive Enhancement & Interactive Case Studies
 * Pure vanilla ES module · Zero dependencies · GitHub Pages compatible
 */

(function initPortfolio() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Theme Controller (activates existing [data-theme] token architecture)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const root = document.documentElement;
    const btn = document.getElementById('theme-toggle');
    const label = btn ? btn.querySelector('[data-theme-label]') : null;
    if (!btn) return;

    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function isDarkActive() {
      const explicit = root.getAttribute('data-theme');
      if (explicit === 'dark') return true;
      if (explicit === 'light') return false;
      return systemDark.matches;
    }

    function syncUI() {
      const dark = isDarkActive();
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      if (label) label.textContent = dark ? 'Light' : 'Dark';
    }

    btn.addEventListener('click', () => {
      const next = isDarkActive() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch (_) {}
      syncUI();
    });

    systemDark.addEventListener('change', () => {
      if (!root.hasAttribute('data-theme')) syncUI();
    });

    syncUI();
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }

    toggle.addEventListener('click', () => {
      setOpen(drawer.hidden);
    });

    drawer.querySelectorAll('[data-mobile-link]').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920 && !drawer.hidden) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Choreography (Reveals, Reading Progress & Scroll-Spy)
     ------------------------------------------------------------------------ */
  function initScrollChoreography() {
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

    // Assign subtle staggered delays inside grouped grids/lists
    document.querySelectorAll('[data-reveal-group]').forEach((group) => {
      const children = group.querySelectorAll('[data-reveal]');
      children.forEach((child, idx) => {
        if (!child.hasAttribute('data-reveal-delay')) {
          child.style.transitionDelay = `${Math.min(idx * 48, 192)}ms`;
        }
      });
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.04 }
      );

      revealEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.classList.add('is-visible');
        } else {
          revealObserver.observe(el);
        }
      });
    }

    // Reading progress hairline (rAF-throttled compositor scaleX)
    const progressBar = document.querySelector('[data-progress-bar]');
    if (progressBar) {
      let ticking = false;
      function updateProgress() {
        ticking = false;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      window.addEventListener(
        'scroll',
        () => {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateProgress);
          }
        },
        { passive: true }
      );
      updateProgress();
    }

    // Active section scroll-spy
    const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
    const sections = navLinks
      .map((link) => document.getElementById(link.dataset.navLink))
      .filter(Boolean);

    if (sections.length && 'IntersectionObserver' in window) {
      function setActive(id) {
        navLinks.forEach((link) => {
          if (link.dataset.navLink === id) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }

      const spy = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            setActive(visible[0].target.id);
          }
        },
        { rootMargin: '-18% 0px -65% 0px', threshold: [0, 0.15, 0.4] }
      );

      sections.forEach((sec) => spy.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     4. Networks 1.0 vs. 2.0 Interactive Comparison & Callout Zones
     ------------------------------------------------------------------------ */
  function initNetworksCompare() {
    const shell = document.getElementById('networks-compare');
    if (!shell) return;

    const tabs = shell.querySelectorAll('[data-compare-mode]');
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.compareMode;
        shell.setAttribute('data-mode', mode);
        tabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
      });
    });

    const n2Shot = document.getElementById('n2-shot');
    const calloutBtns = shell.querySelectorAll('[data-highlight-target]');
    calloutBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!n2Shot) return;
        const target = btn.dataset.highlightTarget;
        const already = n2Shot.getAttribute('data-hl-active') === target;
        if (already) {
          n2Shot.removeAttribute('data-hl-active');
          calloutBtns.forEach((b) => b.classList.remove('is-active'));
        } else {
          n2Shot.setAttribute('data-hl-active', target);
          calloutBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Live Token Playground (#demo) with Real-Time Hex & WCAG Contrast
     ------------------------------------------------------------------------ */
  function hslToRgb(h, s, l) {
    const sNorm = s / 100;
    const lNorm = l / 100;
    const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = lNorm - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255),
    ];
  }

  function rgbToHex([r, g, b]) {
    return (
      '#' +
      [r, g, b]
        .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
        .join('')
    );
  }

  function mixBlack([r, g, b], weight) {
    return [r * weight, g * weight, b * weight];
  }

  function relativeLuminance([r, g, b]) {
    const toLin = (c) => {
      const n = c / 255;
      return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }

  function initTokenDemo() {
    const demo = document.getElementById('demo');
    const hueInput = document.getElementById('hue');
    const resetBtn = document.getElementById('reset');
    if (!demo || !hueInput || !resetBtn) return;

    const hueVal = document.getElementById('hue-val');
    const hexP500 = document.getElementById('hex-p500');
    const hexHover = document.getElementById('hex-hover');
    const hexActive = document.getElementById('hex-active');
    const contrastVal = document.getElementById('contrast-val');
    const contrastGrade = document.getElementById('contrast-grade');
    const presetBtns = demo.querySelectorAll('[data-hue-preset]');

    let currentSat = 91;
    let currentLit = 40;

    function applyColor(h, s, l, isDefault) {
      currentSat = s;
      currentLit = l;
      hueInput.value = String(h);
      if (hueVal) hueVal.textContent = `${h}°`;

      if (isDefault) {
        demo.style.removeProperty('--p500');
      } else {
        demo.style.setProperty('--p500', `hsl(${h} ${s}% ${l}%)`);
      }

      const rgb = isDefault ? [9, 118, 196] : hslToRgb(Number(h), s, l);
      const hoverRgb = mixBlack(rgb, 0.78);
      const activeRgb = mixBlack(rgb, 0.58);

      if (hexP500) hexP500.textContent = rgbToHex(rgb);
      if (hexHover) hexHover.textContent = rgbToHex(hoverRgb);
      if (hexActive) hexActive.textContent = rgbToHex(activeRgb);

      const lum = relativeLuminance(rgb);
      const ratio = (1.05) / (lum + 0.05);
      if (contrastVal) contrastVal.textContent = `${ratio.toFixed(1)}:1`;
      if (contrastGrade) {
        if (ratio >= 4.5) {
          contrastGrade.textContent = 'AA Normal';
          contrastGrade.classList.remove('is-warn');
        } else if (ratio >= 3.0) {
          contrastGrade.textContent = 'AA Large';
          contrastGrade.classList.remove('is-warn');
        } else {
          contrastGrade.textContent = 'Use dark ink';
          contrastGrade.classList.add('is-warn');
        }
      }
    }

    hueInput.addEventListener('input', () => {
      presetBtns.forEach((b) => b.classList.remove('is-active'));
      applyColor(Number(hueInput.value), 91, 40, false);
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        const h = Number(btn.dataset.huePreset);
        const s = Number(btn.dataset.sat || 91);
        const l = Number(btn.dataset.lit || 40);
        applyColor(h, s, l, h === 205 && s === 91 && l === 40);
      });
    });

    resetBtn.addEventListener('click', () => {
      presetBtns.forEach((b, i) => b.classList.toggle('is-active', i === 0));
      applyColor(205, 91, 40, true);
    });

    // Interactive feedback when clicking matrix buttons
    demo.querySelectorAll('[data-demo-btn]').forEach((btn) => {
      let timer = null;
      btn.addEventListener('click', () => {
        btn.textContent = 'Saved ✓';
        clearTimeout(timer);
        timer = setTimeout(() => {
          btn.textContent = 'Save';
        }, 850);
      });
    });

    applyColor(205, 91, 40, true);
  }

  /* ------------------------------------------------------------------------
     6. Interactive Case-Study Micro-Demos
     ------------------------------------------------------------------------ */
  function initLmsWorkspace() {
    const root = document.getElementById('lms-workspace');
    if (!root) return;

    const lessons = Array.from(root.querySelectorAll('[data-lesson-idx]'));
    const progressFill = document.getElementById('lms-progress-fill');
    const progressText = document.getElementById('lms-progress-text');
    const lessonBadge = document.getElementById('lms-lesson-badge');
    const prevBtn = document.getElementById('lms-prev');
    const nextBtn = document.getElementById('lms-next');
    let currentIndex = 2;

    function selectLesson(idx) {
      const clamped = Math.max(0, Math.min(lessons.length - 1, idx));
      currentIndex = clamped;
      lessons.forEach((btn, i) => {
        btn.classList.toggle('cur', i === clamped);
        const title = btn.dataset.title || '';
        if (i === clamped) {
          btn.textContent = `▶ ${title}`;
        } else if (i < clamped) {
          btn.classList.add('done');
          btn.textContent = `✓ ${title}`;
        } else {
          btn.classList.remove('done');
          btn.textContent = `○ ${title}`;
        }
      });

      const activeBtn = lessons[clamped];
      const pct = activeBtn ? activeBtn.dataset.pct || '42' : '42';
      const title = activeBtn ? activeBtn.dataset.title || '' : '';
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressText) progressText.textContent = `${pct}% complete`;
      if (lessonBadge) lessonBadge.textContent = `Lesson 2.${clamped + 1} · ${title}`;
    }

    lessons.forEach((btn, i) => {
      btn.addEventListener('click', () => selectLesson(i));
    });

    if (prevBtn) prevBtn.addEventListener('click', () => selectLesson(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => selectLesson(currentIndex + 1));

    const tabBtns = root.querySelectorAll('[data-lms-tab]');
    const panels = root.querySelectorAll('[data-lms-panel]');
    tabBtns.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.lmsTab;
        tabBtns.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('sel', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach((p) => {
          p.hidden = p.dataset.lmsPanel !== target;
        });
      });
    });
  }

  function initUnitDemo() {
    const trigger = document.getElementById('unit-trigger');
    const menu = document.getElementById('unit-menu');
    const valEl = document.getElementById('unit-value');
    const badgeEl = document.getElementById('unit-badge');
    if (!trigger || !menu || !valEl || !badgeEl) return;

    const options = Array.from(menu.querySelectorAll('[role="option"]'));

    trigger.addEventListener('click', () => {
      const nextHidden = !menu.hidden;
      menu.hidden = nextHidden;
      trigger.setAttribute('aria-expanded', String(!nextHidden));
    });

    function choose(opt) {
      options.forEach((o) => {
        const selected = o === opt;
        o.classList.toggle('on', selected);
        o.setAttribute('aria-selected', String(selected));
      });
      badgeEl.textContent = `${opt.dataset.unit} ▾`;
      valEl.textContent = opt.dataset.sample || '12.5';
    }

    options.forEach((opt) => {
      opt.addEventListener('click', () => choose(opt));
      opt.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          choose(opt);
        }
      });
    });
  }

  function initNeumorphicSampler() {
    const surfaceBtn = document.getElementById('neu-surface-btn');
    const surfaceLbl = document.getElementById('neu-surface-label');
    const surfaceSub = document.getElementById('neu-surface-sub');
    if (surfaceBtn) {
      surfaceBtn.addEventListener('click', () => {
        const pressed = surfaceBtn.classList.toggle('is-pressed');
        surfaceBtn.setAttribute('aria-pressed', String(pressed));
        if (surfaceLbl) surfaceLbl.textContent = pressed ? 'Pressed' : 'Raised';
        if (surfaceSub) surfaceSub.textContent = pressed ? 'click to release' : 'click to press';
      });
    }

    const tog = document.getElementById('neu-toggle');
    const togLbl = document.getElementById('neu-toggle-label');
    if (tog) {
      tog.addEventListener('click', () => {
        const on = tog.classList.toggle('is-on');
        tog.setAttribute('aria-checked', String(on));
        if (togLbl) togLbl.textContent = on ? 'toggle · on' : 'toggle · off';
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Accessible Diagram Inspection Lightbox (<dialog>)
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const dialog = document.getElementById('diagram-lightbox');
    const titleEl = document.getElementById('lightbox-title');
    const bodyEl = document.getElementById('lightbox-body');
    const captionEl = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    const zoomBtn = document.getElementById('lightbox-zoom');
    if (!dialog || !bodyEl || !closeBtn || !zoomBtn) return;

    let lastTrigger = null;

    function resetZoom() {
      bodyEl.classList.remove('is-zoomed');
      zoomBtn.setAttribute('aria-pressed', 'false');
      zoomBtn.textContent = 'Zoom 125%';
    }

    function openFromTrigger(trigger) {
      const fig = trigger.closest('figure');
      const source = fig ? fig.querySelector('[data-lightbox-source]') : null;
      const cap = fig ? fig.querySelector('figcaption') : null;
      if (!source) return;

      lastTrigger = trigger;
      resetZoom();

      if (titleEl) titleEl.textContent = trigger.dataset.lightboxTitle || 'Diagram preview';
      bodyEl.innerHTML = '';
      const clone = source.cloneNode(true);
      clone.removeAttribute('id');
      clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      bodyEl.appendChild(clone);

      if (captionEl) captionEl.textContent = cap ? cap.textContent.trim() : '';

      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      closeBtn.focus();
    }

    function closeModal() {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    }

    document.querySelectorAll('[data-lightbox-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => openFromTrigger(btn));
    });

    closeBtn.addEventListener('click', closeModal);

    zoomBtn.addEventListener('click', () => {
      const zoomed = bodyEl.classList.toggle('is-zoomed');
      zoomBtn.setAttribute('aria-pressed', String(zoomed));
      zoomBtn.textContent = zoomed ? 'Fit view' : 'Zoom 125%';
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeModal();
    });

    dialog.addEventListener('cancel', () => {
      if (lastTrigger) {
        const ref = lastTrigger;
        lastTrigger = null;
        requestAnimationFrame(() => ref.focus());
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Hero Headline Typewriter (zero-dependency, reduced-motion safe)
     ------------------------------------------------------------------------ */
  function initHeroTypewriter() {
    const textEl = document.getElementById('hero-typewriter-text');
    const cursorEl = document.getElementById('hero-typewriter-cursor');
    if (!textEl || !cursorEl) return;

    const headlines = [
      'I design the systems behind complex products.',
      'I turn complexity into intuitive experiences.',
      'I build clarity into enterprise workflows.',
    ];

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      textEl.textContent = headlines[0];
      return;
    }

    let headlineIdx = 0;
    let charIdx = headlines[0].length;
    let mode = 'pause'; // 'pause' -> 'deleting' -> 'typing'
    let timerId = null;

    function clearTimer() {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    }

    function setActiveCursor(active) {
      cursorEl.classList.toggle('is-typing', active);
    }

    function step() {
      if (motionQuery.matches) {
        clearTimer();
        setActiveCursor(false);
        textEl.textContent = headlines[0];
        return;
      }

      if (document.visibilityState === 'hidden') {
        timerId = window.setTimeout(step, 400);
        return;
      }

      const current = headlines[headlineIdx];

      if (mode === 'pause') {
        setActiveCursor(false);
        mode = 'deleting';
        timerId = window.setTimeout(step, 2000);
        return;
      }

      if (mode === 'deleting') {
        setActiveCursor(true);
        if (charIdx > 0) {
          charIdx -= 1;
          textEl.textContent = current.slice(0, charIdx);
          timerId = window.setTimeout(step, 28);
        } else {
          headlineIdx = (headlineIdx + 1) % headlines.length;
          mode = 'typing';
          setActiveCursor(false);
          timerId = window.setTimeout(step, 320);
        }
        return;
      }

      // mode === 'typing'
      setActiveCursor(true);
      if (charIdx < current.length) {
        const nextChar = current[charIdx];
        charIdx += 1;
        textEl.textContent = current.slice(0, charIdx);
        const delay = nextChar === ' ' ? 40 : nextChar === '.' ? 90 : 48;
        timerId = window.setTimeout(step, delay);
      } else {
        mode = 'deleting';
        setActiveCursor(false);
        timerId = window.setTimeout(step, 2000);
      }
    }

    motionQuery.addEventListener('change', (e) => {
      if (e.matches) {
        clearTimer();
        setActiveCursor(false);
        textEl.textContent = headlines[0];
      } else if (timerId === null) {
        mode = 'deleting';
        charIdx = headlines[headlineIdx].length;
        timerId = window.setTimeout(step, 2000);
      }
    });

    // Hold the initial headline cleanly for 2s so first paint has zero latency
    textEl.textContent = headlines[0];
    setActiveCursor(false);
    mode = 'deleting';
    timerId = window.setTimeout(step, 2000);
  }

  /* ------------------------------------------------------------------------
     10. Hero Profile Photo Fallback
     ------------------------------------------------------------------------ */
  function initHeroPortrait() {
    const img = document.querySelector('[data-hero-avatar-img]');
    const fallback = document.querySelector('[data-hero-avatar-fallback]');
    if (!img || !fallback) return;

    function showFallback() {
      img.hidden = true;
      fallback.hidden = false;
    }

    function handleError() {
      if (!img.dataset.retriedDistPath) {
        img.dataset.retriedDistPath = 'true';
        img.src = 'profile-photo/profile-photo.jpg';
        return;
      }
      showFallback();
    }

    img.addEventListener('error', handleError);
    img.addEventListener('load', () => {
      img.hidden = false;
      fallback.hidden = true;
    });

    if (img.complete && img.naturalWidth === 0) {
      handleError();
    }
  }

  /* ------------------------------------------------------------------------
     Boot all controllers
     ------------------------------------------------------------------------ */
  initTheme();
  initMobileNav();
  initScrollChoreography();
  initNetworksCompare();
  initTokenDemo();
  initLmsWorkspace();
  initUnitDemo();
  initNeumorphicSampler();
  initLightbox();
  initHeroTypewriter();
  initHeroPortrait();
})();
