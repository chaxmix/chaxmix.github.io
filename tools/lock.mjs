#!/usr/bin/env node
// Lock or unlock case studies.
//
//   node tools/lock.mjs
//
// Reads private/locks.json, e.g. { "nda-case-study": "locked" }.
// For each entry it takes the draft at private/work/<name>.html and writes
// work/<name>.html for the public site:
//   "locked"   → an encrypted page that asks for the password in private/password.txt
//   "unlocked" → the normal page, no password
// Images the draft uses from private/ are packed into the page, so they
// never need to be uploaded on their own.
//
// Everything in private/ stays on your computer (it's in .gitignore).
// Needs Node 18 or newer. No packages to install.

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { webcrypto as crypto } from 'node:crypto';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PRIVATE = join(ROOT, 'private');
const ITERATIONS = 600000;
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.mp4': 'video/mp4' };

const b64 = (buf) => Buffer.from(buf).toString('base64');

async function inlineAssets(html, draftPath) {
  const base = dirname(draftPath);
  const out = [];
  let last = 0;
  const re = /\b(src|poster)="([^"]+)"/g;
  for (const m of html.matchAll(re)) {
    const [whole, attr, url] = m;
    if (/^(https?:|data:|\/\/)/.test(url)) continue;
    const file = resolve(base, url);
    if (!file.startsWith(PRIVATE) || !existsSync(file)) continue;
    const mime = MIME[extname(file).toLowerCase()];
    if (!mime) continue;
    out.push(html.slice(last, m.index), `${attr}="data:${mime};base64,${b64(await readFile(file))}"`);
    last = m.index + whole.length;
  }
  out.push(html.slice(last));
  return out.join('');
}

async function encrypt(text, password) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text));
  return { salt: b64(salt), iv: b64(iv), data: b64(data), iterations: ITERATIONS };
}

function titleOf(html) {
  const m = html.match(/<title>([^<]*)<\/title>/i);
  return m ? m[1] : 'Protected case study';
}

// The name in the breadcrumb at the top of each case study
const CRUMBS = { 'nda-case-study': 'Internal tools' };

function lockPage(payload, title, crumb) {
  // Shown to visitors before they enter the password. Only the page title is visible.
  return `<!doctype html>
<html lang="en" data-theme="dark" data-nav="crumb">
<head>
  <meta charset="utf-8">
  <script>try{if(localStorage.getItem('color-mode')==='light')document.documentElement.removeAttribute('data-theme')}catch(e){}</script>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex">
  <title>${title}</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,400;6..144,500;6..144,600;6..144,700&family=Google+Sans+Code:wght@500;600&display=swap">
  <link rel="stylesheet" href="../styles.css?v=202612291620">
  <link rel="stylesheet" href="../sketch.css?v=202612271900">
  <link rel="icon" href="../favicon.svg?v=20261227" type="image/svg+xml">
  <link rel="stylesheet" href="../chat.css?v=202612292015">
  <link rel="stylesheet" href="../mode.css?v=202612291850">
  <link rel="stylesheet" href="../toc.css?v=202612291910">
  <link rel="stylesheet" href="../nav.css?v=202612300060">
  <script src="../nav.js?v=202612300060"></script>
  <link rel="expect" href="#header-ready" blocking="render">
</head>
<body>
<header class="site-header">
  <a class="logo" href="../index.html" aria-label="Tiffany Chang, home"><svg class="seal seal-t" viewBox="0 0 100 100" aria-hidden="true"><g class="seal-print"><path class="seal-stone" d="M96.0 50.0 L95.9 67.3 L95.7 72.8 L95.4 76.8 L94.9 79.9 L94.2 82.6 L93.4 84.9 L92.5 86.8 L91.3 88.5 L90.0 90.0 L88.5 91.3 L86.8 92.5 L84.9 93.4 L82.6 94.2 L79.9 94.9 L76.8 95.4 L72.8 95.7 L67.3 95.9 L50.0 96.0 L32.7 95.9 L27.2 95.7 L23.2 95.4 L20.1 94.9 L17.4 94.2 L15.1 93.4 L13.2 92.5 L11.5 91.3 L10.0 90.0 L8.7 88.5 L7.5 86.8 L6.6 84.9 L5.8 82.6 L5.1 79.9 L4.6 76.8 L4.3 72.8 L4.1 67.3 L4.0 50.0 L4.1 32.7 L4.3 27.2 L4.6 23.2 L5.1 20.1 L5.8 17.4 L6.6 15.1 L7.5 13.2 L8.7 11.5 L10.0 10.0 L11.5 8.7 L13.2 7.5 L15.1 6.6 L17.4 5.8 L20.1 5.1 L23.2 4.6 L27.2 4.3 L32.7 4.1 L50.0 4.0 L67.3 4.1 L72.8 4.3 L76.8 4.6 L79.9 5.1 L82.6 5.8 L84.9 6.6 L86.8 7.5 L88.5 8.7 L90.0 10.0 L91.3 11.5 L92.5 13.2 L93.4 15.1 L94.2 17.4 L94.9 20.1 L95.4 23.2 L95.7 27.2 L95.9 32.7Z"/><path class="t-glyph" d="M74 35.34C56.54 35.34 59.9 25.16 63.82 18.99H45.52C42.53 31.79 37.48 34.4 26 34.4V36.74H51.12V35.8H28.33V35.34C40.85 34.87 43.74 28.98 45.98 21.23H46.45C44.3 31.04 49.81 36.27 71.67 36.08V36.64C49.81 36.64 27.4 46.64 27.4 64.1C27.4 73.44 34.03 81.01 45.52 81.01C62.14 81.01 67.28 69.99 69.71 61.02L69.05 60.74C66.63 67.56 61.21 75.59 53.92 75.03C47.85 74.56 43.09 69.89 44.3 61.67C46.26 48.13 59.9 37.39 74 37.39Z"/></g><g class="seal-build"><line class="seal-edge" x1="4" y1="4" x2="96" y2="4"/><line class="seal-edge" x1="4" y1="96" x2="96" y2="96"/><line class="seal-edge" x1="4" y1="4" x2="4" y2="96"/><line class="seal-edge" x1="96" y1="4" x2="96" y2="96"/><line class="seal-guide" x1="4" y1="79.6" x2="96" y2="79.6"/><line class="seal-guide" x1="4" y1="32.9" x2="96" y2="32.9"/><g class="seal-ghost t-ghost"><path pathLength="1" d="M74 35.34C56.54 35.34 59.9 25.16 63.82 18.99H45.52C42.53 31.79 37.48 34.4 26 34.4V36.74H51.12V35.8H28.33V35.34C40.85 34.87 43.74 28.98 45.98 21.23H46.45C44.3 31.04 49.81 36.27 71.67 36.08V36.64C49.81 36.64 27.4 46.64 27.4 64.1C27.4 73.44 34.03 81.01 45.52 81.01C62.14 81.01 67.28 69.99 69.71 61.02L69.05 60.74C66.63 67.56 61.21 75.59 53.92 75.03C47.85 74.56 43.09 69.89 44.3 61.67C46.26 48.13 59.9 37.39 74 37.39Z"/></g></g></svg></a>
  <nav class="cs-crumb" aria-label="Breadcrumb"><ol><li><a href="../index.html">Work</a></li><li aria-current="page">${crumb}</li></ol></nav>
  <div class="nav-widget" aria-label="Your local time"><time class="nw-time" data-clock></time></div>
</header>
<script id="header-ready">window.pageHeader && pageHeader()</script>
<main class="wrap">
  <section class="lock-panel" aria-labelledby="lock-title">
    <span class="label">Protected case study</span>
    <h1 id="lock-title">This project is under NDA</h1>
    <p>Enter the password to view it. Don’t have one? <a href="../contact.html">Ask me for access</a>.</p>
    <form class="form" id="unlock-form">
      <div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required autofocus></div>
      <div class="btn-row"><button class="btn primary" type="submit" id="unlock-btn">View case study</button></div>
      <p class="form-note" id="unlock-status" aria-live="polite"></p>
    </form>
  </section>
</main>
<script src="../mode.js?v=202612291850"></script>
<script src="../sketch.js?v=202612291600"></script>
<script>
const P = ${JSON.stringify(payload)};
const KEY = 'portfolio-pw';
const d = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function unlock(pw) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: d(P.salt), iterations: P.iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d(P.iv) }, key, d(P.data));
  return new TextDecoder().decode(plain);
}
function show(html) { document.open(); document.write(html); document.close(); }
(function () { var c = document.querySelector('[data-clock]'); if (c) c.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); })();
(async () => {
  let saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch (e) {}
  if (saved) { try { show(await unlock(saved)); return; } catch (e) {} }
})();
document.getElementById('unlock-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pw = document.getElementById('pw').value;
  const status = document.getElementById('unlock-status');
  const btn = document.getElementById('unlock-btn');
  btn.disabled = true; status.textContent = 'Unlocking…';
  try {
    const html = await unlock(pw);
    try { sessionStorage.setItem(KEY, pw); } catch (e) {}
    show(html);
  } catch (err) {
    status.textContent = 'That password didn’t work. Check it and try again.';
    btn.disabled = false;
  }
});
</script>
</body>
</html>
`;
}

async function setCardState(name, locked) {
  // Updates data-locked on any card with data-case="<name>" so the lock badge matches.
  const files = ['index.html', 'work.html', ...(await readdir(join(ROOT, 'work'))).filter(f => f.endsWith('.html')).map(f => join('work', f))];
  for (const f of files) {
    const p = join(ROOT, f);
    const html = await readFile(p, 'utf8');
    const re = new RegExp(`(data-case="${name}")(\\s+data-locked="(?:true|false)")?`, 'g');
    const next = html.replace(re, `$1 data-locked="${locked}"`);
    if (next !== html) await writeFile(p, next);
  }
}

async function main() {
  const locks = JSON.parse(await readFile(join(PRIVATE, 'locks.json'), 'utf8'));
  const pwFile = join(PRIVATE, 'password.txt');
  const password = process.env.PORTFOLIO_PASSWORD || (existsSync(pwFile) ? (await readFile(pwFile, 'utf8')).trim() : '');
  for (const [name, state] of Object.entries(locks)) {
    if (name.startsWith('_')) continue;
    const draft = join(PRIVATE, 'work', `${name}.html`);
    if (!existsSync(draft)) { console.error(`✗ ${name}: no draft at ${relative(ROOT, draft)}`); process.exitCode = 1; continue; }
    const html = await inlineAssets(await readFile(draft, 'utf8'), draft);
    const outPath = join(ROOT, 'work', `${name}.html`);
    if (state === 'locked') {
      if (password.length < 8) { console.error('✗ Put a password of 8+ characters in private/password.txt first.'); process.exit(1); }
      await writeFile(outPath, lockPage(await encrypt(html, password), titleOf(html), CRUMBS[name] || 'Case study'));
      await setCardState(name, true);
      console.log(`🔒 ${name} → work/${name}.html (locked)`);
    } else if (state === 'unlocked') {
      await writeFile(outPath, html);
      await setCardState(name, false);
      console.log(`🔓 ${name} → work/${name}.html (no password)`);
    } else {
      console.error(`✗ ${name}: use "locked" or "unlocked", not "${state}"`); process.exitCode = 1;
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
