/* Hovering the name in the title card turns the letters into windows onto deep space.
   The stars sit at real distances behind the letters and the cursor is where you're
   standing, so moving across the name shifts near and far stars by different amounts.
   They also drift slowly toward you. The letters themselves never move. Dark mode adds a thin outline. Mouse only. No libraries. */
(function () {
  var svg = document.querySelector('.t-intro .wordmark');
  if (!svg || !window.Path2D || !window.DOMMatrix) return;

  /* ---- Knobs ---- */
  var MODE = 'fly',     // 'fly': stars drift toward you while you hover. 'look': they hold still when the cursor does
      DEPTH = .35,      // how far everything shifts with the cursor, and how fast it drifts
      SPACE = '#0e0f12', // the dark mode page background (--bg), in both modes
      COUNT = 2000,
      FAR = 14;         // the most distant stars, as a multiple of your distance to the name

  var g = svg.querySelector('g'), solid = g.querySelector('path'), h1 = svg.closest('h1');
  var shape = new Path2D(solid.getAttribute('d')), cv = document.createElement('canvas'), c = cv.getContext('2d');
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement, PAD = 8;
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;pointer-events:none;opacity:0';
  h1.appendChild(cv);

  var seed = 11;
  function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  function between(a, b) { return a + (b - a) * rnd(); }

  // x and y are where a star shows from the middle, in px on a 545px wide name. z is its
  // distance, z0 the distance x and y were set at, m how bright it is, age the seconds since it appeared.
  var stars = [];
  function place(s, age) {
    s.x = between(-420, 420); s.y = between(-150, 150); s.m = Math.pow(rnd(), 5);
    s.z = s.z0 = .2 + (FAR - .2) * Math.pow(rnd(), .8); s.age = age;
    return s;
  }
  function scatter() { for (var i = 0; i < COUNT; i++) stars.push(place({}, 9)); }

  var on = false, shown = 0, toX = 0, toY = 0, eyeX = 0, eyeY = 0, raf = 0, last = 0, k, dpr, W, H, letters, outline;
  function fit() {
    var s = svg.getBoundingClientRect(), h = h1.getBoundingClientRect(), m = g.getScreenCTM();
    var left = s.left - PAD, top = s.top - s.height * .12 - PAD; // the i's dot rises above the svg box
    k = s.width / 545; dpr = Math.min(3, devicePixelRatio || 1);
    W = s.width + PAD * 2; H = s.height * 1.18 + PAD * 2;
    cv.style.left = left - h.left + 'px'; cv.style.top = top - h.top + 'px';
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    letters = new Path2D(); letters.addPath(shape, new DOMMatrix([m.a, 0, 0, m.d, m.e - left, m.f - top]));
    outline = root.dataset.theme === 'dark' ? getComputedStyle(h1).color : '';
  }

  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.save(); c.clip(letters);
    c.fillStyle = SPACE; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff';
    stars.forEach(function (s) {
      var near = 1 / (1 + s.z), grow = near * (1 + s.z0) * k;
      var x = W / 2 + s.x * grow + eyeX * (1 - near), y = H / 2 + s.y * grow + eyeY * (1 - near);
      if (x < 0 || x > W || y < 0 || y > H) return;
      var light = Math.min(1, .22 + near * 1.1 + s.m * .6);
      if (MODE === 'fly') light *= Math.min(1, s.age / 1.5) * Math.min(1, s.z / .15); // new stars fade in, close ones fade out
      c.globalAlpha = light;
      c.beginPath(); c.arc(x, y, (.24 + s.m * .5 + near * .7) * k, 0, 6.3); c.fill();
    });
    c.restore();
    if (outline) { c.strokeStyle = outline; c.lineWidth = 1.25; c.stroke(letters); }
  }

  function fly(dt) { // a star that passes you or leaves the view starts again somewhere else, so the sky never thins out
    stars.forEach(function (s) {
      s.z -= dt * (.12 + DEPTH * .45); s.age += dt;
      var grow = (1 + s.z0) / (1 + s.z);
      if (s.z < .02 || Math.abs(s.x * grow) > 420 || Math.abs(s.y * grow) > 150) place(s, 0);
    });
  }

  function tick(now) {
    var dt = Math.min(.05, (now - last) / 1000), to = on ? 1 : 0, look = on && !calm.matches ? DEPTH : 0;
    var ease = 1 - Math.exp(-dt * 7), dx = toX * look - eyeX, dy = toY * look - eyeY; last = now;
    eyeX += dx * ease; eyeY += dy * ease;
    shown += (to - shown) * (1 - Math.exp(-dt * (on ? 8 : 5)));
    if (Math.abs(to - shown) < .004) shown = to;
    var flying = MODE === 'fly' && shown > 0 && !calm.matches;
    if (flying) fly(dt);
    cv.style.opacity = shown;
    solid.style.opacity = shown === 1 ? 0 : ''; // so the gray never fringes the dark letters
    if (shown) draw(); else eyeX = eyeY = 0;
    raf = shown !== to || flying || (on && Math.hypot(dx, dy) > .1) ? requestAnimationFrame(tick) : 0;
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  h1.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (!stars.length) scatter();
    if (!shown) fit();
    var s = svg.getBoundingClientRect();
    toX = (e.clientX - s.left - s.width / 2) * .62; toY = (e.clientY - s.top - s.height / 2) * .7;
    on = true; run();
  });
  h1.addEventListener('pointerleave', function () { on = false; run(); });
  addEventListener('resize', function () { if (shown) { fit(); run(); } });
  new MutationObserver(function () { if (shown) { fit(); draw(); } }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
