// Design system tile on Home: the logo's t as a solid letter, turning inside three gyroscope rings.
// Plain 2D canvas with its own small 3D projection. Lines get fainter the further back they are.
(function () {
  var cv = document.querySelector('.gyro');
  if (!cv) return;
  var c = cv.getContext('2d'), TAU = Math.PI * 2, rad = Math.PI / 180, still = matchMedia('(prefers-reduced-motion: reduce)');
  var CAMERA = 7, FAR = 1.9, TURN = 24, THICK = .14; // seconds for the t to go all the way around, and half its depth

  // The logo's outline in its 100 by 100 box
  var D = 'M74 35.34C56.54 35.34 59.9 25.16 63.82 18.99L45.52 18.99C42.53 31.79 37.48 34.4 26 34.4L26 36.74L51.12 36.74L51.12 35.8L28.33 35.8L28.33 35.34C40.85 34.87 43.74 28.98 45.98 21.23L46.45 21.23C44.3 31.04 49.81 36.27 71.67 36.08L71.67 36.64C49.81 36.64 27.4 46.64 27.4 64.1C27.4 73.44 34.03 81.01 45.52 81.01C62.14 81.01 67.28 69.99 69.71 61.02L69.05 60.74C66.63 67.56 61.21 75.59 53.92 75.03C47.85 74.56 43.09 69.89 44.3 61.67C46.26 48.13 59.9 37.39 74 37.39L74 35.34';
  var T = [], rib = []; // points around the t, centered, y up; a rib joins its two faces at some of them
  D.match(/[MLC][^MLC]+/g).forEach(function (cmd) {
    var n = cmd.slice(1).split(' ').map(Number), p = T.last;
    function add(x, y, line) { rib.push(line); T.push([(x - 50) / 47, (50 - y) / 47]); }
    if (cmd[0] === 'C') for (var i = 1; i <= 12; i++) {
      var t = i / 12, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      add(k[0] * p[0] + k[1] * n[0] + k[2] * n[2] + k[3] * n[4], k[0] * p[1] + k[1] * n[1] + k[2] * n[3] + k[3] * n[5], i % 4 === 0);
    } else if (!p) add(n[0], n[1], true);
    else for (var j = 1, m = Math.ceil(Math.hypot(n[0] - p[0], n[1] - p[1]) / 3); j <= m; j++) add(p[0] + (n[0] - p[0]) * j / m, p[1] + (n[1] - p[1]) * j / m, j === m);
    T.last = n.slice(-2);
  });

  function rx(p, a) { var o = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * o - p[2] * s, p[1] * s + p[2] * o]; }
  function ry(p, a) { var o = Math.cos(a), s = Math.sin(a); return [p[0] * o + p[2] * s, p[1], -p[0] * s + p[2] * o]; }
  function rz(p, a) { var o = Math.cos(a), s = Math.sin(a); return [p[0] * o - p[1] * s, p[0] * s + p[1] * o, p[2]]; }

  // Each ring: its radius, and how it turns over time
  var RINGS = [
    [1.02, function (p, t) { return rx(rz(p, t * .16), 78 * rad + Math.sin(t * .2) * .3); }],
    [1.3, function (p, t) { return ry(rz(p, 62 * rad), t * .2); }],
    [1.62, function (p, t) { return rx(ry(rz(p, -24 * rad), -t * .11), 16 * rad); }]
  ];

  var W = 0, H = 0, scale = 1, cx = 0, cy = 0, small = false, ink, mid, bg, now = 0;
  function at(p) { var q = CAMERA / (CAMERA - p[2]); return [cx + p[0] * scale * q, cy - p[1] * scale * q, q]; }
  function fade(z, lo, hi) { var t = Math.max(0, Math.min(1, (z + FAR) / (2 * FAR))); return lo + (hi - lo) * t * t; }

  // Draw lines grouped into 12 steps of depth. side: -1 only what's behind the t, 1 only what's in front, 0 all
  function lines(list, side, color, lo, hi) {
    var steps = [];
    list.forEach(function (l) {
      for (var i = 1; i < l.length; i++) {
        var z = (l[i][2] + l[i - 1][2]) / 2;
        if (side && (z > 0 ? 1 : -1) !== side) continue;
        var n = Math.max(0, Math.min(11, Math.floor((z + FAR) / (2 * FAR) * 12))), a = at(l[i - 1]), b = at(l[i]), path = steps[n] || (steps[n] = new Path2D());
        path.moveTo(a[0], a[1]); path.lineTo(b[0], b[1]);
      }
    });
    c.strokeStyle = color; c.lineWidth = 1;
    steps.forEach(function (path, n) { c.globalAlpha = fade((n + .5) / 6 * FAR - FAR, lo, hi); c.stroke(path); });
    c.globalAlpha = 1;
  }
  function shape(points, fill, line, width) {
    c.beginPath(); points.forEach(function (p) { var q = at(p); c.lineTo(q[0], q[1]); }); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(); }
  }
  function rings(side) {
    RINGS.forEach(function (ring, n) {
      var r = ring[0], inner = [], outer = [], ticks = [], i, a;
      function on(k, a) { return ring[1]([k * Math.cos(a), 0, k * Math.sin(a)], now); }
      for (i = 0; i <= 96; i++) { a = i / 96 * TAU; inner.push(on(r, a)); outer.push(on(r + .07, a)); }
      for (i = 0; i < 60; i++) { a = i * 6 * rad; ticks.push([on(r, a), on(r + (i % 5 ? .035 : .07), a)]); }
      lines([inner, outer], side, n === 1 ? mid : ink, .14, 1); lines(ticks, side, mid, .1, .7);
      [0, Math.PI].forEach(function (a) { // the two pivots
        var p = on(r + .035, a), q = at(p);
        if ((p[2] > 0 ? 1 : -1) !== side) return;
        c.beginPath(); c.arc(q[0], q[1], (small ? 1.8 : 2.8) * q[2], 0, TAU); c.fillStyle = bg; c.fill();
        c.globalAlpha = fade(p[2], .6, 1); c.strokeStyle = ink; c.lineWidth = 1.25; c.stroke(); c.globalAlpha = 1;
      });
    });
  }
  // The t as a solid: the sides that face us, furthest first, then the face on our side. Every line has the same weight
  function letter() {
    var yaw = now / TURN * TAU - 1.1, faces = [-THICK, THICK].map(function (z) { return T.map(function (p) { return rx(ry([p[0], p[1], z], yaw), 10 * rad); }); });
    var A = faces[0], B = faces[1], a = A.map(at), b = B.map(at), sides = [], w = small ? 1 : 1.2, i;
    function area(p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); }
    for (i = 1; i < T.length; i++) if (area(a[i - 1], a[i], b[i]) + area(a[i - 1], b[i], b[i - 1]) < 0) sides.push([i, A[i][2] + A[i - 1][2] + B[i][2] + B[i - 1][2]]);
    function seam(p, q, k) { var x = q[0] - p[0], y = q[1] - p[1]; c.moveTo(p[0] + x * k, p[1] + y * k); c.lineTo(q[0] - x * k, q[1] - y * k); } // stops short of the edges by k
    sides.sort(function (p, q) { return p[1] - q[1]; });
    c.strokeStyle = ink; c.lineWidth = w; c.fillStyle = bg;
    sides.forEach(function (s) {
      var i = s[0], p = [a[i - 1], a[i], b[i], b[i - 1]];
      c.beginPath(); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.closePath(); c.fill();
      var k = 1.3 * w * Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) / Math.abs(area(p[0], p[1], p[2])); // the line's width as a share of this side's height
      if (k < .4) { c.beginPath(); seam(p[1], p[2], k); seam(p[0], p[3], k); c.lineCap = 'butt'; c.strokeStyle = bg; c.stroke(); c.lineCap = 'round'; c.strokeStyle = ink; } // hide hairline gaps between sides
      c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); if (rib[i]) c.lineTo(p[2][0], p[2][1]); else c.moveTo(p[2][0], p[2][1]); c.lineTo(p[3][0], p[3][1]); if (rib[i - 1]) c.lineTo(p[0][0], p[0][1]); c.stroke();
    });
    if (facing(a) > 0) shape(A, bg, ink, w);
    if (facing(b) < 0) shape(B, bg, ink, w);
  }
  function facing(p) { return p.reduce(function (n, q, i) { var o = p[(i + 1) % p.length]; return n + q[0] * o[1] - q[1] * o[0]; }, 0); } // above 0 when its back is to us
  function draw() {
    if (!W || !H) return;
    c.clearRect(0, 0, W, H);
    rings(-1);
    letter();
    rings(1);
  }

  function colors() { var s = getComputedStyle(cv); ink = s.getPropertyValue('--ink').trim(); mid = s.getPropertyValue('--mid').trim(); bg = s.getPropertyValue('--tile2').trim(); }
  function size() {
    var d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; small = H < 180 || W < 190;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    c.setTransform(d, 0, 0, d, 0, 0); c.lineJoin = c.lineCap = 'round';
    cx = W / 2; cy = H * .54; scale = Math.min(H * .285, W / 3.7);
    if (small) { var top = W < 300 ? 32 : 4; cy = (top + H - 4) / 2; scale = Math.min((H - 4 - top) / 2.95, W / 3.7); } // fit below the name, or beside it on a wide tile
    draw();
  }

  // Runs only while the tile is on screen; one still frame with reduced motion
  var raf = 0, last = 0, seen = false;
  function tick(ms) { now += Math.min(.05, (ms - last) / 1000); last = ms; draw(); raf = requestAnimationFrame(tick); }
  function go() { cancelAnimationFrame(raf); raf = 0; if (seen && !still.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  now = 2.5; colors();
  new ResizeObserver(size).observe(cv);
  new MutationObserver(function () { colors(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; go(); }).observe(cv);
  still.addEventListener('change', go);
})();
