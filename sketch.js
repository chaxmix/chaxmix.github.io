// Drafting-sketch layer: pencil construction lines that appear on hover, on
// page load and in diagrams. Never drawn over work at rest. No libraries.
//   3. Cursor: squircle / smaller squircle on links / I on text, morphing between them.
//      A card with data-cursor="View about" shows those words beside the cursor
//   4. (page transition removed; styles.css float-in is used)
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

  // 1. Card hover guides: removed (her call).

  // 3. Crosshair cursor: decide from what is really under the pointer.
  //    link or button -> square, a text glyph -> I, anything else -> +.
  //    Text counts only where its letters are, not the empty part of a line.
  function cursorState() {
    if (!fine) return;
    var KEEP = 'input[type="range"], .ri-slider'; // controls with their own cursor (before/after slider)
    var LINK = 'a[href], button, .bm [data-k], .bm .bm-area, .nav-pill, .t-intro, [role="tab"], [role="button"], label, select, summary', FIELD = 'input, textarea, [contenteditable]';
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
      if (t && t.closest(KEEP)) st = 'keep';
      else if (t && t.closest(LINK)) st = 'link';
      else if (t && t.closest(FIELD)) st = 'text';
      else if (t && getComputedStyle(t).userSelect !== 'none' && onGlyph(px, py)) st = 'text';
      if (st !== cur) { cur = st; root.setAttribute('data-cur', st); }
      tag(t);
    }
    // The label beside the cursor. A link inside the card, like @RealInsight, goes somewhere else, so it hides there
    var label = document.createElement('span'), wide = 0;
    label.className = 'sk-tag';
    function tag(t) {
      var card = t && t.closest('[data-cursor]'), link = t && t.closest('a[href], button');
      if (card && link && link !== card && !link.hasAttribute('data-cursor-same') && card.contains(link)) card = null;
      if (card) {
        var words = card.getAttribute('data-cursor');
        if (label.textContent !== words) { label.textContent = words; wide = label.offsetWidth; }
        label.classList.toggle('left', px + wide + 24 > document.documentElement.clientWidth);
        label.classList.toggle('up', py + 48 > innerHeight);
      }
      label.classList.toggle('show', !!card);
    }
    function queue() { if (!raf) raf = requestAnimationFrame(decide); }
    // Drawn cursor: one element whose two pieces morph between the squircle,
    // the smaller link squircle and the I (CSS in sketch.css), since native
    // cursor images can't animate.
    var dot = document.createElement('div');
    dot.className = 'sk-cur'; dot.setAttribute('aria-hidden', 'true');
    dot.innerHTML = '<i class="v"></i><i class="h"></i>';
    dot.appendChild(label);
    document.body.appendChild(dot); root.classList.add('sk-dom');
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY; queue();
      dot.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
      if (!dot.classList.contains('on')) dot.classList.add('on');
    }, { passive: true });
    document.addEventListener('mouseleave', function () { dot.classList.remove('on'); });
    // A new page only hears about the mouse once it moves, so the last page leaves a note of where it was
    addEventListener('pagehide', function () {
      try { if (dot.classList.contains('on')) sessionStorage.setItem('cursor-at', [px, py, Date.now()].join()); } catch (e) {}
    });
    try {
      var at = (sessionStorage.getItem('cursor-at') || '').split(',');
      sessionStorage.removeItem('cursor-at');
      if (Date.now() - at[2] < 5000) {
        px = +at[0]; py = +at[1]; queue();
        dot.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
        dot.classList.add('on');
      }
    } catch (e) {}
    addEventListener('blur', function () { dot.classList.remove('on'); });
    addEventListener('scroll', function () { if (cur) queue(); }, { passive: true });
  }

  // 4. Page transition: removed (her call). The site's own float-in in styles.css runs on load.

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
    var SHEETS = ['index.html', 'work.html', 'about.html', 'play.html', 'contact.html', 'realinsight-design-system.html', 'case-study-2.html', 'case-study-3.html', 'case-study-4.html', 'nda-case-study.html'];
    var file = location.pathname.split('/').pop() || 'index.html', i = SHEETS.indexOf(file);
    var no = document.body.getAttribute('data-sheet') || String(i < 0 ? 1 : i + 1).padStart(2, '0');
    document.querySelectorAll('[data-sheet-no]').forEach(function (e) { e.textContent = no; });
    document.querySelectorAll('[data-sheet-of]').forEach(function (e) { e.textContent = String(SHEETS.length).padStart(2, '0'); });
  }

  function init() { cursorState(); redlines(); titleBlock(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
