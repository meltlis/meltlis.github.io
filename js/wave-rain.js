/* ==========================================================================
   MELTLIS 5% Easter Egg — Gentle Rain & Splashes on the Waves
   - On every page open or page/view switch, rolls a 5% probability (0.05)
     for gentle rain falling onto the waves (Hero blue ocean waves, Posts
     bottom white waves, and Article / Resume starry header white waves).
   - Tracks the live animated SVG wave contour y(x, t) across all 4 <use>
     wave layers each frame so 100% of splashes land strictly ON the wave
     body or ocean surface — never floating in the sky above wave troughs,
     and never overlapping upper profile/experience cards.
   - Add ?rain=1 to URL to force-preview the Easter egg.
   ========================================================================== */
(() => {
  'use strict';

  const RAIN_PROBABILITY = 0.05;
  const FRAME_INTERVAL_MS = 27.7; // ~36 FPS silky rain with minimal GPU power
  const USE_Y_OFFSETS = [0, 3, 5, 7];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvases = Array.from(document.querySelectorAll('canvas[data-wave-rain]'));
  if (!canvases.length || reduceMotion) {
    window.WaveRain = {
      roll: () => false,
      setRaining: () => {},
      sync: () => {},
      isRaining: () => false,
    };
    return;
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const forceRainPreview = /[?&]rain=1\b/.test(location.search);
  const forceRainOff = /[?&]rain=0\b/.test(location.search);

  let raining = false;
  let fadeAlpha = 0;
  let rafId = 0;
  let lastTickMs = 0;
  let lastDrawMs = 0;

  const stages = canvases.map((canvas) => {
    const ctx = canvas.getContext('2d');
    const mode = canvas.getAttribute('data-wave-rain') || 'white'; // 'blue' | 'white'
    const inSpa = Boolean(canvas.closest('#spa-subpage'));
    const parent = canvas.parentElement;
    const wavesSvg = parent ? parent.querySelector('svg.waves') : null;
    const useEls = wavesSvg ? Array.from(wavesSvg.querySelectorAll('.parallax > use')) : [];
    return {
      canvas,
      ctx,
      mode,
      inSpa,
      wavesSvg,
      useEls,
      useTx: [0, 0, 0, 0],
      svgTopInCanvas: 32,
      svgHeightPx: 58,
      svgWidthPx: 1440,
      inView: false,
      w: 1,
      h: 168,
      dpr: 1,
      drops: [],
      splashes: [],
      beads: [],
    };
  });

  // Read live animated CSS translateX of the 4 SVG <use> wave layers & SVG bounding box once per frame
  function updateLiveWaveMetrics(st) {
    if (!st.wavesSvg) return;
    const cRect = st.canvas.getBoundingClientRect();
    const sRect = st.wavesSvg.getBoundingClientRect();
    if (sRect.width > 0 && sRect.height > 0) {
      st.svgTopInCanvas = sRect.top - cRect.top;
      st.svgHeightPx = sRect.height;
      st.svgWidthPx = sRect.width;
    }
    for (let i = 0; i < st.useEls.length && i < 4; i++) {
      const tr = getComputedStyle(st.useEls[i]).transform;
      if (tr && tr !== 'none') {
        const m = tr.match(/matrix(?:3d)?\(([^)]+)\)/);
        if (m) {
          const parts = m[1].split(',');
          const tx = parseFloat(parts.length === 16 ? parts[12] : parts[4]);
          st.useTx[i] = Number.isFinite(tx) ? tx : 0;
        }
      } else {
        st.useTx[i] = 0;
      }
    }
  }

  // Exact live pixel Y of the visible wave surface at horizontal canvas coordinate xPx:
  // Uses layers 1..3 (50%, 76%, 100% opacity) so splashes never land on nearly-invisible 27% mist or empty sky troughs!
  function getVisibleWaveSurfaceY(st, xPx) {
    const xSvg = (clamp(xPx, 0, st.svgWidthPx) / Math.max(1, st.svgWidthPx)) * 150;
    let topSvgY = 51; // default deep trough in viewBox (24..52)
    const startLayer = 1; // skip faintest 0.27 ghost layer so splashes always sit visibly on solid/mid wave water
    for (let i = startLayer; i < 4; i++) {
      const tx = st.useTx[i] || 0;
      const dx = xSvg - (-112 + tx);
      if (dx >= -4 && dx <= 356) {
        const yCurve = USE_Y_OFFSETS[i] + 35 + 9 * Math.cos((Math.PI * dx) / 88);
        if (yCurve < topSvgY) topSvgY = yCurve;
      }
    }
    return st.svgTopInCanvas + ((topSvgY - 24) / 28) * st.svgHeightPx;
  }

  // Exact live pixel Y of the 4th (100% opaque) front wave layer at xPx
  function getSolidWaveSurfaceY(st, xPx) {
    const xSvg = (clamp(xPx, 0, st.svgWidthPx) / Math.max(1, st.svgWidthPx)) * 150;
    const tx = st.useTx[3] || 0;
    const dx = xSvg - (-112 + tx);
    const yCurve = 7 + 35 + 9 * Math.cos((Math.PI * dx) / 88);
    return st.svgTopInCanvas + ((yCurve - 24) / 28) * st.svgHeightPx;
  }

  function computeImpactYForX(st, xPx, depthU) {
    const visWaveY = getVisibleWaveSurfaceY(st, xPx);
    if (st.mode === 'blue') {
      // Land strictly inside the visible blue wave layers or upper blue ocean surface (+8px margin below wave edge!)
      const minY = visWaveY + 8;
      const maxY = Math.max(minY + 14, st.h - 10);
      return clamp(minY + depthU * (maxY - minY), minY, st.h - 6);
    }
    // White waves (#starry-bottom-waves & .subpage-top-waves): land strictly inside the 4 white wave layers (+6px below wave edge, >=4px above bottom)
    const minY = Math.min(st.h - 7, visWaveY + 6);
    const maxY = st.h - 4;
    return clamp(minY + depthU * Math.max(2, maxY - minY), minY, maxY);
  }

  function spawnDrop(st, randomY) {
    const depth = 0.45 + Math.random() * 0.55;
    const speed = (440 + Math.random() * 220) * (0.74 + depth * 0.42);
    const slant = -0.13; // ~7.4 deg breeze slant
    const depthU = Math.pow(Math.random(), 0.9);
    const x = -16 + Math.random() * (st.w + 72);
    const estImpactY = computeImpactYForX(st, x, depthU);
    const y = randomY ? (-24 + Math.random() * Math.max(20, estImpactY)) : (-10 - Math.random() * 54);

    return {
      x,
      y,
      vx: speed * slant,
      vy: speed,
      len: (14 + Math.random() * 14) * (0.78 + depth * 0.38),
      width: 0.95 + depth * 0.55,
      alpha: 0.34 + depth * 0.34,
      depth,
      depthU,
    };
  }

  function resizeStage(st) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, st.canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, st.canvas.clientHeight || 176);
    const tw = Math.floor(w * dpr);
    const th = Math.floor(h * dpr);
    st.w = w;
    st.h = h;
    st.dpr = dpr;
    if (st.canvas.width !== tw || st.canvas.height !== th) {
      st.canvas.width = tw;
      st.canvas.height = th;
      st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    updateLiveWaveMetrics(st);
    const targetDrops = clamp(Math.round(w / 25), 22, 58);
    while (st.drops.length < targetDrops) {
      st.drops.push(spawnDrop(st, true));
    }
    if (st.drops.length > targetDrops) {
      st.drops.length = targetDrops;
    }
  }

  function isStageActive(st) {
    if (!raining || !st.inView) return false;
    const spaOpen = document.documentElement.classList.contains('spa-subpage-open');
    if (spaOpen && !st.inSpa) return false;
    if (!spaOpen && st.inSpa) return false;
    return true;
  }

  function stepAndDrawStage(st, dt) {
    resizeStage(st);
    updateLiveWaveMetrics(st);
    const { ctx, w, h, mode } = st;
    ctx.clearRect(0, 0, w, h);

    // Wait until opening starry sky finishes dyeing the white ocean blue before showing Hero rain
    let stageAlpha = fadeAlpha;
    if (mode === 'blue' && document.documentElement.classList.contains('is-loading')) {
      return;
    }
    if (stageAlpha <= 0.01) return;

    ctx.save();
    ctx.lineCap = 'round';

    // 1. Update & draw falling raindrops (evaluated against the live wave contour at each drop's current x!)
    for (let i = 0; i < st.drops.length; i++) {
      const d = st.drops[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      const liveImpactY = computeImpactYForX(st, d.x, d.depthU);

      if (d.y >= liveImpactY) {
        const impactY = liveImpactY;
        const solidY = getSolidWaveSurfaceY(st, d.x);

        if (st.splashes.length < 44) {
          st.splashes.push({
            x: d.x,
            y: impactY,
            onSolidWater: impactY >= solidY + 2,
            age: 0,
            life: 0.34 + Math.random() * 0.20,
            maxRx: (7.5 + Math.random() * 10.5) * (0.75 + d.depth * 0.38),
          });
        }
        // Only spawn tiny hopping splash droplets when well below the top wave edge so beads NEVER jump into empty sky!
        const visEdgeY = getVisibleWaveSurfaceY(st, d.x);
        if (d.depth > 0.64 && impactY >= visEdgeY + 11 && st.beads.length < 44) {
          const count = d.depth > 0.84 ? 2 : 1;
          for (let b = 0; b < count; b++) {
            const dir = b === 0 ? -1 : 1;
            const spread = (15 + Math.random() * 20) * dir;
            st.beads.push({
              x: d.x,
              y: impactY,
              minAllowedY: visEdgeY + 2,
              onSolidWater: impactY >= solidY + 2,
              vx: spread,
              vy: -(48 + Math.random() * 34),
              age: 0,
              life: 0.22 + Math.random() * 0.10,
              r: 0.8 + d.depth * 0.48,
            });
          }
        }
        st.drops[i] = spawnDrop(st, false);
        continue;
      }

      if (d.y < -d.len || d.x < -40 || d.x > w + 40) continue;

      const visWaveY = getVisibleWaveSurfaceY(st, d.x);
      // On Hero ('blue'), fade rain in smoothly across ~54px above the wave horizon (below profile/experience cards)
      const fadeStart = mode === 'blue' ? Math.max(2, visWaveY - 54) : 6;
      const fadeEnd = mode === 'blue' ? Math.max(fadeStart + 20, visWaveY - 8) : (h * 0.28);
      const topFade = smoothstep(fadeStart, fadeEnd, d.y);
      const a = d.alpha * topFade * stageAlpha;
      if (a <= 0.012) continue;

      const tailX = d.x - (d.vx / d.vy) * d.len;
      const tailY = Math.max(fadeStart - 6, d.y - d.len);

      const grad = ctx.createLinearGradient(tailX, tailY, d.x, d.y);
      if (mode === 'blue') {
        const onBlueWater = smoothstep(visWaveY - 2, visWaveY + 14, d.y);
        const r = Math.round(12 + onBlueWater * 228);
        const g = Math.round(150 + onBlueWater * 100);
        const bl = Math.round(232 + onBlueWater * 23);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, 0)`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, ${(a * (0.95 + onBlueWater * 0.35)).toFixed(3)})`);
      } else {
        grad.addColorStop(0, 'rgba(214, 240, 255, 0)');
        grad.addColorStop(1, `rgba(244, 251, 255, ${(a * 1.15).toFixed(3)})`);
      }

      ctx.strokeStyle = grad;
      ctx.lineWidth = d.width;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();
    }

    // 2. Update & draw wave-surface foreshortened splash rings (clamped inside live wave contour even as waves move!)
    for (let i = st.splashes.length - 1; i >= 0; i--) {
      const sp = st.splashes[i];
      sp.age += dt;
      const p = sp.age / sp.life;
      if (p >= 1) {
        st.splashes.splice(i, 1);
        continue;
      }

      // Track moving wave trough so an existing ripple can NEVER be left behind in empty sky as a trough passes by!
      const liveMinY = getVisibleWaveSurfaceY(st, sp.x) + 5;
      const drawY = Math.max(sp.y, Math.min(st.h - 4, liveMinY));

      const rx = 2.0 + Math.pow(p, 0.72) * sp.maxRx;
      const ry = Math.max(0.65, rx * 0.22);
      const ringAlpha = (1 - p) * Math.sin(Math.min(1, p * 2.5) * (Math.PI * 0.5)) * 0.76 * stageAlpha;
      if (ringAlpha <= 0.01) continue;

      if (mode === 'blue') {
        ctx.strokeStyle = sp.onSolidWater
          ? `rgba(248, 253, 255, ${ringAlpha.toFixed(3)})`
          : `rgba(235, 250, 255, ${(ringAlpha * 0.94).toFixed(3)})`;
      } else {
        ctx.strokeStyle = sp.onSolidWater
          ? `rgba(116, 196, 248, ${(ringAlpha * 0.88).toFixed(3)})`
          : `rgba(248, 253, 255, ${ringAlpha.toFixed(3)})`;
      }
      ctx.lineWidth = Math.max(0.75, 1.2 * (1 - p * 0.42));
      ctx.beginPath();
      ctx.ellipse(sp.x, drawY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Update & draw tiny hopping splash droplets on wave surface (clamped below live wave contour!)
    for (let i = st.beads.length - 1; i >= 0; i--) {
      const bd = st.beads[i];
      bd.age += dt;
      if (bd.age >= bd.life) {
        st.beads.splice(i, 1);
        continue;
      }
      bd.vy += 380 * dt;
      bd.x += bd.vx * dt;
      bd.y += bd.vy * dt;

      const liveEdgeY = getVisibleWaveSurfaceY(st, bd.x) + 2;
      const drawY = Math.max(bd.y, liveEdgeY);

      const p = bd.age / bd.life;
      const a = (1 - p * p) * 0.70 * stageAlpha;
      if (a <= 0.01) continue;

      ctx.fillStyle = mode === 'blue'
        ? `rgba(235, 250, 255, ${a.toFixed(3)})`
        : (bd.onSolidWater ? `rgba(120, 198, 248, ${a.toFixed(3)})` : `rgba(244, 251, 255, ${a.toFixed(3)})`);
      ctx.beginPath();
      ctx.arc(bd.x, drawY, bd.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function checkInViewportNow(el) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    return r.height > 0 && r.bottom > -20 && r.top < vh + 20;
  }

  function hasAnyRunnableStage() {
    if (!raining || document.hidden) return false;
    for (let i = 0; i < stages.length; i++) {
      if (isStageActive(stages[i])) return true;
    }
    return false;
  }

  function tick(nowMs) {
    if (!hasAnyRunnableStage()) {
      rafId = 0;
      return;
    }

    if (nowMs - lastDrawMs >= FRAME_INTERVAL_MS) {
      const dt = clamp((nowMs - (lastTickMs || nowMs)) * 0.001, 0.008, 0.05);
      lastTickMs = nowMs;
      lastDrawMs = nowMs;
      fadeAlpha = Math.min(1, fadeAlpha + dt * 1.6);

      for (let i = 0; i < stages.length; i++) {
        const st = stages[i];
        if (isStageActive(st)) {
          stepAndDrawStage(st, dt);
        }
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (!rafId && hasAnyRunnableStage()) {
      lastTickMs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function setRaining(nextState) {
    const next = Boolean(nextState);
    raining = next;
    if (!raining) {
      fadeAlpha = 0;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      stages.forEach((st) => {
        st.canvas.hidden = true;
        st.splashes.length = 0;
        st.beads.length = 0;
      });
      return;
    }

    fadeAlpha = 0.22;
    stages.forEach((st) => {
      st.canvas.hidden = false;
      st.splashes.length = 0;
      st.beads.length = 0;
      resizeStage(st);
      st.inView = checkInViewportNow(st.canvas);
    });
    ensureLoop();
  }

  function roll() {
    if (forceRainPreview) {
      setRaining(true);
      return true;
    }
    if (forceRainOff) {
      setRaining(false);
      return false;
    }
    const hit = Math.random() < RAIN_PROBABILITY;
    setRaining(hit);
    return hit;
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const st = stages.find((s) => s.canvas === entry.target);
        if (st) st.inView = entry.isIntersecting;
      });
      ensureLoop();
    }, { threshold: 0 });
    stages.forEach((st) => io.observe(st.canvas));
  } else {
    stages.forEach((st) => { st.inView = true; });
  }

  window.addEventListener('resize', () => {
    if (raining) {
      stages.forEach((st) => {
        resizeStage(st);
        st.inView = checkInViewportNow(st.canvas);
      });
      ensureLoop();
    }
  }, { passive: true });
  window.addEventListener('scroll', () => {
    if (raining) {
      stages.forEach((st) => { st.inView = checkInViewportNow(st.canvas); });
      ensureLoop();
    }
  }, { passive: true });
  document.addEventListener('visibilitychange', ensureLoop);

  window.WaveRain = {
    roll: () => roll(),
    setRaining,
    sync: () => {
      if (raining) stages.forEach((st) => { st.inView = checkInViewportNow(st.canvas); });
      ensureLoop();
    },
    isRaining: () => raining,
  };

  roll();
})();
