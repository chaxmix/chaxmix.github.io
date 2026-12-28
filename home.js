// Home dashboard widgets: mode switch, New York clock and weather, Ask tile.
(function () {
  var root = document.documentElement;

  // ---- Mode switch (home only for now; remembered between visits) ----
  var mode = document.querySelector('.t-mode');
  if (mode) {
    var knob = mode.querySelector('.knob');
    var measure = function () { mode.style.setProperty('--kx', (mode.clientWidth - knob.offsetWidth - 2 * knob.offsetLeft) + 'px'); };
    measure();
    window.addEventListener('resize', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(mode);
    var sync = function () { mode.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); };
    sync();
    var fading = 0;
    // The fade: every color token goes from its old value to its new one over .4s, one step per frame
    var TOKENS = 'bg surface fg fg-2 soft faint line accent-text accent-tint glass-1 glass-2 glass-border live-1 live-2 bubble logo-t tile2 track row tree pit-1 pit-2 pit-3 pit-accents'.split(' '), fadeFrame = 0;
    function colors() { var s = getComputedStyle(root); return TOKENS.map(function (t) { return s.getPropertyValue('--' + t).trim(); }); }
    function clear() { cancelAnimationFrame(fadeFrame); TOKENS.forEach(function (t) { root.style.removeProperty('--' + t); }); }
    function rgbs(v) { return (v.match(/rgba?\([^)]*\)/g) || []).map(function (x) { x = x.match(/[\d.]+/g).map(Number); return x.length < 4 ? x.concat(1) : x; }); }
    function ease(x) { // CSS 'ease', so the pills and solids, which fade in CSS, keep the same pace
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
    mode.addEventListener('click', function () {
      var dark = root.getAttribute('data-theme') !== 'dark';
      var from = colors();
      root.classList.add('mode-fade'); // see the top of home.css
      clearTimeout(fading); fading = setTimeout(function () { root.classList.remove('mode-fade'); }, 600);
      clear();
      if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) fade(from, colors());
      try { localStorage.setItem('color-mode', dark ? 'dark' : 'light'); } catch (e) {}
      sync();
    });
  }


  // ---- Clock flip on mode switch ----
  // The clock is a coin: light face on the front, dark face on the back. Switching modes flips it a half turn
  // while its layers spread apart, then they settle flat again.
  var ck = document.querySelector('.t-clock .ck');
  if (ck) {
    var isDark = function () { return root.getAttribute('data-theme') === 'dark'; };
    ck.classList.toggle('dark', isDark());
    requestAnimationFrame(function () { requestAnimationFrame(function () { ck.classList.add('anim'); }); });
    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    var spread = null;
    new MutationObserver(function () {
      if (ck.classList.contains('dark') === isDark()) return;
      ck.classList.toggle('dark', isDark());
      if (still.matches || !ck.animate) return;
      if (spread) spread.cancel();
      // the turn uses the toggle's soft-close ease, so it is edge-on early: spread fastest there
      spread = ck.animate([{ '--gap': '0cqmin' }, { '--gap': '6cqmin', offset: .14, easing: 'ease-in-out' }, { '--gap': '0cqmin', easing: 'ease-out' }], { duration: 900 });
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  // ---- Title card: opens About ----
  // The About link in its corner does the work; a click anywhere else on the card presses it too.
  // The card itself can't be a link, since it holds the RealInsight one.
  var intro = document.querySelector('.t-intro'), about = intro && intro.querySelector('.to-about');
  if (about) intro.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.target.closest('a') || String(getSelection())) return;
    about.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey }));
  });

  // ---- Wedge clock, New York time ----
  // Each hand pours a wedge of colour from 12 behind it (hours widest, then minutes, then seconds).
  // On the next lap it wipes the colour away instead, so a wedge never pops back to empty.
  var clock = document.querySelector('.t-clock .ck');
  if (clock) {
    var parts = { h: { r: 86 }, m: { r: 66 }, s: { r: 42 } };
    Object.keys(parts).forEach(function (k) {
      parts[k].hand = clock.querySelectorAll('.hand-' + k);
      parts[k].wedge = clock.querySelectorAll('.w-' + k);
      parts[k].cut = document.querySelector('#cut-' + k + ' path');
      parts[k].lap = 0; parts[k].to = null;
    });
    var pt = function (r, a) { var t = a * Math.PI / 180; return (100 + r * Math.sin(t)).toFixed(2) + ' ' + (100 - r * Math.cos(t)).toFixed(2); };
    // The wedges share an edge at 12, where every layer below would show through as a thin seam. So under a smaller
    // wedge the edge steps 1 unit aside: back if both wedges are on the same side of 12, across if they face each other.
    var order = ['h', 'm', 's'];
    var edge = function (k) {
      var o = parts[k], pts = '', from = 100;
      order.slice(order.indexOf(k) + 1).reverse().forEach(function (n) {
        var u = parts[n]; if ((u.wipe ? 360 - u.a : u.a) < 1.5) return; // too thin to hide anything
        var x = 100 + (u.wipe ? -1 : 1), top = 100 - u.r + .5;
        pts += (pts ? ' ' : '') + x + ' ' + from + ' ' + x + ' ' + top; from = top;
      });
      return (pts ? pts + ' 100 ' + from + ' ' : '') + '100 ' + (100 - o.r);
    };
    var flip = function (pts) { var n = pts.split(' '), out = []; while (n.length) out.push(n.splice(-2).join(' ')); return out.join(' '); };
    var wedge = function (k) {
      var o = parts[k], r = o.r, s = o.wipe ? 360 - o.a : o.a, A = ' A' + r + ' ' + r + ' 0 ';
      if (s <= 0.01) return 'M100 100';
      if (s >= 359.99) return 'M100 ' + (100 - r) + A + '1 1 99.99 ' + (100 - r) + ' Z';
      A += (s > 180 ? 1 : 0) + ' 1 ';
      return o.wipe ? 'M100 100 L' + pt(r, o.a) + A + '100 ' + (100 - r) + ' L' + flip(edge(k)) + ' Z' : 'M100 100 L' + edge(k) + A + pt(r, o.a) + ' Z';
    };
    var fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false, timeZone: 'America/New_York' });
    var say = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
    // The hand and its wedge are drawn from the same angle in the same frame, so they move as one piece.
    var EASE = 350, calm = window.matchMedia('(prefers-reduced-motion: reduce)'), start = 0, raf = 0;
    var step = function (now) {
      var t = Math.min(1, Math.max(0, (now - start) / EASE)), e = 1 - Math.pow(1 - t, 4);
      Object.keys(parts).forEach(function (k) {
        var o = parts[k]; o.at = o.from + (o.to - o.from) * e;
        o.a = o.at % 360; o.wipe = Math.floor(o.at / 360) % 2 !== 0;
        o.hand.forEach(function (el) { el.style.transform = 'rotate(' + o.at + 'deg)'; });
        o.wedge.forEach(function (el) { el.style.setProperty('--a', o.a + 'deg'); el.classList.toggle('wipe', o.wipe); }); // the gradient follows the hand
      });
      order.forEach(function (k) { parts[k].cut.setAttribute('d', wedge(k)); });
      raf = t < 1 && !calm.matches ? requestAnimationFrame(step) : 0;
    };
    var tick = function () {
      var now = new Date(), p = {};
      fmt.formatToParts(now).forEach(function (x) { p[x.type] = +x.value; });
      var H = p.hour % 24, M = p.minute, S = p.second;
      var ang = { h: (H % 12) * 30 + M * 0.5, m: M * 6 + S * 0.1, s: S * 6 };
      Object.keys(parts).forEach(function (k) {
        var o = parts[k], a = ang[k];
        // hands only ever turn forward: add a lap when the angle wraps past 12
        if (o.to !== null && a + o.lap * 360 < o.to - 1) o.lap++;
        o.from = o.at; o.to = a + o.lap * 360;
        if (o.from === undefined || calm.matches) o.from = o.to;
      });
      start = performance.now();
      if (!raf) step(start);
      clock.setAttribute('aria-label', 'New York time, ' + say.format(now));
    };
    // tick on the second itself, so the clock never drifts or skips one
    (function next() { tick(); setTimeout(next, 1010 - Date.now() % 1000); })();
  }

  // ---- Weather in New York (Open-Meteo: free, no key, no cookies; cached 30 min) ----
  var wx = document.querySelector('.t-weather');
  if (wx) {
    var ICONS = {
      sun: '<g class="spin" stroke="#F2A33A" stroke-width="3" stroke-linecap="round"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g><circle cx="32" cy="32" r="12" fill="#F2A33A"/>',
      moon: '<path d="M44 40A18 18 0 0 1 24 16a18 18 0 1 0 20 24z" fill="#9AA0AE"/>',
      cloud: '<path d="M20 46h24a10 10 0 0 0 1.4-19.9A13 13 0 0 0 20.2 24 11 11 0 0 0 20 46z" fill="#C9CEDA"/>',
      rain: '<path d="M20 38h24a9 9 0 0 0 1.3-17.9A12 12 0 0 0 20.2 18 10 10 0 0 0 20 38z" fill="#C9CEDA"/><path d="M24 44l-3 8M33 44l-3 8M42 44l-3 8" stroke="#3B82C4" stroke-width="3" stroke-linecap="round"/>',
      snow: '<path d="M20 38h24a9 9 0 0 0 1.3-17.9A12 12 0 0 0 20.2 18 10 10 0 0 0 20 38z" fill="#C9CEDA"/><g fill="#9AA0AE"><circle cx="23" cy="47" r="2.5"/><circle cx="32" cy="52" r="2.5"/><circle cx="41" cy="47" r="2.5"/></g>'
    };
    var pick = function (code, day) {
      if (code <= 1) return day ? 'sun' : 'moon';
      if (code <= 48) return 'cloud';
      if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
      return 'rain';
    };
    var show = function (w) {
      wx.querySelector('.temp').textContent = Math.round(w.temp) + '°';
      wx.querySelector('.wx').innerHTML = ICONS[pick(w.code, w.day)];
      wx.setAttribute('aria-label', 'Weather in New York, ' + Math.round(w.temp) + ' degrees Fahrenheit');
    };
    var KEY = 'homeWeather:nyc';
    var c = null;
    try { c = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (c) show(c);
    if (!c || Date.now() - c.at > 30 * 60 * 1000) {
      fetch('https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit&timezone=America%2FNew_York')
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (d) {
          var w = { temp: d.current.temperature_2m, code: d.current.weather_code, day: d.current.is_day === 1, at: Date.now() };
          try { sessionStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {}
          show(w);
        }).catch(function () {});
    }
  }

  // ---- Ask tile: rotating example question; sending opens the side panel ----
  var ask = document.querySelector('.t-ask form');
  if (ask) {
    var input = ask.querySelector('input');
    var qs = ['What does she work on?', 'How does she build design systems?', 'Is she open to new roles?'];
    var i = 0;
    input.placeholder = qs[0];
    setInterval(function () { i = (i + 1) % qs.length; input.placeholder = qs[i]; }, 3500);
    ask.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = input.value.trim() || input.placeholder;
      input.value = '';
      if (window.TCChat) window.TCChat.open({ text: t });
    });
  }
})();
