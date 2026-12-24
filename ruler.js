// Page ruler: ticks down the right edge of long pages. A long tick marks where each section starts, a medium one
// each subsection, and the ticks swell around your position and the mouse. Click a stretch to jump to its section.
// Sections come from the contents list (.ri-toc), and both switch at the same scroll position. Styles: ruler.css.
(() => {
  const toc = document.querySelector('aside.ri-toc'), root = document.documentElement;
  if (!toc) return;
  const GAP = 9, TALLEST = 432;                  // px between ticks, and the full height
  const LONG = 24, MID = 15, SHORT = 10.5;       // tick lengths: section, subsection, in between
  const SWELL = 25, REACH = 2;                   // how much longer ticks get at your position, and over how many ticks
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const secs = [...toc.querySelectorAll('[data-toc]')].map(a => ({
    id: a.dataset.toc, name: a.textContent.trim(), el: document.getElementById(a.dataset.toc),
    subs: [...a.parentElement.querySelectorAll('[data-toc-sub]')].map(s => document.getElementById(s.dataset.tocSub)).filter(Boolean)
  })).filter(s => s.el);
  if (!secs.length) return;

  const nav = document.createElement('nav');
  nav.className = 'rul'; nav.setAttribute('aria-label', 'Page position');
  document.body.appendChild(nav);
  const add = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; nav.appendChild(e); return e; };
  const topOf = el => el.getBoundingClientRect().top + scrollY;
  const swell = (d, r) => Math.exp(-d * d / (2 * r * r));
  let n = 0, ticks = [], knots = [], cur = null, hover = null, raf = 0, last = 0;

  const build = () => {
    const docH = root.scrollHeight, max = Math.max(1, docH - innerHeight);
    n = Math.max(secs.length * 2, Math.floor(Math.min(TALLEST, innerHeight - 240) / GAP));
    nav.textContent = ''; nav.style.height = n * GAP + 'px'; hover = null; cur = null;

    // Which tick each section starts on: to scale with the page, at least two ticks apart
    const starts = [];
    secs.forEach((s, i) => starts.push(i ? Math.min(n - 2 * (secs.length - 1 - i), Math.max(starts[i - 1] + 2, Math.round(topOf(s.el) / docH * n))) : 0));
    const mids = new Set();
    secs.forEach((s, i) => { const end = i + 1 < secs.length ? starts[i + 1] : n; s.subs.forEach(el => mids.add(Math.min(end - 1, Math.max(starts[i] + 1, Math.round(topOf(el) / docH * n))))); });

    // Scroll position to tick: you reach a section's tick exactly when the contents list switches to it
    knots = [[0, 0]];
    secs.forEach((s, i) => { const y = topOf(s.el) - innerHeight * .35; if (i && y > knots[knots.length - 1][0] && y < max) knots.push([y, starts[i]]); });
    knots.push([max, n]);

    secs.forEach((s, i) => {
      const a = add('a'), end = i + 1 < secs.length ? starts[i + 1] : n + 1, label = add('span', 'name');
      a.href = '#' + s.id; a.setAttribute('aria-label', s.name);
      a.style.top = (starts[i] - .5) * GAP + 'px'; a.style.height = (end - starts[i]) * GAP + 'px';
      label.textContent = s.name; label.setAttribute('aria-hidden', 'true'); label.style.top = starts[i] * GAP + 'px';
      const show = on => () => label.classList.toggle('on', on);
      a.onmouseenter = a.onfocus = show(true); a.onmouseleave = a.onblur = show(false);
    });
    ticks = Array.from({ length: n + 1 }, (_, i) => {
      const sec = starts.includes(i), el = add('i', sec ? 'sec' : '');
      el.style.top = i * GAP + 'px';
      return { el, w: sec ? LONG : mids.has(i) ? MID : SHORT, base: sec ? '--tick-2' : '--tick', last: 0 };
    });
    wake();
  };

  const at = y => {
    let i = 0; while (i < knots.length - 2 && knots[i + 1][0] <= y) i++;
    const [a, b] = [knots[i], knots[i + 1]];
    return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (y - a[0]) / Math.max(1, b[0] - a[0])));
  };
  const frame = t => {
    raf = 0;
    const goal = at(scrollY), dt = Math.min(50, t - last || 16); last = t;
    cur = cur === null || reduce.matches ? goal : cur + (goal - cur) * (1 - Math.exp(-dt / 70)); // eases after the page, settles in about .3s
    if (Math.abs(goal - cur) < .02) cur = goal;
    ticks.forEach((t, i) => {
      const k = Math.max(swell(i - cur, REACH), hover === null ? 0 : .7 * swell(i - hover / GAP, REACH * .8)), w = Math.round((t.w + SWELL * k) * 4) / 4;
      if (w === t.last) return;
      t.el.style.width = w + 'px'; t.last = w;
      t.el.style.backgroundColor = k > .04 ? `color-mix(in srgb, var(--fg) ${Math.round(k * 85)}%, var(${t.base}))` : '';
    });
    if (cur !== goal) wake();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('scroll', wake, { passive: true });
  nav.addEventListener('pointermove', e => { hover = e.clientY - nav.getBoundingClientRect().top; wake(); });
  nav.addEventListener('pointerleave', () => { hover = null; wake(); });
  // Measure again when the window or the page changes size (images loading, tabs switching)
  let timer = 0, height = root.scrollHeight;
  const again = () => { clearTimeout(timer); timer = setTimeout(build, 150); };
  addEventListener('resize', again);
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (root.scrollHeight !== height) { height = root.scrollHeight; again(); } }).observe(document.body);
  build();
})();
