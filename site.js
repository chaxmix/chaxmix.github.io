// Small helpers for the portfolio. No libraries needed.

// Nav background: a progressive blur that fades in once the page scrolls, so
// the nav stays readable over covers.
(function () {
  var root = document.documentElement;
  var fill = document.createElement('div');
  fill.className = 'nav-fill'; fill.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(fill, document.body.firstChild);
  function onScroll() { root.classList.toggle('is-scrolled', window.scrollY > 4); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

// Compact nav: once you scroll, the tab labels collapse into icons and the
// pill shrinks to fit, with a little bounce. Hovering the pill opens it again.
(function () {
  var root = document.documentElement;
  var pill = document.querySelector('.site-header .nav-pill');
  if (!pill) return;
  var ICONS = {
    'index.html': '<rect x="4" y="4.5" width="16" height="11.5" rx="2"/><path d="M2 19.5h20"/>',
    'about.html': '<circle cx="12" cy="12" r="8.5"/><path d="M8.8 14.2c.8 1.1 1.9 1.7 3.2 1.7s2.4-.6 3.2-1.7"/><path d="M9.3 9.8h.01M14.7 9.8h.01" stroke-width="2.4"/>',
    'play.html': '<path d="M19.5 4.5c-3.5 1.2-7.4 4.6-9.6 7.6l2 2c3-2.2 6.4-6.1 7.6-9.6z"/><path d="M9.9 12.1c-2.2-.1-3.7 1.3-3.9 3.4-.1 1.4-.8 2.4-2 3 2.7 1.3 6.4.7 7.8-1.4.8-1.2.5-2.6-.6-3.6"/>'
  };
  pill.querySelectorAll('a').forEach(function (a) {
    var key = (a.getAttribute('href') || '').split('/').pop();
    var label = a.textContent.trim();
    a.innerHTML = '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[key] || '') + '</svg><span class="nav-label">' + label + '</span>';
  });
  // Remember each tab's full width so CSS can animate between it and the icon.
  function measure() {
    pill.querySelectorAll('a').forEach(function (a) {
      var label = a.querySelector('.nav-label');
      a.style.setProperty('--wide', Math.ceil(label.scrollWidth + 36) + 'px');
    });
  }
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  window.addEventListener('resize', measure); // the pill is hidden, and can't be measured, while the side nav shows
  root.setAttribute('data-navcompact', '');
  function onScroll() { root.classList.toggle('nav-compact', window.scrollY > 48); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

// 0. Nav bubble: one white pill behind the current tab. It is its own element
//    (view-transition-name: nav-bubble), so when you move between pages,
//    browsers with cross-document view transitions slide it from the old tab
//    to the new one. Without that support the page just switches as normal.
(function () {
  var pill = document.querySelector('.site-header .nav-pill');
  if (!pill) return;
  var bubble = document.createElement('span');
  bubble.className = 'nav-bubble';
  bubble.setAttribute('aria-hidden', 'true');
  function place() {
    var cur = pill.querySelector('a[aria-current="page"]');
    if (!cur) { bubble.style.display = 'none'; return; }
    var host = cur.parentNode;
    if (bubble.parentNode !== host) host.insertBefore(bubble, host.firstChild);
    bubble.style.display = '';
    bubble.style.left = cur.offsetLeft + 'px';
    bubble.style.top = cur.offsetTop + 'px';
    bubble.style.width = cur.offsetWidth + 'px';
    bubble.style.height = cur.offsetHeight + 'px';
  }
  place();
  pill.classList.add('has-bubble');
  window.placeNavBubble = place;
  window.addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  // Follow the pill while it changes size (the compact nav animates its width).
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(pill);
})();

// 2. Clock in the nav, in the visitor's own time zone.
(function () {
  var els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  function tick() {
    var now = new Date();
    var text = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    els.forEach(function (el) { el.textContent = text; el.setAttribute('datetime', now.toISOString()); });
  }
  tick();
  setInterval(tick, 1000 * 15);
})();

// 3. Cards fade up as they scroll into view.
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

// 4. Footer year.
document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

// 5. Contact form. There's no backend yet, so this only confirms on the page.
var form = document.querySelector('[data-contact-form]');
if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelector('[data-form-status]').textContent = 'Thanks! This form isn’t connected yet, so nothing was sent.';
  });
}

// 6. Pause looping animations while they're off screen, so covers and the
//    case study hero don't keep using CPU/GPU when nobody can see them.
//    (The WebGL shader and the 3D cover already pause themselves.)
(function () {
  var loops = document.querySelectorAll('.cover, .cs-cover, .hero-object, .hx-wrap, [data-loop]');
  if (!loops.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('is-offscreen', !e.isIntersecting); });
  }, { rootMargin: '100px 0px' });
  loops.forEach(function (el) { el.classList.add('is-offscreen'); io.observe(el); });
})();

// 7. "Ask Tiffany" chat on every page. Loaded from here so pages built by the
//    private build scripts pick it up without their own tags.
(function () {
  var base = (document.querySelector('script[src*="site.js"]').getAttribute('src') || '').replace(/site\.js.*$/, '');
  var V = '202612231640';
  if (!document.querySelector('link[href*="chat.css"]')) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'chat.css?v=' + V; document.head.appendChild(l);
  }
  if (!window.TCChat && !document.querySelector('script[src*="chat.js"]')) {
    var s = document.createElement('script'); s.src = base + 'chat.js?v=' + V; document.body.appendChild(s);
  }
})();

// 7b. Case studies packed by tools/lock.mjs before the breadcrumb existed still
//     carry the old header once unlocked. Give them the logo and breadcrumb too.
(function () {
  var root = document.documentElement, pill = document.querySelector('.site-header .nav-pill');
  if (root.dataset.nav || !pill || !/\/work\//.test(location.pathname)) return;
  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '../nav.css?v=202612231720';
  document.head.appendChild(css);
  var crumb = document.createElement('nav');
  crumb.className = 'cs-crumb';
  crumb.setAttribute('aria-label', 'Breadcrumb');
  crumb.innerHTML = '<ol><li><a href="../index.html#work">Work</a></li><li aria-current="page">Internal tools</li></ol>';
  pill.replaceWith(crumb);
  document.querySelector('.site-header .logo').setAttribute('href', '../index.html');
  root.dataset.nav = 'crumb';
  var mode; try { mode = localStorage.getItem('color-mode'); } catch (e) {}
  if (mode !== 'light') root.dataset.theme = 'dark';
})();

// 8. The Work tab and the logo. Work lands on the work grid below the home
//    dashboard (#work); the logo goes to the very top of home.
(function () {
  var work = document.querySelector('.site-header .nav-pill a[href$="index.html"]');
  if (!work) return;
  work.addEventListener('click', function (e) {
    var grid = document.getElementById('work');
    if (grid && document.body.classList.contains('home')) {
      e.preventDefault();
      grid.scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', '#work');
    } else {
      e.preventDefault();
      location.href = work.getAttribute('href') + '#work';
    }
  });
  var logo = document.querySelector('.site-header .logo');
  if (logo && document.body.classList.contains('home')) logo.addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, '', location.pathname);
  });
})();

// 9. Home always opens at the top. Browsers restore the old scroll position on
//    reload (and a reload after the Work tab keeps #work in the address), which
//    made the dashboard land part way down. Back/forward still restores, and
//    the Work tab from another page still lands on the work grid.
(function () {
  if (!document.body.classList.contains('home')) return;
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var type = nav ? nav.type : 'navigate';
  if (type === 'back_forward') return;
  if (type === 'navigate' && location.hash === '#work') return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  addEventListener('load', function () { window.scrollTo(0, 0); });
  addEventListener('pagehide', function () { if ('scrollRestoration' in history) history.scrollRestoration = 'auto'; });
})();
