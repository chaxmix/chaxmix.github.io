// Side nav: marks the section in view, moves one diamond marker between sections,
// and grows branch lines to subsections. Same as the case study's side nav (see toc.css).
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
