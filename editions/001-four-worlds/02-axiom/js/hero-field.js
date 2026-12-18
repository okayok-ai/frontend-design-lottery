/* AXIOM / hero silk field
   A lightweight Canvas 2D ribbon field: pointer attraction, directional drag,
   scroll-reactive layering, DPR cap, frame cap and reduced-motion still frame. */
(function () {
  "use strict";

  var canvas = document.getElementById("silkField");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = reduceQuery.matches;
  var TWO_PI = Math.PI * 2;
  var MAX_DPR = 1.6;
  var MAX_SAMPLES = 136;
  var FRAME_MS = 1000 / 60;

  var w = 0;
  var h = 0;
  var dpr = 1;
  var sampleCount = 90;
  var raf = 0;
  var lastFrame = 0;
  var elapsed = 0;
  var heroVisible = true;
  var resizeTimer = 0;
  var fadeGradient = null;
  var ribbons = [];
  var samples = new Float32Array(MAX_SAMPLES);
  var tops = new Float32Array(MAX_SAMPLES);
  var bottoms = new Float32Array(MAX_SAMPLES);
  var halves = new Float32Array(MAX_SAMPLES);

  var pointer = {
    x: 0.72,
    y: 0.42,
    tx: 0.72,
    ty: 0.42,
    vx: 0,
    vy: 0,
    active: 0,
    targetActive: 0,
    lastX: 0.72,
    lastY: 0.42,
    lastTime: 0
  };

  var scrollState = { y: 0, cur: 0 };

  var COLORS = [
    {
      stops: [
        "rgba(217,255,67,0)",
        "rgba(217,255,67,0.18)",
        "rgba(217,255,67,0.88)",
        "rgba(244,255,196,0.98)",
        "rgba(217,255,67,0.42)",
        "rgba(217,255,67,0)"
      ],
      edge: "rgba(237,255,174,0.9)"
    },
    {
      stops: [
        "rgba(188,232,92,0)",
        "rgba(188,232,92,0.14)",
        "rgba(206,247,111,0.6)",
        "rgba(237,249,204,0.8)",
        "rgba(188,232,92,0.3)",
        "rgba(188,232,92,0)"
      ],
      edge: "rgba(224,248,165,0.68)"
    },
    {
      stops: [
        "rgba(238,245,217,0)",
        "rgba(238,245,217,0.1)",
        "rgba(238,245,217,0.42)",
        "rgba(255,255,239,0.74)",
        "rgba(238,245,217,0.18)",
        "rgba(238,245,217,0)"
      ],
      edge: "rgba(248,251,232,0.55)"
    }
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function buildRibbons(count) {
    ribbons = [];
    var i;
    for (i = 0; i < count; i++) {
      var style = i % 5 === 0 ? 2 : i % 2;
      ribbons.push({
        base: 0.11 + ((i + 0.5) / count) * 0.79 + rand(-0.02, 0.02),
        amp: rand(0.035, 0.075),
        bend: rand(-0.15, 0.15),
        f1: rand(0.0031, 0.0062) * (w < 700 ? 1.2 : 1),
        f2: rand(0.0082, 0.0155) * (w < 700 ? 1.1 : 1),
        f3: rand(0.018, 0.03),
        speed1: rand(0.2, 0.44),
        speed2: rand(0.28, 0.56),
        speed3: rand(0.4, 0.74),
        phase1: rand(0, TWO_PI),
        phase2: rand(0, TWO_PI),
        phase3: rand(0, TWO_PI),
        width: rand(0.011, 0.04),
        widthFreq: rand(0.7, 2.1),
        widthPhase: rand(0, TWO_PI),
        opacity: rand(0.38, 0.68),
        style: style,
        grad: null
      });
    }
  }

  function buildGradients() {
    for (var i = 0; i < ribbons.length; i++) {
      var ribbon = ribbons[i];
      var palette = COLORS[ribbon.style];
      var grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, palette.stops[0]);
      grad.addColorStop(0.15, palette.stops[1]);
      grad.addColorStop(0.34, palette.stops[2]);
      grad.addColorStop(0.56, palette.stops[3]);
      grad.addColorStop(0.8, palette.stops[4]);
      grad.addColorStop(1, palette.stops[5]);
      ribbon.grad = grad;
    }

    fadeGradient = ctx.createLinearGradient(0, 0, w, 0);
    if (w < 760) {
      fadeGradient.addColorStop(0, "rgba(0,0,0,0.5)");
      fadeGradient.addColorStop(0.36, "rgba(0,0,0,0.24)");
      fadeGradient.addColorStop(0.68, "rgba(0,0,0,0.02)");
      fadeGradient.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      fadeGradient.addColorStop(0, "rgba(0,0,0,0.87)");
      fadeGradient.addColorStop(0.32, "rgba(0,0,0,0.64)");
      fadeGradient.addColorStop(0.63, "rgba(0,0,0,0.1)");
      fadeGradient.addColorStop(1, "rgba(0,0,0,0)");
    }
  }

  function drawScene() {
    if (!w || !h || !ribbons.length) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var n = sampleCount;
    var px = pointer.x * w;
    var py = pointer.y * h;
    var sigma = Math.max(135, w * 0.19);
    var inv2s = 1 / (2 * sigma * sigma);
    var scrollY = scrollState.cur;
    var scrollPhase = scrollY * 0.00065;
    var midY;
    var i;
    var j;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (i = 0; i < ribbons.length; i++) {
      var ribbon = ribbons[i];
      var palette = COLORS[ribbon.style];

      // Slow upward drift with scroll; the wrap happens just outside the view.
      var base = ribbon.base - scrollY * 0.00011;
      base = (((base + 0.12) % 1.36) + 1.36) % 1.36 - 0.12;
      var baseY = base * h;

      for (j = 0; j < n; j++) {
        var t = j / (n - 1);
        var x = -70 + (w + 140) * t;
        var wave =
          Math.sin(x * ribbon.f1 + elapsed * ribbon.speed1 + ribbon.phase1 + scrollPhase) +
          0.52 * Math.sin(x * ribbon.f2 - elapsed * ribbon.speed2 + ribbon.phase2 - scrollPhase * 0.7) +
          0.24 * Math.sin(x * ribbon.f3 + elapsed * ribbon.speed3 + ribbon.phase3);
        var y = baseY + ribbon.bend * h * (t - 0.5) + ribbon.amp * h * wave;
        var dx = x - px;
        var proximity = Math.exp(-dx * dx * inv2s);
        var pull = proximity * pointer.active;

        if (pull > 0.001) {
          // Attraction bends the silk toward the pointer; velocity lends direction.
          y += (py - y) * pull * 0.5;
          y += pull * (
            pointer.vy * h * 0.13 +
            pointer.vx * w * 0.055 * Math.sin(x * ribbon.f1 * 1.6 + elapsed * 0.7 + ribbon.phase)
          );
        }

        var thicknessWave = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * ribbon.widthFreq + ribbon.widthPhase + elapsed * 0.24);
        var half = h * ribbon.width * (0.4 + 0.6 * thicknessWave) * (1 + pull * 0.45);

        samples[j] = x;
        tops[j] = y - half;
        bottoms[j] = y + half;
        halves[j] = half;
      }

      ctx.globalAlpha = ribbon.opacity * (0.84 + 0.16 * Math.sin(elapsed * 0.55 + ribbon.phase2));
      ctx.fillStyle = ribbon.grad;
      ctx.beginPath();
      ctx.moveTo(samples[0], tops[0]);
      for (j = 1; j < n; j++) ctx.lineTo(samples[j], tops[j]);
      for (j = n - 1; j >= 0; j--) ctx.lineTo(samples[j], bottoms[j]);
      ctx.closePath();
      ctx.fill();

      // Centre silk thread.
      ctx.globalAlpha = ribbon.opacity * 0.6;
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (j = 0; j < n; j++) {
        midY = (tops[j] + bottoms[j]) * 0.5;
        if (j === 0) ctx.moveTo(samples[j], midY);
        else ctx.lineTo(samples[j], midY);
      }
      ctx.stroke();

      // Two fine inner filaments — the "woven" cue.
      ctx.globalAlpha = ribbon.opacity * 0.32;
      ctx.lineWidth = 0.65;
      for (var s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        for (j = 0; j < n; j++) {
          midY = (tops[j] + bottoms[j]) * 0.5 + halves[j] * 0.48 * s;
          if (j === 0) ctx.moveTo(samples[j], midY);
          else ctx.lineTo(samples[j], midY);
        }
        ctx.stroke();
      }
    }

    // Quiet the left-hand copy zone without flattening the whole atmosphere.
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    ctx.fillStyle = fadeGradient;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function frame(now) {
    raf = 0;
    if (reduced || !heroVisible || document.hidden) return;

    if (!lastFrame) lastFrame = now;
    var delta = now - lastFrame;
    if (delta < FRAME_MS - 1.5) {
      raf = window.requestAnimationFrame(frame);
      return;
    }

    lastFrame = now;
    var dt = Math.min(delta, 60) / 1000;
    elapsed += dt;

    var ease = 1 - Math.exp(-dt * 3.9);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    pointer.active += (pointer.targetActive - pointer.active) * ease;
    pointer.vx *= Math.exp(-dt * 2.2);
    pointer.vy *= Math.exp(-dt * 2.2);
    scrollState.cur += (scrollState.y - scrollState.cur) * (1 - Math.exp(-dt * 7));

    drawScene();
    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (reduced || !heroVisible || document.hidden || raf) return;
    lastFrame = 0;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function applySize() {
    var nextW = Math.max(1, canvas.clientWidth || window.innerWidth);
    var nextH = Math.max(1, canvas.clientHeight || window.innerHeight);
    var nextDpr = Math.min(window.devicePixelRatio || 1, nextW < 700 ? 1.4 : MAX_DPR);
    var count = nextW < 600 ? 6 : nextW < 1000 ? 8 : 10;

    w = nextW;
    h = nextH;
    dpr = nextDpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    sampleCount = Math.max(56, Math.min(MAX_SAMPLES, Math.round(w / 13)));

    if (ribbons.length !== count) buildRibbons(count);
    buildGradients();
    drawScene();
  }

  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      applySize();
      if (reduced) {
        scrollState.cur = scrollState.y;
        drawScene();
      } else {
        start();
      }
    }, 90);
  }

  function onScroll() {
    scrollState.y = window.scrollY || window.pageYOffset || 0;
    if (reduced) {
      scrollState.cur = scrollState.y;
      drawScene();
    }
  }

  function onPointerMove(event) {
    if (event.pointerType === "touch" || reduced) return;
    var now = performance.now();
    var nx = clamp(event.clientX / w, 0, 1);
    var ny = clamp(event.clientY / h, 0, 1);
    pointer.tx = nx;
    pointer.ty = ny;
    pointer.targetActive = 1;

    if (pointer.lastTime && now - pointer.lastTime < 130) {
      var dt = Math.max(8, now - pointer.lastTime) / 1000;
      pointer.vx = clamp(pointer.vx * 0.45 + ((nx - pointer.lastX) / dt) * 0.055, -1.5, 1.5);
      pointer.vy = clamp(pointer.vy * 0.45 + ((ny - pointer.lastY) / dt) * 0.055, -1.5, 1.5);
    }
    pointer.lastX = nx;
    pointer.lastY = ny;
    pointer.lastTime = now;
  }

  function releasePointer() {
    pointer.targetActive = 0;
    if (reduced) {
      pointer.active = 0;
    }
  }

  function onVisibility() {
    if (document.hidden) {
      stop();
    } else if (reduced) {
      scrollState.cur = scrollState.y;
      drawScene();
    } else {
      start();
    }
  }

  function onReduceChange(event) {
    reduced = event.matches;
    if (reduced) {
      stop();
      pointer.targetActive = 0;
      pointer.active = 0;
      pointer.vx = 0;
      pointer.vy = 0;
      scrollState.cur = scrollState.y;
      drawScene();
    } else {
      start();
    }
  }

  // Apply initial size immediately, then listen.
  applySize();
  scrollState.y = window.scrollY || 0;
  scrollState.cur = scrollState.y;
  if (reduced) drawScene();

  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerout", function (event) {
    if (!event.relatedTarget) releasePointer();
  }, { passive: true });
  window.addEventListener("blur", releasePointer);
  document.addEventListener("visibilitychange", onVisibility);

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener("change", onReduceChange);
  } else if (reduceQuery.addListener) {
    reduceQuery.addListener(onReduceChange);
  }

  var hero = document.getElementById("top");
  if (hero && "IntersectionObserver" in window) {
    var heroObserver = new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible) start();
      else stop();
    }, { threshold: 0.01 });
    heroObserver.observe(hero);
  } else {
    heroVisible = true;
  }

  start();
})();
