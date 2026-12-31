/* ==========================================================================
   MELTLIS Starry Night Archive ("全部文章" Fade-Out -> 2D Flat Cards)
   - Reads unified real post catalog from window.MELTLIS_POSTS (js/posts-data.js)
   - Clicking any card opens post.html?slug=<slug> in the starry-wave layout
   ========================================================================== */
(() => {
  'use strict';

  const POSTS = window.MELTLIS_POSTS || [];
  const section = document.getElementById('posts');
  const backdrop = document.getElementById('starry-backdrop');
  const starsCanvas = document.getElementById('stars-canvas');
  const introRunway = document.getElementById('starry-intro-runway');
  const heroBlock = document.getElementById('starry-hero');
  const gridContainer = document.getElementById('flat-posts-grid');
  const filterBtns = Array.from(document.querySelectorAll('.flat-filter-btn'));

  if (!section || !gridContainer) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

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

  document.querySelectorAll('[data-domain-filter]').forEach((cardLink) => {
    cardLink.addEventListener('click', (e) => {
      const targetStage = document.getElementById('starry-posts-stage');
      if (!targetStage) return;
      e.preventDefault();
      const f = cardLink.getAttribute('data-domain-filter') || 'all';
      setFilter(f);
      if (typeof window.__meltlisNavSectionTide === 'function') {
        window.__meltlisNavSectionTide('domains', 'posts');
      } else if (typeof window.__meltlisSmoothScrollTo === 'function') {
        const top = targetStage.getBoundingClientRect().top + window.scrollY - 88;
        window.__meltlisSmoothScrollTo(top);
      } else {
        const top = targetStage.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  setFilter('all');

  /* ---------- Twinkling Starfield (Emerges at end of Domains & continues across Posts) ---------- */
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

  const stars = buildStarCatalog(20260401, 145, true);
  const domStars = buildStarCatalog(20260408, 145, false);

  function resizeStars() {
    sdpr = Math.min(window.devicePixelRatio || 1, 2);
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

  function drawStars(nowMs) {
    const needDom = dCtx && domStarsVisible && domStarMix > 0.004;
    const needPosts = sCtx && postsStarsVisible;
    if ((!needDom && !needPosts) || document.hidden) {
      if (dCtx && domStarMix <= 0.004) dCtx.clearRect(0, 0, dw, dh);
      starsRaf = 0;
      return;
    }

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

    if (needPosts) {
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

    if (!reduceMotion) {
      starsRaf = requestAnimationFrame(drawStars);
    } else {
      starsRaf = 0;
    }
  }

  function startStars() {
    const active = (domStarsVisible && domStarMix > 0.004) || postsStarsVisible;
    if (!starsRaf && active && !document.hidden) {
      starsRaf = requestAnimationFrame(drawStars);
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
      startStars();
    }

    if (backdrop) {
      const submerged = clamp((-secRect.top) / 260, 0, 1);
      const canvasFeather = Math.round(28 * (1 - submerged));
      const grainFeather = Math.round(260 * (1 - submerged));
      backdrop.style.setProperty('--star-canvas-feather', `${canvasFeather}px`);
      backdrop.style.setProperty('--star-grain-feather', `${grainFeather}px`);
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
      drawStars();
    }
  }, { passive: true });
  window.addEventListener('scroll', updateStarryOnScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateStarryOnScroll();
  });

  window.__meltlisPaintHomeStarsNow = () => {
    resizeStars();
    updateStarryOnScroll();
    if (!starsRaf && (postsStarsVisible || (domStarsVisible && domStarMix > 0.004))) {
      drawStars();
    }
  };

  resizeStars();
  updateStarryOnScroll();
})();
