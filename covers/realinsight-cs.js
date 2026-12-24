/* RealInsight design system case study: token cascade, button matrix, theme slider, counters. */
(() => {
  // Token cascade: real RealInsight Light / Dark values per semantic token
  const TOK = {
    brand:   { light: '#1F8ACA', dark: '#44A5DE', name: 'Brand Blue' },
    text:    { light: '#2D3134', dark: '#F6F7F8', name: 'Neutral' },
    surface: { light: '#F9F9F9', dark: '#181A1D', name: 'Neutral' }
  };
  const cas = document.querySelector('[data-cascade]');
  const paint = (mode) => {
    if (!cas) return;
    cas.classList.toggle('is-dark', mode === 'dark');
    cas.querySelectorAll('[data-tok]').forEach(el => {
      const t = TOK[el.dataset.tok], hex = t[mode];
      el.style.background = hex;
      const lum = parseInt(hex.slice(1, 3), 16) * .3 + parseInt(hex.slice(3, 5), 16) * .59 + parseInt(hex.slice(5, 7), 16) * .11;
      el.style.color = lum > 150 ? '#16181a' : '#fff';
      el.textContent = hex;
    });
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  };
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => paint(b.dataset.mode)));
  paint('light');

  // Button matrix: 7 variants x 5 states at the chosen size (x2 icon styles = 280 in Figma)
  const VARS = ['Brand', 'Neutral', 'Tonal', 'Danger', 'Outline', 'Ghost', 'Link'];
  const STATES = ['Default', 'Hover', 'Loading', 'Disabled', 'Selected'];
  const mx = document.querySelector('[data-matrix]');
  const draw = (size) => {
    if (!mx) return;
    let h = '<span></span>' + STATES.map(s => `<span class="h">${s}</span>`).join('');
    VARS.forEach(v => {
      h += `<span class="h">${v}</span>`;
      STATES.forEach(s => {
        const cls = `ri-b ${size} ${v.toLowerCase()} ${s.toLowerCase()}`;
        const inner = s === 'Loading' ? '<span class="spin"></span>Saving' : 'Create';
        h += `<span class="${cls}">${inner}</span>`;
      });
    });
    mx.innerHTML = h;
    document.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === size)));
  };
  document.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => draw(b.dataset.size)));
  draw('sm');

  // Light / dark slider
  document.querySelectorAll('[data-slider]').forEach(s => {
    const r = s.querySelector('input');
    r.addEventListener('input', () => s.style.setProperty('--p', r.value + '%'));
  });

  // Counters tick up once when seen
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nums = document.querySelectorAll('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    nums.forEach(n => io.observe(n));
  }
})();

/* Round 2: live component playground and adoption grid */
(() => {
  const card = document.querySelector('.ri-card');
  if (card) {
    card.querySelectorAll('[data-ptheme]').forEach(b => b.addEventListener('click', () => {
      card.classList.toggle('is-dark', b.dataset.ptheme === 'dark');
      card.querySelectorAll('[data-ptheme]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }));
    const btn = card.querySelector('[data-create]'), alert = card.querySelector('.ri-alert');
    let busy = false;
    card.addEventListener('submit', e => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      btn.innerHTML = '<span class="spin"></span>Creating';
      alert.hidden = true;
      setTimeout(() => {
        const amt = card.querySelector('#ri-amt').value || '0.00';
        const terms = card.querySelector('#ri-terms').value;
        const send = card.querySelector('#ri-send').checked;
        alert.textContent = `Invoice for $${amt} created, ${terms}.` + (send ? ' Sent to borrower.' : ' Saved as draft.');
        alert.hidden = false;
        btn.textContent = 'Create invoice';
        busy = false;
      }, 1100);
    });
    card.addEventListener('reset', () => { alert.hidden = true; });
  }
  const ad = document.querySelector('[data-adopt]');
  if (ad) {
    const N = 100, NEW = 25;
    // seeded order so new cells cluster like real areas of the product moving over
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const key = [...Array(N).keys()].map(a => Math.floor(a / 20) * .15 + (a % 20) / 20 + r() * .6);
    const order = [...Array(N).keys()].sort((a, b) => key[a] - key[b]);
    ad.innerHTML = '<i></i>'.repeat(N);
    const cells = ad.children;
    const fill = () => order.slice(0, NEW).forEach((k, i) => setTimeout(() => cells[k].classList.add('new'), i * 40));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) order.slice(0, NEW).forEach(k => cells[k].classList.add('new'));
    else { const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { io2.disconnect(); fill(); } }, { threshold: .5 }); io2.observe(ad); }
  }
})();

/* Round 3: side nav follows the section you're reading */
(() => {
  const toc = document.querySelector('.ri-toc');
  if (!toc || !('IntersectionObserver' in window)) return;
  const links = [...toc.querySelectorAll('[data-toc]')], subs = [...toc.querySelectorAll('[data-toc-sub]')];
  const secs = links.map(a => document.getElementById(a.dataset.toc)).filter(Boolean);
  const subSecs = subs.map(a => document.getElementById(a.dataset.tocSub)).filter(Boolean);
  const pick = (els) => { let cur = els[0]; for (const el of els) if (el.getBoundingClientRect().top < innerHeight * .35) cur = el; return cur; };
  let raf = 0;
  const update = () => {
    raf = 0;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const cur = atEnd ? secs[secs.length - 1] : pick(secs);
    links.forEach(a => { const on = a.dataset.toc === cur.id; a.classList.toggle('is-on', on); a.parentElement.classList.toggle('is-open', on && !!a.parentElement.querySelector('.ri-toc-sub')); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    const inCur = subSecs.filter(el => cur.contains(el));
    const sc = inCur.length ? pick(inCur) : null;
    subs.forEach(a => a.classList.toggle('is-on', !!sc && a.dataset.tocSub === sc.id));
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  update();
})();

// Semantic color tabs
document.querySelectorAll('[data-ctabs]').forEach(box => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const show = t => tabs.forEach(x => {
    const on = x === t;
    x.setAttribute('aria-selected', on);
    x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      show(n); n.focus(); e.preventDefault();
    });
  });
});

// v2 hero animation: scale the fixed 768px stage to its column
(() => {
  const wraps = document.querySelectorAll('.hx-wrap');
  if (!wraps.length) return;
  const fit = () => wraps.forEach(w => w.style.setProperty('--hxs', w.clientWidth / 768));
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(wraps[0]); else addEventListener('resize', fit);
})();

// Brand map diagram: zoom the fixed-width drawing to fit; below 80% it scrolls sideways instead
(() => {
  const maps = document.querySelectorAll('.bm-fit');
  if (!maps.length) return;
  const fit = () => maps.forEach(m => {
    const p = m.parentElement, cs = getComputedStyle(p);
    const avail = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const r = avail / parseFloat(m.style.width);
    m.style.zoom = r > .98 ? 1 : Math.max(.8, r);
    p.classList.toggle('bm-scroll', r < .8);
  });
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(maps[0].parentElement); else addEventListener('resize', fit);
})();

// Brand map: hover (or tap) any swatch or name to keep its whole branch lit
// while the rest fades; the lit dotted lines flow from brand toward token.
(() => {
  document.querySelectorAll('[data-bm]').forEach(map => {
    const items = [...map.querySelectorAll('[data-tags]')];
    let pinned = null;
    const show = k => {
      map.classList.toggle('bm-focus', !!k);
      items.forEach(el => el.classList.toggle('bm-lit', !!k && el.dataset.tags.split(' ').includes(k)));
    };
    const keyOf = e => { const n = e.target.closest && e.target.closest('[data-k]'); return n && map.contains(n) ? n.dataset.k : null; };
    // gaps between items keep the current branch lit, so quick moves don't flash
    map.addEventListener('pointerover', e => { const k = keyOf(e); if (e.pointerType === 'mouse' && !pinned && k) show(k); });
    map.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pinned) show(null); });
    map.addEventListener('focusin', e => show(keyOf(e)));
    map.addEventListener('focusout', () => show(pinned));
    map.addEventListener('click', e => {
      if (e.pointerType === 'mouse') return;
      const k = keyOf(e); pinned = k && k !== pinned ? k : null; show(pinned);
    });
    document.addEventListener('click', e => { if (pinned && !map.contains(e.target)) { pinned = null; show(null); } });
  });
})();

// Side nav: one diamond that flows to the active section (stretches as it travels)
(() => {
  const ol = document.querySelector('.ri-toc ol');
  if (!ol) return;
  const mark = document.createElement('span');
  mark.className = 'ri-toc-mark'; mark.setAttribute('aria-hidden', 'true'); mark.innerHTML = '<b><i></i></b>';
  ol.appendChild(mark);
  let lastY = null, lastA = null;
  const subsAll = [...ol.querySelectorAll('.ri-toc-sub')];
  const setH = () => subsAll.forEach(s => s.style.setProperty('--h', s.scrollHeight + 'px'));
  setH(); window.addEventListener('resize', setH);
  const place = () => {
    const a = ol.querySelector(':scope > li > a.is-on');
    if (!a) { mark.classList.remove('on'); return; }
    // aim for where the link comes to rest once folding subsections above it have closed, so the diamond glides there in one move
    let y = a.offsetTop + a.offsetHeight / 2;
    let fold = 0;
    subsAll.forEach(s => { const li = s.parentElement; if (li !== a.parentElement && !li.classList.contains('is-open') && li.offsetTop < a.offsetTop) fold += s.offsetHeight; });
    y = Math.round(y - fold);
    if (y === lastY || (a === lastA && Math.abs(y - lastY) < 3)) return;
    const same = a === lastA; lastA = a;
    // same link, small layout shift (fold settling, resize): just follow, no new stretch and spin
    if (same) { mark.style.setProperty('--y', y + 'px'); lastY = y; return; }
    // moving while subsections fold: travel on the fold's timing so the diamond and the link arrive together
    // folding above: ride the fold. Opening its own subsections: land as the list finishes opening
    const opening = !!a.parentElement.querySelector('.ri-toc-sub');
    mark.classList.toggle('fold', fold > 1 && !opening); mark.classList.toggle('open', opening);
    if (lastY !== null) { mark.classList.remove('go'); mark.classList.toggle('up', y < lastY); void mark.offsetWidth; mark.classList.add('go'); }
    else { mark.style.transition = 'none'; requestAnimationFrame(() => { mark.style.transition = ''; }); }
    mark.style.setProperty('--y', y + 'px'); mark.classList.add('on'); lastY = y;
  };
  new MutationObserver(place).observe(ol, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(ol);
  place();
})();

// Side nav: branch lines grow from the section diamond to each subsection, one at a time as you reach it
(() => {
  const ol = document.querySelector('.ri-toc ol');
  if (!ol) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ri-toc-tree'); svg.setAttribute('aria-hidden', 'true');
  ol.appendChild(svg);
  let key = '', gone = 0, litT = 0, growT = 0, landAt = 0, lastOn = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const off = (el) => { let x = 0, y = 0; while (el && el !== ol) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x, y]; };
  let box = null;
  // branches are clipped to the subsection list as it folds open or closed, so lines and labels reveal together
  const clip = () => { if (!box) { svg.style.clipPath = ''; return; } const b = off(box)[1] + box.offsetHeight; svg.style.clipPath = `inset(0 0 ${Math.max(0, ol.offsetHeight - b)}px 0)`; };
  const draw = () => {
    clip();
    const a = ol.querySelector(':scope > li.is-open > a.is-on');
    const subs = a ? [...a.parentElement.querySelectorAll('.ri-toc-sub a')] : [];
    const on = subs.findIndex(s => s.classList.contains('is-on'));
    const k = a ? a.dataset.toc + ':' + on + ':' + ol.offsetHeight : '';
    if (k === key) return;
    const sameSection = key.split(':')[0] === (a ? a.dataset.toc : '');
    key = k;
    if (!a || !subs.length || !subs[0].offsetHeight) {
      clearTimeout(litT); clearTimeout(growT); lastOn = null; ol.querySelectorAll('.ri-toc-sub a.is-lit').forEach(s => s.classList.remove('is-lit'));
      // leaving the section: branches retract and fade while the subsections fold, then clear
      if (svg.childNodes.length && !svg.classList.contains('out')) {
        svg.classList.add('out'); svg.childNodes.forEach(p => { p.style.strokeDashoffset = p.style.strokeDasharray; });
        clearTimeout(gone); gone = setTimeout(() => { if (svg.classList.contains('out')) { svg.innerHTML = ''; svg.classList.remove('out'); box = null; clip(); } }, 500);
      }
      return;
    }
    if (!sameSection || svg.childNodes.length !== subs.length || svg.classList.contains('out')) {
      clearTimeout(gone); svg.classList.remove('out');
      svg.innerHTML = '';
      box = a.parentElement.querySelector('.ri-toc-sub'); clip();
      // measure where things come to rest: subsections above that are still folding away won't be there
      let fold = 0;
      for (let li = a.parentElement.previousElementSibling; li; li = li.previousElementSibling) { const b = li.querySelector('.ri-toc-sub'); if (b) fold += b.offsetHeight; }
      const x = 6, y0 = Math.round(off(a)[1] - fold + a.offsetHeight / 2) + 8, r = 12, k = .2;
      subs.forEach(s => {
        const [sx, sy] = off(s), y = Math.round(sy - fold + s.offsetHeight / 2), x2 = sx - 8;
        const p = document.createElementNS(NS, 'path');
        // squircle elbow: long, continuous-curvature bend (control points pulled toward the corner)
        p.setAttribute('d', `M${x},${y0} V${y - r} C${x},${y - r * k} ${x + r * k},${y} ${x + r},${y} H${x2}`);
        svg.appendChild(p);
        const len = p.getTotalLength();
        p.style.transition = 'none'; p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      });
      // arriving past the first subsection (scrolling back up from below): branches already reached are simply there, no replay
      // commit the hidden state before enabling the draw transition, so unreached branches never flash in fully drawn
      getComputedStyle(svg.lastChild).strokeDashoffset;
      svg.childNodes.forEach(p => { p.style.transition = ''; });
    }
    const fresh = !sameSection || lastOn === null;
    // entering the section: the diamond lands first (~.3s), then the list and its branches unfold together
    const grow = () => [...svg.childNodes].forEach((p, i) => { p.style.strokeDashoffset = i <= on ? 0 : p.style.strokeDasharray; });
    clearTimeout(growT);
    if (fresh) landAt = reduce.matches ? 0 : performance.now() + 300; // list unfolds once the diamond has landed
    const wait = Math.max(0, landAt - performance.now());
    if (wait) growT = setTimeout(grow, wait); else grow();
    // text follows the line: wait for the branch to finish drawing (down) or retracting (up) before the subsection darkens
    if (on !== lastOn || fresh) {
      clearTimeout(litT);
      const lit = () => subs.forEach((s, i) => s.classList.toggle('is-lit', i === on));
      lastOn = on;
      if (reduce.matches) lit(); else litT = setTimeout(lit, wait + 200); // .3s color fade ends with the .5s branch
    }
  };
  new MutationObserver(draw).observe(ol, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(ol);
  draw();
})();
