# Portfolio

Personal product design portfolio. Plain HTML and CSS, no build step, hosted on GitHub Pages.

## Pages

- `index.html` — home: the case study cards (Work in the nav). `work.html` only sends old links here
- The earlier dashboard home page is saved on the branch `dashboard-side-nav`
- `nav.js`, `nav.css` — the side nav and top bar. They meet at the logo and name
- `mode.js`, `mode.css` — light and dark: the sun and moon toggle in the top bar, or below the case studies on smaller screens
- `work/case-study-2.html` to `case-study-4.html` — empty case study pages
- `about.html` — bio, experience, skills
- `play.html` — "Playground" in the nav: drawings, side projects and other work outside of work. Its first tile opens the design system page (`solids.js`)
- `ruler.js`, `ruler.css` — the ticks down the right edge of the case study and design system pages; size and swell are at the top of the js file
- `contact.html` — contact details and form (not connected yet), linked from About

## Editing

- Placeholder copy is wrapped in `<span class="ph">…</span>` and highlighted yellow. Replace the text, then remove the `ph-banner` toast from each page when you're done.
- Colors, fonts, radii and glass are tokens at the top of `styles.css`. The page background is a 24px dot grid.
- Case study covers are CSS placeholders with moving color blobs. Replace a cover's inner markup with a looping `<video autoplay muted loop playsinline>` (for example a gradient exported from ShaderGradient's Figma plugin) or an image.
- The hero object (`.hero-object`) is a placeholder sketchbook. Swap in your own 3D or drawn piece and keep it uncontained.
- The time and weather widget (top right) shows the visitor's local time and weather for their time zone's city, from Open-Meteo (no key, no location prompt). See `weather.js`.
- When you scroll, the nav tabs collapse into icons (laptop, smile, brush) and the pill shrinks with a bounce; hovering opens it again. Icons are in `site.js`.
- The nav pill gets live liquid-glass refraction in Chromium browsers (Chrome, Edge, Arc) via `glass.js`, an SVG displacement filter used as a `backdrop-filter`. It refracts whatever scrolls under it with no snapshot, so nothing swaps in after page load. Safari and Firefox get CSS frosted glass.

## Previewing locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Publishing

Push to `main`. GitHub Pages serves the site at https://chaxmix.github.io within a minute or two.

## Password-protected case studies

Some case studies are encrypted so only people with the password can read them.

- Drafts live in `private/work/<name>.html` (and their images in `private/images/`). The `private/` folder is in `.gitignore` and must never be committed, since this repo is public.
- `private/locks.json` lists each protected case study as `"locked"` or `"unlocked"`.
- `private/password.txt` holds the password (8+ characters).
- After editing a draft, the password or the switch, run `node tools/lock.mjs` (Node 18+). It writes `work/<name>.html` and updates the lock badge on the home page card. Commit and push the result.
- Visitors who unlock a page stay unlocked until they close the tab.
- Only the page title shows before unlocking, so keep titles vague.
