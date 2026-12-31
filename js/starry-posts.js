/* ==========================================================================
   MELTLIS Highlights Horizontal Showcase & Starry Night Archive
   - Populates horizontal Highlights cards: Featured Highlight(s) first +
     3 latest non-duplicate works (with smart off-screen video pause)
   - Populates 2D flat post grid in "全部文章"
   - Power-optimized 24 FPS starfield that sleeps when off-screen, blurred, or
     covered by an article/resume subpage
   ========================================================================== */
(() => {
  'use strict';

  const POSTS = window.MELTLIS_POSTS || [];
  const domainsCardsEl = document.getElementById('domains-cards');
  const section = document.getElementById('posts');
  const backdrop = document.getElementById('starry-backdrop');
  const starsCanvas = document.getElementById('stars-canvas');
  const introRunway = document.getElementById('starry-intro-runway');
  const heroBlock = document.getElementById('starry-hero');
  const gridContainer = document.getElementById('flat-posts-grid');
  const filterBtns = Array.from(document.querySelectorAll('.flat-filter-btn'));

  if (!section || !gridContainer) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let windowFocused = document.hasFocus ? document.hasFocus() : true;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function extractFirstImageAndExcerpt(htmlStr) {
    if (!htmlStr) return { img: '', excerpt: '' };
    const tmp = document.createElement('div');
    tmp.innerHTML = htmlStr;
    const imgEl = tmp.querySelector('img[src]');
    const img = imgEl ? (imgEl.getAttribute('src') || '') : '';
    const paras = Array.from(tmp.querySelectorAll('p'))
      .map((p) => (p.textContent || '').trim())
      .filter((t) => t.length > 12);
    const excerpt = paras.length > 1 ? paras[1] : (paras[0] || '');
    return { img, excerpt };
  }

  /* ---------- 1. Horizontal Highlights Showcase (Highlight(s) + 3 Non-Duplicate Latest Works) ---------- */
  const highlightVideos = [];
  const visibleVideoSet = new Set();

  function syncHighlightVideos() {
    const blocked = document.hidden
      || !windowFocused
      || reduceMotion
      || document.documentElement.classList.contains('spa-subpage-open');

    highlightVideos.forEach((vid) => {
      const shouldPlay = !blocked && visibleVideoSet.has(vid);
      if (shouldPlay) {
        if (vid.paused) {
          const p = vid.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } else if (!vid.paused) {
        vid.pause();
      }
    });
  }

  function parsePostSortKey(post) {
    const raw = String((post && (post.sortDate || post.date)) || '');
    if (/至今|present/i.test(raw)) return 99999999;
    const m = raw.match(/(\d{4})\D+(\d{1,2})(?:\D+(\d{1,2}))?/);
    if (!m) return 0;
    const y = Number(m[1]) || 0;
    const mo = Number(m[2]) || 1;
    const d = Number(m[3]) || 1;
    return y * 10000 + mo * 100 + d;
  }

  function renderHighlightsShowcase() {
    if (!domainsCardsEl || !POSTS.length) return;

    const featured = POSTS
      .filter((p) => Boolean(p.highlight))
      .map((post, i) => ({ post, isFeatured: true, groupNum: i + 1 }));
    const featuredSlugs = new Set(featured.map((x) => x.post.slug));

    // Trailing 3 latest works: exclude Featured Highlights, sort independently by date desc, and number 01..03 independently!
    const latestThree = POSTS
      .filter((p) => !featuredSlugs.has(p.slug))
      .slice()
      .sort((a, b) => parsePostSortKey(b) - parsePostSortKey(a))
      .slice(0, 3)
      .map((post, i) => ({ post, isFeatured: false, groupNum: i + 1 }));

    const showcase = [...featured, ...latestThree];

    domainsCardsEl.innerHTML = showcase.map(({ post, isFeatured, groupNum }, idx) => {
      const num = String(groupNum).padStart(2, '0');
      const parsed = extractFirstImageAndExcerpt(post.html);
      const videoSrc = post.video || '';
      const imgSrc = !videoSrc ? (post.cover || parsed.img || '') : '';
      const hasMedia = Boolean(videoSrc || imgSrc);

      let mediaHtml = '';
      if (videoSrc) {
        const posterAttr = post.poster ? ` poster="${post.poster}"` : '';
        mediaHtml = `
          <div class="domain-media">
            <video muted loop playsinline preload="metadata"${posterAttr} src="${videoSrc}" data-highlight-video></video>
          </div>`;
      } else if (imgSrc) {
        mediaHtml = `
          <div class="domain-media">
            <img src="${imgSrc}" alt="${post.title}" loading="lazy">
          </div>`;
      }

      const badgeHtml = isFeatured
        ? `<span class="domain-badge-featured">${num} · Highlight</span>`
        : `<span>${num} · Latest</span>`;

      const excerptHtml = (!hasMedia && parsed.excerpt && parsed.excerpt !== post.summary)
        ? `<div class="domain-excerpt">${parsed.excerpt}</div>`
        : '';

      return `
        <li class="domain-slide${idx === 0 ? ' active' : ''}" data-domain="${idx + 1}">
          <a href="${post.url}" class="domain-card ${hasMedia ? 'has-media' : 'is-editorial'}">
            ${mediaHtml}
            <div class="domain-info">
              <div class="domain-card-head">
                ${badgeHtml}
                <span>${post.date}</span>
              </div>
              <div class="domain-card-body">
                <span class="domain-cat">${post.cat}</span>
                <h3>${post.title}</h3>
                <p>${post.summary}</p>
                ${excerptHtml}
              </div>
              <div class="domain-card-more">Read article <span>→</span></div>
            </div>
          </a>
        </li>`;
    }).join('');

    highlightVideos.length = 0;
    visibleVideoSet.clear();
    Array.from(domainsCardsEl.querySelectorAll('video[data-highlight-video]')).forEach((vid) => {
      highlightVideos.push(vid);
    });

    if (highlightVideos.length && 'IntersectionObserver' in window) {
      const vidObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
            visibleVideoSet.add(entry.target);
          } else {
            visibleVideoSet.delete(entry.target);
          }
        });
        syncHighlightVideos();
      }, { threshold: [0, 0.2, 0.5] });
      highlightVideos.forEach((vid) => vidObserver.observe(vid));
    }
  }

  renderHighlightsShowcase();

  /* ---------- 2. "全部文章" Filter & 2D Flat Card Grid ---------- */
  function setFilter(activeFilter = 'all') {
    filterBtns.forEach((b) => {
      b.classList.toggle('active', (b.getAttribute('data-filter') || 'all') === activeFilter);
    });

    const list = activeFilter === 'all'
      ? POSTS
      : POSTS.filter((p) => p.group === activeFilter);

    gridContainer.innerHTML = list.map((post) => `
      <li class="flat-post-item">
        <a href="${post.url}" class="flat-post-card">
          <div class="fp-meta">
            <span class="fp-cats">${post.cat}</span>
            <time class="fp-date">${post.date}</time>
          </div>
          <h3 class="fp-title">${post.title}</h3>
          <p class="fp-desc">${post.summary}</p>
        </a>
      </li>
    `).join('');
    gridContainer.setAttribute('aria-busy', 'false');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  setFilter('all');

  /* ---------- 3. Power-Optimized 24 FPS Twinkling Starfield ---------- */
  const domainsWrap = document.getElementById('domains');
  const domStarsCanvas = document.getElementById('domains-stars');
  const dCtx = domStarsCanvas ? domStarsCanvas.getContext('2d') : null;
  const sCtx = starsCanvas ? starsCanvas.getContext('2d') : null;

  let sw = 1;
  let sh = 1;
  let dw = 1;
  let dh = 1;
  let sdpr = 1;
  const STAR_COLORS = ['#fef1d0', '#ffffff', '#94b8f2', '#cfe0ff'];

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

  function buildStarCatalog(seed, count, avoidCenter) {
    const rand = mulberry32(seed);
    const out = [];
    for (let i = 0; i < count; i++) {
      const nx = rand();
      const ny = rand();
      const rRoll = rand();
      const rSize = rand();
      const depth = 0.25 + rand() * 0.75;
      const phase = rand() * Math.PI * 2;
      const speed = 0.65 + rand() * 1.65;
      const inCenterBox = avoidCenter && Math.abs(nx - 0.5) < 0.24 && Math.abs(ny - 0.5) < 0.16;
      out.push({
        nx,
        ny,
        r: (!inCenterBox && rRoll < 0.16) ? (1.15 + rSize * 0.7) : (0.55 + rSize * 0.65),
        depth,
        phase,
        speed,
        color: STAR_COLORS[i % STAR_COLORS.length],
      });
    }
    return out;
  }

  const stars = buildStarCatalog(20260401, 132, true);
  const domStars = buildStarCatalog(20260408, 128, false);

  function resizeStars() {
    sdpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (starsCanvas && sCtx) {
      sw = Math.max(1, starsCanvas.clientWidth || window.innerWidth);
      sh = Math.max(1, starsCanvas.clientHeight || window.innerHeight);
      const tw = Math.floor(sw * sdpr);
      const th = Math.floor(sh * sdpr);
      if (starsCanvas.width !== tw || starsCanvas.height !== th) {
        starsCanvas.width = tw;
        starsCanvas.height = th;
        sCtx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
      }
    }
    if (domStarsCanvas && dCtx) {
      dw = Math.max(1, domStarsCanvas.clientWidth || window.innerWidth);
      dh = Math.max(1, domStarsCanvas.clientHeight || window.innerHeight);
      const dtw = Math.floor(dw * sdpr);
      const dth = Math.floor(dh * sdpr);
      if (domStarsCanvas.width !== dtw || domStarsCanvas.height !== dth) {
        domStarsCanvas.width = dtw;
        domStarsCanvas.height = dth;
        dCtx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
      }
    }
  }

  let domainsProgress = 0;
  let domStarMix = 0;
  let starScrollOffset = 0;
  let postsStarsVisible = false;
  let domStarsVisible = false;
  let starsRaf = 0;
  let lastStarPaintMs = 0;
  const STAR_FRAME_INTERVAL_MS = 41.6; // 24 FPS gentle twinkle saves ~80% canvas bandwidth vs 120Hz

  function isHomeStarfieldAllowed() {
    if (document.hidden || !windowFocused) return false;
    if (document.documentElement.classList.contains('spa-subpage-open')) return false;
    return (domStarsVisible && domStarMix > 0.004) || postsStarsVisible;
  }

  function paintStarsImmediate() {
    const needDom = dCtx && domStarsVisible && domStarMix > 0.004;
    const needPosts = sCtx && postsStarsVisible;
    const t = reduceMotion ? 1.0 : ((Date.now() % 3600000) * 0.001);

    if (dCtx) {
      dCtx.clearRect(0, 0, dw, dh);
      if (needDom) {
        const horizDrift = domainsProgress * 150;
        const fullFill = smoothstep(0.64, 0.90, domainsProgress);
        for (let i = 0; i < domStars.length; i++) {
          const st = domStars[i];
          let x = (st.nx * dw - horizDrift * st.depth) % dw;
          if (x < 0) x += dw;
          const y = st.ny * dh;
          const depthBias = smoothstep(0.08, 0.90, st.ny) * (1 - fullFill) + fullFill;
          const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
          const alpha = twinkle * 0.86 * domStarMix * depthBias;
          if (alpha < 0.01) continue;

          dCtx.globalAlpha = alpha;
          dCtx.fillStyle = st.color;
          dCtx.beginPath();
          dCtx.arc(x, y, st.r, 0, Math.PI * 2);
          dCtx.fill();
        }
        dCtx.globalAlpha = 1;
      }
    }

    if (needPosts && sCtx) {
      sCtx.clearRect(0, 0, sw, sh);
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const x = st.nx * sw;
        let y = (st.ny * sh - starScrollOffset * st.depth * 0.12) % sh;
        if (y < 0) y += sh;
        const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));

        sCtx.globalAlpha = twinkle * 0.86;
        sCtx.fillStyle = st.color;
        sCtx.beginPath();
        sCtx.arc(x, y, st.r, 0, Math.PI * 2);
        sCtx.fill();
      }
      sCtx.globalAlpha = 1;
    }
    lastStarPaintMs = performance.now();
  }

  function starLoop(nowMs) {
    if (!isHomeStarfieldAllowed()) {
      if (dCtx && domStarMix <= 0.004) dCtx.clearRect(0, 0, dw, dh);
      starsRaf = 0;
      return;
    }
    if (nowMs - lastStarPaintMs >= STAR_FRAME_INTERVAL_MS) {
      paintStarsImmediate();
    }
    if (!reduceMotion) {
      starsRaf = requestAnimationFrame(starLoop);
    } else {
      starsRaf = 0;
    }
  }

  function startStars() {
    if (!starsRaf && isHomeStarfieldAllowed() && !reduceMotion) {
      starsRaf = requestAnimationFrame(starLoop);
    }
  }

  function updateStarryOnScroll() {
    const vh = Math.max(1, window.innerHeight);

    if (domainsWrap) {
      const dRect = domainsWrap.getBoundingClientRect();
      domStarsVisible = dRect.bottom > 0 && dRect.top < vh;
      const dRunway = Math.max(1, domainsWrap.offsetHeight - vh);
      domainsProgress = clamp(-dRect.top / dRunway, 0, 1);
      const prevMix = domStarMix;
      domStarMix = smoothstep(0.48, 0.88, domainsProgress);
      if (domStarMix <= 0.004 && prevMix > 0.004 && dCtx) dCtx.clearRect(0, 0, dw, dh);
    }

    const secRect = section.getBoundingClientRect();
    postsStarsVisible = secRect.bottom > 0 && secRect.top < vh;
    starScrollOffset = Math.max(0, -secRect.top);
    window.__meltlisStarState = {
      starOffset: starScrollOffset,
      domStarMix,
      postsTop: secRect.top,
    };

    if ((domStarsVisible && domStarMix > 0.004) || postsStarsVisible) {
      resizeStars();
      if (!document.documentElement.classList.contains('spa-subpage-open')) {
        paintStarsImmediate();
      }
      startStars();
    }

    if (backdrop) {
      const submerged = clamp((-secRect.top) / 260, 0, 1);
      const canvasFeather = Math.round(28 * (1 - submerged));
      backdrop.style.setProperty('--star-canvas-feather', `${canvasFeather}px`);
    }

    if (introRunway && heroBlock) {
      const introRect = introRunway.getBoundingClientRect();
      const fadeSpan = Math.max(160, introRunway.offsetHeight - vh * 0.62);
      const fadeP = smoothstep(0.02, 0.92, clamp(-introRect.top / fadeSpan, 0, 1));
      const op = 1 - fadeP;
      const liftY = -32 * fadeP;
      const sc = 1 - 0.05 * fadeP;

      heroBlock.style.opacity = op.toFixed(3);
      heroBlock.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      heroBlock.style.pointerEvents = op > 0.2 ? 'auto' : 'none';
    }
  }

  window.addEventListener('resize', () => {
    resizeStars();
    updateStarryOnScroll();
    if (postsStarsVisible || (domStarsVisible && domStarMix > 0.004)) {
      paintStarsImmediate();
    }
  }, { passive: true });
  window.addEventListener('scroll', updateStarryOnScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    syncHighlightVideos();
    if (!document.hidden) updateStarryOnScroll();
  });
  window.addEventListener('focus', () => {
    windowFocused = true;
    syncHighlightVideos();
    startStars();
  }, { passive: true });
  window.addEventListener('blur', () => {
    windowFocused = false;
    syncHighlightVideos();
  }, { passive: true });

  window.__meltlisPaintHomeStarsNow = () => {
    resizeStars();
    updateStarryOnScroll();
    if (postsStarsVisible || (domStarsVisible && domStarMix > 0.004)) {
      paintStarsImmediate();
    }
    syncHighlightVideos();
  };

  window.__meltlisSyncHomeMediaPower = () => {
    syncHighlightVideos();
    if (!document.documentElement.classList.contains('spa-subpage-open')) {
      startStars();
    }
  };

  resizeStars();
  updateStarryOnScroll();
})();
