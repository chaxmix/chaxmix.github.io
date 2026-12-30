// Side nav and top bar (html[data-nav="side"]), and the move between Work and a case study. Styles in nav.css, desktop only.
// Loaded in the <head> and called right after the header, so the page never shows
// without its nav, and moving between pages looks like the nav never left.
var LOGO_JS = document.currentScript.src.replace(/nav\.js.*/, 'logo.js?v=202612252000');
// The logo's hover loads after everything else
addEventListener('load', function () { document.head.appendChild(document.createElement('script')).src = LOGO_JS; });
// Case studies and the design system page use the side nav where it fits, and a logo with a breadcrumb where it doesn't
(function () {
  var root = document.documentElement, wide = matchMedia('(min-width: 1100px), (min-width: 900px) and (orientation: landscape)');
  if (root.dataset.nav !== 'crumb') return;
  root.dataset.study = '';
  function fit() { root.dataset.nav = wide.matches ? 'side' : 'crumb'; }
  fit();
  wide.addEventListener('change', fit);
})();
window.pageHeader = function () {
  var root = document.documentElement;
  var head = document.querySelector('.site-header');
  if (!head) return;

  // The Ask button gets its icon and label right away. chat.js adds the rest later
  var ask = head.querySelector('.chat-btn');
  if (ask && !ask.firstChild) ask.innerHTML = '<span class="chat-orb">' + '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 1.5C15.15 8.85 15.15 8.85 22.5 12C15.15 15.15 15.15 15.15 12 22.5C8.85 15.15 8.85 15.15 1.5 12C8.85 8.85 8.85 8.85 12 1.5Z"/></svg>' + '</span><span class="chat-ready" aria-hidden="true"><i class="live"></i>Answer ready</span><span class="sn-ask" aria-hidden="true">Ask Tiffany</span>';

  var study = 'study' in root.dataset, base = head.querySelector('.logo').getAttribute('href').replace(/index\.html.*/, '');
  if (root.dataset.nav !== 'side' && !study) return;

  // Name and role beside the logo. The link's label already says the name to screen readers
  var me = document.createElement('span');
  me.className = 'sn-me';
  me.setAttribute('aria-hidden', 'true');
  me.innerHTML = 'Tiffany Chang<span>Product Designer</span>';
  head.querySelector('.logo').appendChild(me);

  // A short bio under the name
  var bio = document.createElement('div');
  bio.className = 'sn-bio';
  bio.innerHTML = '<p>I’m a systems thinker with an illustrator’s eye.</p><p>I believe delightful experiences are created through a high bar for quality and sweating the fine details.</p><p>Currently, I’m building agentic design systems <a class="link-hover" data-text="@RealInsight" href="https://www.realinsight.com/" target="_blank" rel="noopener">@RealInsight</a></p>';
  head.querySelector('.logo').after(bio);

  var PAGES = [['Work', 'index.html'], ['About', 'about.html'], ['Playground', 'play.html']];
  var nav = document.createElement('nav');
  nav.className = 'sn';
  nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = '<ul>' + PAGES.map(function (p) { return '<li><a href="' + base + p[1] + '">' + p[0] + '</a></li>'; }).join('') + '</ul>';
  head.insertBefore(nav, head.querySelector('.chat-btn, .nav-widget'));

  // Ways to reach Tiffany, at the bottom. PLACEHOLDERS: swap in the real address ('mailto:…'), résumé file and profile
  var LINKS = [['Email', base + 'contact.html'], ['Résumé', '#'], ['LinkedIn', 'https://www.linkedin.com/']];
  var reach = document.createElement('nav');
  reach.className = 'sn-links';
  reach.setAttribute('aria-label', 'Contact');
  reach.innerHTML = LINKS.map(function (l) { return '<a href="' + l[1] + '"' + (/^http|\.pdf$/.test(l[1]) ? ' target="_blank" rel="noopener"' : '') + '>' + l[0] + '</a>'; }).join('');
  nav.after(reach);

  // The top bar: the page's name, light or dark, and the Ask button. It meets the side nav at the logo and name
  var top = document.createElement('div');
  top.className = 'sn-top';
  top.innerHTML = '<span class="sn-here" aria-hidden="true"></span>';
  head.insertBefore(top, reach.nextSibling);
  if (ask) top.appendChild(ask);

  // Light or dark (mode.js)
  var mode = document.createElement('button');
  mode.type = 'button';
  mode.className = 'mode-btn sn-mode';
  mode.setAttribute('aria-label', 'Dark mode');
  mode.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="nav-sun" cx=".28" cy=".76" r=".84"><stop class="s1" offset=".2"/><stop class="s2" offset=".68"/><stop class="s3" offset="1"/></radialGradient><mask id="nav-bite" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/><circle class="bite" cx="0" cy="0" r="46" fill="#000"/></mask></defs><g mask="url(#nav-bite)"><circle class="moon" cx="50" cy="50" r="50"/><circle class="sun" cx="50" cy="50" r="50" fill="url(#nav-sun)"/></g></svg>';
  top.insertBefore(mode, ask);

  // Where you are. A case study belongs to the page its breadcrumb (hidden here) starts with
  var here = top.querySelector('.sn-here'), crumb = head.querySelector('.cs-crumb');
  var up = study && crumb ? crumb.querySelector('a') : null;
  var file = (up ? up.getAttribute('href') : location.pathname).split('/').pop() || 'index.html', links = [].slice.call(nav.querySelectorAll('a'));
  var on = PAGES.findIndex(function (p) { return p[1].split('.')[0] === file.split('.')[0]; });
  var name = on > -1 ? PAGES[on][0] : /^contact/.test(file) ? 'Contact' : '';
  if (!study) here.textContent = name; // a case study has its own title on the page
  if (on > -1) { links[on].classList.add('is-on'); if (!study) links[on].setAttribute('aria-current', 'page'); }

  // What the next page needs to know about this one: which row the diamond is on, and on a case study its contents and name
  var toc = study && 'toc' in root.dataset, from = null;
  try { from = JSON.parse(sessionStorage.getItem('nav-from')); } catch (e) {}
  // Where the contents list sits (--toc-top in nav.css). The list itself isn't on the page yet when this runs
  function tocTop() {
    var probe = document.createElement('i');
    probe.style.cssText = 'position:fixed;top:var(--toc-top)';
    document.body.appendChild(probe);
    var y = probe.getBoundingClientRect().top;
    probe.remove();
    return y;
  }
  function remember() {
    var list = toc ? [].slice.call(document.querySelectorAll('aside.ri-toc ol > li > a')) : [];
    var row = list.findIndex(function (a) { return a.classList.contains('is-on'); });
    try { sessionStorage.setItem('nav-from', JSON.stringify({ on: on, row: toc ? Math.max(0, row) : on, study: study, top: toc && root.dataset.nav === 'side' ? tocTop() : 0, list: list.map(function (a) { return a.textContent; }) })); } catch (e) {}
  }
  remember();
  addEventListener('pagehide', remember);

  // The diamond from the case studies' contents list (toc.css). It starts on the row it had on the last page and travels to this one's
  var mark = document.createElement('span'), ROW = 34, to = toc ? 0 : on;
  mark.className = 'ri-toc-mark on';
  mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = '<b><i></i></b>';
  if (on > -1) nav.firstChild.appendChild(mark);
  function at(i) { mark.style.setProperty('--y', (i + .5) * ROW + 'px'); }

  function arrive() {
    root.classList.remove('nav-open', 'nav-close', 'nav-run');
    var old = nav.querySelector('.sn-ghost'), moves = from && !!from.study !== study && from.on === on && on > -1 && root.dataset.nav === 'side' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (old) old.remove();
    if (!from || typeof from !== 'object' || from.row < 0 || (from.row === to && !moves)) return at(to);
    at(from.row);
    if (moves) {
      root.classList.add(study ? 'nav-open' : 'nav-close');
      // How far the list travels: from under the bio to where the contents list sits. Without one, to where the bio starts
      var goal = study ? toc && tocTop() : from.top;
      var lift = nav.getBoundingClientRect().top - (goal || top.getBoundingClientRect().bottom + 9);
      root.style.setProperty('--lift', Math.round(lift) + 'px');
      if (!study) {
        if (from.list.length) {
          var ghost = document.createElement('ul');
          ghost.className = 'sn-ghost';
          ghost.setAttribute('aria-hidden', 'true');
          from.list.forEach(function (t, i) { var li = document.createElement('li'); li.textContent = t; if (i === from.row) li.className = 'is-on'; ghost.appendChild(li); });
          nav.appendChild(ghost);
        }
      } else here.textContent = name; // fades out
      setTimeout(function () {
        root.classList.remove('nav-open', 'nav-close', 'nav-run');
        var g = nav.querySelector('.sn-ghost'); if (g) g.remove();
        if (study) here.textContent = '';
      }, 1100);
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (moves) root.classList.add('nav-run');
      if (from.row === to) return;
      mark.classList.toggle('up', to < from.row);
      mark.classList.add('go');
      at(to);
    }); });
  }
  arrive();
  // Back and forward can bring a page back as it was, so it has to look again
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    try { from = JSON.parse(sessionStorage.getItem('nav-from')); } catch (x) {}
    remember();
    arrive();
  });
};
