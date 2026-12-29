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

  // A short bio under the name
  var bio = document.createElement('div');
  bio.className = 'sn-bio';
  bio.innerHTML = '<p>I’m a systems thinker with an illustrator’s eye.</p><p>I believe delightful experiences are created through a high bar for quality and sweating the fine details.</p><p>Currently, I’m building agentic design systems <a class="link-hover" data-text="@RealInsight" href="https://www.realinsight.com/" target="_blank" rel="noopener">@RealInsight</a></p>';
  head.querySelector('.logo').after(bio);

  var PAGES = [['Work', 'index.html'], ['About', 'about.html'], ['Playground', 'play.html']];
  var nav = document.createElement('nav');
  nav.className = 'sn';
  nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = '<ul>' + PAGES.map(function (p) { return '<li><a href="' + p[1] + '">' + p[0] + '</a></li>'; }).join('') + '</ul>';
  head.insertBefore(nav, ask);

  // The top bar: the page's name, light or dark, and the Ask button. It meets the side nav at the logo and name
  var top = document.createElement('div');
  top.className = 'sn-top';
  top.innerHTML = '<span class="sn-here" aria-hidden="true"></span>';
  head.insertBefore(top, ask);
  top.appendChild(ask);

  // Light or dark (mode.js)
  var mode = document.createElement('button');
  mode.type = 'button';
  mode.className = 'mode-btn sn-mode';
  mode.setAttribute('aria-label', 'Dark mode');
  mode.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="nav-sun" cx=".28" cy=".76" r=".84"><stop class="s1" offset=".2"/><stop class="s2" offset=".68"/><stop class="s3" offset="1"/></radialGradient><mask id="nav-bite" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/><circle class="bite" cx="0" cy="0" r="46" fill="#000"/></mask></defs><g mask="url(#nav-bite)"><circle class="moon" cx="50" cy="50" r="50"/><circle class="sun" cx="50" cy="50" r="50" fill="url(#nav-sun)"/></g></svg>';
  top.insertBefore(mode, ask);

  // Where you are
  var file = location.pathname.split('/').pop() || 'index.html', links = [].slice.call(nav.querySelectorAll('a'));
  var on = PAGES.findIndex(function (p) { return p[1].split('.')[0] === file.split('.')[0]; });
  top.querySelector('.sn-here').textContent = on > -1 ? PAGES[on][0] : /^contact/.test(file) ? 'Contact' : '';
  if (on > -1) { links[on].classList.add('is-on'); links[on].setAttribute('aria-current', 'page'); }

  // The diamond from the case studies' contents list (toc.css). It starts beside the page you came from and travels to this one
  var from = -1;
  try { from = +(sessionStorage.getItem('nav-from') || -1); sessionStorage.setItem('nav-from', on); } catch (e) {}
  if (on < 0) return;
  var mark = document.createElement('span'), ROW = 34;
  mark.className = 'ri-toc-mark on';
  mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = '<b><i></i></b>';
  nav.firstChild.appendChild(mark);
  function at(i) { mark.style.setProperty('--y', (i + .5) * ROW + 'px'); }
  if (from < 0 || from === on) return at(on);
  at(from);
  requestAnimationFrame(function () { requestAnimationFrame(function () {
    mark.classList.toggle('up', on < from);
    mark.classList.add('go');
    at(on);
  }); });
};
