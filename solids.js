// Design system tile on Playground: a cube inside an octahedron inside a cube. The corners of each solid sit on the centers of
// the next one's faces, so the smallest one sets the size of the rest. Drag to rotate it; a click still opens the page.
// Plain 2D canvas with its own small 3D projection. Lines get fainter the further back they are.
(function () {
  var cv = document.querySelector('.solids');
  if (!cv) return;
  var c = cv.getContext('2d'), tile = cv.closest('.tile'), TAU = Math.PI * 2, rad = Math.PI / 180, still = matchMedia('(prefers-reduced-motion: reduce)');
  var CAMERA = 7, TURN = 40, SIZE = 1.32, RING = 1.58; // TURN: seconds for one slow turn on its own
  var BUILD = [.3, 1, 1.7], GROW = 1.1; // when each solid starts to grow on load, from the inside out, and for how long

  // Corners and edges, with corners 1 away from the center
  var k = 1 / Math.sqrt(3), CUBE = [], OCTA = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (var i = 0; i < 8; i++) CUBE.push([i & 1 ? k : -k, i & 2 ? k : -k, i & 4 ? k : -k]);
  function edges(V) { // the closest pairs of corners
    var E = [], min = Infinity;
    function gap(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
    V.forEach(function (a, i) { V.forEach(function (b, j) { if (j > i) { min = Math.min(min, gap(a, b)); E.push([a, b]); } }); });
    return E.filter(function (e) { return gap(e[0], e[1]) < min + .01; });
  }
  var SOLIDS = [ // from the inside out: corners, edges, size, corner dot
    [CUBE, edges(CUBE), SIZE / 3, 1.6], [OCTA, edges(OCTA), SIZE * k, 2.1], [CUBE, edges(CUBE), SIZE, 2.4]
  ];

  function rx(p, a) { var o = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * o - p[2] * s, p[1] * s + p[2] * o]; }
  function ry(p, a) { var o = Math.cos(a), s = Math.sin(a); return [p[0] * o + p[2] * s, p[1], -p[0] * s + p[2] * o]; }
  function rz(p, a) { var o = Math.cos(a), s = Math.sin(a); return [p[0] * o - p[1] * s, p[0] * s + p[1] * o, p[2]]; }

  // How far it has been dragged round, as the directions its own x, y and z now point in
  var held = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  function rotate(dx, dy) { held = held.map(function (v) { return rx(ry(v, dx), dy); }); }
  function hold(p) { return [0, 1, 2].map(function (i) { return p[0] * held[0][i] + p[1] * held[1][i] + p[2] * held[2][i]; }); }

  var W = 0, H = 0, scale = 1, cx = 0, cy = 0, small = false, ink, mid, bg, now = 0, age = 0;
  function at(p) { var q = CAMERA / (CAMERA - p[2]); return [cx + p[0] * scale * q, cy - p[1] * scale * q]; }
  // Lines in 12 steps of depth, from lo at the back (z = -far) to hi at the front
  function lines(list, far, color, lo, hi) {
    var steps = [];
    list.forEach(function (l) {
      var n = Math.max(0, Math.min(11, Math.floor(((l[0][2] + l[1][2]) / 2 + far) / (2 * far) * 12))), a = at(l[0]), b = at(l[1]), path = steps[n] || (steps[n] = new Path2D());
      path.moveTo(a[0], a[1]); path.lineTo(b[0], b[1]);
    });
    c.strokeStyle = color; c.lineWidth = 1;
    steps.forEach(function (path, n) { var t = (n + .5) / 12; c.globalAlpha = lo + (hi - lo) * t * t; c.stroke(path); });
    c.globalAlpha = 1;
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 4); }
  function draw() {
    if (!W || !H) return;
    c.clearRect(0, 0, W, H);
    var spin = now / TURN * TAU + .5, ring = [], ticks = [], i, a;
    function solid(p) { return hold(rx(ry(p, spin), 24 * rad)); }
    function flat(r, a) { return hold(rz(rx([r * Math.cos(a), 0, r * Math.sin(a)], 14 * rad), -20 * rad)); }
    var whole = still.matches ? 1 : ease((age - BUILD[2]) / GROW);
    if (whole) {
      for (i = 0; i < 120; i++) ring.push([flat(RING, i * 3 * rad), flat(RING, (i + 1) * 3 * rad)]);
      for (i = 0; i < 60; i++) { a = i * 6 * rad + now * .02; ticks.push([flat(RING, a), flat(RING + (i % 5 ? .05 : .1), a)]); }
      lines(ring, 1.7, ink, .16 * whole, .9 * whole); lines(ticks, 1.7, mid, .12 * whole, .75 * whole);
    }
    SOLIDS.forEach(function (s, n) {
      var g = still.matches ? 1 : ease((age - BUILD[n]) / GROW);
      if (!g) return;
      var r = s[2] * (n ? k + (1 - k) * g : g), list = []; // each one grows out of the one inside it
      function put(p) { return solid([p[0] * r, p[1] * r, p[2] * r]); }
      s[1].forEach(function (e) { var a = put(e[0]), b = put(e[1]); for (var j = 0; j < 6; j++) list.push([j / 6, (j + 1) / 6].map(function (t) { return [0, 1, 2].map(function (x) { return a[x] + (b[x] - a[x]) * t; }); })); });
      lines(list, r * 1.05, ink, [.3, .2, .15][n] * g, g);
      s[0].map(put).forEach(function (p) {
        var q = at(p); c.globalAlpha = (.35 + .65 * (p[2] / r + 1) / 2) * g;
        c.beginPath(); c.arc(q[0], q[1], s[3] * (small ? .7 : 1), 0, TAU); c.fillStyle = bg; c.fill(); c.strokeStyle = ink; c.lineWidth = 1; c.stroke();
      });
      c.globalAlpha = 1;
    });
  }

  function colors() { var s = getComputedStyle(cv); ink = s.getPropertyValue('--ink').trim(); mid = s.getPropertyValue('--mid').trim(); bg = s.getPropertyValue('--tile2').trim(); }
  function size() {
    var d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; small = H < 180 || W < 190;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    c.setTransform(d, 0, 0, d, 0, 0); c.lineJoin = c.lineCap = 'round';
    cx = W / 2; cy = H * .54; scale = Math.min(H * .268, W / 3.6); // the ring stays inside the tile however it's turned
    if (small) { var top = W < 300 ? 32 : 4; cy = (top + H - 4) / 2; scale = Math.min((H - 4 - top) / 3.36, W / 3.6); } // below the name, or beside it on a wide tile
    var page = document.documentElement; cv.style.touchAction = page.scrollHeight > page.clientHeight + 1 ? 'pan-y' : 'none'; // up and down swipes scroll the page when there's more of it
    draw();
  }

  // Runs only while the tile is on screen. With reduced motion it holds still unless it's being dragged
  var raf = 0, last = 0, seen = false, drag = null, vx = 0, vy = 0;
  function tick(ms) {
    var dt = Math.min(.05, (ms - last) / 1000); last = ms;
    if (!drag) {
      if (!still.matches) now += dt;
      if (vx || vy) { rotate(vx * dt, vy * dt); var slow = Math.exp(-2.6 * dt); vx *= slow; vy *= slow; if (Math.hypot(vx, vy) < .02) vx = vy = 0; }
    }
    age += dt; draw();
    raf = !still.matches || drag || vx || vy ? requestAnimationFrame(tick) : 0;
  }
  function go() { cancelAnimationFrame(raf); raf = 0; if (seen) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  // Drag to rotate, and let go to give it a push. A press that moves less than 5px is still a click on the tile
  var moved = false;
  function reach() { return 1.1 / (scale * SIZE); } // radians per pixel, so the front follows the pointer
  tile.addEventListener('pointerdown', function (e) { if (e.button || drag) return; moved = false; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp }; vx = vy = 0; });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return; moved = true; drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; document.documentElement.classList.add('turning'); if (!raf) go(); return; }
    var dx = (e.clientX - drag.x) * reach(), dy = (e.clientY - drag.y) * reach(), dt = Math.max(.004, (e.timeStamp - drag.t) / 1000);
    rotate(dx, dy); vx += (dx / dt - vx) * .4; vy += (dy / dt - vy) * .4;
    drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp;
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved || still.matches || e.type === 'pointercancel' || e.timeStamp - drag.t > 80) vx = vy = 0; // held still before letting go
    var v = Math.hypot(vx, vy); if (v > 6) { vx *= 6 / v; vy *= 6 / v; }
    drag = null; document.documentElement.classList.remove('turning'); if (moved) setTimeout(function () { moved = false; }, 0);
  }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  tile.addEventListener('dragstart', function (e) { e.preventDefault(); });
  addEventListener('click', function (e) { if (moved && tile.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } }, true);

  colors();
  new ResizeObserver(size).observe(cv);
  new MutationObserver(function () { // redraw for as long as the page's colors are fading
    var end = performance.now() + 600;
    (function fade() { colors(); draw(); if (performance.now() < end) requestAnimationFrame(fade); })();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; go(); }).observe(cv);
  still.addEventListener('change', go);
})();
