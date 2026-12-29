// Side nav for the main pages (html[data-nav="side"]). Styles in nav.css, desktop only.
// Loaded in the <head> and called right after the header, so the page never shows
// without its nav, and moving between pages looks like the nav never left.
var LOGO_JS = document.currentScript.src.replace(/nav\.js.*/, 'logo.js?v=202612252000');
// The logo's hover loads after everything else
addEventListener('load', function () { document.head.appendChild(document.createElement('script')).src = LOGO_JS; });
window.pageHeader = function () {
  var root = document.documentElement;
  var head = document.querySelector('.site-header');
  if (!head) return;

  // The Ask button gets its icon and label right away. chat.js adds the rest later
  var ask = head.querySelector('.chat-btn');
  if (ask && !ask.firstChild) ask.innerHTML = '<span class="chat-orb">' + '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 1.5C15.15 8.85 15.15 8.85 22.5 12C15.15 15.15 15.15 15.15 12 22.5C8.85 15.15 8.85 15.15 1.5 12C8.85 8.85 8.85 8.85 12 1.5Z"/></svg>' + '</span><span class="chat-ready" aria-hidden="true"><i class="live"></i>Answer ready</span><span class="sn-ask" aria-hidden="true">Ask Tiffany</span>';

  if (root.dataset.nav !== 'side') return;

  // Name and role beside the logo. The link's label already says the name to screen readers
  var me = document.createElement('span');
  me.className = 'sn-me';
  me.setAttribute('aria-hidden', 'true');
  me.innerHTML = 'Tiffany Chang<span>Product Designer</span>';
  head.querySelector('.logo').appendChild(me);

  // A short bio under the name. It folds away with the nav (nav.css)
  var bio = document.createElement('div');
  bio.className = 'sn-bio';
  bio.innerHTML = '<div><p>I turn complex workflows into experiences that just make sense.</p><p>Currently <a class="link-hover" data-text="@RealInsight" href="https://www.realinsight.com/" target="_blank" rel="noopener">@RealInsight</a></p></div>';
  head.querySelector('.logo').after(bio);

  // Two-tone icons: a pale base shape with one solid detail
  var I={work:'<path opacity=".4" d="M8.2 7V6.2A3.2 3.2 0 0 1 11.4 3h1.2a3.2 3.2 0 0 1 3.2 3.2V7h1.7A3.5 3.5 0 0 1 21 10.5V13H3v-2.5A3.5 3.5 0 0 1 6.5 7zm1.9 0h3.8v-.8a1.3 1.3 0 0 0-1.3-1.3h-1.2a1.3 1.3 0 0 0-1.3 1.3z"/><path d="M3 14.5h6.8v.4a2.2 2.2 0 0 0 4.4 0v-.4H21v2.5a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 17z"/>',
    about:'<circle opacity=".4" cx="12" cy="12" r="9.5"/><g fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="2" d="M8.2 14.2c.9 1.3 2.2 2 3.8 2s2.9-.7 3.8-2"/><path stroke-width="2.6" d="M9 9.5h.01M15 9.5h.01"/></g>',
    side:'<path opacity=".4" d="M6 4h12.3c1.3 0 2 1.5 1.2 2.5L17.3 9.3l2.2 2.8c.8 1 .1 2.5-1.2 2.5H6z"/><path d="M4 4a1.2 1.2 0 0 1 2.4 0v16.8a1.2 1.2 0 0 1-2.4 0z"/>'};
  var PAGES = [['work', 'Work', 'index.html'], ['about', 'About', 'about.html'], ['side', 'Playground', 'play.html']];
  // Short names, in the order of the cards on the home page. Add true as a third value for password protected work
  var WORK = [
    ['RealInsight system', 'work/realinsight-design-system.html'],
    ['Case study 2', 'work/case-study-2.html'],
    ['Case study 3', 'work/case-study-3.html'],
    ['Case study 4', 'work/case-study-4.html']
  ];
  var LOCK = '<svg class="lock" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" role="img" aria-label="Password protected"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function arrow(size, d) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var nav = document.createElement('nav');
  nav.className = 'sn';
  nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = '<ul>' + PAGES.map(function (p) {
    var isWork = p[0] === 'work';
    return '<li class="sn-' + p[0] + '"><div class="sn-row"><a href="' + p[2] + '" data-tip="' + p[1] + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + I[p[0]] + '</svg><span class="sn-name">' + p[1] + '</span></a>' +
      (isWork ? '<button type="button" class="sn-chev" aria-controls="sn-sub" aria-label="Case studies">' + arrow(18, 'M6 9.5l6 6 6-6') + '</button>' : '') + '</div>' +
      (isWork ? '<div class="sn-sub" id="sn-sub"><ul>' + WORK.map(function (w) {
        return '<li><a href="' + w[1] + '"><span>' + w[0] + '</span>' + (w[2] ? LOCK : arrow(16, 'M9.5 6l6 6-6 6')) + '</a></li>';
      }).join('') + '</ul></div>' : '') + '</li>';
  }).join('') + '</ul>';
  head.insertBefore(nav, head.querySelector('.chat-btn'));

  // Light or dark (mode.js)
  var mode = document.createElement('button');
  mode.type = 'button';
  mode.className = 'mode-btn sn-mode';
  mode.dataset.tip = 'Dark mode';
  mode.setAttribute('aria-label', 'Dark mode');
  mode.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="nav-sun" cx=".28" cy=".76" r=".84"><stop class="s1" offset=".2"/><stop class="s2" offset=".68"/><stop class="s3" offset="1"/></radialGradient><mask id="nav-bite" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/><circle class="bite" cx="0" cy="0" r="46" fill="#000"/></mask></defs><g mask="url(#nav-bite)"><circle class="moon" cx="50" cy="50" r="50"/><circle class="sun" cx="50" cy="50" r="50" fill="url(#nav-sun)"/></g></svg><span aria-hidden="true">Dark mode</span><i aria-hidden="true"></i>';
  head.insertBefore(mode, head.querySelector('.chat-btn'));

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'sn-toggle';
  toggle.dataset.tip = 'Expand';
  toggle.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M9.5 4.5v15"/></svg><span aria-hidden="true">Collapse</span>';
  head.appendChild(toggle);

  // Open or closed, and whether Work is unfolded, carry over from page to page.
  // The page's first script already set .nav-open, so nothing moves on load.
  var work = nav.querySelector('.sn-work'), chev = nav.querySelector('.sn-chev');
  function open(v, keep) {
    root.classList.toggle('nav-open', v);
    toggle.setAttribute('aria-expanded', v);
    toggle.setAttribute('aria-label', v ? 'Collapse navigation' : 'Expand navigation');
    if (keep) store('side-open', v ? '1' : '0');
  }
  function unfold(v, keep) {
    work.classList.toggle('open', v);
    chev.setAttribute('aria-expanded', v);
    if (keep) store('side-work', v ? '1' : '0');
  }
  open(root.classList.contains('nav-open'));
  unfold(store('side-work') !== '0');
  // Ask Tiffany moves the page over. Without much room, the nav folds to its icons
  // until the panel closes, unless someone opens it again in between
  var folded = false;
  addEventListener('chat-open', function () {
    if (innerWidth >= 1680 || !root.classList.contains('nav-open')) return;
    folded = true; root.classList.add('nav-live'); open(false);
  });
  addEventListener('chat-close', function () { if (folded) { folded = false; open(true); } });
  toggle.addEventListener('click', function () { folded = false; root.classList.add('nav-live'); open(!root.classList.contains('nav-open'), true); });
  // Opened over the page (nav.css), it folds again with a click on the page
  document.addEventListener('click', function (e) {
    if (innerWidth < 1280 && root.classList.contains('chat-open') && root.classList.contains('nav-open') && e.target.closest('main')) { root.classList.add('nav-live'); e.preventDefault(); e.stopPropagation(); folded = true; open(false); }
  }, true);
  chev.addEventListener('click', function () { root.classList.add('nav-live'); unfold(!work.classList.contains('open'), true); });

  // Where you are
  function mark(name) {
    PAGES.forEach(function (p) {
      var row = nav.querySelector('.sn-' + p[0] + ' .sn-row'), a = row.querySelector('a');
      row.classList.toggle('on', p[0] === name);
      if (p[0] === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  var file = location.pathname.split('/').pop();
  if (/^about/.test(file)) mark('about');
  else if (/^play/.test(file)) mark('side');
  else if (!file || /^index/.test(file)) mark('work');

  // Going to Work unfolds the case studies there
  nav.querySelector('.sn-work .sn-row a').addEventListener('click', function () { store('side-work', '1'); });
};
