// Scroll from page to page. Home, Work, About and Sidequests behave like one tall
// stack: scrolling past the bottom of one opens the next at its top, and scrolling
// past the top opens the one before at its bottom. Works with a wheel, a trackpad,
// touch and the keyboard. Loaded in the <head>, before the page first shows.
(function () {
  var ORDER = ['index.html', 'work.html', 'about.html', 'play.html']; // same order as the side nav
  var root = document.documentElement;
  var here = ORDER.indexOf(location.pathname.split('/').pop() || 'index.html');
  if (here < 0) return;
  root.classList.add('page-scroll');

  var PULL = 140;  // px to scroll past the edge with a wheel or trackpad
  var SWIPE = 70;  // px to drag past the edge on a touch screen
  var PAUSE = 160; // ms without wheel events that ends one gesture

  // How we got here: 'down' or 'up' when the last page was scrolled past its edge
  var from = null;
  try { from = sessionStorage.getItem('page-scroll'); sessionStorage.removeItem('page-scroll'); } catch (e) {}
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.type !== 'navigate') from = null;

  var leaving = false;
  function go(step) {
    var to = ORDER[here + step];
    if (!to || leaving) return;
    leaving = true;
    try { sessionStorage.setItem('page-scroll', step > 0 ? 'down' : 'up'); } catch (e) {}
    location.href = to;
  }
  addEventListener('pageshow', function (e) { if (e.persisted) { leaving = false; pull = 0; } });

  // ---- Arriving ----
  function toBottom() { scrollTo({ top: root.scrollHeight, behavior: 'instant' }); }
  addEventListener('pagereveal', function (e) {
    if (!from) return;
    if (from === 'up') toBottom();
    if (e.viewTransition && e.viewTransition.types) {
      e.viewTransition.types.add('page-' + from);
      root.classList.add('page-slid'); // the slide replaces the usual float-in
    }
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (from === 'up') toBottom();
    // Have the neighbors ready, so the switch feels like scrolling
    [here + 1, here - 1].forEach(function (i) {
      if (!ORDER[i]) return;
      var l = document.createElement('link');
      l.rel = 'prefetch'; l.href = ORDER[i];
      document.head.appendChild(l);
    });
  });

  // ---- Edges ----
  function atEdge(dir) {
    return dir > 0 ? scrollY + innerHeight >= root.scrollHeight - 2 : scrollY <= 1;
  }
  // Leave scrolling alone inside anything that scrolls by itself, like the Ask panel
  function busy(el) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (/^(TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable) return true;
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
    }
    return false;
  }

  // ---- Wheel and trackpad ----
  // One gesture can only do one thing. It moves to the next page only if it began
  // at the edge, and whatever momentum is left when a new page opens is dropped.
  var last = from ? performance.now() : -1e9, armed = 0, pull = 0, settling = !!from, low = Infinity;
  addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    var now = performance.now(), gap = now - last, fresh = gap > PAUSE;
    var size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
    var dir = e.deltaY > 0 ? 1 : -1;
    last = now;
    if (leaving) { e.preventDefault(); return; }
    if (settling) {
      if (low === Infinity && now < 1500) fresh = false; // events pause while a page loads
      low = Math.min(low, size);
      if (!fresh && size < low * 2 + 20) { e.preventDefault(); return; }
      settling = false; // a pause, or a clear new push
    }
    if (busy(e.target)) { armed = 0; return; }
    if (fresh) {
      var was = armed;
      armed = atEdge(dir) ? dir : 0;
      if (armed !== was || gap > 800) pull = 0; // slow notches of a mouse wheel still add up
    }
    if (armed !== dir) return;
    pull += size;
    if (pull >= PULL) go(dir);
  }, { passive: false });

  // ---- Touch ----
  var y0 = null, x0 = 0, can = { up: false, down: false };
  addEventListener('touchstart', function (e) {
    if (e.touches.length > 1 || busy(e.target)) { y0 = null; return; }
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX;
    can = { up: atEdge(-1), down: atEdge(1) };
  }, { passive: true });
  addEventListener('touchend', function (e) {
    if (y0 === null) return;
    var t = e.changedTouches[0], dy = y0 - t.clientY, dx = x0 - t.clientX;
    y0 = null;
    if (Math.abs(dy) < SWIPE || Math.abs(dy) < Math.abs(dx) * 1.5) return;
    if (dy > 0 && can.down && atEdge(1)) go(1);
    if (dy < 0 && can.up && atEdge(-1)) go(-1);
  }, { passive: true });
  addEventListener('touchcancel', function () { y0 = null; }, { passive: true });

  // ---- Keyboard ----
  addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!dir || busy(e.target) || /^INPUT$/.test(e.target.tagName) || !atEdge(dir)) return;
    go(dir);
  });
})();
