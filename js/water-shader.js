/* ==========================================================================
   MELTLIS Opening & Shore Water Engine —
   "Starry Sky over White Ocean -> Dissolves into Water & Dyes the Ocean Blue"
   - Frame 0 (Opening Poise):
     * Upper 2/3 (#sky-melt-canvas, z-index 12, behind .water-stage):
       Deep starry night (#010d6e -> #02187a -> #073eae -> #0292e6) with
       twinkling stars, mirroring the starry horizon at the bottom of the blog.
     * Lower 1/3 (.water-stage + #water-canvas, z-index 20):
       4-layer undulating WHITE waves + pure WHITE ocean (#ffffff).
   - Dissolution & Dyeing Choreography (0 -> 1):
     * The upper starry sky liquefies and pours downward into the white ocean,
       draining & unveiling pure #ffffff daylight from top to bottom.
     * As the blue sky pigment and falling starlight droplets enter the white
       waves and white water, watercolor cyan/cerulean currents and star-drop
       ink ripples bloom and diffuse downward through the white ocean, dyeing
       the white waves into 4-layer #029eeb cyan waves and dyeing the white sea
       into the #029eeb -> #3c8ede blue shore ocean of the homepage Hero!
   - Automatically halts RAF loop once settled (0% idle CPU/GPU usage).
   ========================================================================== */
(() => {
  'use strict';

  const waterCanvas = document.getElementById('water-canvas');
  if (!waterCanvas) return;
  const waterCtx = waterCanvas.getContext('2d');

  const skyCanvas = document.getElementById('sky-melt-canvas');
  const skyCtx = skyCanvas ? skyCanvas.getContext('2d') : null;
  const waterStageEl = document.getElementById('water-stage');
  const heroEl = document.getElementById('top');

  let width = 1;
  let height = 1;
  let skyW = 1;
  let skyH = 1;
  let dpr = 1;

  const skippedAtBoot = document.documentElement.classList.contains('skip-intro')
    || document.documentElement.classList.contains('ebb-to-about');

  let isReceded = document.documentElement.classList.contains('skip-intro');
  let seaGradientMix = isReceded ? 1 : 0;
  let customMixRate = 1.1;

  // meltProgress: 0 = Starry Sky over White Ocean, 1 = White Sky over Dyed Blue Ocean
  let meltProgress = skippedAtBoot ? 1 : 0;
  let isMelting = false;
  let meltStartMs = 0;
  let meltDurationMs = 1620;
  let lastHeaderDark = !skippedAtBoot;

  let rafId = 0;
  let lastTime = performance.now();

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function easeMelt(x) {
    const t = clamp(x, 0, 1);
    return t < 0.5
      ? 2 * t * t
      : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function lerpRgbArr(c0, c1, t) {
    return [
      Math.round(lerp(c0[0], c1[0], t)),
      Math.round(lerp(c0[1], c1[1], t)),
      Math.round(lerp(c0[2], c1[2], t)),
    ];
  }

  function rgbStr(arr) {
    return `rgb(${arr[0]}, ${arr[1]}, ${arr[2]})`;
  }

  // Deterministic PRNG matching #posts star catalog for visual unity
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

  const STAR_RGB = [
    [254, 241, 208], // warm starlight cream
    [255, 255, 255], // pure white
    [164, 204, 254], // luminous azure
    [218, 235, 255], // pale ice blue
  ];

  // Upper 2/3 starry sky catalog (distributed in 3%..63% of hero height, right above the white waves)
  const skyStars = (() => {
    const rand = mulberry32(20260401);
    const list = [];
    for (let i = 0; i < 136; i++) {
      const nx = 0.02 + rand() * 0.96;
      const ny = 0.03 + Math.pow(rand(), 0.94) * 0.60; // y in [3% .. 63%]
      const tierRoll = rand();
      const sizeRoll = rand();
      const isDrop = tierRoll < 0.35; // ~47 principal drops stream into white ocean & bloom blue ink / ripples
      const phase = rand() * Math.PI * 2;
      const speed = 0.85 + rand() * 1.55;
      const jitter = (rand() - 0.5) * 0.08;

      // Higher stars release earlier as the dissolution front sweeps downward into the sea
      const fallStart = clamp(0.02 + (ny / 0.63) * 0.48 + jitter, 0.015, 0.58);
      const fallSpan = isDrop ? (0.26 + (0.64 - ny) * 0.24 + rand() * 0.06) : (0.22 + rand() * 0.12);
      const entryDepth = 10 + Math.pow(rand(), 1.1) * 145; // local y inside ocean (10..155px below wave base)

      list.push({
        nx,
        ny,
        isDrop,
        r: isDrop ? (1.05 + sizeRoll * 0.85) : (0.52 + sizeRoll * 0.58),
        phase,
        speed,
        fallStart,
        fallSpan,
        impactM: fallStart + fallSpan,
        entryDepth,
        driftDistance: 72 + rand() * 96,
        rgb: STAR_RGB[i % STAR_RGB.length],
      });
    }
    return list;
  })();

  // Organic watercolor cloud plumes carving gentle undulating bays along the upper dissolving sky edge
  const WATERCOLOR_PLUMES = [
    { nx: 0.13, rxFactor: 0.26, yBias: 0.26, speed: 0.55, phase: 0.4 },
    { nx: 0.39, rxFactor: 0.30, yBias: 0.34, speed: -0.45, phase: 1.9 },
    { nx: 0.66, rxFactor: 0.28, yBias: 0.24, speed: 0.50, phase: 3.5 },
    { nx: 0.90, rxFactor: 0.25, yBias: 0.32, speed: -0.40, phase: 5.1 },
  ];

  function getVisibleWaterHeight() {
    const mobile = window.innerWidth <= 750;
    return height * (mobile ? 0.30 : 0.325);
  }

  function getLiveOceanTopY() {
    if (waterStageEl && heroEl) {
      const wr = waterStageEl.getBoundingClientRect();
      const hr = heroEl.getBoundingClientRect();
      if (hr.height > 0) {
        return clamp(wr.top - hr.top, 0, skyH);
      }
    }
    const mobile = window.innerWidth <= 750;
    return skyH * (mobile ? 0.70 : 0.675);
  }

  function setHeroWaveRgb(rgbArr) {
    if (!waterStageEl) return;
    if (!rgbArr) {
      waterStageEl.style.removeProperty('--hw-rgb');
      return;
    }
    waterStageEl.style.setProperty('--hw-rgb', `${rgbArr[0]}, ${rgbArr[1]}, ${rgbArr[2]}`);
  }

  function clearSkyCanvas() {
    if (skyCtx) {
      skyCtx.clearRect(0, 0, skyW, skyH);
    }
  }

  function computeHeaderDarkness() {
    // At easeMelt >= 0.105, y = 32px begins lightening into pale morning ice-sky -> start smooth 0.25s transition to dark navy ink
    return meltProgress < 0.999 && easeMelt(meltProgress) < 0.105;
  }

  function syncHeaderIfChanged() {
    const nowDark = computeHeaderDarkness();
    if (nowDark !== lastHeaderDark) {
      lastHeaderDark = nowDark;
      if (typeof window.__meltlisSyncHeader === 'function') {
        window.__meltlisSyncHeader();
      }
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = Math.max(1, waterCanvas.clientWidth || window.innerWidth);
    height = Math.max(1, waterCanvas.clientHeight || window.innerHeight);
    waterCanvas.width = Math.floor(width * dpr);
    waterCanvas.height = Math.floor(height * dpr);
    waterCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (skyCanvas && skyCtx) {
      skyW = Math.max(1, skyCanvas.clientWidth || width);
      skyH = Math.max(1, skyCanvas.clientHeight || height);
      skyCanvas.width = Math.floor(skyW * dpr);
      skyCanvas.height = Math.floor(skyH * dpr);
      skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    drawFrame(performance.now(), 0);
    document.documentElement.classList.add('sky-ready');
  }

  // 1. Upper Starry Sky (#sky-melt-canvas, z-index 12, behind .water-stage):
  //    Matches the beloved #010d6e -> #02187a -> #073eae -> #0292e6 starry horizon above white waves,
  //    then drains & dissolves downward into the ocean, leaving pure #ffffff daylight above.
  function drawDissolvingStarrySky(now, rawMelt, oceanTopY) {
    if (!skyCtx) return;
    skyCtx.clearRect(0, 0, skyW, skyH);
    if (rawMelt >= 0.999) return;

    const m = easeMelt(rawMelt);
    const tSec = now * 0.001;

    // Feather sweeps from -0.30*H (100% opaque starry sky at y >= 0) down to oceanTopY + 34 (fully submerged)
    const veilFeather = skyH * 0.30;
    const featherTopY = lerp(-veilFeather, oceanTopY + 34, m);
    const solidCoreY = featherTopY + veilFeather;
    const horizonBaseY = oceanTopY + 26;
    const gradEndY = Math.max(solidCoreY + skyH * 0.38, horizonBaseY);

    skyCtx.save();

    // Main sky gradient: transparent daylight above -> crystalline cyan/cerulean feather -> deep starry indigo -> #0292e6 horizon
    const skyGrad = skyCtx.createLinearGradient(0, featherTopY, 0, gradEndY);
    const fRatio = clamp(veilFeather / Math.max(1, gradEndY - featherTopY), 0.14, 0.76);

    skyGrad.addColorStop(0.00, 'rgba(136, 214, 252, 0)');
    skyGrad.addColorStop(fRatio * 0.28, 'rgba(66, 178, 246, 0.16)');
    skyGrad.addColorStop(fRatio * 0.56, 'rgba(16, 124, 228, 0.48)');
    skyGrad.addColorStop(fRatio * 0.84, 'rgba(5, 62, 186, 0.82)');
    skyGrad.addColorStop(fRatio, '#02187a');
    skyGrad.addColorStop(clamp(fRatio + (1 - fRatio) * 0.52, fRatio + 0.01, 0.95), '#073eae');
    skyGrad.addColorStop(1.00, '#0292e6');

    const drawTop = Math.max(0, featherTopY);
    skyCtx.fillStyle = skyGrad;
    skyCtx.fillRect(0, drawTop, skyW, Math.max(0, horizonBaseY + 24 - drawTop));

    // Deep cosmic zenith (#010d6e) at top of sky during initial poise & early melt
    if (m < 0.24) {
      const zenithAlpha = 1 - smoothstep(0.0, 0.24, m);
      const zg = skyCtx.createLinearGradient(0, 0, 0, Math.max(140, oceanTopY * 0.72));
      zg.addColorStop(0.00, `rgba(1, 13, 110, ${zenithAlpha.toFixed(3)})`);
      zg.addColorStop(0.54, `rgba(2, 24, 122, ${(zenithAlpha * 0.58).toFixed(3)})`);
      zg.addColorStop(1.00, 'rgba(7, 62, 174, 0)');
      skyCtx.fillStyle = zg;
      skyCtx.fillRect(0, 0, skyW, oceanTopY);
    }

    // Organic watercolor cloud plumes along the retreating upper sky edge (fluid non-flat contour, zero hard edges)
    const plumeStrength = Math.sin(clamp(m, 0, 1) * Math.PI);
    if (plumeStrength > 0.02) {
      skyCtx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < WATERCOLOR_PLUMES.length; i++) {
        const pl = WATERCOLOR_PLUMES[i];
        const cx = (pl.nx + Math.sin(tSec * pl.speed + pl.phase) * 0.045) * skyW;
        const cy = featherTopY + veilFeather * pl.yBias;
        const rx = skyW * pl.rxFactor;
        const ry = veilFeather * 0.62;

        skyCtx.save();
        skyCtx.translate(cx, cy);
        skyCtx.scale(1, ry / Math.max(1, rx));
        const rg = skyCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
        rg.addColorStop(0.00, `rgba(0, 0, 0, ${(0.44 * plumeStrength).toFixed(3)})`);
        rg.addColorStop(0.52, `rgba(0, 0, 0, ${(0.18 * plumeStrength).toFixed(3)})`);
        rg.addColorStop(1.00, 'rgba(0, 0, 0, 0)');
        skyCtx.fillStyle = rg;
        skyCtx.beginPath();
        skyCtx.arc(0, 0, rx, 0, Math.PI * 2);
        skyCtx.fill();
        skyCtx.restore();
      }
      skyCtx.globalCompositeOperation = 'source-over';
    }

    // Twinkling stars -> liquefying into falling starlight droplets pouring behind the waves into the ocean
    const waveSubmergeY = oceanTopY + 16;
    for (let i = 0; i < skyStars.length; i++) {
      const st = skyStars[i];
      const baseX = st.nx * skyW;
      const baseY = st.ny * skyH;
      if (baseY > oceanTopY - 8 && m < 0.02) continue;

      const sp = clamp((m - st.fallStart) / Math.max(0.05, st.fallSpan), 0, 1);
      if (sp >= 0.999) continue;

      const twinkle = 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(tSec * st.speed + st.phase));
      const [r, g, b] = st.rgb;

      if (st.isDrop) {
        const targetY = Math.max(baseY + 48, waveSubmergeY);
        const fallEase = Math.pow(sp, 1.82);
        const curY = lerp(baseY, targetY, fallEase);

        // When a falling star is momentarily above the retreating blue veil over white sky, shift its tint slightly azure so it stays visible
        const aboveVeil = smoothstep(featherTopY + veilFeather * 0.45, featherTopY - 8, curY);
        const dr = Math.round(lerp(r, 18, aboveVeil * 0.72));
        const dg = Math.round(lerp(g, 146, aboveVeil * 0.72));
        const db = Math.round(lerp(b, 234, aboveVeil * 0.45));

        if (sp > 0.04) {
          const trailEnv = Math.sin(clamp((sp - 0.04) / 0.96, 0, 1) * Math.PI);
          const velocityFactor = clamp((curY - baseY) / 145, 0.25, 1.15);
          const tailLen = (24 + st.r * 24) * trailEnv * velocityFactor;
          if (tailLen > 1.5) {
            const tg = skyCtx.createLinearGradient(baseX, curY - tailLen, baseX, curY);
            tg.addColorStop(0.00, `rgba(${dr}, ${dg}, ${db}, 0)`);
            tg.addColorStop(0.62, `rgba(${dr}, ${dg}, ${db}, ${(0.25 * trailEnv * twinkle).toFixed(3)})`);
            tg.addColorStop(1.00, `rgba(${dr}, ${dg}, ${db}, ${(0.56 * trailEnv * twinkle).toFixed(3)})`);
            skyCtx.strokeStyle = tg;
            skyCtx.lineWidth = Math.max(0.75, st.r * 1.05 * (1 - sp * 0.22));
            skyCtx.lineCap = 'round';
            skyCtx.beginPath();
            skyCtx.moveTo(baseX, curY - tailLen);
            skyCtx.lineTo(baseX, curY);
            skyCtx.stroke();
          }
        }

        const coreFade = 1 - smoothstep(0.82, 1.0, sp);
        const alpha = clamp(twinkle * 0.94 * coreFade, 0, 1);
        if (alpha > 0.01) {
          const stretch = 1 + Math.sin(sp * Math.PI) * 0.75;
          skyCtx.fillStyle = `rgba(${dr}, ${dg}, ${db}, ${alpha.toFixed(3)})`;
          skyCtx.beginPath();
          skyCtx.ellipse(baseX, curY, Math.max(0.4, st.r * (1 - sp * 0.14)), Math.max(0.45, st.r * stretch), 0, 0, Math.PI * 2);
          skyCtx.fill();
        }
      } else {
        const curY = Math.min(waveSubmergeY, baseY + Math.pow(sp, 1.55) * st.driftDistance);
        const dustFade = 1 - smoothstep(0.22, 0.94, sp);
        const alpha = twinkle * 0.85 * dustFade;
        if (alpha > 0.01) {
          if (sp > 0.08 && sp < 0.82) {
            const miniTail = (10 + st.r * 12) * Math.sin(((sp - 0.08) / 0.74) * Math.PI);
            skyCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.34).toFixed(3)})`;
            skyCtx.lineWidth = Math.max(0.55, st.r * 0.85);
            skyCtx.beginPath();
            skyCtx.moveTo(baseX, curY - miniTail);
            skyCtx.lineTo(baseX, curY);
            skyCtx.stroke();
          }
          skyCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          skyCtx.beginPath();
          skyCtx.arc(baseX, curY, st.r, 0, Math.PI * 2);
          skyCtx.fill();
        }
      }
    }

    skyCtx.restore();
  }

  // Soft C-infinity radial watercolor dye clouds diffusing blue pigment organically across the white ocean
  // (Never touches y = 0, so the wave-base seam with .hero-waves Layer 4 stays 100% invisible at every frame!)
  const OCEAN_DYE_CLOUDS = [
    { nx: 0.18, rxFactor: 0.28, depthStart: 0.30, depthEnd: 0.78, speed: 0.5,  phase: 0.7 },
    { nx: 0.48, rxFactor: 0.34, depthStart: 0.26, depthEnd: 0.72, speed: -0.4, phase: 2.1 },
    { nx: 0.80, rxFactor: 0.29, depthStart: 0.32, depthEnd: 0.82, speed: 0.45, phase: 3.8 },
  ];

  function drawOceanWatercolorClouds(visH, m, tSec, alpha) {
    if (alpha <= 0.005) return;
    for (let i = 0; i < OCEAN_DYE_CLOUDS.length; i++) {
      const cl = OCEAN_DYE_CLOUDS[i];
      const cx = (cl.nx + Math.sin(tSec * cl.speed + cl.phase) * 0.04) * width;
      const cy = Math.max(46, lerp(visH * cl.depthStart, visH * cl.depthEnd, m));
      const rx = width * cl.rxFactor;
      const ry = Math.min(cy - 4, Math.max(36, visH * 0.44));
      if (ry <= 8) continue;

      waterCtx.save();
      waterCtx.translate(cx, cy);
      waterCtx.scale(1, ry / Math.max(1, rx));
      const rg = waterCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
      rg.addColorStop(0.00, `rgba(12, 152, 232, ${(0.34 * alpha).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(32, 150, 229, ${(0.16 * alpha).toFixed(3)})`);
      rg.addColorStop(1.00, 'rgba(60, 142, 222, 0)');
      waterCtx.fillStyle = rg;
      waterCtx.beginPath();
      waterCtx.arc(0, 0, rx, 0, Math.PI * 2);
      waterCtx.fill();
      waterCtx.restore();
    }
  }

  // 2. Lower Ocean (.water-stage + #water-canvas, z-index 20):
  //    Starts as 4-layer WHITE waves + pure WHITE ocean (#ffffff);
  //    as the starry sky dissolves into it, blue dye billows downward from the waves
  //    and blooms around each falling star drop, dyeing the waves and ocean into #029eeb -> #3c8ede!
  function drawDyeingOcean(now, rawMelt, oceanTopY) {
    const tSec = now * 0.001;

    if (rawMelt < 0.999) {
      const m = easeMelt(rawMelt);
      const visH = Math.max(110, height - oceanTopY);

      // Wave crest & top surface dye leads slightly so waves turn bright cyan BEFORE sky behind them clears to white (preserving crisp contrast at every frame!)
      const crestDye = smoothstep(0.06, 0.65, m);
      const midDye = smoothstep(0.18, 0.80, m);
      const deepDye = smoothstep(0.30, 0.94, m);

      const WHITE = [255, 255, 255];
      const CYAN_CREST = [2, 158, 235];   // #029eeb
      const OCEAN_MID = [32, 150, 229];   // #2096e5
      const OCEAN_DEEP = [60, 142, 222];  // #3c8ede (matches Highlights top!)

      const crestRgb = lerpRgbArr(WHITE, CYAN_CREST, crestDye);
      const midRgb = lerpRgbArr(WHITE, OCEAN_MID, midDye);
      const deepRgb = lerpRgbArr(WHITE, OCEAN_DEEP, deepDye);

      // Drive the 4 SVG wave layers in exact lockstep with #water-canvas's top edge (zero seam!)
      setHeroWaveRgb(crestRgb);

      // Base vertical dye diffusion from wave crest (y = 0) down into the white sea (y = visH)
      const baseGrad = waterCtx.createLinearGradient(0, 0, 0, Math.max(60, visH));
      baseGrad.addColorStop(0.00, rgbStr(crestRgb));
      baseGrad.addColorStop(0.46, rgbStr(midRgb));
      baseGrad.addColorStop(1.00, rgbStr(deepRgb));
      waterCtx.fillStyle = baseGrad;
      waterCtx.fillRect(0, 0, width, height);

      // Organic radial watercolor dye clouds diffusing gently below the wave surface (zero horizontal seam!)
      const cloudEnv = Math.sin(clamp((m - 0.04) / 0.90, 0, 1) * Math.PI);
      drawOceanWatercolorClouds(visH, m, tSec, cloudEnv);

      // Star-drop ink blooms & foreshortened concentric water ripples where falling stars enter the ocean!
      waterCtx.save();
      for (let i = 0; i < skyStars.length; i++) {
        const st = skyStars[i];
        if (!st.isDrop) continue;

        const rippleSpan = 0.28;
        const rp = (m - (st.impactM - 0.015)) / rippleSpan;
        if (rp <= 0 || rp >= 1) continue;

        const x = st.nx * width;
        const depthScale = clamp(visH / 260, 0.58, 1.12);
        const y = 9 + st.entryDepth * depthScale;
        if (y > visH - 8) continue;

        // Estimate how blue the ocean already is at this depth y so ripples & ink blooms adapt naturally!
        const yNorm = clamp(y / Math.max(1, visH), 0, 1);
        const localDye = lerp(crestDye, deepDye, yNorm);
        const env = Math.sin(rp * Math.PI);

        // A) Watercolor blue-ink bloom when star drops hit white / pale-aqua water ("星光溶入水中染蓝")
        const inkStrength = (1 - smoothstep(0.25, 0.85, localDye)) * env;
        if (inkStrength > 0.015) {
          const bloomRx = 10 + Math.pow(rp, 0.72) * (36 + st.r * 14);
          const bloomRy = 2.8 + Math.pow(rp, 0.75) * (8.5 + st.r * 2.8);
          waterCtx.save();
          waterCtx.translate(x, y);
          waterCtx.scale(1, bloomRy / Math.max(1, bloomRx));
          const bg = waterCtx.createRadialGradient(0, 0, 0, 0, 0, bloomRx);
          bg.addColorStop(0.00, `rgba(2, 154, 235, ${(0.38 * inkStrength).toFixed(3)})`);
          bg.addColorStop(0.52, `rgba(22, 162, 238, ${(0.18 * inkStrength).toFixed(3)})`);
          bg.addColorStop(1.00, 'rgba(32, 150, 229, 0)');
          waterCtx.fillStyle = bg;
          waterCtx.beginPath();
          waterCtx.arc(0, 0, bloomRx, 0, Math.PI * 2);
          waterCtx.fill();
          waterCtx.restore();
        }

        // B) Ripple & glint color shifts smoothly from cerulean ink (on white water) to starlight ice-white (on dyed blue water)!
        const rippleColorMix = smoothstep(0.22, 0.66, localDye);
        const rr = Math.round(lerp(8, 234, rippleColorMix));
        const rg = Math.round(lerp(148, 251, rippleColorMix));
        const rb = Math.round(lerp(234, 255, rippleColorMix));

        const glintAlpha = env * (1 - rp * 0.35) * 0.50;
        if (glintAlpha > 0.01) {
          const gx = 3.5 + rp * (16 + st.r * 7);
          const gy = Math.max(0.55, (1 - rp * 0.55) * 1.45);
          waterCtx.fillStyle = `rgba(${rr}, ${rg}, ${rb}, ${glintAlpha.toFixed(3)})`;
          waterCtx.beginPath();
          waterCtx.ellipse(x, y, gx, gy, 0, 0, Math.PI * 2);
          waterCtx.fill();
        }

        const ringAlpha = (1 - rp) * Math.sin(Math.min(1, rp * 2.4) * (Math.PI * 0.5)) * 0.36;
        if (ringAlpha > 0.01) {
          const rx = 5 + Math.pow(rp, 0.78) * (25 + st.r * 10);
          const ry = 1.1 + Math.pow(rp, 0.82) * (3.8 + st.r * 1.2);
          waterCtx.strokeStyle = `rgba(${rr}, ${rg}, ${rb}, ${ringAlpha.toFixed(3)})`;
          waterCtx.lineWidth = Math.max(0.7, 1.15 * (1 - rp * 0.5));
          waterCtx.beginPath();
          waterCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
          waterCtx.stroke();
        }
      }
      waterCtx.restore();
      return;
    }

    // Settled / intra-site tide ocean (#029eeb at wave crest -> #3c8ede at bottom edge to meet Highlights)
    setHeroWaveRgb(null);
    waterCtx.fillStyle = '#029eeb';
    waterCtx.fillRect(0, 0, width, height);

    if (seaGradientMix > 0.002) {
      const visH = Math.max(80, getVisibleWaterHeight());
      waterCtx.save();
      waterCtx.globalAlpha = seaGradientMix;
      const grad = waterCtx.createLinearGradient(0, 6, 0, Math.max(60, visH));
      grad.addColorStop(0.00, '#029eeb');
      grad.addColorStop(0.52, '#2096e5');
      grad.addColorStop(1.00, '#3c8ede');
      waterCtx.fillStyle = grad;
      waterCtx.fillRect(0, 6, width, height);
      waterCtx.restore();
    }
  }

  function drawFrame(now, dt) {
    if (isMelting) {
      const elapsed = Math.max(0, now - meltStartMs);
      meltProgress = clamp(elapsed / Math.max(1, meltDurationMs), 0, 1);
      if (meltProgress >= 1) {
        isMelting = false;
      }
    }

    const targetMix = isReceded ? 1 : 0;
    if (dt > 0 && seaGradientMix !== targetMix) {
      const step = dt * customMixRate;
      seaGradientMix = targetMix > seaGradientMix
        ? Math.min(1, seaGradientMix + step)
        : Math.max(0, seaGradientMix - step);
    }

    syncHeaderIfChanged();

    if (meltProgress < 0.999) {
      const oceanTopY = getLiveOceanTopY();
      drawDissolvingStarrySky(now, meltProgress, oceanTopY);
      drawDyeingOcean(now, meltProgress, oceanTopY);
      return;
    }

    clearSkyCanvas();
    drawDyeingOcean(now, 1, getLiveOceanTopY());
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;
    drawFrame(now, dt);

    const targetMix = isReceded ? 1 : 0;
    const waitingOrMelting = isMelting || meltProgress < 0.999;
    const stillAnimating = waitingOrMelting || Math.abs(seaGradientMix - targetMix) > 0.002;
    if (stillAnimating && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function ensureRunning() {
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  resize();
  if (!skippedAtBoot) ensureRunning();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && (isMelting || meltProgress < 0.999)) ensureRunning();
  });

  window.WaterEngine = {
    isSkyDarkAtHeader() {
      return computeHeaderDarkness();
    },
    resetToStarryNight() {
      isReceded = true;
      isMelting = false;
      meltProgress = 0;
      seaGradientMix = 1;
      customMixRate = 1.1;
      lastHeaderDark = true;
      setHeroWaveRgb([255, 255, 255]);
      drawFrame(performance.now(), 0);
      ensureRunning();
    },
    resetToPureBlue() {
      isReceded = false;
      isMelting = false;
      meltProgress = 1;
      seaGradientMix = 0;
      customMixRate = 1.1;
      lastHeaderDark = false;
      setHeroWaveRgb(null);
      clearSkyCanvas();
      drawFrame(performance.now(), 0);
    },
    riseToPureBlue(durationMs = 320) {
      isReceded = false;
      isMelting = false;
      meltProgress = 1;
      lastHeaderDark = false;
      setHeroWaveRgb(null);
      clearSkyCanvas();
      customMixRate = 1000 / Math.max(80, durationMs);
      ensureRunning();
    },
    setReceded(val, immediate = false) {
      isReceded = Boolean(val);
      customMixRate = 1.1;
      if (immediate) {
        isMelting = false;
        meltProgress = 1;
        lastHeaderDark = false;
        seaGradientMix = isReceded ? 1 : 0;
        setHeroWaveRgb(null);
        clearSkyCanvas();
        drawFrame(performance.now(), 0);
      } else {
        if (!isMelting && isReceded) {
          meltProgress = 1;
          lastHeaderDark = false;
          setHeroWaveRgb(null);
          clearSkyCanvas();
        }
        if (isReceded) seaGradientMix = 1;
        ensureRunning();
      }
    },
    playStarryMeltToOcean(durationMs = 1620) {
      isReceded = true;
      seaGradientMix = 1;
      meltProgress = 0;
      lastHeaderDark = true;
      meltDurationMs = durationMs;
      meltStartMs = performance.now();
      isMelting = true;
      ensureRunning();
      return new Promise((resolve) => setTimeout(resolve, durationMs));
    },
  };
})();
