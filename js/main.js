/* ==========================================================================
   MELTLIS BLOG — Main Choreography, Zero-Reload SPA Tide Engine & Starry Header
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isStandaloneSubpage = document.body.classList.contains('is-subpage');
  const HOME_TITLE = 'Meltlis · Metlis的小窝';

  /* ---------- 1. Unified Opening: Pure Blue -> Ripples -> Recede to 1/3 -> Info Above ---------- */
  const waterStage = $('#water-stage');
  const heroInfo = $('#hero-info');
  const header = $('#site-header');
  const scrollBox = $('#scroll-box');
  const skipBtn = $('#skip-intro-btn');
  const menuBtn = $('#menu-btn');
  const navCluster = $('#nav-cluster');
  const domainsWrap = $('#domains');
  const domainsSticky = $('#domains-sticky');
  const domainsTrack = $('#domains-track');
  let domainSlides = domainsSticky ? $$('.domain-slide', domainsSticky) : [];
  const postsSec = $('#posts');
  const toTopBtn = $('#to-top-btn');
  const progressBar = $('#reading-progress');
  const subHero = isStandaloneSubpage ? $('#sub-hero') : null;

  let runToken = 0;
  let spaState = 'closed'; // 'closed' | 'rising' | 'open' | 'swapping' | 'ebbing'
  let homeTideBusy = false;

  function closeMobileMenu() {
    if (menuBtn) menuBtn.classList.remove('opened');
    if (navCluster) navCluster.classList.remove('opened');
  }

  if (menuBtn && navCluster) {
    menuBtn.addEventListener('click', () => {
      menuBtn.classList.toggle('opened');
      navCluster.classList.toggle('opened');
    });
  }

  function settleHeroImmediate() {
    runToken++;
    document.documentElement.classList.remove('is-loading', 'ebb-to-about', 'ebb-prepaint');
    document.documentElement.style.backgroundColor = '';
    if (waterStage) {
      waterStage.style.transform = '';
      waterStage.classList.add('receded');
    }
    if (window.WaterEngine) window.WaterEngine.setReceded(true, true);
    if (skipBtn) skipBtn.classList.add('is-hidden');
    if (heroInfo) heroInfo.classList.add('revealed');
    if (header) header.classList.remove('is-hidden-intro');
    if (scrollBox) scrollBox.classList.add('show');
    sessionStorage.setItem('meltlis_intro_v2', '1');
    layoutDomains();
    onScroll();
  }

  function interruptIntroIfRunning() {
    if (document.documentElement.classList.contains('is-loading')
      || document.documentElement.classList.contains('ebb-to-about')) {
      settleHeroImmediate();
    }
  }

  function waitForLoad() {
    if (document.readyState === 'complete') return Promise.resolve();
    return new Promise((resolve) => {
      window.addEventListener('load', resolve, { once: true });
      setTimeout(resolve, 1800);
    });
  }

  async function playIntroSequence() {
    if (!waterStage) {
      if (header) header.classList.remove('is-hidden-intro');
      return;
    }

    // Returning from standalone post.html / resume.html -> About: Stage 2 of Ebb-Tide
    if (document.documentElement.classList.contains('ebb-to-about')) {
      runToken++;
      sessionStorage.setItem('meltlis_intro_v2', '1');
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
      if (skipBtn) skipBtn.classList.add('is-hidden');
      if (window.WaterEngine) window.WaterEngine.resetToPureBlue();
      if (header) {
        header.classList.remove('is-hidden-intro');
        header.classList.add('on-water');
      }
      layoutDomains();
      document.documentElement.classList.remove('ebb-prepaint');
      document.documentElement.style.backgroundColor = '';

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          waterStage.classList.add('receded');
          if (window.WaterEngine) window.WaterEngine.setReceded(true, false);

          setTimeout(() => {
            onScroll();
          }, 135);

          setTimeout(() => {
            if (heroInfo) heroInfo.classList.add('revealed');
            onScroll();
          }, 230);

          setTimeout(() => {
            document.documentElement.classList.remove('ebb-to-about');
            document.documentElement.classList.add('skip-intro');
            onScroll();
          }, 960);
        });
      });
      return;
    }

    const alreadySkipped = document.documentElement.classList.contains('skip-intro');
    if (alreadySkipped || reduceMotion || window.scrollY > 48) {
      sessionStorage.setItem('meltlis_intro_v2', '1');
      settleHeroImmediate();
      return;
    }

    const myToken = ++runToken;
    // Mark intro seen immediately so refreshing mid-animation never traps or replays unexpectedly!
    sessionStorage.setItem('meltlis_intro_v2', '1');
    document.documentElement.classList.add('is-loading');
    // Shore ocean stays at bottom 1/3 (initially white waves + white water); upper 2/3 starts as starry sky
    waterStage.classList.add('receded');
    if (header) {
      header.classList.remove('is-hidden-intro');
      header.classList.add('on-water');
    }

    // Poise ~300ms so the "Starry Sky over White Ocean" seascape reads clearly at a glance
    await wait(300);
    if (myToken !== runToken) return;

    const meltDuration = 1620;
    const meltDone = (window.WaterEngine && typeof window.WaterEngine.playStarryMeltToOcean === 'function')
      ? window.WaterEngine.playStarryMeltToOcean(meltDuration)
      : wait(900);

    // Navbar color transitions automatically on the exact frame white daylight clears y < 32px (__meltlisSyncHeader).
    // Around ~940ms into the melt, upper 2/3 daylight is clear and the lower ocean is turning blue -> float profile in!
    await wait(940);
    if (myToken !== runToken) return;
    if (heroInfo) heroInfo.classList.add('revealed');
    onScroll();

    await meltDone;
    if (myToken !== runToken) return;
    if (window.WaterEngine) window.WaterEngine.setReceded(true, true);

    await wait(240);
    if (myToken !== runToken) return;
    if (scrollBox) scrollBox.classList.add('show');
    sessionStorage.setItem('meltlis_intro_v2', '1');
    document.documentElement.classList.remove('is-loading');
    layoutDomains();
    onScroll();
  }

  if (waterStage) {
    waterStage.addEventListener('transitionend', () => {
      if (spaState === 'closed') onScroll();
    });
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      sessionStorage.setItem('meltlis_intro_v2', '1');
      settleHeroImmediate();
    });
  }

  function triggerHomeIntroReplay() {
    closeMobileMenu();
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.classList.remove('skip-intro', 'ebb-to-about');
    document.documentElement.classList.add('is-loading');
    setActiveNavSection('about');

    [waterStage, header, scrollBox].forEach((el) => { if (el) el.style.transition = 'none'; });
    waterStage.style.transform = '';
    waterStage.classList.add('receded');
    if (heroInfo) heroInfo.classList.remove('revealed');
    if (header) {
      header.classList.remove('is-hidden-intro', 'is-sticky');
      header.classList.add('on-water');
    }
    if (scrollBox) scrollBox.classList.remove('show');
    if (window.WaterEngine && typeof window.WaterEngine.resetToStarryNight === 'function') {
      window.WaterEngine.resetToStarryNight();
    }
    if (window.WaveRain && typeof window.WaveRain.roll === 'function') {
      window.WaveRain.roll();
    }
    void waterStage.offsetHeight;
    [waterStage, header, scrollBox].forEach((el) => { if (el) el.style.transition = ''; });

    playIntroSequence();
  }

  const replayBtn = $('[data-replay-intro]');
  if (replayBtn && waterStage) {
    replayBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (homeTideBusy || spaState === 'rising' || spaState === 'swapping' || spaState === 'ebbing') return;
      if (spaState === 'open') {
        closeSpaToIntroReplay();
        return;
      }
      triggerHomeIntroReplay();
    });
  }

  if (/[?&]intro=1\b/.test(location.search) && window.history && history.replaceState) {
    history.replaceState(null, '', location.pathname + location.hash);
  }

  /* ---------- 1b. Thermal Power Saving: Pause Off-Screen & Unfocused SVG Waves ---------- */
  let isWindowFocused = document.hasFocus ? document.hasFocus() : true;
  const syncWindowBlurClass = () => {
    document.documentElement.classList.toggle('is-window-blurred', !isWindowFocused || document.hidden);
  };
  window.addEventListener('focus', () => {
    isWindowFocused = true;
    syncWindowBlurClass();
  }, { passive: true });
  window.addEventListener('blur', () => {
    isWindowFocused = false;
    syncWindowBlurClass();
  }, { passive: true });
  document.addEventListener('visibilitychange', syncWindowBlurClass);

  if ('IntersectionObserver' in window) {
    const waveObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      });
    }, { threshold: 0 });
    $$('.waves').forEach((w) => waveObserver.observe(w));
  } else {
    $$('.waves').forEach((w) => w.classList.add('is-in-view'));
  }

  function syncBackgroundPower() {
    if (window.CausticsEngine && typeof window.CausticsEngine.syncActivity === 'function') {
      window.CausticsEngine.syncActivity();
    }
    if (typeof window.__meltlisSyncHomeMediaPower === 'function') {
      window.__meltlisSyncHomeMediaPower();
    }
    if (window.WaveRain && typeof window.WaveRain.sync === 'function') {
      window.WaveRain.sync();
    }
  }

  function pauseVideosIn(container) {
    if (!container) return;
    $$('video', container).forEach((v) => {
      if (!v.paused) v.pause();
    });
  }

  /* ---------- 2. Continuous Ocean Gradient + Native Sticky Horizontal Highlight ---------- */
  let maxTrackShift = 0;

  const OCEAN_KEYS = [
    { p: 0.00, top: [60, 142, 222], mid: [40, 117, 210], bot: [25, 93, 196] },
    { p: 0.34, top: [30, 96, 196],  mid: [19, 69, 174],  bot: [11, 47, 152] },
    { p: 0.68, top: [12, 46, 146],  mid: [6, 28, 128],   bot: [3, 18, 116] },
    { p: 1.00, top: [1, 13, 110],   mid: [1, 13, 110],   bot: [1, 13, 110] },
  ];

  function lerpRgb(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function sampleOceanGradient(p) {
    const cp = clamp(p, 0, 1);
    let k0 = OCEAN_KEYS[0];
    let k1 = OCEAN_KEYS[OCEAN_KEYS.length - 1];
    for (let i = 0; i < OCEAN_KEYS.length - 1; i++) {
      if (cp >= OCEAN_KEYS[i].p && cp <= OCEAN_KEYS[i + 1].p) {
        k0 = OCEAN_KEYS[i];
        k1 = OCEAN_KEYS[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, k1.p - k0.p);
    const localT = (cp - k0.p) / span;
    const st = localT * localT * (3 - 2 * localT);
    const cTop = lerpRgb(k0.top, k1.top, st);
    const cMid = lerpRgb(k0.mid, k1.mid, st);
    const cBot = lerpRgb(k0.bot, k1.bot, st);
    return `linear-gradient(180deg, ${cTop} 0%, ${cMid} 52%, ${cBot} 100%)`;
  }

  function isDesktopDomains() {
    return window.innerWidth > 750;
  }

  function layoutDomains() {
    if (!domainsWrap || !domainsSticky || !domainsTrack) return;
    domainSlides = $$('.domain-slide', domainsSticky);
    if (!isDesktopDomains()) {
      domainsWrap.style.height = '';
      domainsTrack.style.transform = '';
      domainsSticky.style.background = '';
      return;
    }
    maxTrackShift = Math.max(360, domainsTrack.scrollWidth - window.innerWidth + 96);
    domainsWrap.style.height = `${Math.round(window.innerHeight + maxTrackShift * 1.06)}px`;
    updateDomainsOnScroll();
  }
  window.__meltlisRefreshDomains = layoutDomains;

  function updateDomainsOnScroll() {
    if (!domainsWrap || !domainsSticky || !domainsTrack) return;
    const vh = Math.max(1, window.innerHeight);
    const rect = domainsWrap.getBoundingClientRect();

    const submerge = clamp((vh * 0.85 - rect.top) / (vh * 0.85), 0, 1);
    const pin = clamp(-rect.top / (vh * 0.65), 0, 1);

    if (!isDesktopDomains()) {
      const mobSpan = Math.max(1, domainsWrap.offsetHeight - vh * 0.5);
      const mobProg = clamp(-rect.top / mobSpan, 0, 1);
      if (window.CausticsEngine) {
        window.CausticsEngine.update({ progress: mobProg, submerge, pin });
      }
      return;
    }

    const runway = Math.max(1, domainsWrap.offsetHeight - vh);
    const scrolled = clamp(-rect.top, 0, runway);
    const progress = scrolled / runway;

    domainsTrack.style.transform = `translate3d(${(-progress * maxTrackShift).toFixed(2)}px, 0, 0)`;
    domainsSticky.style.background = sampleOceanGradient(progress);

    const slideCount = Math.max(1, domainSlides.length);
    const domainIdx = Math.min(slideCount - 1, Math.floor(progress * slideCount));
    domainSlides.forEach((sl, idx) => {
      sl.classList.toggle('active', idx === domainIdx);
    });

    if (window.CausticsEngine) {
      window.CausticsEngine.update({ progress, submerge, pin });
    }
  }

  /* ---------- 3. Seamless Header State, Active Nav Spy & Custom Silky Smooth Scroll ---------- */
  let smoothScrollRaf = 0;
  let navLockUntil = 0;

  function cancelSmoothScroll() {
    if (smoothScrollRaf) {
      cancelAnimationFrame(smoothScrollRaf);
      smoothScrollRaf = 0;
    }
  }

  ['wheel', 'touchstart', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, (e) => {
      if (evt === 'keydown' && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        return;
      }
      cancelSmoothScroll();
    }, { passive: true });
  });

  function setActiveNavSection(secName) {
    if (!header) return;
    $$('.nav-links a[data-nav-sec]', header).forEach((a) => {
      a.classList.toggle('active', a.getAttribute('data-nav-sec') === secName);
    });
  }

  function smoothScrollElementTo(scroller, rawTargetY) {
    cancelSmoothScroll();
    const isWin = scroller === window;
    const maxScroll = isWin
      ? Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      : Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const targetY = clamp(Math.round(rawTargetY), 0, maxScroll);
    if (reduceMotion) {
      if (isWin) window.scrollTo(0, targetY);
      else scroller.scrollTop = targetY;
      return;
    }
    const startY = isWin ? window.scrollY : scroller.scrollTop;
    const delta = targetY - startY;
    if (Math.abs(delta) < 2) return;

    const duration = clamp(380 + Math.abs(delta) * 0.105, 450, 800);
    const startTime = performance.now();

    function step(now) {
      const p = clamp((now - startTime) / duration, 0, 1);
      const ease = p < 0.5
        ? 4 * p * p * p
        : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const cur = Math.round(startY + delta * ease);
      if (isWin) window.scrollTo(0, cur);
      else scroller.scrollTop = cur;
      if (p < 1) {
        smoothScrollRaf = requestAnimationFrame(step);
      } else {
        smoothScrollRaf = 0;
        if (isWin) onScroll();
      }
    }
    smoothScrollRaf = requestAnimationFrame(step);
  }

  function smoothScrollToY(rawTargetY) {
    smoothScrollElementTo(window, rawTargetY);
  }
  window.__meltlisSmoothScrollTo = smoothScrollToY;

  function computeHomeSectionTargetY(secName) {
    if (secName === 'about') return 0;
    if (secName === 'domains' && domainsWrap) {
      return Math.max(0, Math.round(domainsWrap.getBoundingClientRect().top + window.scrollY));
    }
    if (secName === 'posts') {
      const stageEl = $('#starry-posts-stage') || postsSec;
      return Math.max(0, Math.round((stageEl ? stageEl.getBoundingClientRect().top + window.scrollY - 88 : 0)));
    }
    return 0;
  }

  const navTideStage = $('#nav-tide-stage');
  const navTideVeil = $('#nav-tide-veil');
  const navTideSheet = $('#nav-tide-sheet');

  const HIGHLIGHTS_TOP_GRAD = 'linear-gradient(180deg, rgb(60,142,222) 0%, rgb(40,117,210) 52%, rgb(25,93,196) 100%)';
  const POSTS_STAGE_GRAD = 'linear-gradient(180deg, rgb(2,20,118) 0%, rgb(6,52,162) 52%, rgb(3,122,216) 100%)';

  function resetNavTideOverlay() {
    if (!navTideStage) return;
    navTideStage.hidden = true;
    if (navTideVeil) {
      navTideVeil.style.transition = 'none';
      navTideVeil.style.opacity = '0';
      navTideVeil.style.background = '';
    }
    if (navTideSheet) {
      navTideSheet.style.transition = 'none';
      navTideSheet.style.opacity = '1';
      navTideSheet.style.transform = 'translate3d(0, 112vh, 0)';
    }
  }

  function triggerHomeArrivalReveal(secName, delayMs = 0) {
    const root = document.documentElement;
    const prepClass = secName === 'domains' ? 'nav-tide-prep-domains' : (secName === 'posts' ? 'nav-tide-prep-posts' : '');
    if (!prepClass) return;
    root.classList.add(prepClass);
    setTimeout(() => {
      requestAnimationFrame(() => {
        root.classList.add('nav-tide-settling');
        root.classList.remove(prepClass);
        setTimeout(() => {
          root.classList.remove('nav-tide-settling');
        }, 560);
      });
    }, delayMs);
  }

  // Silky Tide Choreography between Homepage Sections (About <-> Highlights <-> Posts) — zero violent long-distance scroll!
  function runHomeSectionTideTransition(fromSec, toSec) {
    interruptIntroIfRunning();
    if (window.WaveRain && typeof window.WaveRain.roll === 'function' && fromSec !== toSec) {
      window.WaveRain.roll();
    }
    const destY = computeHomeSectionTargetY(toSec);
    if (reduceMotion || !navTideStage || fromSec === toSec) {
      navLockUntil = performance.now() + 860;
      setActiveNavSection(toSec);
      smoothScrollToY(destY);
      return;
    }
    if (homeTideBusy) return;
    homeTideBusy = true;
    cancelSmoothScroll();
    navLockUntil = performance.now() + 1400;
    setActiveNavSection(toSec);

    const root = document.documentElement;

    // CASE 1: About -> Highlights or About -> Posts (Rising Surface Cyan Tide -> Deepens into Ocean/Starry Sky)
    if (fromSec === 'about' && (toSec === 'domains' || toSec === 'posts') && waterStage) {
      const targetGrad = toSec === 'domains' ? HIGHLIGHTS_TOP_GRAD : POSTS_STAGE_GRAD;
      root.classList.add('tide-leaving');

      navTideStage.hidden = false;
      navTideVeil.style.transition = 'none';
      navTideVeil.style.background = targetGrad;
      navTideVeil.style.opacity = '0';
      navTideSheet.style.transition = 'none';
      navTideSheet.style.transform = 'translate3d(0, 115vh, 0)';
      void navTideStage.offsetHeight;

      if (window.WaterEngine && typeof window.WaterEngine.riseToPureBlue === 'function') {
        window.WaterEngine.riseToPureBlue(300);
      }
      waterStage.style.transition = 'transform 0.34s cubic-bezier(0.32, 0, 0.2, 1)';
      waterStage.classList.remove('receded');
      waterStage.style.transform = 'translate3d(0, -64px, 0)';

      setTimeout(() => {
        if (header) header.classList.add('on-water');
      }, 175);

      requestAnimationFrame(() => {
        navTideVeil.style.transition = 'opacity 0.24s ease 0.11s';
        navTideVeil.style.opacity = '1';
      });

      setTimeout(() => {
        waterStage.style.transition = 'none';
        waterStage.style.transform = '';
        waterStage.classList.add('receded');
        if (window.WaterEngine) window.WaterEngine.setReceded(true, true);
        void waterStage.offsetHeight;
        waterStage.style.transition = '';

        root.classList.remove('tide-leaving');
        triggerHomeArrivalReveal(toSec, 0);
        window.scrollTo(0, destY);
        updateDomainsOnScroll();
        if (typeof window.__meltlisPaintHomeStarsNow === 'function') {
          window.__meltlisPaintHomeStarsNow();
        }

        requestAnimationFrame(() => {
          navTideVeil.style.transition = 'opacity 0.34s ease';
          navTideVeil.style.opacity = '0';
          setTimeout(() => {
            resetNavTideOverlay();
            homeTideBusy = false;
            onScroll();
          }, 360);
        });
      }, 355);
      return;
    }

    // CASE 2: Highlights -> Posts (Rising Deep-Starry Wave sweeps upward over the sunlit ocean)
    if (fromSec === 'domains' && toSec === 'posts') {
      root.classList.add('tide-leaving');
      if (header) header.classList.add('on-water');

      navTideStage.hidden = false;
      navTideVeil.style.transition = 'none';
      navTideVeil.style.opacity = '0';
      navTideSheet.style.transition = 'none';
      navTideSheet.style.opacity = '1';
      navTideSheet.style.transform = 'translate3d(0, 108vh, 0)';
      void navTideSheet.offsetHeight;

      requestAnimationFrame(() => {
        navTideSheet.style.transition = 'transform 0.38s cubic-bezier(0.32, 0, 0.2, 1)';
        navTideSheet.style.transform = 'translate3d(0, 0, 0)';
      });

      setTimeout(() => {
        root.classList.remove('tide-leaving');
        triggerHomeArrivalReveal('posts', 0);
        window.scrollTo(0, destY);
        updateDomainsOnScroll();
        if (typeof window.__meltlisPaintHomeStarsNow === 'function') {
          window.__meltlisPaintHomeStarsNow();
        }

        requestAnimationFrame(() => {
          navTideSheet.style.transition = 'opacity 0.34s ease';
          navTideSheet.style.opacity = '0';
          setTimeout(() => {
            resetNavTideOverlay();
            homeTideBusy = false;
            onScroll();
          }, 355);
        });
      }, 390);
      return;
    }

    // CASE 3: Posts -> Highlights (Ebb-Tide: Starry night wave drops smoothly downward to unveil sunlit Highlights ocean!)
    if (fromSec === 'posts' && toSec === 'domains') {
      root.classList.add('tide-leaving');
      if (header) header.classList.add('on-water');

      navTideStage.hidden = false;
      navTideVeil.style.transition = 'none';
      navTideVeil.style.opacity = '0';
      navTideSheet.style.transition = 'none';
      navTideSheet.style.transform = 'translate3d(0, 0, 0)';
      navTideSheet.style.opacity = '0';
      void navTideSheet.offsetHeight;

      requestAnimationFrame(() => {
        navTideSheet.style.transition = 'opacity 0.18s ease';
        navTideSheet.style.opacity = '1';
      });

      setTimeout(() => {
        root.classList.remove('tide-leaving');
        triggerHomeArrivalReveal('domains', 90);
        window.scrollTo(0, destY);
        updateDomainsOnScroll();

        requestAnimationFrame(() => {
          navTideSheet.style.transition = 'transform 0.44s cubic-bezier(0.32, 0, 0.2, 1)';
          navTideSheet.style.transform = 'translate3d(0, 112vh, 0)';
          setTimeout(() => {
            resetNavTideOverlay();
            homeTideBusy = false;
            onScroll();
          }, 455);
        });
      }, 190);
      return;
    }

    // CASE 4: Highlights -> About or Posts -> About (Ebb-Tide back to Shore: water brightens to #029eeb and recedes to 1/3!)
    if (toSec === 'about' && waterStage) {
      root.classList.add('tide-leaving');
      navTideStage.hidden = false;
      navTideSheet.style.transition = 'none';
      navTideSheet.style.transform = 'translate3d(0, 115vh, 0)';
      navTideVeil.style.transition = 'none';
      navTideVeil.style.background = '#029eeb';
      navTideVeil.style.opacity = '0';
      void navTideVeil.offsetHeight;

      requestAnimationFrame(() => {
        navTideVeil.style.transition = 'opacity 0.25s ease';
        navTideVeil.style.opacity = '1';
      });

      setTimeout(() => {
        root.classList.remove('tide-leaving');
        waterStage.style.transition = 'none';
        waterStage.style.transform = '';
        waterStage.classList.remove('receded');
        if (heroInfo) heroInfo.classList.remove('revealed');
        if (window.WaterEngine) window.WaterEngine.resetToPureBlue();
        if (toTopBtn) toTopBtn.classList.remove('show');
        window.scrollTo(0, 0);
        updateDomainsOnScroll();
        void waterStage.offsetHeight;

        resetNavTideOverlay();
        waterStage.style.transition = 'transform 0.84s cubic-bezier(0.22, 1, 0.36, 1)';

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            waterStage.classList.add('receded');
            if (window.WaterEngine) window.WaterEngine.setReceded(true, false);

            setTimeout(() => {
              if (header) header.classList.remove('on-water');
            }, 130);

            setTimeout(() => {
              if (heroInfo) heroInfo.classList.add('revealed');
            }, 210);

            setTimeout(() => {
              waterStage.style.transition = '';
              homeTideBusy = false;
              onScroll();
            }, 860);
          });
        });
      }, 260);
      return;
    }

    homeTideBusy = false;
    smoothScrollToY(destY);
  }
  window.__meltlisNavSectionTide = runHomeSectionTideTransition;

  $$('[data-scroll]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      const sec = link.getAttribute('data-nav-sec') || 'about';
      if (homeTideBusy || spaState === 'rising' || spaState === 'swapping' || spaState === 'ebbing') {
        e.preventDefault();
        return;
      }
      if (spaState === 'open') {
        e.preventDefault();
        closeMobileMenu();
        closeSpaSubpage(sec, false, true);
        return;
      }
      const target = href ? $(href) : null;
      if (!target) return;
      e.preventDefault();
      closeMobileMenu();

      const curSec = getCurrentHomeSection();
      runHomeSectionTideTransition(curSec, sec);
    });
  });

  function getCurrentHomeSection() {
    const vh = Math.max(1, window.innerHeight);
    if (postsSec && postsSec.getBoundingClientRect().top <= vh * 0.42) return 'posts';
    if (domainsWrap && domainsWrap.getBoundingClientRect().top <= vh * 0.42) return 'domains';
    return 'about';
  }

  function onScroll() {
    if (document.documentElement.classList.contains('is-loading') && window.scrollY > 40) {
      settleHeroImmediate();
      return;
    }
    if (homeTideBusy || spaState === 'open' || spaState === 'rising' || spaState === 'swapping') return;
    const y = window.scrollY;
    const vh = Math.max(1, window.innerHeight);
    if (header) {
      header.classList.toggle('is-sticky', y > 36);
      let onWaterOrStars = false;
      if (subHero && subHero.getBoundingClientRect().bottom > 56) {
        onWaterOrStars = true;
      }
      if (waterStage) {
        // Once waterStage has receded to bottom 1/3 and scroll is near top, Hero behind navbar is white (#ffffff)
        const isHeroTopSettled = waterStage.classList.contains('receded') && y < 48;
        if (!isHeroTopSettled && waterStage.getBoundingClientRect().top <= 36) {
          onWaterOrStars = true;
        }
      }
      if (window.WaterEngine && typeof window.WaterEngine.isSkyDarkAtHeader === 'function' && window.WaterEngine.isSkyDarkAtHeader()) {
        onWaterOrStars = true;
      }
      if (domainsWrap && domainsWrap.getBoundingClientRect().top <= 28) onWaterOrStars = true;
      if (postsSec && postsSec.getBoundingClientRect().top <= 28) onWaterOrStars = true;
      header.classList.toggle('on-water', onWaterOrStars);

      if (!isStandaloneSubpage && performance.now() >= navLockUntil) {
        setActiveNavSection(getCurrentHomeSection());
      }
    }
    if (toTopBtn) toTopBtn.classList.toggle('show', y > vh * 0.75);
    if (progressBar && isStandaloneSubpage) {
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      progressBar.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }
    updateDomainsOnScroll();
  }

  window.__meltlisSyncHeader = onScroll;
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', layoutDomains, { passive: true });

  if (toTopBtn) {
    toTopBtn.addEventListener('click', () => {
      const spaEl = $('#spa-subpage');
      if (spaState === 'open' && spaEl) {
        smoothScrollElementTo(spaEl, 0);
      } else {
        smoothScrollToY(0);
      }
    });
  }

  /* ---------- 4. Deterministic Starry-Wave Header Painter (Shared by Standalone & SPA Subpages) ---------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createHeaderStarfield(canvasEl, getStarOffsetFn) {
    if (!canvasEl) return null;
    const hCtx = canvasEl.getContext('2d');
    const COLORS = ['#fef1d0', '#ffffff', '#94b8f2', '#cfe0ff'];
    const rand = mulberry32(20260401);
    const hStars = [];
    for (let i = 0; i < 145; i++) {
      const nx = rand();
      const ny = rand();
      const rRoll = rand();
      const rSize = rand();
      const depth = 0.25 + rand() * 0.75;
      const phase = rand() * Math.PI * 2;
      const speed = 0.65 + rand() * 1.65;
      const inCenterBox = Math.abs(nx - 0.5) < 0.24 && Math.abs(ny - 0.5) < 0.16;
      hStars.push({
        nx,
        ny,
        r: (!inCenterBox && rRoll < 0.16) ? (1.15 + rSize * 0.7) : (0.55 + rSize * 0.65),
        depth,
        phase,
        speed,
        color: COLORS[i % COLORS.length],
      });
    }

    let hw = 1;
    let hh = 1;
    let hdpr = 1;
    let active = false;
    let headerInViewport = true;
    let raf = 0;
    let lastPaintMs = 0;
    const HEADER_STAR_INTERVAL_MS = 41.6; // 24 FPS gentle twinkle

    function resize() {
      hdpr = Math.min(window.devicePixelRatio || 1, 1.5);
      hw = Math.max(1, canvasEl.clientWidth || window.innerWidth);
      hh = Math.max(1, canvasEl.clientHeight || window.innerHeight);
      const tw = Math.floor(hw * hdpr);
      const th = Math.floor(hh * hdpr);
      if (canvasEl.width !== tw || canvasEl.height !== th) {
        canvasEl.width = tw;
        canvasEl.height = th;
        hCtx.setTransform(hdpr, 0, 0, hdpr, 0, 0);
      }
    }

    function paintFrame() {
      const offset = getStarOffsetFn();
      const t = reduceMotion ? 1.0 : ((Date.now() % 3600000) * 0.001);
      hCtx.clearRect(0, 0, hw, hh);
      for (let i = 0; i < hStars.length; i++) {
        const st = hStars[i];
        const x = st.nx * hw;
        let y = (st.ny * hh - offset * st.depth * 0.12) % hh;
        if (y < 0) y += hh;
        const tw = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
        hCtx.globalAlpha = tw * 0.86;
        hCtx.fillStyle = st.color;
        hCtx.beginPath();
        hCtx.arc(x, y, st.r, 0, Math.PI * 2);
        hCtx.fill();
      }
      hCtx.globalAlpha = 1;
      lastPaintMs = performance.now();
    }

    function canAnimate() {
      return active && headerInViewport && !document.hidden && isWindowFocused && !reduceMotion;
    }

    function loop(nowMs) {
      if (!canAnimate()) {
        raf = 0;
        return;
      }
      if (nowMs - lastPaintMs >= HEADER_STAR_INTERVAL_MS) {
        paintFrame();
      }
      raf = requestAnimationFrame(loop);
    }

    if ('IntersectionObserver' in window) {
      const hio = new IntersectionObserver((entries) => {
        headerInViewport = entries[0].isIntersecting;
        if (canAnimate() && !raf) raf = requestAnimationFrame(loop);
      }, { threshold: 0 });
      hio.observe(canvasEl);
    }

    window.addEventListener('resize', () => {
      if (active) {
        resize();
        paintFrame();
      }
    }, { passive: true });

    const resumeIfAllowed = () => {
      if (canAnimate() && !raf) raf = requestAnimationFrame(loop);
    };
    document.addEventListener('visibilitychange', resumeIfAllowed);
    window.addEventListener('focus', resumeIfAllowed, { passive: true });

    return {
      start() {
        active = true;
        headerInViewport = true;
        resize();
        paintFrame();
        if (canAnimate() && !raf) raf = requestAnimationFrame(loop);
      },
      stop() {
        active = false;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      paintNow() {
        resize();
        paintFrame();
      },
    };
  }

  const incomingTide = window.__MELTLIS_TIDE_IN || null;
  let activeStarOffset = (incomingTide && typeof incomingTide.starOffset === 'number') ? incomingTide.starOffset : 0;

  if (isStandaloneSubpage) {
    const standaloneStars = createHeaderStarfield($('#sub-hero-stars'), () => activeStarOffset);
    if (standaloneStars) standaloneStars.start();
  }

  /* ---------- 5. Article Math & Hydration Helpers ---------- */
  function renderMathInTarget(container) {
    if (container && typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false,
      });
    }
  }

  window.__renderPostMath = () => {
    renderMathInTarget($('#article-prose'));
    renderMathInTarget($('#spa-prose'));
  };

  function hydratePostContainer(slug, els, scrollRoot) {
    const posts = window.MELTLIS_POSTS || [];
    if (!posts.length || !els.proseEl) return null;
    let idx = posts.findIndex((p) => p.slug === slug);
    if (idx < 0) idx = 0;
    const post = posts[idx];

    document.title = `${post.title} | Meltlis`;
    if (els.titleEl) {
      els.titleEl.className = '';
      els.titleEl.textContent = post.title;
    }
    if (els.metaEl) els.metaEl.textContent = `${post.date}  ·  ${post.cat}`;
    els.proseEl.innerHTML = post.html;

    if (post.toc && post.toc.length >= 2 && els.tocList && els.tocAside) {
      els.tocAside.hidden = false;
      if (els.shellEl) els.shellEl.classList.remove('no-toc');
      els.tocList.innerHTML = post.toc.map((item, i) => `
        <li class="toc-lv${item.level}">
          <a href="#${item.id}" class="${i === 0 ? 'active' : ''}">${item.text}</a>
        </li>
      `).join('');
    } else {
      if (els.tocAside) els.tocAside.hidden = true;
      if (els.shellEl) els.shellEl.classList.add('no-toc');
      if (els.tocList) els.tocList.innerHTML = '';
    }

    if (els.navCards) {
      const prev = idx > 0 ? posts[idx - 1] : null;
      const next = idx < posts.length - 1 ? posts[idx + 1] : null;
      els.navCards.innerHTML = `
        ${prev ? `<a href="${prev.url}" class="post-nav-card"><small>← Newer</small><strong>${prev.title}</strong></a>` : '<span></span>'}
        ${next ? `<a href="${next.url}" class="post-nav-card is-right"><small>Older →</small><strong>${next.title}</strong></a>` : '<span></span>'}
      `;
    }

    renderMathInTarget(els.proseEl);
    return { post, scrollRoot };
  }

  // Standalone post.html hydration
  if (isStandaloneSubpage && $('#article-prose')) {
    const params = new URLSearchParams(location.search);
    const reqSlug = params.get('slug') || 'rodrigues';
    const res = hydratePostContainer(reqSlug, {
      titleEl: $('#post-title'),
      metaEl: $('#post-meta'),
      proseEl: $('#article-prose'),
      shellEl: $('#article-shell'),
      tocAside: $('#toc-aside'),
      tocList: $('#toc-list'),
      navCards: $('#post-nav-cards'),
    }, window);

    if (res && res.post.toc && res.post.toc.length >= 2) {
      const tocList = $('#toc-list');
      const tocLinks = $$('a', tocList);
      const headings = res.post.toc.map((t) => document.getElementById(t.id)).filter(Boolean);
      window.addEventListener('scroll', () => {
        let activeId = headings[0] ? headings[0].id : '';
        headings.forEach((h) => {
          if (h.getBoundingClientRect().top <= 140) activeId = h.id;
        });
        tocLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
      }, { passive: true });
    }
  }

  // Code copy handler
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy-code]');
    if (!btn) return;
    const card = btn.closest('.code-card');
    const codeEl = card ? card.querySelector('code') : null;
    if (!codeEl) return;
    try {
      await navigator.clipboard.writeText(codeEl.textContent);
      btn.textContent = '已复制';
      setTimeout(() => { btn.textContent = '复制'; }, 1500);
    } catch (_) {
      btn.textContent = '复制失败';
    }
  });

  /* ---------- 6. Zero-Reload In-Place SPA Tide Engine (Homepage <-> Post / Resume) ---------- */
  const spaEl = $('#spa-subpage');
  const spaProgress = $('#spa-reading-progress');
  const spaSubHero = $('#spa-sub-hero');
  const spaSubSky = $('#spa-sub-sky');
  const spaSubGrad = $('#spa-sub-grad');
  const spaSubInner = $('#spa-sub-inner');
  const spaTitle = $('#spa-title');
  const spaMeta = $('#spa-meta');
  const spaSheet = $('#spa-sheet');
  const spaMain = $('#spa-main');
  const spaBodyWrap = $('#spa-body-wrap');
  const spaArticleShell = $('#spa-article-shell');
  const spaProse = $('#spa-prose');
  const spaPostNav = $('#spa-post-nav');
  const spaTocAside = $('#spa-toc-aside');
  const spaTocList = $('#spa-toc-list');
  const spaResumeSheet = $('#spa-resume-sheet');
  const spaFooter = $('#spa-footer');
  const spaFooterBack = $('#spa-footer-back');

  const spaStars = spaEl ? createHeaderStarfield($('#spa-sub-stars'), () => activeStarOffset) : null;
  let savedHomeScrollY = 0;
  let savedHomeSection = 'about';
  let savedVisibleBottomWaveY = null;
  let currentSpaKind = null; // 'post' | 'resume'
  let currentSpaSlug = null;

  function hydrateSpaView(kind, slug) {
    currentSpaKind = kind;
    currentSpaSlug = kind === 'post' ? (slug || 'rodrigues') : null;

    if (kind === 'resume') {
      document.title = 'Resume | Meltlis';
      if (spaTitle) {
        spaTitle.className = 'sub-hero-en-title';
        spaTitle.textContent = 'Resume';
      }
      if (spaMeta) spaMeta.textContent = 'Curriculum Vitae · Meltlis';
      if (spaArticleShell) spaArticleShell.hidden = true;
      if (spaResumeSheet) spaResumeSheet.hidden = false;
      if (spaProgress) {
        spaProgress.hidden = true;
        spaProgress.style.width = '0%';
      }
      if (spaFooterBack) spaFooterBack.textContent = '← 返回首页';
    } else {
      if (spaArticleShell) spaArticleShell.hidden = false;
      if (spaResumeSheet) spaResumeSheet.hidden = true;
      if (spaProgress) {
        spaProgress.hidden = false;
        spaProgress.style.width = '0%';
      }
      if (spaFooterBack) spaFooterBack.textContent = '← 返回全部文章';
      hydratePostContainer(currentSpaSlug, {
        titleEl: spaTitle,
        metaEl: spaMeta,
        proseEl: spaProse,
        shellEl: spaArticleShell,
        tocAside: spaTocAside,
        tocList: spaTocList,
        navCards: spaPostNav,
      }, spaEl);
    }
  }

  function onSpaScroll() {
    if (!spaEl || spaEl.hidden) return;
    const y = spaEl.scrollTop;
    const vh = Math.max(1, window.innerHeight);
    if (header && (spaState === 'open' || spaState === 'rising')) {
      header.classList.toggle('is-sticky', y > 36);
      const heroBottom = spaSubHero ? spaSubHero.getBoundingClientRect().bottom : 0;
      header.classList.toggle('on-water', heroBottom > 56);
    }
    if (toTopBtn && spaState === 'open') {
      toTopBtn.classList.toggle('show', y > vh * 0.75);
    }
    if (spaProgress && !spaProgress.hidden) {
      const max = Math.max(1, spaEl.scrollHeight - spaEl.clientHeight);
      spaProgress.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }
    if (currentSpaKind === 'post' && spaTocList && spaProse) {
      const tocLinks = $$('a', spaTocList);
      if (tocLinks.length) {
        const headings = $$('h2[id], h3[id]', spaProse);
        let activeId = headings[0] ? headings[0].id : '';
        headings.forEach((h) => {
          if (h.getBoundingClientRect().top <= 140) activeId = h.id;
        });
        tocLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
      }
    }
  }

  if (spaEl) {
    spaEl.addEventListener('scroll', onSpaScroll, { passive: true });
  }

  if (spaTocList && spaEl && spaProse) {
    spaTocList.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const targetH = spaProse.querySelector(`#${CSS.escape(id)}`);
      if (!targetH) return;
      e.preventDefault();
      const top = targetH.getBoundingClientRect().top - spaEl.getBoundingClientRect().top + spaEl.scrollTop - 88;
      smoothScrollElementTo(spaEl, top);
    });
  }

  // Open Article or Resume in-place with zero page reload & synchronous rising white tide!
  function openSpaSubpage(kind, slug, pushHistory) {
    if (!spaEl || !spaSheet || !spaSubHero) return;
    interruptIntroIfRunning();
    if (window.WaveRain && typeof window.WaveRain.roll === 'function') {
      window.WaveRain.roll();
    }
    cancelSmoothScroll();
    spaState = 'rising';

    const vh = Math.max(1, window.innerHeight);
    savedHomeScrollY = Math.round(window.scrollY);
    savedHomeSection = getCurrentHomeSection();
    savedVisibleBottomWaveY = null;
    try {
      sessionStorage.setItem('meltlis_return_ctx', JSON.stringify({
        section: savedHomeSection,
        scrollY: savedHomeScrollY,
      }));
    } catch (_) {}

    const starState = window.__meltlisStarState || null;
    activeStarOffset = (savedHomeSection === 'posts' && starState)
      ? starState.starOffset
      : (postsSec ? Math.max(0, -postsSec.getBoundingClientRect().top) : 0);

    const defaultStartWaveY = Math.round(vh + Math.min(112, vh * 0.115));
    let startWaveY = defaultStartWaveY;
    const bottomWaves = $('#starry-bottom-waves');
    if (savedHomeSection === 'posts' && bottomWaves) {
      const wb = bottomWaves.getBoundingClientRect();
      if (wb.top < vh) {
        startWaveY = Math.round(clamp(wb.bottom, vh * 0.45, defaultStartWaveY));
        savedVisibleBottomWaveY = startWaveY;
      }
    }

    hydrateSpaView(kind, slug);

    if (pushHistory && window.history && history.pushState) {
      const nextUrl = kind === 'resume' ? 'resume.html' : `post.html?slug=${encodeURIComponent(currentSpaSlug)}`;
      history.pushState({ spaView: kind, slug: currentSpaSlug }, '', nextUrl);
    }

    // Update navbar active tab
    setActiveNavSection(kind === 'resume' ? 'resume' : 'posts');
    if (header) header.classList.remove('is-sticky');
    if (toTopBtn) toTopBtn.classList.remove('show');

    const fromAboutWater = savedHomeSection === 'about' && Boolean(waterStage);
    if (!fromAboutWater && header) {
      header.classList.add('on-water');
    }

    // Prepare Frame 0 of #spa-subpage (transparent sky, sheet below bottom wave horizon)
    spaEl.classList.remove('is-settled', 'is-ebbing');
    spaEl.hidden = false;
    spaEl.setAttribute('aria-hidden', 'false');
    spaEl.scrollTop = 0;
    document.documentElement.classList.add('spa-subpage-open', 'tide-leaving');
    const spaWavesSvg = $('.waves', spaEl);
    if (spaWavesSvg) spaWavesSvg.classList.add('is-in-view');
    syncBackgroundPower();

    if (spaStars) spaStars.start();

    const heroH = Math.max(180, spaSubHero.offsetHeight);
    const riseY = Math.max(120, Math.round(startWaveY - heroH));
    const skyScale = ((heroH + riseY) / heroH).toFixed(4);

    [spaSubSky, spaSubGrad, spaSubInner, spaSheet, spaBodyWrap, spaFooter].forEach((el) => {
      if (el) el.style.transition = 'none';
    });
    if (spaMain) spaMain.style.marginTop = '';
    spaSheet.style.position = '';
    spaSheet.style.top = '';
    spaSheet.style.left = '';
    spaSheet.style.right = '';
    spaSheet.style.transform = `translate3d(0, ${riseY}px, 0)`;

    if (spaSubSky) spaSubSky.style.opacity = '0';
    if (spaSubGrad) {
      spaSubGrad.style.height = `${heroH}px`;
      spaSubGrad.style.transform = `scaleY(${skyScale})`;
    }
    if (spaSubInner) {
      spaSubInner.style.opacity = '0';
      spaSubInner.style.transform = 'translate3d(0, 14px, 0)';
    }
    [spaBodyWrap, spaFooter].forEach((el) => {
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, 16px, 0)';
      }
    });

    void spaSheet.offsetHeight;

    const launchWhiteTideRise = () => {
      requestAnimationFrame(() => {
        if (spaState !== 'rising') return;
        spaSheet.style.transition = 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)';
        spaSheet.style.transform = 'translate3d(0, 0, 0)';

        if (spaSubSky) {
          spaSubSky.style.transition = 'opacity 0.54s ease';
          spaSubSky.style.opacity = '1';
        }
        if (spaSubGrad) {
          spaSubGrad.style.transition = 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1)';
          spaSubGrad.style.transform = 'scaleY(1)';
        }
        if (spaSubInner) {
          spaSubInner.style.transition = 'opacity 0.52s ease 0.05s, transform 0.58s cubic-bezier(0.16, 1, 0.3, 1) 0.05s';
          spaSubInner.style.opacity = '1';
          spaSubInner.style.transform = 'translate3d(0, 0, 0)';
        }
        [spaBodyWrap, spaFooter].forEach((el) => {
          if (el) {
            el.style.transition = 'opacity 0.52s ease 0.07s, transform 0.58s cubic-bezier(0.16, 1, 0.3, 1) 0.07s';
            el.style.opacity = '1';
            el.style.transform = 'translate3d(0, 0, 0)';
          }
        });

        setTimeout(() => {
          if (spaState !== 'rising') return;
          spaState = 'open';
          spaEl.classList.add('is-settled');
          document.documentElement.classList.remove('tide-leaving');
          if (fromAboutWater && waterStage) {
            waterStage.style.transition = 'none';
            waterStage.style.transform = '';
            waterStage.classList.add('receded');
            if (window.WaterEngine) window.WaterEngine.setReceded(true, true);
            void waterStage.offsetHeight;
            waterStage.style.transition = '';
          }
          onSpaScroll();
        }, 640);
      });
    };

    if (fromAboutWater) {
      if (window.WaterEngine && typeof window.WaterEngine.riseToPureBlue === 'function') {
        window.WaterEngine.riseToPureBlue(240);
      }
      waterStage.style.transition = 'transform 0.27s cubic-bezier(0.32, 0, 0.2, 1)';
      waterStage.classList.remove('receded');
      waterStage.style.transform = 'translate3d(0, -64px, 0)';
      setTimeout(() => {
        if (header) header.classList.add('on-water');
      }, 155);
      setTimeout(launchWhiteTideRise, 235);
    } else {
      requestAnimationFrame(launchWhiteTideRise);
    }
  }

  // Switch between Subpages in-place (Post <-> Resume, or Newer / Older Post): Gentle Tide Breath!
  function swapSpaSubpage(nextKind, nextSlug, pushHistory) {
    if (!spaEl || !spaSheet || !spaSubHero) return;
    if (window.WaveRain && typeof window.WaveRain.roll === 'function') {
      window.WaveRain.roll();
    }
    cancelSmoothScroll();
    spaState = 'swapping';

    const vh = Math.max(1, window.innerHeight);
    const heroH = Math.max(180, spaSubHero.offsetHeight);
    const rawTop = spaSheet.getBoundingClientRect().top;
    const pinTop = Math.round(clamp(rawTop, 0, vh * 0.62));
    const dipWaveBaseY = Math.round(Math.max(pinTop + 200, vh * 0.66));

    setActiveNavSection(nextKind === 'resume' ? 'resume' : 'posts');
    if (header) {
      header.classList.remove('is-sticky');
      header.classList.add('on-water');
    }

    spaEl.classList.remove('is-settled');
    spaEl.classList.add('is-ebbing');

    spaSheet.style.transition = 'none';
    spaSheet.style.position = 'fixed';
    spaSheet.style.top = `${pinTop}px`;
    spaSheet.style.left = '0';
    spaSheet.style.right = '0';
    spaSheet.style.transform = 'translate3d(0, 0, 0)';
    if (spaMain) spaMain.style.marginTop = `${Math.round(rawTop - pinTop)}px`;
    if (spaSubGrad) {
      spaSubGrad.style.transition = 'none';
      spaSubGrad.style.height = `${heroH}px`;
      spaSubGrad.style.transform = `scaleY(${(Math.max(heroH, pinTop) / heroH).toFixed(4)})`;
    }
    void spaSheet.offsetHeight;

    requestAnimationFrame(() => {
      spaSheet.style.transition = 'transform 0.23s cubic-bezier(0.4, 0, 0.68, 1)';
      spaSheet.style.transform = `translate3d(0, ${dipWaveBaseY - pinTop}px, 0)`;
      if (spaSubGrad) {
        spaSubGrad.style.transition = 'transform 0.23s cubic-bezier(0.4, 0, 0.68, 1)';
        spaSubGrad.style.transform = `scaleY(${(dipWaveBaseY / heroH).toFixed(4)})`;
      }
      if (spaSubInner) {
        spaSubInner.style.transition = 'opacity 0.18s ease, transform 0.2s ease';
        spaSubInner.style.opacity = '0';
        spaSubInner.style.transform = 'translate3d(0, 8px, 0)';
      }
      [spaBodyWrap, spaFooter].forEach((el) => {
        if (el) {
          el.style.transition = 'opacity 0.18s ease, transform 0.2s ease';
          el.style.opacity = '0';
          el.style.transform = 'translate3d(0, 10px, 0)';
        }
      });

      setTimeout(() => {
        if (spaState !== 'swapping') return;
        pauseVideosIn(spaProse);
        hydrateSpaView(nextKind, nextSlug);
        if (pushHistory && window.history && history.pushState) {
          const nextUrl = nextKind === 'resume' ? 'resume.html' : `post.html?slug=${encodeURIComponent(currentSpaSlug)}`;
          history.pushState({ spaView: nextKind, slug: currentSpaSlug }, '', nextUrl);
        }

        spaEl.classList.remove('is-ebbing');
        spaEl.scrollTop = 0;
        if (spaMain) spaMain.style.marginTop = '';
        spaSheet.style.transition = 'none';
        spaSheet.style.position = '';
        spaSheet.style.top = '';
        spaSheet.style.left = '';
        spaSheet.style.right = '';

        const newHeroH = Math.max(180, spaSubHero.offsetHeight);
        const riseY = Math.max(90, dipWaveBaseY - newHeroH);
        spaSheet.style.transform = `translate3d(0, ${riseY}px, 0)`;
        if (spaSubGrad) {
          spaSubGrad.style.transition = 'none';
          spaSubGrad.style.height = `${newHeroH}px`;
          spaSubGrad.style.transform = `scaleY(${((newHeroH + riseY) / newHeroH).toFixed(4)})`;
        }
        void spaSheet.offsetHeight;

        requestAnimationFrame(() => {
          spaSheet.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
          spaSheet.style.transform = 'translate3d(0, 0, 0)';
          if (spaSubGrad) {
            spaSubGrad.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
            spaSubGrad.style.transform = 'scaleY(1)';
          }
          if (spaSubInner) {
            spaSubInner.style.transition = 'opacity 0.44s ease 0.04s, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.04s';
            spaSubInner.style.opacity = '1';
            spaSubInner.style.transform = 'translate3d(0, 0, 0)';
          }
          [spaBodyWrap, spaFooter].forEach((el) => {
            if (el) {
              el.style.transition = 'opacity 0.44s ease 0.05s, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.05s';
              el.style.opacity = '1';
              el.style.transform = 'translate3d(0, 0, 0)';
            }
          });

          setTimeout(() => {
            if (spaState !== 'swapping') return;
            spaState = 'open';
            spaEl.classList.add('is-settled');
            onSpaScroll();
          }, 515);
        });
      }, 235);
    });
  }

  // Close Article or Resume back to Homepage in-place: zero page reload, zero flash, live homepage unveiled directly!
  function closeSpaSubpage(requestedTarget, restoreSavedScroll, pushHistory) {
    if (!spaEl || !spaSheet || !spaSubHero) return;
    if (window.WaveRain && typeof window.WaveRain.roll === 'function') {
      window.WaveRain.roll();
    }
    cancelSmoothScroll();

    const vh = Math.max(1, window.innerHeight);
    const rawTop = spaSheet.getBoundingClientRect().top;
    const pinTop = Math.round(clamp(rawTop, 0, vh * 0.65));
    const heroH = Math.max(180, spaSubHero.offsetHeight);

    spaState = 'ebbing';
    const targetSec = requestedTarget === 'auto' ? (savedHomeSection || 'posts') : requestedTarget;

    // 1. Pin #spa-sheet at its exact current viewport pixel BEFORE unlocking background scroll
    spaEl.classList.remove('is-settled');
    spaEl.classList.add('is-ebbing');
    spaSheet.style.transition = 'none';
    spaSheet.style.position = 'fixed';
    spaSheet.style.top = `${pinTop}px`;
    spaSheet.style.left = '0';
    spaSheet.style.right = '0';
    spaSheet.style.transform = 'translate3d(0, 0, 0)';
    if (spaMain) spaMain.style.marginTop = `${Math.round(rawTop - pinTop)}px`;
    if (spaSubGrad) {
      spaSubGrad.style.transition = 'none';
      spaSubGrad.style.height = `${heroH}px`;
      spaSubGrad.style.transform = `scaleY(${(Math.max(heroH, pinTop) / heroH).toFixed(4)})`;
    }

    // 2. Position live <main> underneath #spa-subpage to exact destination scrollY and paint stars/caustics!
    pauseVideosIn(spaProse);
    document.documentElement.classList.remove('spa-subpage-open', 'tide-leaving');
    syncBackgroundPower();
    layoutDomains();

    let destY = 0;
    const canRestoreExact = restoreSavedScroll && targetSec === savedHomeSection;
    if (canRestoreExact) {
      destY = savedHomeScrollY;
    } else {
      destY = computeHomeSectionTargetY(targetSec);
    }

    // If returning to About, hold #water-stage at 0% pure #029eeb while white wave ebbs, then smoothly recede to 1/3!
    if (targetSec === 'about' && waterStage) {
      waterStage.style.transition = 'none';
      waterStage.style.transform = '';
      waterStage.classList.remove('receded');
      if (heroInfo) heroInfo.classList.remove('revealed');
      if (window.WaterEngine) window.WaterEngine.resetToPureBlue();
      void waterStage.offsetHeight;
    } else if (targetSec === 'domains' || targetSec === 'posts') {
      triggerHomeArrivalReveal(targetSec, 130);
    }

    window.scrollTo(0, destY);
    updateDomainsOnScroll();
    if (typeof window.__meltlisPaintHomeStarsNow === 'function') {
      window.__meltlisPaintHomeStarsNow();
    }

    navLockUntil = performance.now() + 1200;
    setActiveNavSection(targetSec);
    document.title = HOME_TITLE;
    if (pushHistory && window.history && history.pushState) {
      history.pushState({ spaView: 'home', section: targetSec }, '', 'index.html');
    }

    const fullDropWaveY = Math.round(vh + Math.min(116, vh * 0.12));
    let ebbEndWaveY = fullDropWaveY;
    if (canRestoreExact && targetSec === 'posts' && typeof savedVisibleBottomWaveY === 'number') {
      ebbEndWaveY = Math.max(pinTop + 140, savedVisibleBottomWaveY);
    }

    const ebbMs = targetSec === 'about' ? 390 : 450;
    void spaSheet.offsetHeight;

    // 3. Run synchronous Ebb-Tide: white wave drops down while #spa-sub-sky dissolves to unveil live <main>!
    requestAnimationFrame(() => {
      spaSheet.style.transition = `transform ${ebbMs}ms cubic-bezier(0.32, 0, 0.2, 1)`;
      spaSheet.style.transform = `translate3d(0, ${ebbEndWaveY - pinTop}px, 0)`;

      if (spaSubGrad) {
        spaSubGrad.style.transition = `transform ${ebbMs}ms cubic-bezier(0.32, 0, 0.2, 1)`;
        spaSubGrad.style.transform = `scaleY(${(ebbEndWaveY / heroH).toFixed(4)})`;
      }
      if (spaSubSky) {
        spaSubSky.style.transition = `opacity ${ebbMs - 25}ms ease`;
        spaSubSky.style.opacity = '0';
      }
      if (spaSubInner) {
        spaSubInner.style.transition = 'opacity 0.22s ease, transform 0.25s ease';
        spaSubInner.style.opacity = '0';
        spaSubInner.style.transform = 'translate3d(0, 10px, 0)';
      }
      [spaBodyWrap, spaFooter].forEach((el) => {
        if (el) {
          el.style.transition = 'opacity 0.21s ease, transform 0.25s ease';
          el.style.opacity = '0';
          el.style.transform = 'translate3d(0, 12px, 0)';
        }
      });

      setTimeout(() => {
        if (spaState !== 'ebbing') return;
        spaState = 'closed';
        if (spaStars) spaStars.stop();
        spaEl.hidden = true;
        spaEl.setAttribute('aria-hidden', 'true');
        spaEl.classList.remove('is-ebbing', 'is-settled');
        [spaSubSky, spaSubGrad, spaSubInner, spaSheet, spaMain, spaBodyWrap, spaFooter].forEach((el) => {
          if (el) el.removeAttribute('style');
        });

        if (targetSec === 'about' && waterStage) {
          waterStage.style.transition = 'transform 0.82s cubic-bezier(0.22, 1, 0.36, 1)';
          requestAnimationFrame(() => {
            waterStage.classList.add('receded');
            if (window.WaterEngine) window.WaterEngine.setReceded(true, false);
            setTimeout(() => {
              if (header && spaState === 'closed') header.classList.remove('on-water');
            }, 125);
            setTimeout(() => {
              if (heroInfo) heroInfo.classList.add('revealed');
            }, 200);
            setTimeout(() => {
              waterStage.style.transition = '';
              onScroll();
            }, 840);
          });
          return;
        }

        onScroll();
        if (typeof window.__meltlisPaintHomeStarsNow === 'function') {
          window.__meltlisPaintHomeStarsNow();
        }
      }, ebbMs + 10);
    });
  }

  function closeSpaToIntroReplay() {
    if (!spaEl || !spaSheet || !spaSubHero || !waterStage) return;
    cancelSmoothScroll();
    const vh = Math.max(1, window.innerHeight);
    const rawTop = spaSheet.getBoundingClientRect().top;
    const pinTop = Math.round(clamp(rawTop, 0, vh * 0.65));
    const heroH = Math.max(180, spaSubHero.offsetHeight);

    spaState = 'ebbing';
    spaEl.classList.remove('is-settled');
    spaEl.classList.add('is-ebbing');
    spaSheet.style.transition = 'none';
    spaSheet.style.position = 'fixed';
    spaSheet.style.top = `${pinTop}px`;
    spaSheet.style.left = '0';
    spaSheet.style.right = '0';
    spaSheet.style.transform = 'translate3d(0, 0, 0)';
    if (spaMain) spaMain.style.marginTop = `${Math.round(rawTop - pinTop)}px`;

    // Stage starry sky over lower ocean underneath before ebbing so white wave drops seamlessly into the seascape!
    pauseVideosIn(spaProse);
    document.documentElement.classList.remove('spa-subpage-open', 'tide-leaving', 'skip-intro', 'ebb-to-about');
    document.documentElement.classList.add('is-loading');
    syncBackgroundPower();
    window.scrollTo(0, 0);
    waterStage.style.transition = 'none';
    waterStage.style.transform = '';
    waterStage.classList.add('receded');
    if (heroInfo) heroInfo.classList.remove('revealed');
    if (window.WaterEngine && typeof window.WaterEngine.resetToStarryNight === 'function') {
      window.WaterEngine.resetToStarryNight();
    }
    if (window.WaveRain && typeof window.WaveRain.roll === 'function') {
      window.WaveRain.roll();
    }
    void waterStage.offsetHeight;
    waterStage.style.transition = '';

    document.title = HOME_TITLE;
    if (window.history && history.pushState) {
      history.pushState({ spaView: 'home', section: 'about' }, '', 'index.html');
    }

    const fullDropWaveY = Math.round(vh + Math.min(116, vh * 0.12));
    requestAnimationFrame(() => {
      spaSheet.style.transition = 'transform 0.42s cubic-bezier(0.32, 0, 0.2, 1)';
      spaSheet.style.transform = `translate3d(0, ${fullDropWaveY - pinTop}px, 0)`;
      if (spaSubGrad) {
        spaSubGrad.style.transition = 'transform 0.42s cubic-bezier(0.32, 0, 0.2, 1)';
        spaSubGrad.style.transform = `scaleY(${(fullDropWaveY / heroH).toFixed(4)})`;
      }
      if (spaSubSky) {
        spaSubSky.style.transition = 'opacity 0.4s ease';
        spaSubSky.style.opacity = '0';
      }
      if (spaSubInner) {
        spaSubInner.style.transition = 'opacity 0.22s ease';
        spaSubInner.style.opacity = '0';
      }
      [spaBodyWrap, spaFooter].forEach((el) => {
        if (el) {
          el.style.transition = 'opacity 0.22s ease';
          el.style.opacity = '0';
        }
      });

      setTimeout(() => {
        spaState = 'closed';
        if (spaStars) spaStars.stop();
        spaEl.hidden = true;
        spaEl.setAttribute('aria-hidden', 'true');
        spaEl.classList.remove('is-ebbing', 'is-settled');
        [spaSubSky, spaSubGrad, spaSubInner, spaSheet, spaMain, spaBodyWrap, spaFooter].forEach((el) => {
          if (el) el.removeAttribute('style');
        });
        if (header) {
          header.classList.remove('is-hidden-intro', 'is-sticky');
          header.classList.add('on-water');
        }
        playIntroSequence();
      }, 430);
    });
  }

  // Browser Back / Forward support for in-place SPA history states
  if (spaEl) {
    window.addEventListener('popstate', () => {
      if (spaState === 'rising' || spaState === 'swapping' || spaState === 'ebbing') return;
      const path = location.pathname;
      if (/\/post\.html$/i.test(path)) {
        const slug = new URLSearchParams(location.search).get('slug') || 'rodrigues';
        if (spaState === 'open') swapSpaSubpage('post', slug, false);
        else openSpaSubpage('post', slug, false);
      } else if (/\/resume\.html$/i.test(path)) {
        if (spaState === 'open') swapSpaSubpage('resume', null, false);
        else openSpaSubpage('resume', null, false);
      } else if (spaState === 'open') {
        closeSpaSubpage('auto', true, false);
      }
    });
  }

  /* ---------- 7. Boot & Standalone Subpage Fallback Choreography ---------- */
  layoutDomains();

  const incomingEbb = window.__MELTLIS_EBB_IN || null;
  if (!isStandaloneSubpage && incomingEbb && (incomingEbb.target === 'domains' || incomingEbb.target === 'posts')) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    let targetY = 0;
    if (incomingEbb.target === 'domains' && domainsWrap) {
      targetY = (typeof incomingEbb.scrollY === 'number')
        ? incomingEbb.scrollY
        : computeHomeSectionTargetY('domains');
      setActiveNavSection('domains');
    } else if (incomingEbb.target === 'posts') {
      targetY = (typeof incomingEbb.scrollY === 'number')
        ? incomingEbb.scrollY
        : computeHomeSectionTargetY('posts');
      setActiveNavSection('posts');
    }
    navLockUntil = performance.now() + 650;
    window.scrollTo(0, Math.round(targetY));
    onScroll();
    if (typeof window.__meltlisPaintHomeStarsNow === 'function') {
      window.__meltlisPaintHomeStarsNow();
    }
    document.documentElement.classList.remove('ebb-prepaint');
    document.documentElement.style.backgroundColor = '';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.add('ebb-settling');
        document.documentElement.classList.remove('ebb-entering');
        setTimeout(() => {
          document.documentElement.classList.remove('ebb-settling', 'ebb-to-domains', 'ebb-to-posts');
        }, 560);
      });
    });
  } else {
    onScroll();
  }

  playIntroSequence();

  /* ---------- 8. Unified Link Click Interceptor (SPA on Homepage + Fallback on Direct Subpage Load) ---------- */
  let isNavigatingFallback = false;

  const STARRY_STOPS = [
    { p: 0.00, rgb: [1, 13, 110] },
    { p: 0.34, rgb: [1, 13, 110] },
    { p: 0.52, rgb: [2, 24, 122] },
    { p: 0.76, rgb: [7, 62, 174] },
    { p: 1.00, rgb: [2, 146, 230] },
  ];

  function sampleStopsRgb(stops, p) {
    const cp = clamp(p, 0, 1);
    let s0 = stops[0];
    let s1 = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (cp >= stops[i].p && cp <= stops[i + 1].p) {
        s0 = stops[i];
        s1 = stops[i + 1];
        break;
      }
    }
    const t = clamp((cp - s0.p) / Math.max(0.0001, s1.p - s0.p), 0, 1);
    return lerpRgb(s0.rgb, s1.rgb, t);
  }

  function highlightHeaderLink(predicate) {
    if (!header) return;
    $$('.nav-links a', header).forEach((a) => {
      a.classList.toggle('active', Boolean(predicate(a)));
    });
  }

  // Fallback for direct reload on standalone post.html / resume.html -> index.html
  function runStandaloneEbbToHome(requestedTarget, useSavedScroll) {
    const vh = Math.max(1, window.innerHeight);
    const subSheet = $('#subpage-sheet');
    const subMain = $('.subpage-main');
    const subInner = $('.sub-hero-inner');
    const bodyReveals = $$('.subpage-body-reveal');
    const subGrad = $('#sub-hero-grad');
    const subFrom = $('#sub-hero-from');
    const subStarsCanvas = $('#sub-hero-stars');
    const heroH = subHero ? Math.max(180, subHero.offsetHeight) : 316;

    let savedCtx = null;
    try {
      const raw = sessionStorage.getItem('meltlis_return_ctx');
      if (raw) savedCtx = JSON.parse(raw);
    } catch (_) {}

    let target = requestedTarget;
    if (target === 'auto') {
      target = (savedCtx && savedCtx.section) ? savedCtx.section : 'about';
    }

    if (target === 'about' || target === 'domains' || target === 'posts') {
      highlightHeaderLink((a) => a.getAttribute('data-ebb-nav') === target);
    }
    if (header) header.classList.add('on-water');

    const fullDropWaveY = Math.round(vh + Math.min(116, vh * 0.12));
    let ebbEndWaveY = fullDropWaveY;
    let destGrad = 'linear-gradient(180deg, #029eeb 0%, #029eeb 100%)';
    let destBg = '#029eeb';
    let keepStars = false;
    let destScrollY = null;

    if (target === 'posts') {
      keepStars = true;
      const canRestorePosts = useSavedScroll && savedCtx && savedCtx.section === 'posts';
      destScrollY = canRestorePosts ? savedCtx.scrollY : null;
      destGrad = (canRestorePosts && savedCtx.fromGrad)
        ? savedCtx.fromGrad
        : `linear-gradient(180deg, ${sampleStopsRgb(STARRY_STOPS, 0.42)} 0%, ${sampleStopsRgb(STARRY_STOPS, 0.66)} 52%, ${sampleStopsRgb(STARRY_STOPS, 0.88)} 100%)`;
      destBg = '#05339e';
      if (canRestorePosts && typeof savedCtx.bottomWaveY === 'number') {
        ebbEndWaveY = savedCtx.bottomWaveY;
      }
    } else if (target === 'domains') {
      keepStars = false;
      const canRestoreDom = useSavedScroll && savedCtx && savedCtx.section === 'domains';
      destScrollY = canRestoreDom ? savedCtx.scrollY : null;
      destGrad = (canRestoreDom && savedCtx.fromGrad) ? savedCtx.fromGrad : sampleOceanGradient(0);
      destBg = '#2875d2';
    }

    if (!subSheet || !subHero) {
      location.href = target === 'intro' ? 'index.html?intro=1' : 'index.html';
      return;
    }

    const rawTop = subSheet.getBoundingClientRect().top;
    const pinTop = Math.round(clamp(rawTop, 0, vh * 0.65));
    ebbEndWaveY = Math.max(pinTop + 160, ebbEndWaveY);

    document.documentElement.classList.add('tide-ebbing');
    subSheet.style.transition = 'none';
    subSheet.style.position = 'fixed';
    subSheet.style.top = `${pinTop}px`;
    subSheet.style.left = '0';
    subSheet.style.right = '0';
    subSheet.style.transform = 'translate3d(0, 0, 0)';
    if (subMain) subMain.style.marginTop = `${Math.round(rawTop - pinTop)}px`;

    if (subGrad) {
      subGrad.style.transition = 'none';
      subGrad.style.height = `${heroH}px`;
      subGrad.style.transform = `scaleY(${(Math.max(heroH, pinTop) / heroH).toFixed(4)})`;
    }
    if (subFrom) {
      subFrom.style.transition = 'none';
      subFrom.style.background = destGrad;
      subFrom.style.opacity = '0';
    }
    void subSheet.offsetHeight;

    if (target !== 'intro') {
      try {
        sessionStorage.setItem('meltlis_ebb_in', JSON.stringify({
          target,
          scrollY: destScrollY,
          arrivalGrad: destGrad,
          arrivalBg: destBg,
        }));
      } catch (_) {}
    }

    const durationMs = (target === 'about' || target === 'intro') ? 420 : 445;

    requestAnimationFrame(() => {
      subSheet.style.transition = `transform ${durationMs}ms cubic-bezier(0.32, 0, 0.2, 1)`;
      subSheet.style.transform = `translate3d(0, ${ebbEndWaveY - pinTop}px, 0)`;

      if (subGrad) {
        subGrad.style.transition = `transform ${durationMs}ms cubic-bezier(0.32, 0, 0.2, 1)`;
        subGrad.style.transform = `scaleY(${(ebbEndWaveY / heroH).toFixed(4)})`;
      }
      if (subFrom) {
        subFrom.style.transition = `opacity ${durationMs - 30}ms ease`;
        subFrom.style.opacity = '1';
      }
      if (subStarsCanvas && !keepStars) {
        subStarsCanvas.style.transition = `opacity ${Math.round(durationMs * 0.78)}ms ease`;
        subStarsCanvas.style.opacity = '0';
      }
      if (subInner) {
        subInner.style.transition = 'opacity 0.25s ease, transform 0.28s ease';
        subInner.style.opacity = '0';
        subInner.style.transform = 'translate3d(0, 10px, 0)';
      }
      bodyReveals.forEach((el) => {
        el.style.transition = 'opacity 0.24s ease, transform 0.28s ease';
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, 12px, 0)';
      });

      setTimeout(() => {
        location.href = target === 'intro' ? 'index.html?intro=1' : 'index.html';
      }, durationMs + 5);
    });
  }

  function runStandaloneToSubpageSwap(destHref) {
    const vh = Math.max(1, window.innerHeight);
    const subSheet = $('#subpage-sheet');
    const subMain = $('.subpage-main');
    const subInner = $('.sub-hero-inner');
    const bodyReveals = $$('.subpage-body-reveal');
    const subGrad = $('#sub-hero-grad');
    const heroH = subHero ? Math.max(180, subHero.offsetHeight) : 316;

    const isToResume = /\/resume\.html$/i.test(new URL(destHref, location.href).pathname);
    highlightHeaderLink((a) => isToResume
      ? /resume\.html/i.test(a.getAttribute('href') || '')
      : (a.getAttribute('data-ebb-nav') === 'posts'));
    if (header) header.classList.add('on-water');

    if (!subSheet || !subHero) {
      location.href = destHref;
      return;
    }

    const rawTop = subSheet.getBoundingClientRect().top;
    const pinTop = Math.round(clamp(rawTop, 0, vh * 0.62));
    const dipWaveBaseY = Math.round(Math.max(pinTop + 210, vh * 0.68));

    document.documentElement.classList.add('tide-ebbing');
    subSheet.style.transition = 'none';
    subSheet.style.position = 'fixed';
    subSheet.style.top = `${pinTop}px`;
    subSheet.style.left = '0';
    subSheet.style.right = '0';
    subSheet.style.transform = 'translate3d(0, 0, 0)';
    if (subMain) subMain.style.marginTop = `${Math.round(rawTop - pinTop)}px`;
    if (subGrad) {
      subGrad.style.transition = 'none';
      subGrad.style.height = `${heroH}px`;
      subGrad.style.transform = `scaleY(${(Math.max(heroH, pinTop) / heroH).toFixed(4)})`;
    }
    void subSheet.offsetHeight;

    try {
      sessionStorage.setItem('meltlis_tide_state', JSON.stringify({
        fromGrad: 'transparent',
        fromBg: '#073eae',
        starAlpha: 1,
        starOffset: activeStarOffset,
        startWaveBaseY: dipWaveBaseY,
        fromHeroWater: false,
      }));
    } catch (_) {}

    requestAnimationFrame(() => {
      subSheet.style.transition = 'transform 0.24s cubic-bezier(0.4, 0, 0.68, 1)';
      subSheet.style.transform = `translate3d(0, ${dipWaveBaseY - pinTop}px, 0)`;
      if (subGrad) {
        subGrad.style.transition = 'transform 0.24s cubic-bezier(0.4, 0, 0.68, 1)';
        subGrad.style.transform = `scaleY(${(dipWaveBaseY / heroH).toFixed(4)})`;
      }
      if (subInner) {
        subInner.style.transition = 'opacity 0.19s ease, transform 0.22s ease';
        subInner.style.opacity = '0';
        subInner.style.transform = 'translate3d(0, 8px, 0)';
      }
      bodyReveals.forEach((el) => {
        el.style.transition = 'opacity 0.19s ease, transform 0.22s ease';
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, 10px, 0)';
      });

      setTimeout(() => {
        location.href = destHref;
      }, 245);
    });
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download') || link.hasAttribute('data-scroll') || link.hasAttribute('data-replay-intro') || link.hasAttribute('data-domain-filter')) return;

    // 1. In-Place SPA Back Button (← 返回 / footer return inside #spa-subpage)
    if (spaEl && link.hasAttribute('data-spa-back')) {
      e.preventDefault();
      if (spaState !== 'open') return;
      closeMobileMenu();
      closeSpaSubpage('auto', true, true);
      return;
    }

    // 2. Standalone Subpage (direct URL reload on post.html / resume.html) Back / Navbar links
    if (isStandaloneSubpage && !isNavigatingFallback) {
      if (link.hasAttribute('data-tide-back')) {
        e.preventDefault();
        isNavigatingFallback = true;
        closeMobileMenu();
        runStandaloneEbbToHome(link.getAttribute('data-tide-back') || 'auto', true);
        return;
      }
      if (link.hasAttribute('data-ebb-nav')) {
        e.preventDefault();
        isNavigatingFallback = true;
        closeMobileMenu();
        runStandaloneEbbToHome(link.getAttribute('data-ebb-nav') || 'about', false);
        return;
      }
    }

    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('javascript:')) return;

    let dest;
    try {
      dest = new URL(link.href, location.href);
    } catch (_) {
      return;
    }
    if (dest.origin !== location.origin) return;
    const isPost = /\/post\.html$/i.test(dest.pathname);
    const isResume = /\/resume\.html$/i.test(dest.pathname);
    if (!isPost && !isResume) return;

    // 3. On Homepage (with Zero-Reload SPA Engine available): handle ALL Post & Resume transitions in-place!
    if (spaEl && !isStandaloneSubpage) {
      e.preventDefault();
      closeMobileMenu();
      if (homeTideBusy || spaState === 'rising' || spaState === 'swapping' || spaState === 'ebbing') return;

      const kind = isResume ? 'resume' : 'post';
      const slug = isPost ? (dest.searchParams.get('slug') || 'rodrigues') : null;

      if (spaState === 'open') {
        // Already open on same view -> smooth scroll to top
        if (kind === currentSpaKind && (kind === 'resume' || slug === currentSpaSlug)) {
          smoothScrollElementTo(spaEl, 0);
          return;
        }
        swapSpaSubpage(kind, slug, true);
        return;
      }

      if (reduceMotion) {
        openSpaSubpage(kind, slug, true);
        return;
      }
      openSpaSubpage(kind, slug, true);
      return;
    }

    // 4. Standalone Subpage -> Subpage fallback
    if (isStandaloneSubpage && !isNavigatingFallback) {
      if (dest.pathname === location.pathname && dest.search === location.search) {
        e.preventDefault();
        smoothScrollToY(0);
        return;
      }
      e.preventDefault();
      isNavigatingFallback = true;
      closeMobileMenu();
      runStandaloneToSubpageSwap(dest.href);
    }
  });

  // Incoming standalone subpage transition (if entered via cold cross-page navigation)
  const rootEl = document.documentElement;
  if (isStandaloneSubpage && subHero) {
    const syncSubHeroMetric = () => {
      rootEl.style.setProperty('--sub-hero-h', `${subHero.offsetHeight}px`);
    };
    syncSubHeroMetric();
    window.addEventListener('resize', syncSubHeroMetric, { passive: true });

    if (rootEl.classList.contains('tide-entering')) {
      const heroH = Math.max(180, subHero.offsetHeight);
      const startWaveBaseY = (incomingTide && typeof incomingTide.startWaveBaseY === 'number')
        ? incomingTide.startWaveBaseY
        : Math.round(window.innerHeight + 96);
      const riseY = Math.max(120, Math.round(startWaveBaseY - heroH));
      const skyScale = ((heroH + riseY) / heroH).toFixed(4);

      rootEl.style.setProperty('--sub-hero-h', `${heroH}px`);
      rootEl.style.setProperty('--tide-rise-y', `${riseY}px`);
      rootEl.style.setProperty('--tide-sky-scale', skyScale);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          rootEl.classList.remove('tide-stage-rise');
          setTimeout(() => {
            rootEl.classList.remove('tide-entering');
            rootEl.style.backgroundColor = '';
          }, 720);
        });
      });
    }
  }
})();
