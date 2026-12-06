// Drafting-sketch layer: pencil construction lines that appear on hover, on
// page load and in diagrams. Never drawn over work at rest. No libraries.
//   1. Card hover: gray pencil guides past the cover's corners
//   3. Crosshair cursor (CSS) + fluid grid: dots near the cursor drift toward it
//   4. Page transition: frames and text blocks sketch in, top down and left to
//      right, then content fills in. Only on moves between pages (see <head>).
//   5. Redlines on real work: [data-redline] measures padding, radius, gaps, type
//      (on hold: no page uses it yet)
//  10. Title-block footer: revision date (per deploy) and sheet number
(function () {
  var root = document.documentElement;
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- pencil line ----------
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // A straight pencil stroke from (x1,y1) to (x2,y2): 2 to 3 slightly wobbly
  // passes that overshoot the ends, like a drafter's construction line.
  function pencil(x1, y1, x2, y2, seed, o) {
    o = o || {};
    var R = rng(seed || 1), over = o.over == null ? 6 : o.over, wob = o.wob == null ? .8 : o.wob;
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    var g = document.createElementNS(NS, 'g'), passes = o.passes || (R() < .5 ? 3 : 2);
    for (var p = 0; p < passes; p++) {
      var a = -over * R() - (p ? 0 : over * .3), b = L + over * R(), off = (R() - .5) * wob * 1.4;
      var amp = wob * (.4 + R() * .6), ph = R() * 6.28, n = Math.max(4, Math.round(L / 24)), d = '';
      for (var i = 0; i <= n; i++) {
        var t = i / n, s = a + (b - a) * t, j = off * (1 - t) + amp * Math.sin(t * 4.2 + ph) * Math.sin(Math.PI * t);
        d += (i ? ' L' : 'M') + (x1 + ux * s + nx * j).toFixed(1) + ',' + (y1 + uy * s + ny * j).toFixed(1);
      }
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d); path.setAttribute('pathLength', '1');
      path.setAttribute('class', 'sk-stroke' + (p ? ' sk-ghost' : ''));
      path.style.setProperty('--sk-i', p);
      g.appendChild(path);
    }
    return g;
  }
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function label(svg, x, y, text, cls, rot) {
    var t = el('text', { x: x, y: y, class: 'sk-label ' + (cls || ''), 'text-anchor': 'middle', 'dominant-baseline': 'central' }, svg);
    if (rot) t.setAttribute('transform', 'rotate(' + rot + ' ' + x + ' ' + y + ')');
    t.textContent = text; return t;
  }
  // Dimension line with architect ticks (45° slashes) and a gap for the label.
  function dim(svg, x1, y1, x2, y2, text, seed, cls) {
    var g = el('g', { class: 'sk-dim ' + (cls || '') }, svg);
    var horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, gap = text.length * 3.6 + 10;
    if (horiz) { g.appendChild(pencil(x1, y1, mx - gap, y2, seed, { over: 0, wob: .5, passes: 2 })); g.appendChild(pencil(mx + gap, y1, x2, y2, seed + 1, { over: 0, wob: .5, passes: 2 })); }
    else { g.appendChild(pencil(x1, y1, x2, my - gap, seed, { over: 0, wob: .5, passes: 2 })); g.appendChild(pencil(x1, my + gap, x2, y2, seed + 1, { over: 0, wob: .5, passes: 2 })); }
    [[x1, y1], [x2, y2]].forEach(function (p, i) { g.appendChild(pencil(p[0] - 4, p[1] + 4, p[0] + 4, p[1] - 4, seed + 7 + i, { over: 1, wob: .2, passes: 1 })); });
    label(g, mx, my, text, '', horiz ? 0 : -90);
    return g;
  }
  window.sketchKit = { pencil: pencil, dim: dim, label: label };

  // ---------- 1. Card hover: construction guides + dimension line ----------
  function cardGuides() {
    if (!fine) return;
    document.querySelectorAll('.card').forEach(function (card, ci) {
      var cover = card.querySelector('.cover'); if (!cover) return;
      var svg;
      function build() {
        if (svg) svg.remove();
        var w = cover.offsetWidth, h = cover.offsetHeight;
        svg = el('svg', { class: 'sk-card', width: w, height: h, 'aria-hidden': 'true' });
        svg.style.width = w + 'px'; svg.style.height = h + 'px';
        var s = ci * 31 + 3, ext = 18;
        // four edges, each running past both corners
        svg.appendChild(pencil(-ext, 0, w + ext, 0, s, { over: 4 }));
        svg.appendChild(pencil(-ext, h, w + ext, h, s + 1, { over: 4 }));
        svg.appendChild(pencil(0, -ext, 0, h + ext, s + 2, { over: 4 }));
        svg.appendChild(pencil(w, -ext, w, h + ext, s + 3, { over: 4 }));
        card.appendChild(svg);
      }
      card.addEventListener('mouseenter', function () { if (!svg || svg.getAttribute('width') != cover.offsetWidth) build(); });
      card.addEventListener('focusin', function () { if (!svg) build(); });
      window.addEventListener('resize', function () { if (svg) { svg.remove(); svg = null; } });
    });
  }

  // 3. Crosshair cursor: decide from what is really under the pointer.
  //    link or button -> square, a text glyph -> I, anything else -> +.
  //    Text counts only where its letters are, not the empty part of a line.
  function cursorState() {
    if (!fine || document.body.classList.contains('ri-page')) return;
    var LINK = 'a[href], button, [role="tab"], [role="button"], label, select, summary', FIELD = 'input, textarea, [contenteditable]';
    var px = 0, py = 0, raf = 0, cur = '';
    function caret(x, y) {
      if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); return p && p.offsetNode; }
      if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); return r && r.startContainer; }
    }
    function onGlyph(x, y) {
      var n = caret(x, y); if (!n || n.nodeType !== 3 || !n.nodeValue.trim()) return false;
      var rg = document.createRange(); rg.selectNodeContents(n);
      var rs = rg.getClientRects();
      for (var i = 0; i < rs.length; i++) { var r = rs[i]; if (x >= r.left - 1 && x <= r.right + 1 && y >= r.top && y <= r.bottom) return true; }
      return false;
    }
    function decide() {
      raf = 0;
      var t = document.elementFromPoint(px, py), st = 'plus';
      if (t && t.closest(LINK)) st = 'link';
      else if (t && t.closest(FIELD)) st = 'text';
      else if (t && getComputedStyle(t).userSelect !== 'none' && onGlyph(px, py)) st = 'text';
      if (st !== cur) { cur = st; root.setAttribute('data-cur', st); }
    }
    function queue() { if (!raf) raf = requestAnimationFrame(decide); }
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; queue(); }, { passive: true });
    addEventListener('scroll', function () { if (cur) queue(); }, { passive: true });
  }

  // The fluid grid lives here:
  // the dot grid is redrawn on a canvas, and dots within reach of the cursor
  // drift toward it, then spring back. At rest every dot sits exactly where the
  // CSS grid would put it (x = W/2 + k*24, y = k*24 in page coordinates).
  function fluidGrid() {
    if (!fine || reduce || getComputedStyle(document.body).backgroundImage === 'none') return;
    var cv = document.createElement('canvas'); cv.className = 'sk-dots'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild); root.classList.add('sk-grid');
    var ctx = cv.getContext('2d'), U = 24, R = 150, PULL = 11, dpr = 1, W = 0, H = 0, raf = 0;
    var mx = -1e4, my = -1e4, cx = -1e4, cy = -1e4, a = 0, want = 0;
    var dot = getComputedStyle(root).getPropertyValue('--dot').trim() || '#cdd1dc';
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = root.clientWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; kick(); }
    function frame() {
      raf = 0;
      if (cx < -1e3) { cx = mx; cy = my; }
      cx += (mx - cx) * .2; cy += (my - cy) * .2; a += (want - a) * .12;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var ox = W / 2, sy = scrollY, x0 = ox - Math.ceil(ox / U) * U, y0 = Math.ceil(sy / U) * U - sy - U;
      ctx.fillStyle = dot; ctx.beginPath();
      var near = [];
      for (var y = y0; y < H + U; y += U) for (var x = x0; x < W + U; x += U) {
        var dx = cx - x, dy = cy - y, d = Math.sqrt(dx * dx + dy * dy);
        if (a > .01 && d < R && d > .5) { var f = 1 - d / R, m = Math.min(d * .6, PULL * f * f * a) / d; near.push(x + dx * m, y + dy * m, f * a); continue; }
        ctx.moveTo(x + 1.3, y); ctx.arc(x, y, 1.3, 0, 6.2832);
      }
      ctx.fill();
      // pulled dots darken a little as they gather (same size)
      for (var i = 0; i < near.length; i += 3) {
        var k = near[i + 2]; ctx.fillStyle = 'rgba(138,142,156,' + (.45 + .4 * k) + ')';
        ctx.beginPath(); ctx.arc(near[i], near[i + 1], 1.3, 0, 6.2832); ctx.fill();
      }
      if (Math.abs(mx - cx) > .2 || Math.abs(my - cy) > .2 || Math.abs(want - a) > .005) kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; want = 1; kick(); }, { passive: true });
    root.addEventListener('mouseleave', function () { want = 0; kick(); });
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', size);
    size();
  }

  // ---------- 4. Page transition: sketch the frames, then fill in ----------
  var FRAMES = '.cover, .cs-cover, .panel, .portrait, .play-grid .tile, figure img, .shot';
  var TEXT = 'main h1, main h2, main h3, main p, main li, main .label, main .btn';
  function sketchIn(force) {
    if (reduce) { root.classList.remove('sk-pre'); return; }
    if (!force && !root.classList.contains('sk-pre')) return;
    var vw = innerWidth, vh = innerHeight, boxes = [];
    var svg = el('svg', { class: 'sk-in', 'aria-hidden': 'true', width: vw, height: vh });
    function keep(r, cls, e) { if (r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < vh && boxes.length < 80) boxes.push({ l: r.left, t: r.top, r: r.right, b: r.bottom, cls: cls, e: e }); }
    document.querySelectorAll(FRAMES).forEach(function (e) { keep(e.getBoundingClientRect(), '', e); });
    // each text element becomes the block its text will sit in
    document.querySelectorAll(TEXT).forEach(function (e) {
      if (e.closest('.cover, .cs-cover, .panel, [data-redline], .site-footer') || (e.parentElement && e.parentElement.closest(TEXT))) return;
      var rg = document.createRange(); rg.selectNodeContents(e);
      var u = null;
      Array.prototype.forEach.call(rg.getClientRects(), function (r) { if (r.width < 2) return; u = u ? { left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; });
      if (u) { u.left -= 3; u.right += 3; u.top -= 1; u.bottom += 1; u.width = u.right - u.left; u.height = u.bottom - u.top; keep(u, 'sk-text', e); }
    });
    // top down, then left to right: each block starts when the sweep reaches its top
    var SWEEP = 650;
    boxes.sort(function (p, q) { return (p.t - q.t) || (p.l - q.l); });
    boxes.forEach(function (q, n) {
      var d = Math.max(0, q.t) / vh * SWEEP + q.l / vw * 80, sd = n * 7 + 1;
      var g = el('g', { class: q.cls }, svg);
      [[q.l, q.t, q.r, q.t, 0], [q.l, q.t, q.l, q.b, 60], [q.r, q.t, q.r, q.b, 90], [q.l, q.b, q.r, q.b, 160]].forEach(function (e, i) {
        var line = pencil(e[0], e[1], e[2], e[3], sd + i, { over: q.cls ? 4 : 10, wob: q.cls ? .5 : .8 });
        line.style.setProperty('--sk-d', Math.round(d + e[4]) + 'ms'); g.appendChild(line);
      });
      q.g = g; q.d = d;
    });
    document.body.appendChild(svg);
    requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.add('on'); }); });
    // each block fills in as soon as its own sketch is done, so the page
    // appears in the same top-down order; its outline lifts off as it does
    var foot = document.querySelector('.site-footer'), main = document.querySelector('main'), touched = [];
    [main, foot].forEach(function (e) { if (e) e.style.transition = 'none'; });
    if (foot) foot.style.opacity = '0';
    boxes.forEach(function (q) {
      var e = q.e; if (!e || touched.indexOf(e) >= 0) return; touched.push(e);
      e.style.transition = 'none'; e.style.opacity = '0';
      setTimeout(function () { e.style.transition = 'opacity .4s ease'; e.style.opacity = '1'; q.g.classList.add('done'); }, q.d + 400);
    });
    void document.body.offsetHeight; // commit the hidden state before showing main
    root.classList.remove('sk-pre');
    // anything that had no outline (below the fold, footer) comes in at the end
    setTimeout(function () { if (foot) { foot.style.transition = 'opacity .4s ease'; foot.style.opacity = ''; } }, SWEEP + 400);
    setTimeout(function () {
      svg.remove();
      touched.forEach(function (e) { e.style.opacity = ''; e.style.transition = ''; });
      [main, foot].forEach(function (e) { if (e) { e.style.transition = ''; e.style.opacity = ''; } });
    }, SWEEP + 1200);
  }
  window.sketchReplay = function () { root.classList.add('sk-pre'); window.scrollTo(0, 0); setTimeout(function () { sketchIn(true); }, 30); };

  // ---------- 5. Redlines ----------
  function redlines() {
    document.querySelectorAll('[data-redline]').forEach(function (box, bi) {
      var host = box.parentNode, svg;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      function build() {
        if (svg) svg.remove();
        var hb = host.getBoundingClientRect(), b = box.getBoundingClientRect(), cs = getComputedStyle(box);
        var ox = b.left - hb.left, oy = b.top - hb.top, w = b.width, h = b.height, s = bi * 50 + 11;
        svg = el('svg', { class: 'sk-redline', 'aria-hidden': 'true', width: hb.width, height: hb.height });
        var g = el('g', { transform: 'translate(' + ox + ',' + oy + ')' }, svg);
        var pl = parseFloat(cs.paddingLeft), pt = parseFloat(cs.paddingTop), r = parseFloat(cs.borderTopLeftRadius);
        // spacing as tinted bands with a value pill, like a Figma redline
        function band(x, y, bw, bh, val, px, py) {
          var gb = el('g', { class: 'sk-band' }, g);
          el('rect', { x: x, y: y, width: bw, height: bh, 'clip-path': 'url(#skclip' + bi + ')' }, gb);
          var tw = String(val).length * 6.4 + 10;
          el('rect', { class: 'sk-pill', x: px - tw / 2, y: py - 8, width: tw, height: 16, rx: 8 }, gb);
          var t = el('text', { x: px, y: py, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, gb); t.textContent = val;
        }
        var cp = el('clipPath', { id: 'skclip' + bi }, el('defs', {}, g)); el('rect', { width: w, height: h, rx: r || 0 }, cp);
        var pr = parseFloat(cs.paddingRight), pb = parseFloat(cs.paddingBottom);
        if (pt) band(0, 0, w, pt, Math.round(pt), w / 2, pt / 2);
        if (pl) band(0, pt, pl, h - pt - pb, Math.round(pl), pl / 2, h / 2);
        if (pb) band(0, h - pb, w, pb, Math.round(pb), w / 2, h - pb / 2);
        // corner radius
        if (r) { var k = el('g', { class: 'sk-dim sk-red' }, g); k.appendChild(pencil(r * .29, r * .29, -18, -18, s + 4, { over: 0, wob: .3, passes: 1 })); label(k, -32, -26, 'R ' + Math.round(r)); }
        // gaps between stacked children
        var kids = box.querySelectorAll('[data-rl-gap]');
        for (var i = 1; i < kids.length; i++) {
          var a = kids[i - 1].getBoundingClientRect(), c = kids[i].getBoundingClientRect(), gp = Math.round(c.top - a.bottom);
          if (gp > 0) band(pl, a.bottom - b.top, w - pl - pr, gp, gp, w - pr - 16, a.bottom - b.top + gp / 2);
        }
        // type specs: bracket on the left, spec outside the box on the right
        box.querySelectorAll('[data-rl-type]').forEach(function (t, j) {
          var tr = t.getBoundingClientRect(), tc = getComputedStyle(t), y1 = tr.top - b.top, y2 = tr.bottom - b.top, ym = (y1 + y2) / 2;
          var kk = el('g', { class: 'sk-dim sk-red' }, g);
          kk.appendChild(pencil(tr.right - b.left + 6, ym, w + 22, ym, s + 30 + j, { over: 0, wob: .3, passes: 1 }));
          var fam = tc.fontFamily.split(',')[0].replace(/["']/g, '');
          var lab = label(kk, w + 26, ym, fam + ' ' + Math.round(parseFloat(tc.fontSize)) + '/' + Math.round(parseFloat(tc.lineHeight) || 0) + ' · ' + tc.fontWeight);
          lab.setAttribute('text-anchor', 'start');
        });
        host.appendChild(svg);
      }
      function on() { build(); requestAnimationFrame(function () { svg.classList.add('on'); }); }
      function off() { if (svg) svg.classList.remove('on'); }
      box.addEventListener('mouseenter', on); box.addEventListener('mouseleave', off);
      box.addEventListener('focusin', on); box.addEventListener('focusout', off);
      var tg = host.querySelector('[data-redline-toggle]');
      if (tg) tg.addEventListener('click', function () { var p = tg.getAttribute('aria-pressed') === 'true'; tg.setAttribute('aria-pressed', !p); p ? off() : on(); });
    });
  }

  // ---------- 10. Title block: revision date + sheet number ----------
  function titleBlock() {
    var d = new Date(document.lastModified); if (isNaN(d)) d = new Date();
    var rev = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    document.querySelectorAll('[data-rev]').forEach(function (e) { e.textContent = rev; });
    var SHEETS = ['index.html', 'about.html', 'play.html', 'contact.html', 'realinsight-design-system.html', 'case-study.html', 'nda-case-study.html'];
    var file = location.pathname.split('/').pop() || 'index.html', i = SHEETS.indexOf(file);
    var no = document.body.getAttribute('data-sheet') || String(i < 0 ? 1 : i + 1).padStart(2, '0');
    document.querySelectorAll('[data-sheet-no]').forEach(function (e) { e.textContent = no; });
    document.querySelectorAll('[data-sheet-of]').forEach(function (e) { e.textContent = String(SHEETS.length).padStart(2, '0'); });
  }

  function init() { cardGuides(); cursorState(); fluidGrid(); redlines(); titleBlock(); sketchIn(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
