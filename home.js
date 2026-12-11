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
    mode.addEventListener('click', function () {
      var dark = root.getAttribute('data-theme') !== 'dark';
      if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
      sync();
    });
  }

  // ---- Dial clock, New York time ----
  // Inside out: hour tens (blank or 1), hours, a blank colon ring, minute tens, minutes, then AM/PM
  // in its own small cutout. Each dial carries one run of symbols, spaced so neighbours stay out of
  // the cutout, and only turns forward (back to 0 = a lap through its empty stretch).
  var clock = document.querySelector('.t-clock svg');
  if (clock) {
    var NS = 'http://www.w3.org/2000/svg', D = '0123456789'.split('');
    var dials = [
      { set: [' ', '1'], r: 11, edge: 19, fs: 15, clear: 16 },
      { set: D, r: 27.5, edge: 36, fs: 15, clear: 16 },
      { set: '012345'.split(''), r: 50.5, edge: 59, fs: 15, clear: 22 },
      { set: D, r: 67.5, edge: 76, fs: 15, clear: 22 },
      { set: ['AM', 'PM'], r: 88, fs: 6, clear: 14 }
    ];
    var host = clock.querySelector('.dials');
    dials.forEach(function (d) {
      d.step = Math.asin(Math.min(1, d.clear / d.r)) * 180 / Math.PI;
      d.lap = 0; d.k = -1;
      if (d.edge) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('class', 'edge'); c.setAttribute('cx', 100); c.setAttribute('cy', 100); c.setAttribute('r', d.edge);
        host.appendChild(c);
      }
      d.g = document.createElementNS(NS, 'g'); d.g.setAttribute('class', 'ring');
      d.set.forEach(function (ch, j) {
        var t = document.createElementNS(NS, 'text');
        t.setAttribute('x', 100 + d.r); t.setAttribute('y', 100); t.setAttribute('font-size', d.fs);
        t.setAttribute('transform', 'rotate(' + j * d.step + ' 100 100)');
        t.textContent = ch;
        d.g.appendChild(t);
      });
      host.appendChild(d.g);
    });
    var fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', hour12: false, timeZone: 'America/New_York' });
    var say = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
    var tick = function () {
      var now = new Date(), p = {};
      fmt.formatToParts(now).forEach(function (x) { p[x.type] = +x.value; });
      var H = p.hour % 24, h = H % 12 || 12, mm = ('0' + p.minute).slice(-2);
      var want = [h >= 10 ? '1' : ' ', String(h % 10), mm[0], mm[1], H < 12 ? 'AM' : 'PM'];
      dials.forEach(function (d, i) {
        var k = d.set.indexOf(want[i]);
        if (k === d.k) return;
        if (d.k >= 0 && k < d.k) d.lap++;
        d.k = k;
        d.g.style.transform = 'rotate(' + -(d.lap * 360 + k * d.step) + 'deg)';
      });
      clock.setAttribute('aria-label', 'New York time, ' + say.format(now));
    };
    tick();
    setInterval(tick, 1000);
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
