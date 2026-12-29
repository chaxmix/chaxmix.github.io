// Light and dark. Every .mode-btn on the page flips it, and the choice is remembered between visits.
// The side nav's button is built in nav.js; Work has one below the case studies for screens without the side nav.
(function () {
  var root = document.documentElement, buttons = document.querySelectorAll('.mode-btn');
  if (!buttons.length) return;
  function sync() {
    var dark = root.getAttribute('data-theme') === 'dark';
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', dark); });
  }
  sync();
  var fading = 0;
  // The fade: every color token goes from its old value to its new one over .4s, one step per frame
  var TOKENS = 'bg surface fg fg-2 soft faint line accent-text accent-tint glass-1 glass-2 glass-border live-1 live-2 bubble logo-t tile2 track row tree'.split(' '), fadeFrame = 0;
  function colors() { var s = getComputedStyle(root); return TOKENS.map(function (t) { return s.getPropertyValue('--' + t).trim(); }); }
  function clear() { cancelAnimationFrame(fadeFrame); TOKENS.forEach(function (t) { root.style.removeProperty('--' + t); }); }
  function rgbs(v) { return (v.match(/rgba?\([^)]*\)/g) || []).map(function (x) { x = x.match(/[\d.]+/g).map(Number); return x.length < 4 ? x.concat(1) : x; }); }
  function ease(x) { // CSS 'ease', the pace of the other fades
    var t = x; for (var i = 0; i < 6; i++) t -= (.75 * t * (1 - t) * (1 - t) + .75 * t * t * (1 - t) + t * t * t - x) / (.75 * (1 - t) * (1 - t) + 2.25 * t * t);
    return .3 * t * (1 - t) * (1 - t) + 3 * t * t * (1 - t) + t * t * t;
  }
  function fade(from, to) {
    var start = 0, moves = TOKENS.map(function (t, i) { return { t: '--' + t, a: rgbs(from[i]), b: rgbs(to[i]) }; })
      .filter(function (m, i) { return from[i] !== to[i] && m.a.length && m.a.length === m.b.length; });
    function frame(now) {
      start = start || now; var n = Math.min(1, (now - start) / 400), e = ease(n);
      if (n === 1) return clear();
      moves.forEach(function (m) {
        root.style.setProperty(m.t, m.a.map(function (a, i) {
          var b = m.b[i], alpha = a[3] + (b[3] - a[3]) * e; // weighted by opacity, so see-through colors don't go muddy
          return 'rgba(' + [0, 1, 2].map(function (j) { return alpha ? Math.round((a[j] * a[3] * (1 - e) + b[j] * b[3] * e) / alpha) : b[j]; }) + ',' + alpha.toFixed(3) + ')';
        }).join(', '));
      });
      fadeFrame = requestAnimationFrame(frame);
    }
    frame(performance.now());
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var dark = root.getAttribute('data-theme') !== 'dark', from = colors();
      root.classList.add('mode-fade'); // see mode.css
      clearTimeout(fading); fading = setTimeout(function () { root.classList.remove('mode-fade'); }, 600);
      clear();
      if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) fade(from, colors());
      try { localStorage.setItem('color-mode', dark ? 'dark' : 'light'); } catch (e) {}
      sync();
    });
  });
})();
