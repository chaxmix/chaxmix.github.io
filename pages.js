// Scroll from page to page. Home, Work, About and Sidequests behave like one tall
// stack: scrolling past the bottom of one opens the next at its top, and scrolling
// past the top opens the one before at its bottom. Works with a wheel, a trackpad,
// touch and the keyboard. wheel.js draws the turn from one page to the next.
// Loaded in the <head>, before the page first shows.
(function () {
  var ORDER = ['index.html', 'work.html', 'about.html', 'play.html']; // same order as the side nav
  var root = document.documentElement;
  var here = ORDER.indexOf(location.pathname.split('/').pop() || 'index.html');
  if (here < 0) return;
  root.classList.add('page-scroll');

  var PULL = 140;  // px to scroll past the edge with a mouse wheel
  var GLIDE = 70;  // the same with a trackpad, about one light swipe
  var SWIPE = 70;  // px to drag past the edge on a touch screen
  var PAUSE = 160; // ms without wheel events that ends one gesture
  var LAND = 500;  // ms after turning a page before another trackpad swipe counts

  // How we got here: 'down' or 'up' when the last page was scrolled past its edge
  var from = null, left = 0; // and when, in ms
  try { from = sessionStorage.getItem('page-scroll'); sessionStorage.removeItem('page-scroll'); } catch (e) {}
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.type !== 'navigate') from = null;
  if (from) { from = from.split(' '); left = +from[1] || 0; from = from[0]; }

  var leaving = false;
  function go(step) {
    var to = ORDER[here + step];
    if (!to || leaving) return;
    leaving = true;
    try { sessionStorage.setItem('page-scroll', (step > 0 ? 'down ' : 'up ') + Date.now()); } catch (e) {}
    location.href = to;
  }
  addEventListener('pageshow', function (e) { if (e.persisted) { leaving = false; pull = 0; } });

  // ---- Arriving ----
  function toBottom() { scrollTo({ top: root.scrollHeight, behavior: 'instant' }); }
  addEventListener('pagereveal', function () { if (from === 'up') toBottom(); }); // before wheel.js copies the page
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
  // A trackpad keeps sending momentum for a second or more after the fingers lift, so
  // waiting for a pause would ignore the next swipe. A swipe also counts as new when the
  // momentum stops short (fingers touched down), or when it had slowed and picks up again.
  var last = from ? performance.now() : -1e9, armed = 0, way = 0, pull = 0, settling = !!from, first = true;
  var speed = 0, peak = 0, low = 0, slowed = false; // px per ms
  addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    var size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
    var dir = e.deltaY > 0 ? 1 : -1, gap = Math.max(1, e.timeStamp - last), now = size / Math.max(gap, 8);
    // Browsers report trackpads as exactly 3 wheel units per px, and a mouse wheel in steps of 120
    var pad = !e.deltaMode && e.wheelDeltaY !== undefined && Math.abs(Math.abs(e.wheelDeltaY) - 3 * size) < 1;
    var fresh = gap > PAUSE;
    last = e.timeStamp;
    if (first && settling && e.timeStamp < 1500) fresh = false; // events pause while a page loads
    var landed = settling && Date.now() - left > LAND; // the swipe that turned the page is over by now, apart from momentum
    if (pad && !fresh && !first) {
      if (dir !== way || (gap > 60 && now < speed * .4)) fresh = true;
      else {
        speed += (now - speed) * .4;
        low = Math.min(low, speed);
        if (speed < peak * .4) slowed = true;
        if ((slowed || landed) && speed > low * 2 && speed > .2) fresh = true;
        else if (speed > peak) { peak = speed; if (!landed) low = speed; } // still speeding up: the same swipe
      }
      if (settling && !landed) fresh = false;
    }
    if (fresh || first) { speed = peak = low = Math.min(now, size / 16); slowed = false; }
    first = false; way = dir;
    if (leaving) { e.preventDefault(); return; }
    if (settling) {
      if (!fresh) { e.preventDefault(); return; }
      settling = false;
    }
    if (busy(e.target)) { armed = 0; return; }
    if (fresh) {
      var was = armed;
      armed = atEdge(dir) ? dir : 0;
      if (armed !== was || gap > 800) pull = 0; // slow notches of a mouse wheel still add up
    }
    if (armed !== dir) return;
    pull += size;
    if (pull >= (pad ? GLIDE : PULL)) go(dir);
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
