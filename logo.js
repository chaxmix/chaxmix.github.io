// Logo hover: the "t" shrinks into the middle of the square and Tiffany's Memoji grows out of
// the same spot, turning to face you. Then it flashes a peace sign and looks toward the cursor. Styles are at the end of styles.css.
// memoji.webp holds the frames, 12 to a row: 0 to 17 turn from left to right (7 faces forward),
// 20 to 23 go from a smile to a grin. The hand sits below them.
(function () {
  var file = document.currentScript.src.replace(/logo\.js.*/, 'memoji.webp?v=202612251530');
  if (!matchMedia('(hover: hover)').matches) return; // nothing to hover on a phone
  var W = 133, H = 168, HAND = [49, 72], FRONT = 7;
  var SIZE = 47;   // height of the head, in px, in a 40px logo
  var PAD = 16;    // room around the logo for the head to stick out
  var HELLO = 1500; // ms until the hand goes down again
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var sheet;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  function spring(k, c) { return { x: 0, v: 0, to: 0, step: function (dt) { this.v += ((this.to - this.x) * k - this.v * c) * dt; this.x += this.v * dt; } }; }

  function setup(logo) {
    var stone = logo.querySelector('.seal-stone');
    if (!stone) return;
    var shape = new Path2D();
    shape.addPath(new Path2D(stone.getAttribute('d')), new DOMMatrix().scale(.4)); // the drawing is 100 wide, the logo 40
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.className = 'logo-face';
    cv.setAttribute('aria-hidden', 'true');
    logo.appendChild(cv);
    logo.classList.add('has-face');

    var pop = spring(320, 21), hand = spring(260, 17), grin = 0, turn = FRONT, look = FRONT;
    var on = false, since = 0, last = 0, raf = 0;

    function draw() {
      var box = 40 + PAD * 2, px = Math.min(4, Math.ceil(devicePixelRatio * 1.12));
      if (cv.width !== box * px) cv.width = cv.height = box * px;
      g.setTransform(px, 0, 0, px, PAD * px, PAD * px);
      g.clearRect(-PAD, -PAD, box, box);
      if (pop.x < .01) return;
      g.imageSmoothingQuality = 'high';
      // Hidden by the square's bottom edge, free to stick out at the top
      var clip = new Path2D(shape);
      clip.rect(-PAD, -PAD, box, PAD + 26);
      g.save();
      g.clip(clip);
      var w = SIZE * W / H;
      var f = grin > .05 ? 20 + Math.round(grin * 3) : Math.round(turn);
      g.save();
      g.translate(20, 21); g.scale(pop.x, pop.x); g.translate(-20, -21); // from the middle of the square
      g.drawImage(sheet, (f % 12) * W, Math.floor(f / 12) * H + 1, W, H - 2, 20 - w / 2, 43 - SIZE, w, SIZE);
      g.restore();
      if (hand.x > .01) {
        var s = SIZE / H, hw = HAND[0] * s, hh = HAND[1] * s;
        g.translate(31, 36 + (1 - hand.x) * 28); // turns around the wrist
        g.rotate((1 - hand.x) * .9);
        g.drawImage(sheet, 0, H * 2, HAND[0], HAND[1], -hw / 2, -hh, hw, hh);
      }
      g.restore();
    }

    function tick(now) {
      var dt = Math.min(.032, (now - last) / 1000), t = now - since;
      last = now;
      var hello = on && t > 300 && t < HELLO;
      pop.to = on && t > 60 ? 1 : 0; // once the t has almost gone
      hand.to = hello ? 1 : 0;
      for (var i = 0; i < 4; i++) { pop.step(dt / 4); hand.step(dt / 4); }
      if (pop.x < 0) { pop.x = 0; pop.v = 0; }
      if (hand.x < 0) { hand.x = 0; hand.v = 0; }
      grin += ((hello ? 1 : 0) - grin) * Math.min(1, dt * 14);
      turn += ((on ? look : FRONT) - turn) * Math.min(1, dt * 10);
      draw();
      var still = Math.abs(pop.to - pop.x) + Math.abs(pop.v) + Math.abs(hand.to - hand.x) + Math.abs(hand.v) < .01 && Math.abs((on ? look : FRONT) - turn) < .05;
      raf = still && (!on || t > HELLO + 300) ? 0 : requestAnimationFrame(tick);
    }
    function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

    function show(e) {
      if (on) return;
      on = true; look = FRONT; if (pop.x < .05) turn = 0; since = performance.now();
      logo.classList.add('face-on');
      if (calm.matches) { pop.x = hand.x = grin = 1; draw(); return; }
      run();
    }
    function hide() {
      if (!on || logo.matches(':hover, :focus-visible')) return;
      on = false;
      document.documentElement.classList.remove('on-face');
      logo.classList.remove('face-on');
      if (calm.matches) { pop.x = hand.x = grin = 0; draw(); return; }
      run();
    }
    logo.addEventListener('pointerenter', show);
    logo.addEventListener('pointerleave', hide);
    logo.addEventListener('focus', function () { if (logo.matches(':focus-visible')) show(); });
    logo.addEventListener('blur', hide);
    logo.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(), d = e.clientX - (r.left + r.right) / 2;
      document.documentElement.classList.toggle('on-face', on && Math.abs(d) < 22); // the drawn cursor would cover the face
      look = FRONT + (d < 0 ? Math.max(-1, d / 22) * FRONT : Math.min(1, d / 70) * (17 - FRONT));
      if (on && !calm.matches) run();
    });
    if (logo.matches(':hover')) show();

    // Someone's first visit: say hello once without a hover, so they know it's there
    if (logo.closest('.site-header') && !calm.matches && !store('said-hello')) setTimeout(function hello() {
      if (document.hidden) { document.addEventListener('visibilitychange', function () { setTimeout(hello, 600); }, { once: true }); return; }
      store('said-hello', '1');
      if (store('said-hello') !== '1') return; // can't remember it, so it would greet on every page
      show();
      setTimeout(hide, HELLO + 700);
    }, document.querySelector('.t-intro') ? 4500 : 1800); // on the homepage, after most of the letters have landed
  }

  var im = new Image();
  im.onload = function () { sheet = im; document.querySelectorAll('.logo').forEach(setup); };
  im.src = file;
})();
