/* AXIOM / LAB-03
   A tiny Canvas 2D generative instrument with three modes, live parameters,
   randomize, play/pause, PNG export, offscreen pause and reduced-motion still. */
(function () {
  "use strict";

  var canvas = document.getElementById("labCanvas");
  var stage = document.getElementById("labStage");
  var instrument = document.getElementById("labInstrument");
  if (!canvas || !stage || !instrument) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var TWO_PI = Math.PI * 2;
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  var inputs = {
    density: document.getElementById("labDensity"),
    speed: document.getElementById("labSpeed"),
    flow: document.getElementById("labFlow")
  };
  var outputs = {
    density: document.getElementById("labDensityOut"),
    speed: document.getElementById("labSpeedOut"),
    flow: document.getElementById("labFlowOut")
  };
  var modeButtons = Array.prototype.slice.call(document.querySelectorAll("[data-lab-mode]"));
  var modeGroup = document.querySelector(".lab-modes");
  var hudMode = document.getElementById("labHudMode");
  var hudBottomLeft = document.querySelector(".lab-hud-bottom--left");
  var statusEl = document.getElementById("labStatus");
  var motionNote = document.getElementById("labMotionNote");
  var randomizeBtn = document.getElementById("labRandomize");
  var playBtn = document.getElementById("labPlay");
  var playText = document.getElementById("labPlayText");
  var playIcon = playBtn ? playBtn.querySelector(".lab-play-icon") : null;
  var exportBtn = document.getElementById("labExport");

  var state = {
    mode: "wave",
    density: 44,
    speed: 1.1,
    flow: 58,
    seed: Math.floor(Math.random() * 1000000),
    time: 0,
    playing: !reduceQuery.matches,
    reduced: reduceQuery.matches,
    inView: true,
    exporting: false
  };

  var w = 0;
  var h = 0;
  var dpr = 1;
  var raf = 0;
  var lastFrame = 0;
  var lastBitmap = 0;
  var resizeObserver = null;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hash(n) {
    var value = Math.sin(n * 127.1 + state.seed * 0.0137 + 31.7) * 43758.5453123;
    return value - Math.floor(value);
  }

  function rgba(r, g, b, a) {
    return "rgba(" + r + "," + g + "," + b + "," + a.toFixed(3) + ")";
  }

  function notify(message) {
    if (window.AxiomSite && typeof window.AxiomSite.toast === "function") {
      window.AxiomSite.toast(message);
    }
  }

  /* ---------- Canvas sizing ---------- */

  function resizeCanvas() {
    var rect = stage.getBoundingClientRect();
    var nextW = Math.max(1, Math.round(rect.width));
    var nextH = Math.max(1, Math.round(rect.height));
    var nextDpr = Math.min(window.devicePixelRatio || 1, 2);

    w = nextW;
    h = nextH;
    dpr = nextDpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawBackground() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#050806";
    ctx.fillRect(0, 0, w, h);
  }

  function drawDraftGrid(alpha) {
    ctx.save();
    ctx.strokeStyle = rgba(238, 243, 232, alpha);
    ctx.lineWidth = 1;
    var stepX = Math.max(48, w / 9);
    var stepY = Math.max(42, h / 6);
    var i;
    ctx.beginPath();
    for (i = stepX; i < w; i += stepX) {
      ctx.moveTo(Math.round(i) + 0.5, 0);
      ctx.lineTo(Math.round(i) + 0.5, h);
    }
    for (i = stepY; i < h; i += stepY) {
      ctx.moveTo(0, Math.round(i) + 0.5);
      ctx.lineTo(w, Math.round(i) + 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawVignette() {
    var g = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.22, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.72, "rgba(0,0,0,0.08)");
    g.addColorStop(1, "rgba(0,0,0,0.5)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  /* ---------- WAVE ---------- */

  function drawWave() {
    var flow = state.flow / 100;
    var time = state.time;
    var count = Math.max(8, Math.min(96, Math.round(state.density)));
    var inset = Math.max(22, w * 0.04);
    var span = w - inset * 2;
    var pointCount = Math.max(44, Math.min(150, Math.round(w / 7)));
    var scale = w < 520 ? 0.84 : 1;
    var i;
    var j;

    drawBackground();
    drawDraftGrid(0.055);

    var wash = ctx.createRadialGradient(w * 0.62, h * 0.48, 0, w * 0.62, h * 0.48, Math.max(w, h) * 0.6);
    wash.addColorStop(0, rgba(217, 255, 67, 0.07));
    wash.addColorStop(0.55, rgba(217, 255, 67, 0.02));
    wash.addColorStop(1, "rgba(5,8,6,0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (i = 0; i < count; i++) {
      var u = count === 1 ? 0 : i / (count - 1);
      var base = lerp(h * 0.16, h * 0.84, u) + Math.sin(i * 1.37 + state.seed * 0.11) * h * 0.016;
      var amplitude = h * (0.02 + flow * 0.112) * (0.46 + 0.54 * Math.abs(Math.sin(i * 0.73 + state.seed * 0.017 + 0.6)));
      var f1 = (0.6 + u * 2.2 + (hash(i * 3.31) - 0.5) * 0.5) * TWO_PI / Math.max(w, 1);
      var f2 = f1 * (2.05 + hash(i * 5.13) * 1.6);
      var phase1 = Math.sin(i * 1.91 + state.seed * 0.031) * TWO_PI;
      var phase2 = Math.cos(i * 2.27 + state.seed * 0.023) * TWO_PI;
      var accent = i % 7 === 0;
      var bone = i % 5 === 0;
      var tint = accent ? "240,248,223" : bone ? "244,255,187" : "217,255,67";
      var alpha = 0.14 + 0.44 * (0.5 + 0.5 * Math.sin(i * 0.8 + state.seed * 0.013 + time * 0.18));

      ctx.beginPath();
      for (j = 0; j < pointCount; j++) {
        var nx = j / (pointCount - 1);
        var x = inset + span * nx;
        var envelope = 0.34 + 0.66 * Math.pow(Math.sin(Math.PI * nx), 0.45);
        var y = base + amplitude * envelope * (
          Math.sin(x * f1 + time * (0.5 + u * 0.8) + phase1) +
          0.5 * flow * Math.sin(x * f2 - time * (0.74 + u * 0.58) + phase2) +
          0.35 * flow * Math.sin(x * f1 * 3.25 + time * 0.72 + phase1 * 1.3)
        );
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(
        tint === "217,255,67" ? 217 : tint === "244,255,187" ? 244 : 240,
        tint === "217,255,67" ? 255 : tint === "244,255,187" ? 255 : 248,
        tint === "217,255,67" ? 67 : tint === "244,255,187" ? 187 : 223,
        alpha
      );
      ctx.lineWidth = (accent ? 1.25 : 0.86) * scale;
      ctx.stroke();

      if (accent && flow > 0.12) {
        ctx.strokeStyle = rgba(217, 255, 67, 0.055);
        ctx.lineWidth = 5.5 * scale;
        ctx.stroke();
      }
    }

    ctx.restore();
    drawVignette();
  }

  /* ---------- ORBIT ---------- */

  function drawOrbit() {
    var flow = state.flow / 100;
    var time = state.time;
    var densityNorm = clamp((state.density - 14) / 82, 0, 1);
    var cx = w * 0.5;
    var cy = h * 0.5;
    var radius = Math.min(w, h) * 0.42;
    var bodyCount = Math.round(lerp(5, 32, Math.pow(densityNorm, 1.15)));
    var ringCount = Math.max(3, Math.min(10, Math.round(3 + Math.sqrt(bodyCount) * 1.05)));
    var ringData = [];
    var i;
    var b;

    drawBackground();

    var back = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.72);
    back.addColorStop(0, "#101a10");
    back.addColorStop(0.38, "#09100b");
    back.addColorStop(1, "#050806");
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, w, h);

    // A deterministic little star field, different with every seed.
    for (i = 0; i < 64; i++) {
      var sx = hash(i * 1.73 + 4.2) * w;
      var sy = hash(i * 2.67 + 8.1) * h;
      var sr = 0.45 + hash(i * 4.17 + 1.4) * 1.05;
      ctx.fillStyle = i % 9 === 0 ? rgba(217, 255, 67, 0.46) : rgba(238, 243, 232, 0.22 + hash(i * 6.2) * 0.3);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TWO_PI);
      ctx.fill();
    }

    // Compass rails.
    ctx.save();
    ctx.strokeStyle = rgba(238, 243, 232, 0.09);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.055, cy + 0.5);
    ctx.lineTo(w * 0.945, cy + 0.5);
    ctx.moveTo(cx + 0.5, h * 0.075);
    ctx.lineTo(cx + 0.5, h * 0.925);
    ctx.stroke();
    ctx.restore();

    for (i = 0; i < ringCount; i++) {
      var rn = ringCount === 1 ? 0 : i / (ringCount - 1);
      var ringRadius = radius * (0.2 + rn * 0.72);
      var rx = ringRadius * (1 + 0.11 * Math.sin(state.seed * 0.017 + i * 1.7 + time * 0.11));
      var ry = rx * (0.36 + flow * 0.34 + 0.1 * Math.sin(state.seed * 0.03 + i * 2.1));
      var rotation = state.seed * 0.07 + i * 0.33 + flow * 0.28 * Math.sin(time * 0.19 + i * 0.8) + (i % 2 ? -0.16 : 0.12);
      ringData.push({ rx: rx, ry: ry, rotation: rotation, dir: i % 2 ? -1 : 1 });

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TWO_PI);
      ctx.strokeStyle = rgba(238, 243, 232, 0.1 + rn * 0.05);
      ctx.lineWidth = 1;
      ctx.setLineDash(i % 3 === 0 ? [] : [2, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Outer calibrating circle.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = rgba(217, 255, 67, 0.34);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.965, 0, TWO_PI);
    ctx.stroke();
    for (i = 0; i < 60; i++) {
      var tickAngle = (i / 60) * TWO_PI + time * 0.03;
      var inner = radius * (i % 5 === 0 ? 0.92 : 0.948);
      var outer = radius * (i % 5 === 0 ? 0.985 : 0.97);
      ctx.beginPath();
      ctx.moveTo(Math.cos(tickAngle) * inner, Math.sin(tickAngle) * inner);
      ctx.lineTo(Math.cos(tickAngle) * outer, Math.sin(tickAngle) * outer);
      ctx.strokeStyle = i % 5 === 0 ? rgba(217, 255, 67, 0.56) : rgba(238, 243, 232, 0.2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (b = 0; b < bodyCount; b++) {
      var ringIndex = Math.floor(hash(b * 12.7 + 2.4) * ringCount);
      if (ringIndex >= ringCount) ringIndex = ringCount - 1;
      var ring = ringData[ringIndex];
      var factor = 0.23 + hash(b * 3.17 + 6.8) * 0.46;
      var phase = hash(b * 5.22 + 9.4) * TWO_PI;
      var angle = time * ring.dir * factor + phase;
      var trail = (0.22 + flow * 0.62) * ring.dir;
      var size = (0.95 + hash(b * 7.1) * 1.8) * (w < 520 ? 0.9 : 1);
      var localX = ring.rx * Math.cos(angle);
      var localY = ring.ry * Math.sin(angle);
      var cosR = Math.cos(ring.rotation);
      var sinR = Math.sin(ring.rotation);
      var bodyX = cx + localX * cosR - localY * sinR;
      var bodyY = cy + localX * sinR + localY * cosR;
      var isBone = b % 6 === 0;

      // Trailing comet arc, drawn in the ring's local orbit frame.
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ring.rotation);
      ctx.beginPath();
      if (ring.dir > 0) ctx.ellipse(0, 0, ring.rx, ring.ry, 0, angle - Math.abs(trail), angle);
      else ctx.ellipse(0, 0, ring.rx, ring.ry, 0, angle, angle + Math.abs(trail));
      ctx.strokeStyle = rgba(isBone ? 238 : 217, isBone ? 243 : 255, isBone ? 232 : 67, 0.42);
      ctx.lineWidth = Math.max(1, size * 0.82);
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();

      // Every fifth body casts a faint spoke back to the core.
      if (b % 5 === 0) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(bodyX, bodyY);
        ctx.strokeStyle = rgba(217, 255, 67, 0.095);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Halo + core.
      ctx.beginPath();
      ctx.arc(bodyX, bodyY, size * 3.4, 0, TWO_PI);
      ctx.fillStyle = rgba(isBone ? 238 : 217, isBone ? 243 : 255, isBone ? 232 : 67, 0.055);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bodyX, bodyY, size, 0, TWO_PI);
      ctx.fillStyle = isBone ? rgba(241, 246, 230, 0.95) : rgba(217, 255, 67, 0.96);
      ctx.fill();
    }

    ctx.restore();

    // Nucleus.
    var nucleus = 7 + flow * 3.2 + Math.sin(time * 0.9) * 1.1;
    var coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, nucleus * 4.6);
    coreGlow.addColorStop(0, rgba(217, 255, 67, 0.42));
    coreGlow.addColorStop(0.4, rgba(217, 255, 67, 0.12));
    coreGlow.addColorStop(1, "rgba(217,255,67,0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, nucleus * 4.6, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = rgba(217, 255, 67, 0.7);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, nucleus, 0, TWO_PI);
    ctx.stroke();
    ctx.fillStyle = rgba(217, 255, 67, 0.92);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2.2, nucleus * 0.34), 0, TWO_PI);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-time * 0.07);
    ctx.setLineDash([3, 9]);
    ctx.strokeStyle = rgba(238, 243, 232, 0.34);
    ctx.beginPath();
    ctx.arc(0, 0, nucleus * 2.6, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();

    drawVignette();
  }

  /* ---------- GRID ---------- */

  function drawGrid() {
    var flow = state.flow / 100;
    var time = state.time;
    var densityNorm = clamp((state.density - 14) / 82, 0, 1);
    var cols = Math.max(5, Math.round(5 + densityNorm * 18));
    var rows = clamp(Math.round(cols * (h / Math.max(w, 1)) * 1.08), 4, 19);
    var padX = Math.max(18, w * 0.065);
    var padTop = h * 0.14;
    var padBottom = h * 0.14;
    var spanX = Math.max(10, w - padX * 2);
    var spanY = Math.max(10, h - padTop - padBottom);
    var cell = Math.min(spanX / (cols - 1), spanY / (rows - 1));
    var amp = cell * (0.045 + flow * 0.4);
    var nodes = [];
    var i;
    var j;
    var k;

    drawBackground();
    drawDraftGrid(0.04);

    var wash = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.62);
    wash.addColorStop(0, rgba(217, 255, 67, 0.055));
    wash.addColorStop(0.62, rgba(217, 255, 67, 0.012));
    wash.addColorStop(1, "rgba(5,8,6,0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);

    function nodeAt(ci, cj) {
      var u = ci / (cols - 1);
      var v = cj / (rows - 1);
      var bx = padX + spanX * u;
      var by = padTop + spanY * v;
      var waveA = Math.sin(v * TWO_PI * 1.18 + time * 0.56 + state.seed * 0.019 + u * 3.2);
      var waveB = Math.cos(u * TWO_PI * 1.12 - time * 0.43 + state.seed * 0.014 + v * 2.4);
      var px = bx + amp * (waveA * 0.86 + 0.3 * flow * Math.sin(bx * 0.007 + time * 0.32 + cj));
      var py = by + amp * (waveB * 0.86 + 0.3 * flow * Math.cos(by * 0.008 - time * 0.35 + ci));
      return {
        x: clamp(px, 10, w - 10),
        y: clamp(py, padTop - cell * 0.36, padTop + spanY + cell * 0.36)
      };
    }

    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) nodes.push(nodeAt(i, j));
    }

    // Luminous warped cells.
    for (j = 0; j < rows - 1; j++) {
      for (i = 0; i < cols - 1; i++) {
        var pulse = 0.5 + 0.5 * Math.sin(i * 1.31 + j * 2.07 + time * 0.62 + state.seed * 0.017);
        var threshold = 0.52 - flow * 0.1;
        if (pulse > threshold) {
          var a = (0.012 + flow * 0.095) * ((pulse - threshold) / Math.max(0.05, 1 - threshold));
          var n0 = nodes[j * cols + i];
          var n1 = nodes[j * cols + i + 1];
          var n2 = nodes[(j + 1) * cols + i + 1];
          var n3 = nodes[(j + 1) * cols + i];
          ctx.beginPath();
          ctx.moveTo(n0.x, n0.y);
          ctx.lineTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.lineTo(n3.x, n3.y);
          ctx.closePath();
          ctx.fillStyle = (i + j) % 5 === 0 ? rgba(238, 243, 232, a * 0.72) : rgba(217, 255, 67, a);
          ctx.fill();
        }
      }
    }

    // Column lines.
    for (i = 0; i < cols; i++) {
      var majorCol = i === 0 || i === cols - 1 || i % 4 === 0;
      ctx.beginPath();
      for (j = 0; j < rows; j++) {
        var cn = nodes[j * cols + i];
        if (j === 0) ctx.moveTo(cn.x, cn.y);
        else ctx.lineTo(cn.x, cn.y);
      }
      ctx.strokeStyle = majorCol ? rgba(217, 255, 67, 0.35 + flow * 0.18) : rgba(238, 243, 232, 0.14);
      ctx.lineWidth = majorCol ? 1.25 : 0.85;
      ctx.stroke();
    }

    // Row lines.
    for (j = 0; j < rows; j++) {
      var majorRow = j === 0 || j === rows - 1 || j % 4 === 0;
      ctx.beginPath();
      for (i = 0; i < cols; i++) {
        var rn = nodes[j * cols + i];
        if (i === 0) ctx.moveTo(rn.x, rn.y);
        else ctx.lineTo(rn.x, rn.y);
      }
      ctx.strokeStyle = majorRow ? rgba(217, 255, 67, 0.35 + flow * 0.18) : rgba(238, 243, 232, 0.14);
      ctx.lineWidth = majorRow ? 1.25 : 0.85;
      ctx.stroke();
    }

    // Intersection nodes: bright majors, tiny minors.
    for (k = 0; k < nodes.length; k++) {
      var ci = k % cols;
      var cj = Math.floor(k / cols);
      var major = ci % 4 === 0 && cj % 4 === 0;
      var nd = nodes[k];
      if (major) {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 2.4, 0, TWO_PI);
        ctx.fillStyle = rgba(217, 255, 67, 0.96);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 6.5, 0, TWO_PI);
        ctx.strokeStyle = rgba(217, 255, 67, 0.25);
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, 0.9, 0, TWO_PI);
        ctx.fillStyle = rgba(238, 243, 232, 0.42);
        ctx.fill();
      }
    }

    // Two travelling calibration marks.
    ctx.save();
    ctx.strokeStyle = rgba(238, 243, 232, 0.2);
    ctx.setLineDash([2, 7]);
    var crossY = padTop + spanY * (0.5 + 0.34 * Math.sin(time * 0.24 + 1.2));
    var crossX = padX + spanX * (0.5 + 0.34 * Math.cos(time * 0.2 + 0.4));
    ctx.beginPath();
    ctx.moveTo(padX, crossY);
    ctx.lineTo(padX + spanX, crossY);
    ctx.moveTo(crossX, padTop);
    ctx.lineTo(crossX, padTop + spanY);
    ctx.stroke();
    ctx.restore();

    drawVignette();
  }

  function renderFrame() {
    if (!w || !h) return;
    if (state.mode === "orbit") drawOrbit();
    else if (state.mode === "grid") drawGrid();
    else drawWave();
  }

  /* ---------- Loop / visibility / state ---------- */

  function canRun() {
    return state.playing && state.inView && !document.hidden && !state.exporting;
  }

  function tick(now) {
    raf = 0;
    if (!canRun()) return;

    if (!lastFrame) {
      lastFrame = now;
      lastBitmap = now;
      raf = window.requestAnimationFrame(tick);
      return;
    }

    var sinceBitmap = now - lastBitmap;
    if (sinceBitmap < 1000 / 60 - 1.5) {
      raf = window.requestAnimationFrame(tick);
      return;
    }

    var dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    lastBitmap = now;
    state.time += dt * state.speed;
    renderFrame();
    raf = window.requestAnimationFrame(tick);
  }

  function schedule() {
    if (!canRun() || raf) return;
    lastFrame = 0;
    raf = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function syncStatus() {
    if (!statusEl) return;
    var text = "LIVE / 实时";
    if (!state.inView || document.hidden) text = "STANDBY / 待机";
    else if (state.playing) text = "LIVE / 实时";
    else if (state.reduced) text = "STATIC / 静态帧";
    else text = "PAUSED / 已暂停";
    statusEl.textContent = text;
  }

  function syncPlayUI() {
    if (playBtn) {
      playBtn.setAttribute("aria-pressed", state.playing ? "true" : "false");
      playBtn.setAttribute("aria-label", state.playing ? "暂停生成艺术动画" : "播放生成艺术动画");
    }
    if (playText) {
      playText.innerHTML = state.playing ? '暂停 <small>PAUSE</small>' : '播放 <small>PLAY</small>';
    }
    if (playIcon) playIcon.textContent = state.playing ? "Ⅱ" : "▶";
    if (motionNote) motionNote.hidden = !state.reduced;
    syncStatus();
  }

  function setPlaying(next) {
    state.playing = Boolean(next);
    if (state.playing) {
      lastFrame = 0;
      lastBitmap = 0;
      schedule();
    } else {
      stopLoop();
      renderFrame();
    }
    syncPlayUI();
  }

  function sliderFill(input) {
    if (!input) return;
    var min = Number(input.min);
    var max = Number(input.max);
    var value = Number(input.value);
    var percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
    input.style.setProperty("--fill", percent.toFixed(2) + "%");
  }

  function syncControls() {
    inputs.density.value = String(state.density);
    inputs.speed.value = String(state.speed);
    inputs.flow.value = String(state.flow);
    outputs.density.textContent = String(state.density);
    outputs.speed.textContent = state.speed.toFixed(1) + "×";
    outputs.flow.textContent = String(state.flow);
    inputs.density.setAttribute("aria-valuetext", "密度 " + state.density);
    inputs.speed.setAttribute("aria-valuetext", "速度 " + state.speed.toFixed(1) + " 倍");
    inputs.flow.setAttribute("aria-valuetext", "流动 " + state.flow);
    sliderFill(inputs.density);
    sliderFill(inputs.speed);
    sliderFill(inputs.flow);
    if (hudMode) hudMode.textContent = state.mode.toUpperCase();
    if (hudBottomLeft) {
      hudBottomLeft.textContent = "D " + state.density + " / S " + state.speed.toFixed(1) + " / F " + state.flow;
    }
    stage.dataset.mode = state.mode;
    stage.dataset.density = String(state.density);
    stage.dataset.speed = state.speed.toFixed(1);
    stage.dataset.flow = String(state.flow);
  }

  function setMode(nextMode, shouldRender) {
    if (["wave", "orbit", "grid"].indexOf(nextMode) === -1) return;
    state.mode = nextMode;
    for (var i = 0; i < modeButtons.length; i++) {
      modeButtons[i].setAttribute("aria-pressed", modeButtons[i].dataset.labMode === state.mode ? "true" : "false");
    }
    syncControls();
    if (shouldRender !== false && !state.playing) renderFrame();
  }

  function onSliderInput() {
    state.density = clamp(Math.round(Number(inputs.density.value)), 14, 96);
    state.speed = clamp(Number(inputs.speed.value), 0.2, 3);
    state.flow = clamp(Math.round(Number(inputs.flow.value)), 0, 100);
    syncControls();
    if (!state.playing) renderFrame();
  }

  function randomize() {
    state.density = 14 + Math.floor(Math.random() * 83);
    state.speed = Math.round((0.4 + Math.random() * 2.4) * 10) / 10;
    state.flow = 10 + Math.floor(Math.random() * 89);
    state.seed = Math.floor(Math.random() * 1000000);
    state.time = 0;
    var modes = ["wave", "orbit", "grid"];
    state.mode = modes[Math.floor(Math.random() * modes.length)];
    for (var i = 0; i < modeButtons.length; i++) {
      modeButtons[i].setAttribute("aria-pressed", modeButtons[i].dataset.labMode === state.mode ? "true" : "false");
    }
    syncControls();
    if (!state.playing) {
      renderFrame();
    } else {
      lastFrame = 0;
      lastBitmap = 0;
    }
    notify("新参数已生成 / NEW PARAMETERS");
  }

  function exportPng() {
    if (state.exporting) return;
    state.exporting = true;
    stopLoop();
    renderFrame();

    var off = document.createElement("canvas");
    off.width = canvas.width;
    off.height = canvas.height;
    var octx = off.getContext("2d");

    if (!octx) {
      state.exporting = false;
      schedule();
      notify("导出失败 / EXPORT UNAVAILABLE");
      return;
    }

    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    octx.drawImage(canvas, 0, 0, w, h);

    // Export plate: context + current parameters baked into the PNG.
    var plateH = Math.max(36, Math.min(46, h * 0.085));
    octx.fillStyle = "rgba(5,8,6,0.88)";
    octx.fillRect(0, h - plateH, w, plateH);
    octx.fillStyle = "#d9ff43";
    octx.fillRect(0, h - plateH, 3, plateH);
    octx.fillStyle = "#f0f3e8";
    octx.textBaseline = "middle";
    octx.font = '500 9px "IBM Plex Mono", monospace';
    octx.textAlign = "left";
    octx.fillText("AXIOM / GENERATIVE LAB / " + state.mode.toUpperCase(), 15, h - plateH * 0.5);
    octx.textAlign = "right";
    octx.fillStyle = "#d9ff43";
    octx.fillText("D" + state.density + " · S" + state.speed.toFixed(1) + " · F" + state.flow + " / 2026", w - 14, h - plateH * 0.5);

    var filename = "axiom-lab_" + state.mode + "_d" + state.density + "_s" + state.speed.toFixed(1) + "_f" + state.flow + ".png";

    function finish() {
      state.exporting = false;
      if (state.playing) schedule();
    }

    if (typeof off.toBlob !== "function") {
      finish();
      notify("当前浏览器不支持 PNG 导出 / EXPORT UNAVAILABLE");
      return;
    }

    off.toBlob(function (blob) {
      if (!blob) {
        finish();
        notify("PNG 导出失败 / EXPORT FAILED");
        return;
      }
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
      finish();
      notify("PNG 已导出 / FRAME SAVED — " + filename);
    }, "image/png");
  }

  /* ---------- Wiring ---------- */

  function onModeClick(event) {
    var button = event.target.closest("[data-lab-mode]");
    if (!button) return;
    setMode(button.dataset.labMode, true);
  }

  function onModeKeydown(event) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
    if (!modeGroup) return;
    var current = modeButtons.indexOf(document.activeElement);
    if (current === -1) return;
    event.preventDefault();
    var next = current;
    if (event.key === "ArrowRight") next = (current + 1) % modeButtons.length;
    else if (event.key === "ArrowLeft") next = (current - 1 + modeButtons.length) % modeButtons.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = modeButtons.length - 1;
    modeButtons[next].focus();
    setMode(modeButtons[next].dataset.labMode, true);
  }

  [inputs.density, inputs.speed, inputs.flow].forEach(function (input) {
    if (input) input.addEventListener("input", onSliderInput);
  });

  if (modeGroup) {
    modeGroup.addEventListener("click", onModeClick);
    modeGroup.addEventListener("keydown", onModeKeydown);
  }
  if (randomizeBtn) randomizeBtn.addEventListener("click", randomize);
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      state.reduced = reduceQuery.matches;
      setPlaying(!state.playing);
    });
  }
  if (exportBtn) exportBtn.addEventListener("click", exportPng);

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      state.inView = entries[0].isIntersecting;
      if (state.inView) {
        if (state.playing) schedule();
        else renderFrame();
      } else {
        stopLoop();
      }
      syncStatus();
    }, { threshold: 0.04 });
    io.observe(instrument);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopLoop();
    } else if (state.playing) {
      schedule();
    } else {
      renderFrame();
    }
    syncStatus();
  });

  window.addEventListener("resize", function () {
    resizeCanvas();
    renderFrame();
    if (state.playing) schedule();
  }, { passive: true });

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(function () {
      resizeCanvas();
      renderFrame();
    });
    resizeObserver.observe(stage);
  }

  function onReduceChange(event) {
    state.reduced = event.matches;
    if (state.reduced && state.playing) {
      setPlaying(false);
    } else {
      syncPlayUI();
    }
    renderFrame();
  }

  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduceChange);
  else if (reduceQuery.addListener) reduceQuery.addListener(onReduceChange);

  // Initial paint.
  resizeCanvas();
  syncControls();
  syncPlayUI();
  renderFrame();
  if (state.playing) schedule();
})();
