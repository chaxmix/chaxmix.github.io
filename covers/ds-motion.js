// Design system cover, camera version, built from RealInsight's real components (fake data).
// A tiny timeline engine with spring easing drives a camera through a CSS 3D
// scene: tokens up close -> they snap into a button -> redlines measure it ->
// the button becomes the R mark -> a cursor edits the wordmark to read RealInsight.design.
// Pauses off screen; shows a still frame for people who prefer reduced motion.
(function () {
  var hosts = document.querySelectorAll('[data-ds-motion]');
  if (!hosts.length) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOOP = 10.1;

  // ---- easing ----
  function spring(z) {
    var w = 4.6 / z, wd = w * Math.sqrt(1 - z * z);
    return function (u) { return u >= 1 ? 1 : 1 - Math.exp(-z * w * u) * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u)); };
  }
  var E = {
    sp: spring(0.45),            // bouncy
    sf: spring(0.72),            // soft settle
    io: function (u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; },
    in: function (u) { return u * u * u; },
    out: function (u) { return 1 - Math.pow(1 - u, 3); }
  };

  // ---- scene ----
  // Each object: [id, className, innerHTML, initial props, keys]. Keys: [start, duration, {props}, ease].
  // World units are px.
  var R_GLYPH = '<svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#fff" d="M10.0181 17.7239V26.9998H14.0679V17.7239H10.0181ZM10.0181 13.5683V16.7511H14.0679V13.5683H10.0181ZM14.0674 12.6041H18.1166C20.1051 12.6041 21.311 13.507 21.311 15.1641V15.2341C21.311 16.7599 20.1773 17.7941 18.1884 17.7941H15.1293V21.2572H17.2623L21.2397 27H26L21.5189 20.5647C23.8678 19.7319 25.4962 17.8644 25.4962 15.0236V14.9536C25.4962 13.288 24.9292 11.8411 23.9302 10.868C22.5804 9.62249 20.8074 9 18.4594 9H10V12.5336"/></svg>';
  // Beats (seconds): 0 tokens | 2.1 button forms | 3.0 redlines | 4.4 the button morphs into the R mark |
  // (the cursor alt-drags a corner handle to resize the inspected button into the mark) |
  // 5.3 wordmark | 6.45 the cursor double-clicks the wordmark | 7.0 types ".design" | 9.4 fade | loop at 10.1.
  // The button sits at 0,0; it is Button / size sm: 124x32 (hug, label 92 + 16 + 16), 16/8 padding, radius 10.
  var BX = 0, BY = 0;
  var FADE = function (t) { return [t, .3, { o: 0 }, 'io']; };
  // Logo lockup, laid out for the final "RealInsight.design" (text 304px wide at 40px DM Sans 600).
  // The button turns into the mark where it stands (0,0). Mark 88 + gap 20 + text: "RealInsight" is 182
  // wide, so the camera pans to that lockup's centre (101), then on to 162 as ".design" types in (304).
  var MX = 0, TL = 64, TW0 = 182, C0 = 101, C1 = 162;
  var TYPED = '.design', T_TYPE = 7.0, T_CH = .11, T_EDIT = 6.73, T_OUT = 8.35;
  var ARROW = '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2 2 L2 17.5 L6.2 13.6 L9 20 L11.8 18.8 L9.1 12.5 L14.8 12.5 Z" fill="#F2542D" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><b>Tiffany</b>';
  var S = [
    // 1. tokens, gathered around the spot where the button will live
    ['tkc', 'dm-tk dm-tk-c dm-btn', '', { x: BX, y: BY, z: 1, w: 56, h: 56, r: 14, s: 0 }, [[0.25, .9, { o: 1, s: 1 }, 'sp'], [2.1, 1, { w: 124, h: 32, r: 10 }, 'sp'], [4.35, .65, { w: 88, h: 88, r: 20 }, 'io'], [5.15, .2, { o: 0 }, 'io']]],
    ['lc', 'dm-lbl', '<b>background/brand</b>', { x: BX, y: BY + 56, w: 150, h: 26 }, [[0.6, .6, { o: 1, y: BY + 48 }, 'sf'], [1.9, .25, { o: 0 }, 'io']]],
    ['tka', 'dm-tk dm-tk-a', 'Aa', { x: BX - 106, y: BY - 30, w: 56, h: 56, s: 0 }, [[0.85, .9, { o: 1, s: 1 }, 'sp'], [2.0, .55, { x: BX, y: BY, s: .3, o: 0 }, 'io']]],
    ['la', 'dm-lbl', '<b>DM Sans Medium</b>', { x: BX - 106, y: BY + 20, w: 110, h: 26 }, [[1.05, .6, { o: 1, y: BY + 14 }, 'sf'], [1.9, .25, { o: 0 }, 'io']]],
    ['tkr', 'dm-tk dm-tk-r', '', { x: BX + 106, y: BY - 30, w: 50, h: 50, s: 0 }, [[1.15, .9, { o: 1, s: 1 }, 'sp'], [2.05, .55, { x: BX + 60, y: BY - 10, s: .3, o: 0 }, 'io']]],
    ['lr', 'dm-lbl', '<b>radius/lg</b>', { x: BX + 106, y: BY + 20, w: 100, h: 26 }, [[1.3, .6, { o: 1, y: BY + 14 }, 'sf'], [1.9, .25, { o: 0 }, 'io']]],
    ['tks', 'dm-tk dm-tk-s', '<i style="height:6px"></i><i style="height:12px"></i><i style="height:18px"></i><i style="height:26px"></i>', { x: BX, y: BY - 84, w: 56, h: 50, s: 0 }, [[1.4, .9, { o: 1, s: 1 }, 'sp'], [2.05, .55, { y: BY - 10, s: .3, o: 0 }, 'io']]],
    ['ls', 'dm-lbl', '<b>space/lg</b>', { x: BX, y: BY - 122, w: 100, h: 26 }, [[1.55, .6, { o: 1, y: BY - 126 }, 'sf'], [1.9, .25, { o: 0 }, 'io']]],
    // 2. button label
    ['btl', 'dm-btl', 'Create invoice', { x: BX, y: BY, z: 2, w: 96, h: 16, s: .6 }, [[2.45, .6, { o: 1, s: 1 }, 'sp'], [4.38, .18, { o: 0, s: .9 }, 'io']]],
    // 3. redlines, styled like Figma's Dev Mode inspect: a selection box with handles, the padding
    // hatched, and a measurement with end caps on each side (no numbers: too quick to read).
    ['sel', 'dm-sel', '<i></i><i></i><i></i><i></i>', { x: BX, y: BY, z: 3, w: 124, h: 32, s: 1.06 }, [[3.05, .35, { o: 1, s: 1 }, 'out'], [4.35, .65, { w: 88, h: 88 }, 'io'], [5.3, .3, { o: 0 }, 'io']]],
    ['pt', 'dm-pad', '', { x: BX, y: BY - 12, z: 2.5, w: 124, h: 8 }, [[3.2, .3, { o: 1 }, 'out'], FADE(4.3)]],
    ['pb', 'dm-pad', '', { x: BX, y: BY + 12, z: 2.5, w: 124, h: 8 }, [[3.2, .3, { o: 1 }, 'out'], FADE(4.3)]],
    ['pl', 'dm-pad', '', { x: BX - 54, y: BY, z: 2.5, w: 16, h: 16 }, [[3.2, .3, { o: 1 }, 'out'], FADE(4.3)]],
    ['pr', 'dm-pad', '', { x: BX + 54, y: BY, z: 2.5, w: 16, h: 16 }, [[3.2, .3, { o: 1 }, 'out'], FADE(4.3)]],
    ['dl', 'dm-dim', '', { x: BX - 54, y: BY, z: 3.5, w: 16, h: 1, s: 0 }, [[3.4, .3, { o: 1, s: 1 }, 'out'], FADE(4.3)]],
    ['dr', 'dm-dim', '', { x: BX + 54, y: BY, z: 3.5, w: 16, h: 1, s: 0 }, [[3.45, .3, { o: 1, s: 1 }, 'out'], FADE(4.3)]],
    ['dt', 'dm-dim dm-dim-v', '', { x: BX, y: BY - 12, z: 3.5, w: 1, h: 8, s: 0 }, [[3.5, .3, { o: 1, s: 1 }, 'out'], FADE(4.3)]],
    ['db', 'dm-dim dm-dim-v', '', { x: BX, y: BY + 12, z: 3.5, w: 1, h: 8, s: 0 }, [[3.55, .3, { o: 1, s: 1 }, 'out'], FADE(4.3)]],
    // 4. the button morphs into the R mark (white R, like the wordmark), then the wordmark slides in
    ['mk', 'dm-mark', R_GLYPH, { x: MX, y: 0, z: 2, w: 88, h: 88 }, [[4.9, .3, { o: 1 }, 'io'], [9.4, .45, { o: 0, s: .9 }, 'io']]],
    ['wd', 'dm-word', '<span class="dm-wt">RealInsight<span class="dm-typed"></span><i class="dm-caret"></i></span>', { x: TL + 160 + 28, y: 0, w: 320, h: 44 }, [[5.3, .9, { o: 1, x: TL + 160 }, 'sf'], [9.4, .45, { o: 0 }, 'io']]],
    // 5. the cursor comes in, grabs the bottom-right handle and alt-drags (resize from centre) the button
    // into the 88px mark, then moves on to double-click the end of the wordmark and type ".design".
    // Handle tip = element centre + (-8, -9). It keeps a constant on-screen size (see render).
    ['cur', 'dm-cur', ARROW, { x: 150, y: 110, z: 6, w: 20, h: 22 }, [[3.65, .25, { o: 1 }, 'io'], [3.65, .6, { x: 70, y: 25 }, 'io'],
      [4.27, .06, { s: .82 }, 'out'], [4.35, .65, { x: 52, y: 53 }, 'io'], [5.02, .08, { s: 1 }, 'out'],
      [5.2, .9, { x: TL + TW0 + 12, y: 12 }, 'sf'],   // leaves as the camera starts panning, so it never rides along with the logo
      [6.45, .06, { s: .82 }, 'out'], [6.51, .08, { s: 1 }, 'out'], [6.61, .06, { s: .82 }, 'out'], [6.67, .08, { s: 1 }, 'out'],
      [6.75, .25, { x: TL + TW0 + 30, y: 40 }, 'out'],
      [T_TYPE, TYPED.length * T_CH + .4, { x: TL + TW0 + 30 + (C1 - C0) }, 'io'],   // ride along with the camera pan so it holds still on screen
      [T_OUT, .35, { o: 0 }, 'io']]]
  ];
  // Camera keys
  var CAM0 = { cx: BX, cy: BY, z: 3.1, rx: 0, ry: 0, rz: 0 };
  var CAM = [
    [0.7, 1.5, { z: 1.5, cy: BY - 38, rx: 16, ry: -18 }, 'sf'],
    [1.9, .5, { z: 2.0, cx: BX, cy: BY, rx: 0, ry: 0, rz: 0 }, 'io'],   // square up before the button forms
    [2.3, 1.0, { z: 2.4 }, 'sf'],
    [2.95, 1.0, { z: 2.4, cx: BX, cy: BY, rx: 0, ry: 0, rz: 0 }, 'sf'],   // flat, head-on for the redlines
    [4.35, 1.0, { z: 1 }, 'sf'],                                             // pull back as the button becomes the mark
    [5.3, 1.0, { cx: C0 }, 'sf'],                                            // pan with the wordmark as it slides in
    [T_TYPE, TYPED.length * T_CH + .4, { cx: C1 }, 'io']                     // drift right as ".design" is typed
  ];

  // Holds: retime() can push every key after a given time back to add a pause.
  function retime(t) { return t; }   // holds removed at Tiffany's request; kept as a hook for future holds
  S.forEach(function (d) { d[4].forEach(function (k) { k[0] = retime(k[0]); }); });
  CAM.forEach(function (k) { k[0] = retime(k[0]); });

  function sample(init, keys, T) {
    var v = {}, k; for (k in init) v[k] = init[k];
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i], t0 = key[0], d = key[1], to = key[2];
      if (T < t0) break;
      var u = Math.min(1, (T - t0) / d), e = E[key[3]](u);
      for (k in to) { var from = v[k] === undefined ? (k === 'o' ? 0 : k === 's' ? 1 : 0) : v[k]; v[k] = from + (to[k] - from) * e; }
    }
    return v;
  }

  hosts.forEach(function (host) {
    var cam = document.createElement('div'); cam.className = 'cam'; host.appendChild(cam);
    var objs = S.map(function (d) {
      var el = document.createElement('div'); el.className = 'o ' + d[1]; el.innerHTML = d[2];
      el.setAttribute('aria-hidden', 'true'); cam.appendChild(el);
      var init = {}; for (var k in d[3]) init[k] = d[3][k];
      if (init.o === undefined) init.o = 0;
      if (init.dy === undefined && d[4].some(function (k) { return 'dy' in k[2]; })) init.dy = -12;
      return { el: el, init: init, keys: d[4].slice().sort(function (a, b) { return a[0] - b[0]; }), fixed: /dm-cur/.test(d[1]), path: el.querySelector('path[pathLength]'), lw: 0, lh: 0, lr: -1 };
    });
    var typed = host.querySelector('.dm-typed'), wt = host.querySelector('.dm-wt'), caret = host.querySelector('.dm-caret'), lastN = -1;
    function render(T) {
      if (typed) {                                           // the wordmark's edit state: box + caret after the double-click, then ".design" types in
        var n = Math.max(0, Math.min(TYPED.length, Math.floor((T - T_TYPE) / T_CH) + 1));
        if (T < T_TYPE) n = 0;
        if (n !== lastN) { typed.textContent = TYPED.slice(0, n); lastN = n; }
        var edit = T > T_EDIT && T < T_OUT;
        if (wt.classList.contains('is-edit') !== edit) wt.classList.toggle('is-edit', edit);
        var typing = T > T_TYPE && T < T_TYPE + TYPED.length * T_CH + .1;
        caret.style.opacity = edit && (typing || Math.floor((T - T_EDIT) / .5) % 2 === 0) ? 1 : 0;
      }
      var c = sample(CAM0, CAM, T);
      cam.style.transform = 'scale(' + c.z + ') rotateX(' + c.rx + 'deg) rotateY(' + c.ry + 'deg) rotateZ(' + c.rz + 'deg) translate3d(' + (-c.cx) + 'px,' + (-c.cy) + 'px,0)';
      for (var i = 0; i < objs.length; i++) {
        var o = objs[i], v = sample(o.init, o.keys, T), st = o.el.style;
        if (v.o <= 0.001) { if (st.visibility !== 'hidden') st.visibility = 'hidden'; continue; }
        st.visibility = '';
        if (Math.abs(v.w - o.lw) > .05) { st.width = v.w + 'px'; o.lw = v.w; }
        if (Math.abs(v.h - o.lh) > .05) { st.height = v.h + 'px'; o.lh = v.h; }
        if (v.r !== undefined && Math.abs(v.r - o.lr) > .05) { st.borderRadius = v.r + 'px'; o.lr = v.r; }
        st.opacity = Math.min(1, v.o);
        var sc = Math.max(0, v.s === undefined ? 1 : v.s); if (o.fixed) sc /= c.z;
        st.transform = 'translate3d(' + (v.x - v.w / 2) + 'px,' + (v.y + (v.dy || 0) - v.h / 2) + 'px,' + (v.z || 0) + 'px) rotateZ(' + (v.rz || 0) + 'deg) scale(' + sc + ')';
        if (o.path && v.p !== undefined) o.path.style.strokeDashoffset = 1 - v.p;
      }
    }
    if (reduce) { render(8.8); return; }
    var visible = false, raf = 0, clock = 0, last = 0;
    function frame(now) {
      if (last && !host.dsPaused) clock = (clock + Math.min(.05, (now - last) / 1000)) % LOOP;
      last = now; render(clock);
      raf = visible ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    }
    render(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }).observe(host);
    } else { visible = true; raf = requestAnimationFrame(frame); }
    host.dsMotion = { seek: function (t) { clock = t; render(t); } }; // handy for previews and stills
  });
})();
