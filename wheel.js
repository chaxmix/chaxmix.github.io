// The turn between Home, Work, About and Sidequests. The four pages sit on one big wheel:
// the content bends around it as it turns and lies flat again when the next page arrives.
// When a scroll started it, the turn carries on from where the scroll left the page, at its speed.
// The side nav stays still. Loaded in the <head> after pages.js, before the page first shows.
//
// A browser can't bend a page, so the content is cut into thin slices and each slice sits at
// its own angle. The browser's page transition (Chrome, Edge, Safari 18.2+) carries the slices
// of the old page over to the new one. Other browsers just switch pages.
(function () {
  var ORDER = ['index.html', 'work.html', 'about.html', 'play.html']; // same order as pages.js and the side nav
  var CURVE = .5;   // how far the content bends: 0 is flat, 1 wraps around a wheel about as tall as the window
  var TIME = 1000;  // ms for one turn
  var EASE = 7.5;   // how eagerly it heads for the next page: higher is quicker
  var GAP = 40;     // px between two pages on the wheel

  var root = document.documentElement;
  var here = ORDER.indexOf(location.pathname.split('/').pop() || 'index.html');
  if (here < 0) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var slices = [];

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  // The content area: everything beside the side nav, or the whole window on a phone
  function area() {
    var x = parseFloat(getComputedStyle(document.body).paddingLeft) || 0;
    return { x: x, w: innerWidth - x, h: innerHeight };
  }

  // ---- Slices ----
  // Empty slices over the content area, each one named so the browser can move it by itself
  function cut(name) {
    var a = area(), n = Math.max(8, Math.min(24, Math.round(a.h / 52))), box = document.createElement('div');
    box.setAttribute('aria-hidden', 'true');
    box.inert = true;
    slices = [];
    for (var i = 0; i < n; i++) {
      var el = document.createElement('div'), y = Math.round(i * a.h / n) - 1, h = Math.round((i + 1) * a.h / n) + 1 - y;
      // A pixel over at both ends, so no gap opens between two slices. Whole pixels keep the text sharp
      el.style.cssText = 'position:fixed;overflow:hidden;contain:strict;pointer-events:none;view-transition-class:slice;' +
        'left:' + a.x + 'px;width:' + a.w + 'px;top:' + y + 'px;height:' + h + 'px;view-transition-name:' + name + i;
      box.appendChild(el);
      slices.push({ el: el, y: y, h: h, nodes: [] });
    }
    document.body.appendChild(box);
    return box;
  }

  // Put a copy of the page in every slice. Returns the original elements, in the same order as the copies
  function fill() {
    var main = document.querySelector('main'), b = main.getBoundingClientRect(), a = area();
    var from = [main].concat([].slice.call(main.querySelectorAll('*')));
    var moving = main.getAnimations({ subtree: true }).filter(function (m) { return m.animationName && !m.effect.pseudoElement; });
    slices.forEach(function (s) {
      var copy = main.cloneNode(true);
      copy.style.cssText += ';position:absolute;translate:none;margin:0;box-sizing:border-box;max-width:none;width:' + b.width + 'px;height:' + b.height +
        'px;left:' + (b.left - a.x) + 'px;top:' + (b.top - s.y) + 'px';
      s.el.replaceChildren(copy);
      s.nodes = [copy].concat([].slice.call(copy.querySelectorAll('*')));
      moving.forEach(function (m) { // looping animations carry on from where they are
        var node = s.nodes[from.indexOf(m.effect.target)];
        if (node) node.getAnimations().forEach(function (c) { if (c.animationName === m.animationName) c.currentTime = m.currentTime; });
      });
    });
    paint(from);
    return from;
  }

  // Copies of a canvas start out blank, so draw the original into them
  function paint(from) {
    from.forEach(function (el, i) {
      if (el.tagName !== 'CANVAS' || !el.width || !el.height) return;
      var b = el.getBoundingClientRect();
      slices.forEach(function (s) {
        if (b.bottom < s.y || b.top > s.y + s.h) return;
        var c = s.nodes[i], x = c && c.getContext('2d');
        if (!x) return;
        if (c.width !== el.width || c.height !== el.height) { c.width = el.width; c.height = el.height; }
        x.clearRect(0, 0, c.width, c.height);
        x.drawImage(el, 0, 0);
      });
    });
  }

  // Keep the copies of the new page alive while it turns: the falling letters, the clock, the cover.
  // Returns a function that stops it
  function mirror() {
    var from = fill(), on = true, stale = false;
    var watch = new MutationObserver(function (list) {
      if (list.some(function (m) { return m.type === 'childList'; })) { stale = true; return; }
      list.forEach(function (m) {
        var i = from.indexOf(m.target), v = m.target.getAttribute(m.attributeName);
        if (i < 1) return;
        slices.forEach(function (s) {
          if (!s.nodes[i]) return;
          if (v === null) s.nodes[i].removeAttribute(m.attributeName); else s.nodes[i].setAttribute(m.attributeName, v);
        });
      });
    });
    watch.observe(document.querySelector('main'), { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'transform', 'd'] });
    (function tick() {
      if (!on) return;
      if (stale) { stale = false; from = fill(); } else paint(from);
      requestAnimationFrame(tick);
    })();
    // Scripts have run by then, and may have drawn or moved things
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { stale = true; }, { once: true });
    return function () { on = false; watch.disconnect(); };
  }

  // ---- The turn ----
  // Where a slice goes: `y` is its place along the wheel, `rest` its place on the page, both from the middle
  function place(y, rest, bend, h) {
    var eye = h * .55, up = 'translateY(' + (-rest).toFixed(2) + 'px) perspective(' + eye + 'px) ';
    if (bend < .002) return { transform: 'translateY(' + (y - rest).toFixed(2) + 'px) perspective(' + eye + 'px) translate3d(0,0px,0px) rotateX(0rad)', opacity: 1 };
    var r = h * .91 / bend, a = y / r;
    return {
      transform: up + 'translate3d(0,' + (r * Math.sin(a)).toFixed(2) + 'px,' + (r * (Math.cos(a) - 1)).toFixed(2) + 'px) rotateX(' + (-a).toFixed(5) + 'rad)',
      opacity: Math.abs(a) < 1.45 ? 1 : 0 // gone around the back
    };
  }

  // dir is 1 for a page further down, -1 for one further up. `by` is how far the scroll had already
  // moved the old page, in px, and `speed` how fast, in px per ms. Resolves when the wheel stops
  function turn(dir, by, speed) {
    var h = area().h, n = slices.length, step = h + GAP, FRAMES = 48, bend = 0, out = [], into = [], i, f;
    var start = Math.min(.45, Math.max(0, by / step)), left = 1 - start, v = Math.min(EASE * left * .9, Math.max(0, speed * 1000 / step));
    for (i = 0; i < n; i++) { out.push([]); into.push([]); }
    for (f = 0; f <= FRAMES; f++) {
      // Like a spring that never swings past: no sudden push at the start, a long soft landing
      var t = f / FRAMES, s = t * TIME / 1000;
      var at = 1 - (left + (EASE * left - v) * s) * Math.exp(-EASE * s) * (1 - Math.pow(t, 6));
      // Bends as soon as the wheel leaves a page, relaxes a little after it reaches the next
      var away = Math.min(1, Math.min(at - start, 1 - at) / .3), want = away * away * (3 - 2 * away);
      bend = Math.max(want, bend * Math.exp(-(TIME / FRAMES) / 110)) * (1 - Math.pow(clamp((t - .85) / .15), 2));
      for (i = 0; i < n; i++) {
        var rest = slices[i].y + slices[i].h / 2 - h / 2;
        // The next page comes in from just out of sight, however far the old one had moved
        out[i].push(place(rest - dir * (at - start) * step, rest, bend * CURVE, h));
        into[i].push(place(rest + dir * (1 - at) / left * step, rest, bend * CURVE, h));
      }
    }
    var last;
    for (i = 0; i < n; i++) {
      move('old(page-out-' + i + ')', out[i]);
      last = move('new(page-in-' + i + ')', into[i]);
    }
    return last.finished;
  }
  function move(part, frames) {
    return root.animate(frames, { duration: TIME, fill: 'both', pseudoElement: '::view-transition-' + part });
  }

  // ---- Cursor ----
  // The drawn cursor (sketch.js) isn't there yet when the next page opens, so a stand-in follows the mouse
  function cursor(at) {
    var c = document.createElement('div');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:-24px;top:-24px;width:48px;height:48px;pointer-events:none;z-index:2147483647;view-transition-name:page-cursor';
    c.innerHTML = '<div class="sk-cur on" style="position:absolute;left:24px;top:24px"><i class="v"></i><i class="h"></i></div>';
    c.style.transform = at;
    document.body.appendChild(c);
    var done = false;
    addEventListener('pointermove', function follow(e) {
      if (done) { c.remove(); removeEventListener('pointermove', follow); return; }
      c.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    }, { passive: true });
    return function () { done = true; c.style.viewTransitionName = ''; }; // stays until the mouse moves and the real one takes over
  }

  // ---- Leaving ----
  addEventListener('pageswap', function (e) {
    var dot = document.querySelector('.sk-cur.on'), box = null, roll = window.pageRoll || { at: 0, speed: 0 };
    if (e.viewTransition && !still.matches) {
      root.classList.add('page-slid'); // copies must not float in again
      box = cut('page-out-');
      fill();
    }
    // The browser can hide where a visit came from, so leave a note for the next page
    try { sessionStorage.setItem('page-from', JSON.stringify({ page: here, time: Date.now(), by: roll.at, speed: roll.speed, cursor: dot ? dot.style.transform : '' })); } catch (x) {}
    addEventListener('pageshow', function () { // back button: the page returns as it was left
      if (box) box.remove();
    }, { once: true });
  });

  // ---- Arriving ----
  addEventListener('pagereveal', function (e) {
    var vt = e.viewTransition, note = null;
    try { note = JSON.parse(sessionStorage.getItem('page-from')); sessionStorage.removeItem('page-from'); } catch (x) {}
    if (!vt || !vt.types || still.matches || !note || note.page === here || Date.now() - note.time > 8000) return;
    vt.types.add('wheel');
    root.classList.add('page-slid'); // the wheel replaces the usual float-in
    var box = cut('page-in-'), stop = null, over = false, release = note.cursor ? cursor(note.cursor) : null;
    var dir = here > note.page ? 1 : -1;
    vt.ready.then(function () {
      // Start right away, so the page never stands still halfway. A page that's still loading is
      // copied into its slices as soon as its content is there, while they are still out of sight
      (function look() {
        var main = document.querySelector('main');
        if (over) return;
        if (!main || (document.readyState === 'loading' && !main.nextElementSibling)) { requestAnimationFrame(look); return; }
        if (window.pageRoll && pageRoll.up) scrollTo({ top: root.scrollHeight, behavior: 'instant' }); // you come in at the bottom
        stop = mirror();
      })();
      return turn(dir, dir * note.by || 0, dir * note.speed || 0);
    })
      .catch(function () {}) // skipped, for example when the window is resized
      .then(function () { vt.skipTransition(); });
    function clear() { over = true; if (stop) stop(); if (release) release(); box.remove(); }
    vt.finished.then(clear, clear);
  });
})();
