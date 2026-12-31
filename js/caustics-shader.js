/* ==========================================================================
   MELTLIS Stylized P3R Anime Underwater Surface Reflection & Sunbeams (WebGL)
   - Zero Voronoi / zero spiderweb / zero connected mesh!
   - Faithfully captures the stylized anime underwater look of P3R's opening sea:
     1) Overhead Snell's-Window Sky Reflection sliced by fine perspective
        horizontal water ripples into razor-crisp two-tone cel-shaded aqua/cyan
        horizontal wave bands & detached ripple islands (top of water column)
     2) Clean oblique underwater sunbeams slanting downward from the bright
        overhead surface patches through the deep blue water
     3) Sparse crisp cel-shaded floating water-glint droplets in mid-water
   - Seamless shallow-sea entry & deep-abyss fade-out into #010d6e starry sky
   ========================================================================== */
(() => {
  'use strict';

  const canvas = document.getElementById('caustics-canvas');
  if (!canvas) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;

  const VERT_SRC = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    uniform vec2  u_res;
    uniform float u_time;
    uniform float u_scroll;    // 0..1 horizontal progress inside DOMAINS
    uniform float u_submerge;  // 0 at Hero rest -> 1 as DOMAINS enters viewport
    uniform float u_pin;       // 0 while Hero seam is on screen -> 1 across 65vh
    uniform float u_depth;     // 0 = sunlit shallow sea -> 1 = deep abyss (#010d6e)

    vec2 hash22(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.xx + p3.yz) * p3.zy);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash22(i).x;
      float b = hash22(i + vec2(1.0, 0.0)).x;
      float c = hash22(i + vec2(0.0, 1.0)).x;
      float d = hash22(i + vec2(1.0, 1.0)).x;
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    // Crisp cel-shaded sparse water-glint flecks (isolated organic water droplets, never a web)
    float waterFlecks(vec2 uv, float aspect, float t, float scroll) {
      vec2 p = vec2(uv.x * aspect * 3.4 + scroll * 0.42, uv.y * 5.2 - t * 0.10);
      vec2 cell = floor(p);
      vec2 f = fract(p);

      float hit = 0.0;
      for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
          vec2 g = vec2(float(i), float(j));
          vec2 rnd = hash22(cell + g);
          if (rnd.x > 0.74) {
            vec2 center = g + 0.5 + 0.28 * sin(t * (0.65 + rnd.y * 0.5) + 6.28318 * rnd);
            vec2 d = (f - center) * vec2(0.68, 1.18);
            // Slight organic amoeba contour distortion
            float ang = atan(d.y, d.x);
            float wob = 1.0 + 0.18 * sin(ang * 3.0 + t * 1.6 + rnd.x * 10.0);
            float r = mix(0.055, 0.125, fract(rnd.y * 9.17));
            float dist = length(d) * wob;
            hit = max(hit, 1.0 - smoothstep(r - 0.008, r + 0.008, dist));
          }
        }
      }
      return hit;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      float aspect = u_res.x / max(u_res.y, 1.0);
      float t = u_time * 0.72;

      // ------------------------------------------------------------------
      // 1. P3R Overhead Rippled Water-Surface Reflection (Snell's Window)
      //    Macro sunlit sky patches sliced by perspective horizontal ripples
      //    into crisp two-tone cel-shaded anime water-reflection bands!
      // ------------------------------------------------------------------
      float fromTop = clamp(1.005 - uv.y, 0.005, 1.0);
      // Perspective foreshortening: broader near top ceiling, finer toward horizon
      float perspRow = pow(fromTop, 0.58) * 23.0;
      float sx = uv.x * aspect + u_scroll * 0.34;

      // Macro irregular sky-window islands overhead (concentrated in upper 45% of viewport)
      float n1 = vnoise(vec2(sx * 1.45 - t * 0.14, fromTop * 3.2 + t * 0.10));
      float n2 = vnoise(vec2(sx * 2.90 + t * 0.18, fromTop * 6.0 - t * 0.15));
      float macroSky = (n1 * 0.65 + n2 * 0.35);
      // Gently bias toward upper water surface so reflection hangs overhead like P3R
      float verticalReach = smoothstep(0.46, 0.99, uv.y);
      macroSky = macroSky * 0.72 + verticalReach * 0.58 - 0.22;

      // Horizontal wave wobble + high-frequency horizontal ripple slicing
      float wobble = 0.78 * sin(sx * 4.6 + perspRow * 0.32 + t * 1.25)
                   + 0.42 * cos(sx * 8.8 - perspRow * 0.55 - t * 1.60);
      float rippleSlice = 0.23 * sin(perspRow + wobble)
                        + 0.10 * sin(perspRow * 2.05 - wobble * 0.7 + t * 1.9);

      float surfVal = (macroSky + rippleSlice) * smoothstep(0.36, 0.72, uv.y);

      // Razor-crisp anime cel-shading thresholds (hard graphic water shapes, zero blurry clouds!)
      float celaa = 0.009;
      float celMidCyan  = smoothstep(0.46 - celaa, 0.46 + celaa, surfVal);
      float celAquaCore = smoothstep(0.61 - celaa, 0.61 + celaa, surfVal);

      // ------------------------------------------------------------------
      // 2. Stylized Oblique Underwater Sunbeams (Slanting from Surface)
      // ------------------------------------------------------------------
      // Diagonal ~26 deg coordinate from upper-right downward-left
      float beamCoord = (uv.x * aspect * 0.84 - (1.0 - uv.y) * 0.44) + u_scroll * 0.26;
      float b1 = sin(beamCoord * 4.4 + t * 0.26) * 0.5 + 0.5;
      float b2 = sin(beamCoord * 7.8 - t * 0.19 + 1.7) * 0.5 + 0.5;
      float b3 = sin(beamCoord * 12.6 + t * 0.31 + 3.4) * 0.5 + 0.5;
      float beamProfile = b1 * 0.52 + b2 * 0.33 + b3 * 0.15;

      // Stylized semi-crisp light curtains + soft volumetric glow fading into deep water
      float softCurtain = smoothstep(0.48, 0.76, beamProfile) * pow(uv.y, 0.95);
      float crispRay    = smoothstep(0.68, 0.78, beamProfile) * pow(uv.y, 1.25);

      // ------------------------------------------------------------------
      // 3. Sparse Crisp Cel-Shaded Floating Water-Glint Flecks
      // ------------------------------------------------------------------
      float flecks = waterFlecks(uv, aspect, t, u_scroll)
                   * smoothstep(0.18, 0.68, uv.y)
                   * (1.0 - celMidCyan);

      // ------------------------------------------------------------------
      // 4. Seamless Shallow-Sea Entry & Deep-Abyss Exit Masks
      // ------------------------------------------------------------------
      float topFeather = mix(smoothstep(0.995, 0.36, uv.y), 1.0, u_pin);
      float enterEnvelope = smoothstep(0.0, 1.0, u_submerge);
      float bottomFeather = smoothstep(0.0, 0.22, uv.y);
      float abyssEnvelope = 1.0 - smoothstep(0.50, 0.93, u_depth);

      float mask = topFeather * enterEnvelope * bottomFeather * abyssEnvelope;

      // P3R Vibrant Aquatic Palette
      vec3 colMidCyan  = mix(vec3(0.10, 0.76, 1.00), vec3(0.14, 0.50, 0.96), u_depth * 0.75);
      vec3 colAquaCore = mix(vec3(0.48, 0.96, 1.00), vec3(0.36, 0.76, 1.00), u_depth * 0.70);
      vec3 colBeam     = mix(vec3(0.46, 0.90, 1.00), vec3(0.24, 0.58, 0.98), u_depth * 0.80);
      vec3 colFleck    = mix(vec3(0.32, 0.88, 1.00), vec3(0.22, 0.58, 0.98), u_depth * 0.75);

      float aMid   = 0.25 * (celMidCyan - celAquaCore * 0.5) * mask;
      float aCore  = 0.32 * celAquaCore * mask;
      float aBeam  = (0.13 * softCurtain + 0.09 * crispRay) * mask;
      float aFleck = 0.22 * flecks * mask;

      vec3 sumRgb = colMidCyan * aMid
                  + colAquaCore * aCore
                  + colBeam * aBeam
                  + colFleck * aFleck;

      float outAlpha = clamp(aMid + aCore + aBeam + aFleck, 0.0, 0.62);
      vec3 outRgb = sumRgb / max(outAlpha, 0.0001);

      gl_FragColor = vec4(outRgb, outAlpha);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('Caustics GLSL error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uScroll = gl.getUniformLocation(prog, 'u_scroll');
  const uSubmerge = gl.getUniformLocation(prog, 'u_submerge');
  const uPin = gl.getUniformLocation(prog, 'u_pin');
  const uDepth = gl.getUniformLocation(prog, 'u_depth');

  function resize() {
    // Cap DPR at 1.25: cuts Retina fragment shader pixel load by ~61% with identical visual crispness
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const state = {
    scroll: 0,
    submerge: 0,
    pin: 0,
    depth: 0,
  };

  let visible = false;
  let windowFocused = document.hasFocus ? document.hasFocus() : true;
  let rafId = 0;
  let lastDrawMs = 0;
  const FRAME_INTERVAL_MS = 33.3; // 30 FPS ambient wave drift (cuts 120Hz ProMotion GPU load by 4x)
  const t0 = performance.now() * 0.001;

  function shouldAnimate() {
    if (!visible || document.hidden || !windowFocused) return false;
    if (document.documentElement.classList.contains('spa-subpage-open')) return false;
    // Sleep when not submerged yet (at About top) or already in deep starry abyss (abyssEnvelope == 0)
    if (state.submerge <= 0.004 || state.depth >= 0.94) return false;
    return true;
  }

  function drawNow(nowMs) {
    resize();
    const elapsed = reduceMotion ? 3.5 : (nowMs * 0.001 - t0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, elapsed);
    gl.uniform1f(uScroll, state.scroll);
    gl.uniform1f(uSubmerge, state.submerge);
    gl.uniform1f(uPin, state.pin);
    gl.uniform1f(uDepth, state.depth);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    lastDrawMs = nowMs;
  }

  function render(nowMs) {
    if (!shouldAnimate()) {
      if (state.submerge <= 0.004 || state.depth >= 0.94) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      rafId = 0;
      return;
    }

    if (nowMs - lastDrawMs >= FRAME_INTERVAL_MS) {
      drawNow(nowMs);
    }

    if (!reduceMotion) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
    }
  }

  function ensureRunning() {
    if (!rafId && shouldAnimate()) {
      rafId = requestAnimationFrame(render);
    }
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) ensureRunning();
    }, { threshold: 0 });
    io.observe(canvas);
  } else {
    visible = true;
    ensureRunning();
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ensureRunning();
  });
  window.addEventListener('focus', () => {
    windowFocused = true;
    ensureRunning();
  }, { passive: true });
  window.addEventListener('blur', () => {
    windowFocused = false;
  }, { passive: true });

  window.CausticsEngine = {
    update({ progress = 0, submerge = 0, pin = 0 }) {
      const changed = Math.abs(state.scroll - progress) > 0.0005
        || Math.abs(state.submerge - submerge) > 0.002;
      state.scroll = progress;
      state.submerge = submerge;
      state.pin = pin;
      state.depth = progress;
      if (visible && !document.documentElement.classList.contains('spa-subpage-open')) {
        if (state.submerge <= 0.004 || state.depth >= 0.94) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        } else if (changed || reduceMotion) {
          drawNow(performance.now());
        }
      }
      ensureRunning();
    },
    syncActivity() {
      ensureRunning();
    },
  };
})();
