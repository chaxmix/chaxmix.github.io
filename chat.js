// "Ask Tiffany" chat, on every page.
// One origin for the motion: the sparkle button in the top right corner of the
// nav. Every way in (the button, the highlight-to-ask chip, the home page's
// Ask tile) calls TCChat.open(), and the panel grows straight out of the
// button's rect into a right side panel. Closing shrinks it back into the button.
// Answers are placeholders until the bot is built (see portfolio notes).
(function () {
  if (window.TCChat) return;
  var root = document.documentElement;
  var SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="#fff"><path fill-rule="evenodd" d="M16.95 16.95L16.61 17.03L16.14 16.94L15.69 16.81L15.29 16.70L14.93 16.60L14.61 16.52L14.32 16.45L14.05 16.40L13.80 16.35L13.57 16.31L13.35 16.28L13.14 16.25L12.94 16.23L12.74 16.22L12.55 16.20L12.37 16.20L12.18 16.19L12 16.19L11.82 16.19L11.63 16.20L11.45 16.20L11.26 16.22L11.06 16.23L10.86 16.25L10.65 16.28L10.43 16.31L10.20 16.35L9.95 16.40L9.68 16.45L9.39 16.52L9.07 16.60L8.71 16.70L8.31 16.81L7.86 16.94L7.39 17.03L7.05 16.95L6.97 16.61L7.06 16.14L7.19 15.69L7.30 15.29L7.40 14.93L7.48 14.61L7.55 14.32L7.60 14.05L7.65 13.80L7.69 13.57L7.72 13.35L7.75 13.14L7.77 12.94L7.78 12.74L7.80 12.55L7.80 12.37L7.81 12.18L7.81 12L7.81 11.82L7.80 11.63L7.80 11.45L7.78 11.26L7.77 11.06L7.75 10.86L7.72 10.65L7.69 10.43L7.65 10.20L7.60 9.95L7.55 9.68L7.48 9.39L7.40 9.07L7.30 8.71L7.19 8.31L7.06 7.86L6.97 7.39L7.05 7.05L7.39 6.97L7.86 7.06L8.31 7.19L8.71 7.30L9.07 7.40L9.39 7.48L9.68 7.55L9.95 7.60L10.20 7.65L10.43 7.69L10.65 7.72L10.86 7.75L11.06 7.77L11.26 7.78L11.45 7.80L11.63 7.80L11.82 7.81L12 7.81L12.18 7.81L12.37 7.80L12.55 7.80L12.74 7.78L12.94 7.77L13.14 7.75L13.35 7.72L13.57 7.69L13.80 7.65L14.05 7.60L14.32 7.55L14.61 7.48L14.93 7.40L15.29 7.30L15.69 7.19L16.14 7.06L16.61 6.97L16.95 7.05L17.03 7.39L16.94 7.86L16.81 8.31L16.70 8.71L16.60 9.07L16.52 9.39L16.45 9.68L16.40 9.95L16.35 10.20L16.31 10.43L16.28 10.65L16.25 10.86L16.23 11.06L16.22 11.26L16.20 11.45L16.20 11.63L16.19 11.82L16.19 12L16.19 12.18L16.20 12.37L16.20 12.55L16.22 12.74L16.23 12.94L16.25 13.14L16.28 13.35L16.31 13.57L16.35 13.80L16.40 14.05L16.45 14.32L16.52 14.61L16.60 14.93L16.70 15.29L16.81 15.69L16.94 16.14L17.03 16.61ZM14.50 12L14.49 13.11L14.47 13.46L14.42 13.70L14.36 13.89L14.28 14.05L14.18 14.18L14.05 14.28L13.89 14.36L13.70 14.42L13.46 14.47L13.11 14.49L12 14.50L10.89 14.49L10.54 14.47L10.30 14.42L10.11 14.36L9.95 14.28L9.82 14.18L9.72 14.05L9.64 13.89L9.58 13.70L9.53 13.46L9.51 13.11L9.50 12L9.51 10.89L9.53 10.54L9.58 10.30L9.64 10.11L9.72 9.95L9.82 9.82L9.95 9.72L10.11 9.64L10.30 9.58L10.54 9.53L10.89 9.51L12 9.50L13.11 9.51L13.46 9.53L13.70 9.58L13.89 9.64L14.05 9.72L14.18 9.82L14.28 9.95L14.36 10.11L14.42 10.30L14.47 10.54L14.49 10.89ZM13.14 3.70L13.31 4.53L13.37 4.87L13.41 5.13L13.42 5.34L13.41 5.52L13.38 5.68L13.34 5.81L13.29 5.93L13.21 6.03L13.12 6.12L13.01 6.19L12.89 6.25L12.74 6.29L12.57 6.32L12.36 6.34L12 6.35L11.64 6.34L11.43 6.32L11.26 6.29L11.11 6.25L10.99 6.19L10.88 6.12L10.79 6.03L10.71 5.93L10.66 5.81L10.62 5.68L10.59 5.52L10.58 5.34L10.59 5.13L10.63 4.87L10.69 4.53L10.86 3.70L11.04 2.87L11.12 2.53L11.19 2.27L11.25 2.06L11.31 1.88L11.37 1.72L11.42 1.59L11.48 1.47L11.53 1.37L11.58 1.28L11.63 1.21L11.69 1.15L11.74 1.11L11.81 1.08L11.88 1.06L12 1.05L12.12 1.06L12.19 1.08L12.26 1.11L12.31 1.15L12.37 1.21L12.42 1.28L12.47 1.37L12.52 1.47L12.58 1.59L12.63 1.72L12.69 1.88L12.75 2.06L12.81 2.27L12.88 2.53L12.96 2.87ZM20.30 13.14L19.47 13.31L19.13 13.37L18.87 13.41L18.66 13.42L18.48 13.41L18.32 13.38L18.19 13.34L18.07 13.29L17.97 13.21L17.88 13.12L17.81 13.01L17.75 12.89L17.71 12.74L17.68 12.57L17.66 12.36L17.65 12L17.66 11.64L17.68 11.43L17.71 11.26L17.75 11.11L17.81 10.99L17.88 10.88L17.97 10.79L18.07 10.71L18.19 10.66L18.32 10.62L18.48 10.59L18.66 10.58L18.87 10.59L19.13 10.63L19.47 10.69L20.30 10.86L21.13 11.04L21.47 11.12L21.73 11.19L21.94 11.25L22.12 11.31L22.28 11.37L22.41 11.42L22.53 11.48L22.63 11.53L22.72 11.58L22.79 11.63L22.85 11.69L22.89 11.74L22.92 11.81L22.94 11.88L22.95 12L22.94 12.12L22.92 12.19L22.89 12.26L22.85 12.31L22.79 12.37L22.72 12.42L22.63 12.47L22.53 12.52L22.41 12.58L22.28 12.63L22.12 12.69L21.94 12.75L21.73 12.81L21.47 12.88L21.13 12.96ZM10.86 20.30L10.69 19.47L10.63 19.13L10.59 18.87L10.58 18.66L10.59 18.48L10.62 18.32L10.66 18.19L10.71 18.07L10.79 17.97L10.88 17.88L10.99 17.81L11.11 17.75L11.26 17.71L11.43 17.68L11.64 17.66L12 17.65L12.36 17.66L12.57 17.68L12.74 17.71L12.89 17.75L13.01 17.81L13.12 17.88L13.21 17.97L13.29 18.07L13.34 18.19L13.38 18.32L13.41 18.48L13.42 18.66L13.41 18.87L13.37 19.13L13.31 19.47L13.14 20.30L12.96 21.13L12.88 21.47L12.81 21.73L12.75 21.94L12.69 22.12L12.63 22.28L12.58 22.41L12.52 22.53L12.47 22.63L12.42 22.72L12.37 22.79L12.31 22.85L12.26 22.89L12.19 22.92L12.12 22.94L12 22.95L11.88 22.94L11.81 22.92L11.74 22.89L11.69 22.85L11.63 22.79L11.58 22.72L11.53 22.63L11.48 22.53L11.42 22.41L11.37 22.28L11.31 22.12L11.25 21.94L11.19 21.73L11.12 21.47L11.04 21.13ZM3.70 10.86L4.53 10.69L4.87 10.63L5.13 10.59L5.34 10.58L5.52 10.59L5.68 10.62L5.81 10.66L5.93 10.71L6.03 10.79L6.12 10.88L6.19 10.99L6.25 11.11L6.29 11.26L6.32 11.43L6.34 11.64L6.35 12L6.34 12.36L6.32 12.57L6.29 12.74L6.25 12.89L6.19 13.01L6.12 13.12L6.03 13.21L5.93 13.29L5.81 13.34L5.68 13.38L5.52 13.41L5.34 13.42L5.13 13.41L4.87 13.37L4.53 13.31L3.70 13.14L2.87 12.96L2.53 12.88L2.27 12.81L2.06 12.75L1.88 12.69L1.72 12.63L1.59 12.58L1.47 12.52L1.37 12.47L1.28 12.42L1.21 12.37L1.15 12.31L1.11 12.26L1.08 12.19L1.06 12.12L1.05 12L1.06 11.88L1.08 11.81L1.11 11.74L1.15 11.69L1.21 11.63L1.28 11.58L1.37 11.53L1.47 11.48L1.59 11.42L1.72 11.37L1.88 11.31L2.06 11.25L2.27 11.19L2.53 11.12L2.87 11.04Z"/></svg>';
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
