// "Ask Tiffany" chat, on every page.
// On the main pages TCChat.open() slides the panel in from the right while the page moves
// over, and the star in the nav stays lit. On case studies and the design system page the
// panel grows out of the button in the corner instead, and shrinks back into it.
// Answers are placeholders until the bot is built (see portfolio notes).
(function () {
  if (window.TCChat) return;
  var root = document.documentElement;
  var SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 1.5C15.15 8.85 15.15 8.85 22.5 12C15.15 15.15 15.15 15.15 12 22.5C8.85 15.15 8.85 15.15 1.5 12C8.85 8.85 8.85 8.85 12 1.5Z"/></svg>';
  var ICON = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var SUGGEST = ['What does she work on?', 'How does she build design systems?', 'Is she open to new roles?'];
  var REPLY = 'Answers aren’t connected yet. Tiffany is still writing the notes this assistant will answer from, so for now the best way to ask is the contact page.';

  // ---- Corner button (replaces the old time and weather widget) ----
  var header = document.querySelector('.site-header');
  if (!header) return;
  var btn = header.querySelector('.chat-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chat-btn';
    var old = header.querySelector('.nav-widget');
    if (old) old.replaceWith(btn); else header.appendChild(btn);
  }
  btn.setAttribute('aria-label', 'Ask Tiffany');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'tc-chat');
  if (!btn.querySelector('.chat-orb')) btn.innerHTML = '<span class="chat-orb">' + SPARK + '</span><span class="chat-ready" aria-hidden="true"><i class="live"></i>Answer ready</span><span class="sn-ask" aria-hidden="true">Ask Tiffany</span>';

  // ---- Panel ----
  var panel = document.createElement('div');
  panel.id = 'tc-chat';
  panel.className = 'chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Ask Tiffany');
  panel.hidden = true;
  panel.innerHTML =
    '<div class="chat-inner">' +
      '<div class="chat-head"><span class="chat-orb sm">' + SPARK + '</span>' +
        '<div class="chat-title"><strong>Ask Tiffany</strong><span class="label">Answers from her own notes</span></div>' +
        '<button type="button" class="chat-icon" data-chat-reset aria-label="Start over">' + ICON('<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>') + '</button>' +
        '<button type="button" class="chat-icon" data-chat-close aria-label="Close">' + ICON('<path d="M6 6l12 12M18 6 6 18"/>') + '</button></div>' +
      '<div class="chat-log" aria-live="polite"></div>' +
      '<form class="chat-input" data-chat-form><label>Ask about Tiffany<input type="text" autocomplete="off" placeholder="Ask about Tiffany"></label>' +
        '<button type="submit" class="chat-send" aria-label="Send">' + ICON('<path d="M5 12h14M13 6l6 6-6 6"/>') + '</button></form>' +
    '</div><span class="chat-seed" aria-hidden="true"><span class="chat-orb">' + SPARK + '</span><b>Ask Tiffany</b></span>';
  document.body.appendChild(panel);
  var log = panel.querySelector('.chat-log');
  var input = panel.querySelector('input');

  var msgs = [];
  var typing = false;
  var state = 'closed';
  var readyTimer = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function render() {
    if (!msgs.length && !typing) {
      log.innerHTML = '<div class="chat-empty"><p>Hi, ask me anything about Tiffany’s work.</p>' +
        SUGGEST.map(function (q) { return '<button type="button" class="chat-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>';
      return;
    }
    log.innerHTML = msgs.map(function (m) {
      return '<div class="msg ' + m.who + '">' + (m.quote ? '<blockquote>' + esc(m.quote) + '</blockquote>' : '') + (m.text ? '<p>' + esc(m.text) + '</p>' : '') + '</div>';
    }).join('') + (typing ? '<div class="msg bot typing" aria-label="Typing"><i></i><i></i><i></i></div>' : '');
    log.scrollTop = log.scrollHeight;
  }

  function ask(q) {
    if (!q || (!q.text && !q.quote)) return;
    msgs.push({ who: 'user', text: q.text || (q.quote ? 'What does this mean?' : ''), quote: q.quote || '' });
    typing = true; render();
    setTimeout(function () {
      typing = false;
      msgs.push({ who: 'bot', text: REPLY });
      render();
      if (state !== 'open') {
        btn.classList.add('is-ready');
        clearTimeout(readyTimer);
        readyTimer = setTimeout(function () { btn.classList.remove('is-ready'); }, 6000);
      }
    }, 1400);
  }

  // On case studies the panel grows out of the button, so it needs the button's width (nav.css does the rest)
  function size() {
    panel.style.setProperty('--bw', btn.offsetWidth + 'px');
    panel.style.setProperty('--vw', root.getBoundingClientRect().width + 'px');
  }
  // While the panel moves, html.chat-moving puts the page and the side nav on the same curve
  var SLIDE = 600, slideTimer = 0;
  function slide(done) {
    root.classList.add('chat-moving');
    clearTimeout(slideTimer);
    slideTimer = setTimeout(function () { root.classList.remove('chat-moving'); done(); }, SLIDE + 40);
  }

  // The text rewraps while the page moves over, so hold the paragraph you're reading where it is
  var letGo = null;
  function holdPlace() {
    if (letGo) letGo();
    if (scrollY < 8) return;
    var spot = null, x = 0, page = document.querySelector('main');
    for (var y = innerHeight * .3; y < innerHeight * .8 && !spot; y += 40) {
      for (x = .3; x < .6 && !spot; x += .1) {
        var el = document.elementFromPoint(innerWidth * x, y);
        if (el && page && el !== page && page.contains(el) && el.offsetHeight < innerHeight) spot = el;
      }
    }
    if (!spot) return;
    var top = spot.getBoundingClientRect().top, end = performance.now() + SLIDE + 100, on = true;
    function stop() { on = false; ['wheel', 'touchmove', 'keydown'].forEach(function (n) { removeEventListener(n, stop); }); }
    letGo = stop;
    // A moment later, so the Escape that closed the panel doesn't count
    setTimeout(function () { if (on) ['wheel', 'touchmove', 'keydown'].forEach(function (n) { addEventListener(n, stop, { passive: true }); }); }, 0);
    (function hold() {
      if (!on) return;
      var off = spot.getBoundingClientRect().top - top;
      if (Math.abs(off) >= 1) scrollTo({ top: scrollY + off, behavior: 'instant' });
      if (performance.now() < end) requestAnimationFrame(hold); else stop();
    })();
  }

  function open(seed) {
    clearTimeout(readyTimer);
    btn.classList.remove('is-ready');
    hideChip();
    if (state === 'open') { if (seed) ask(seed); return; }
    state = 'open';
    render();
    size();
    panel.hidden = false;
    panel.getBoundingClientRect(); // start from the closed position
    slide(function () {
      if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    });
    panel.classList.add('is-open');
    holdPlace();
    root.classList.add('chat-open');
    dispatchEvent(new Event('chat-open')); // nav.js makes room
    btn.setAttribute('aria-expanded', 'true');
    if (seed) ask(seed);
  }
  function close(byMouse) {
    if (state !== 'open') return;
    btn.classList.toggle('by-mouse', byMouse === true);
    state = 'closing';
    size();
    slide(function () {
      var a = document.activeElement, back = !a || a === document.body || panel.contains(a);
      state = 'closed'; panel.hidden = true;
      if (back) btn.focus({ preventScroll: true });
    });
    panel.classList.remove('is-open');
    holdPlace();
    root.classList.remove('chat-open');
    dispatchEvent(new Event('chat-close'));
    btn.setAttribute('aria-expanded', 'false');
    btn.focus({ preventScroll: true });
  }

  btn.addEventListener('blur', function () { btn.classList.remove('by-mouse'); });
  btn.addEventListener('click', function () { state === 'open' ? close() : open(); });
  panel.addEventListener('click', function (e) {
    if (e.target.closest('[data-chat-close]')) return close(e.detail > 0);
    if (e.target.closest('[data-chat-reset]')) { msgs = []; typing = false; render(); return; }
    var chip = e.target.closest('.chat-chip');
    if (chip) ask({ text: chip.getAttribute('data-q') });
  });
  panel.querySelector('[data-chat-form]').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = input.value.trim();
    if (!t) return;
    input.value = '';
    ask({ text: t });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state === 'open') close(); });

  // ---- Highlight any text to ask about it ----
  var chipEl = document.createElement('button');
  chipEl.type = 'button';
  chipEl.className = 'ask-chip';
  chipEl.hidden = true;
  chipEl.innerHTML = '<span class="chat-orb xs">' + SPARK + '</span>Ask Tiffany';
  document.body.appendChild(chipEl);
  var chipQuote = '';
  function hideChip() { chipEl.hidden = true; chipQuote = ''; }
  chipEl.addEventListener('mousedown', function (e) { e.preventDefault(); });
  chipEl.addEventListener('click', function () {
    var q = chipQuote;
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    open({ quote: q });
  });
  function skip(node) {
    var el = node && (node.nodeType === 1 ? node : node.parentElement);
    return !el || !!el.closest('.chat-panel, .chat-btn, .ask-chip, input, textarea, [contenteditable], .site-header');
  }
  document.addEventListener('mouseup', function (e) {
    if (e.target.closest && e.target.closest('.ask-chip')) return;
    setTimeout(function () {
      var sel = window.getSelection();
      var text = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, ' ').trim() : '';
      if (text.length < 2 || skip(sel.anchorNode) || skip(sel.focusNode)) return hideChip();
      var rect = sel.getRangeAt(0).getBoundingClientRect();
      chipQuote = text.length > 280 ? text.slice(0, 277) + '…' : text;
      chipEl.hidden = false;
      var w = chipEl.offsetWidth;
      var left = Math.min(Math.max(12, rect.left + rect.width / 2 - w / 2), window.innerWidth - w - 12);
      var top = rect.top - 48 < 72 ? rect.bottom + 10 : rect.top - 48;
      chipEl.style.left = left + 'px';
      chipEl.style.top = top + 'px';
    }, 0);
  });
  document.addEventListener('mousedown', function (e) { if (!e.target.closest('.ask-chip')) hideChip(); });
  window.addEventListener('scroll', hideChip, { passive: true });

  window.TCChat = { open: open, close: close, suggestions: SUGGEST };
})();
