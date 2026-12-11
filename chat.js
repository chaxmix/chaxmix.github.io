// "Ask Tiffany" chat, on every page.
// One origin for the motion: the sparkle button in the top right corner of the
// nav. Every way in (the button, the highlight-to-ask chip, the home page's
// Ask tile) calls TCChat.open(), and the panel grows straight out of the
// button's rect into a right side panel. Closing shrinks it back into the button.
// Answers are placeholders until the bot is built (see portfolio notes).
(function () {
  if (window.TCChat) return;
  var root = document.documentElement;
  var SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="M16.95 16.95L16.61 17.03L16.14 16.94L15.69 16.81L15.29 16.70L14.93 16.60L14.61 16.52L14.32 16.45L14.05 16.40L13.80 16.35L13.57 16.31L13.35 16.28L13.14 16.25L12.94 16.23L12.74 16.22L12.55 16.20L12.37 16.20L12.18 16.19L12 16.19L11.82 16.19L11.63 16.20L11.45 16.20L11.26 16.22L11.06 16.23L10.86 16.25L10.65 16.28L10.43 16.31L10.20 16.35L9.95 16.40L9.68 16.45L9.39 16.52L9.07 16.60L8.71 16.70L8.31 16.81L7.86 16.94L7.39 17.03L7.05 16.95L6.97 16.61L7.06 16.14L7.19 15.69L7.30 15.29L7.40 14.93L7.48 14.61L7.55 14.32L7.60 14.05L7.65 13.80L7.69 13.57L7.72 13.35L7.75 13.14L7.77 12.94L7.78 12.74L7.80 12.55L7.80 12.37L7.81 12.18L7.81 12L7.81 11.82L7.80 11.63L7.80 11.45L7.78 11.26L7.77 11.06L7.75 10.86L7.72 10.65L7.69 10.43L7.65 10.20L7.60 9.95L7.55 9.68L7.48 9.39L7.40 9.07L7.30 8.71L7.19 8.31L7.06 7.86L6.97 7.39L7.05 7.05L7.39 6.97L7.86 7.06L8.31 7.19L8.71 7.30L9.07 7.40L9.39 7.48L9.68 7.55L9.95 7.60L10.20 7.65L10.43 7.69L10.65 7.72L10.86 7.75L11.06 7.77L11.26 7.78L11.45 7.80L11.63 7.80L11.82 7.81L12 7.81L12.18 7.81L12.37 7.80L12.55 7.80L12.74 7.78L12.94 7.77L13.14 7.75L13.35 7.72L13.57 7.69L13.80 7.65L14.05 7.60L14.32 7.55L14.61 7.48L14.93 7.40L15.29 7.30L15.69 7.19L16.14 7.06L16.61 6.97L16.95 7.05L17.03 7.39L16.94 7.86L16.81 8.31L16.70 8.71L16.60 9.07L16.52 9.39L16.45 9.68L16.40 9.95L16.35 10.20L16.31 10.43L16.28 10.65L16.25 10.86L16.23 11.06L16.22 11.26L16.20 11.45L16.20 11.63L16.19 11.82L16.19 12L16.19 12.18L16.20 12.37L16.20 12.55L16.22 12.74L16.23 12.94L16.25 13.14L16.28 13.35L16.31 13.57L16.35 13.80L16.40 14.05L16.45 14.32L16.52 14.61L16.60 14.93L16.70 15.29L16.81 15.69L16.94 16.14L17.03 16.61ZM14.50 12L14.49 13.11L14.47 13.46L14.42 13.70L14.36 13.89L14.28 14.05L14.18 14.18L14.05 14.28L13.89 14.36L13.70 14.42L13.46 14.47L13.11 14.49L12 14.50L10.89 14.49L10.54 14.47L10.30 14.42L10.11 14.36L9.95 14.28L9.82 14.18L9.72 14.05L9.64 13.89L9.58 13.70L9.53 13.46L9.51 13.11L9.50 12L9.51 10.89L9.53 10.54L9.58 10.30L9.64 10.11L9.72 9.95L9.82 9.82L9.95 9.72L10.11 9.64L10.30 9.58L10.54 9.53L10.89 9.51L12 9.50L13.11 9.51L13.46 9.53L13.70 9.58L13.89 9.64L14.05 9.72L14.18 9.82L14.28 9.95L14.36 10.11L14.42 10.30L14.47 10.54L14.49 10.89ZM12.95 3.70L12.95 4.53L12.94 4.87L12.92 5.13L12.90 5.34L12.87 5.52L12.84 5.68L12.80 5.81L12.75 5.93L12.70 6.03L12.64 6.12L12.58 6.19L12.50 6.25L12.42 6.29L12.32 6.32L12.20 6.34L12 6.35L11.80 6.34L11.68 6.32L11.58 6.29L11.50 6.25L11.42 6.19L11.36 6.12L11.30 6.03L11.25 5.93L11.20 5.81L11.16 5.68L11.13 5.52L11.10 5.34L11.08 5.13L11.06 4.87L11.05 4.53L11.05 3.70L11.05 2.87L11.06 2.53L11.08 2.27L11.10 2.06L11.13 1.88L11.16 1.72L11.20 1.59L11.25 1.47L11.30 1.37L11.36 1.28L11.42 1.21L11.50 1.15L11.58 1.11L11.68 1.08L11.80 1.06L12 1.05L12.20 1.06L12.32 1.08L12.42 1.11L12.50 1.15L12.58 1.21L12.64 1.28L12.70 1.37L12.75 1.47L12.80 1.59L12.84 1.72L12.87 1.88L12.90 2.06L12.92 2.27L12.94 2.53L12.95 2.87ZM20.30 12.95L19.47 12.95L19.13 12.94L18.87 12.92L18.66 12.90L18.48 12.87L18.32 12.84L18.19 12.80L18.07 12.75L17.97 12.70L17.88 12.64L17.81 12.58L17.75 12.50L17.71 12.42L17.68 12.32L17.66 12.20L17.65 12L17.66 11.80L17.68 11.68L17.71 11.58L17.75 11.50L17.81 11.42L17.88 11.36L17.97 11.30L18.07 11.25L18.19 11.20L18.32 11.16L18.48 11.13L18.66 11.10L18.87 11.08L19.13 11.06L19.47 11.05L20.30 11.05L21.13 11.05L21.47 11.06L21.73 11.08L21.94 11.10L22.12 11.13L22.28 11.16L22.41 11.20L22.53 11.25L22.63 11.30L22.72 11.36L22.79 11.42L22.85 11.50L22.89 11.58L22.92 11.68L22.94 11.80L22.95 12L22.94 12.20L22.92 12.32L22.89 12.42L22.85 12.50L22.79 12.58L22.72 12.64L22.63 12.70L22.53 12.75L22.41 12.80L22.28 12.84L22.12 12.87L21.94 12.90L21.73 12.92L21.47 12.94L21.13 12.95ZM11.05 20.30L11.05 19.47L11.06 19.13L11.08 18.87L11.10 18.66L11.13 18.48L11.16 18.32L11.20 18.19L11.25 18.07L11.30 17.97L11.36 17.88L11.42 17.81L11.50 17.75L11.58 17.71L11.68 17.68L11.80 17.66L12 17.65L12.20 17.66L12.32 17.68L12.42 17.71L12.50 17.75L12.58 17.81L12.64 17.88L12.70 17.97L12.75 18.07L12.80 18.19L12.84 18.32L12.87 18.48L12.90 18.66L12.92 18.87L12.94 19.13L12.95 19.47L12.95 20.30L12.95 21.13L12.94 21.47L12.92 21.73L12.90 21.94L12.87 22.12L12.84 22.28L12.80 22.41L12.75 22.53L12.70 22.63L12.64 22.72L12.58 22.79L12.50 22.85L12.42 22.89L12.32 22.92L12.20 22.94L12 22.95L11.80 22.94L11.68 22.92L11.58 22.89L11.50 22.85L11.42 22.79L11.36 22.72L11.30 22.63L11.25 22.53L11.20 22.41L11.16 22.28L11.13 22.12L11.10 21.94L11.08 21.73L11.06 21.47L11.05 21.13ZM3.70 11.05L4.53 11.05L4.87 11.06L5.13 11.08L5.34 11.10L5.52 11.13L5.68 11.16L5.81 11.20L5.93 11.25L6.03 11.30L6.12 11.36L6.19 11.42L6.25 11.50L6.29 11.58L6.32 11.68L6.34 11.80L6.35 12L6.34 12.20L6.32 12.32L6.29 12.42L6.25 12.50L6.19 12.58L6.12 12.64L6.03 12.70L5.93 12.75L5.81 12.80L5.68 12.84L5.52 12.87L5.34 12.90L5.13 12.92L4.87 12.94L4.53 12.95L3.70 12.95L2.87 12.95L2.53 12.94L2.27 12.92L2.06 12.90L1.88 12.87L1.72 12.84L1.59 12.80L1.47 12.75L1.37 12.70L1.28 12.64L1.21 12.58L1.15 12.50L1.11 12.42L1.08 12.32L1.06 12.20L1.05 12L1.06 11.80L1.08 11.68L1.11 11.58L1.15 11.50L1.21 11.42L1.28 11.36L1.37 11.30L1.47 11.25L1.59 11.20L1.72 11.16L1.88 11.13L2.06 11.10L2.27 11.08L2.53 11.06L2.87 11.05Z"/></svg>';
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
  btn.innerHTML = '<span class="chat-orb">' + SPARK + '</span><span class="chat-ready" aria-hidden="true"><i class="live"></i>Answer ready</span>';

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
      '<form class="chat-input" data-chat-form><label class="sr">Ask about Tiffany<input type="text" autocomplete="off" placeholder="Ask about Tiffany"></label>' +
        '<button type="submit" class="chat-send" aria-label="Send">' + ICON('<path d="M5 12h14M13 6l6 6-6 6"/>') + '</button></form>' +
    '</div>';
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

  // Geometry: the panel's box animates from the button's rect to the side panel.
  function fromButton() {
    var r = btn.getBoundingClientRect();
    panel.style.top = r.top + 'px';
    panel.style.right = (window.innerWidth - r.right) + 'px';
    panel.style.width = r.width + 'px';
    panel.style.height = r.height + 'px';
    panel.style.borderRadius = (r.height / 2) + 'px';
  }
  function toPanel() {
    panel.style.top = ''; panel.style.right = ''; panel.style.width = ''; panel.style.height = ''; panel.style.borderRadius = '';
  }

  function open(seed) {
    clearTimeout(readyTimer);
    btn.classList.remove('is-ready');
    hideChip();
    if (state === 'open') { if (seed) ask(seed); return; }
    state = 'open';
    render();
    panel.hidden = false;
    panel.classList.add('is-moving');
    panel.classList.remove('is-open');
    fromButton();
    panel.getBoundingClientRect();
    panel.classList.add('is-open');
    toPanel();
    root.classList.add('chat-open');
    btn.setAttribute('aria-expanded', 'true');
    setTimeout(function () {
      panel.classList.remove('is-moving');
      if (seed) ask(seed);
      if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    }, 420);
  }
  function close() {
    if (state !== 'open') return;
    state = 'closing';
    panel.classList.add('is-moving');
    fromButton();
    panel.classList.remove('is-open');
    root.classList.remove('chat-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(function () {
      if (state !== 'closing') return;
      state = 'closed';
      panel.hidden = true;
      panel.classList.remove('is-moving');
      toPanel();
    }, 480);
    btn.focus({ preventScroll: true });
  }

  btn.addEventListener('click', function () { state === 'open' ? close() : open(); });
  panel.addEventListener('click', function (e) {
    if (e.target.closest('[data-chat-close]')) return close();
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
