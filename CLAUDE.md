# CLAUDE.md — Dhanush Science website

Personal portfolio for Dhanush Science. One page: an existing scroll-driven intro, then the main page that it reveals.

**Read `DESIGN.md` before any UI work.** It holds tokens, font roles, and the section-by-section spec with verbatim copy.

## Repo & branches
- GitHub: `dhanushscience/dhanushscience.info`. Live site = `main`, auto-deployed to GitHub Pages (dhanushscience.info) by `.github/workflows/deploy.yml` **on push to main only**.
- All redesign work happens on branch **`redesign`**. Never push to `main`; it becomes main only when the user says the design is done (via PR).
- Commit/push only when the user asks.

## Stack (keep it this way unless the user says otherwise)
- Astro project, but **the home page is a static file: `public/index.html`** (intro + new main page). Plain HTML/CSS/vanilla JS, no framework inside it. Astro only builds the blog, projects and achievements pages (`src/pages`, content in `src/content/{blog,projects,achievements}`, edited via Pages CMS `.pages.yml`), RSS, sitemap, 404.
- Run locally: `npm ci` once, then `npx astro dev` → http://localhost:4321/. Check `npx astro build` passes before any commit.
- Files in `public/` are served from the site root: `public/img/a.webp` → `/img/a.webp`. Always use root-absolute paths (`/img/…`, `/fonts/…`) in `public/index.html`.
- Don't touch `public/CNAME`, the deploy workflow, or blog files unless asked. Nav `BLOG` → `/blog/`.
- Fonts: Sora + Montserrat via Google Fonts; Nebula self-hosted: `public/fonts/Nebula-Regular.otf` (free for personal use only — flag it if the site turns commercial).
- Only third-party JS on the home page: GSAP 3.15.1 + ScrollTrigger and Lenis 1.3.27 from jsdelivr, exact versions with `integrity` hashes (a version bump needs new `sha384` values) (DESIGN.md §4). Lenis must stay stopped while the intro runs.

## Files
- `public/index.html` — intro (logo portal, `.track` / `.stage`, inline style/script) followed by the main page sections (`#top` hero, `#project`, `#about`, `.manifesto`, `#people`, `#conversation`, `#contact` footer). (The old-design home is in git history on `main`.)
- `public/css/` — `base.css` (tokens, theme, buttons, layout) + one file per section + `motion.css`. `public/js/main.js` (theme, role chips, demo dialog), `public/js/motion.js` (Lenis, GSAP reveals/parallax/typewriter/fan/cursor; hooks are `data-*` attributes listed in `private/BUILD-CONTRACT.md`).
- Intro lifecycle: plays once per tab session (`sessionStorage['ds-intro-seen']`). At landing it collapses (track + gate removed, scroll reset in the same frame) and sets `html.intro-done`; reloads with the flag skip the intro before first paint. `window.dsScroll` (`to/stop/start`, wraps Lenis) is the only way other scripts should scroll or lock scrolling. Re-test with `node private/tools/motion-test.mjs http://localhost:4400/index.html` after touching intro, hero or motion code.
- GSAP plugins in use: ScrollTrigger + SplitText (free since GSAP 3.13; pinned 3.15.1). Hover/state changes stay plain CSS.
- "δ" is not in Sora: base.css maps U+03B4 to self-hosted `public/fonts/NotoSans-greek.woff2` (matches what Figma rendered). Keep that when touching fonts.
- The header logo shine (menu.css, 6s) is the master clock for the visor shines on all three face photos (motion.js syncs their animation `startTime`).
- `public/js/menu.js` + `public/css/menu.css`: floating menu button (after the header leaves the view, only with `html.intro-done`) + full-screen menu, and the header logo shine.
- Wide screens: `--u` in base.css is 1px at ≤1440 and scales to 1.333px at 1920 (capped). Write new design sizes as `calc(N * var(--u))`; the hero uses its own `--hu` so it fits one screen.
- Checking tools (`private/tools/`): `preview.py --out x --nointro` (real page without the intro), `shot.mjs` (full-page screenshots, `--eval` to measure), `motion-test.mjs` (intro lifecycle), `menu-live-test.mjs` (menu). Serve `public/` on port 4400 first: `python -m http.server 4400 -d public`.
- `public/` — **everything the site serves**. Optimised images/fonts only. Older assets (`public/now/`, `DHANUSH.png`, `OASIS.png`, resume PDF, blog images) belong to the old design/blog — leave them until the user decides.
- `public/img/` — optimised WebP photos already extracted from the Figma SVGs (crop + mirror applied; see DESIGN.md §1 Images).
- `private/` — design sources (mock PNG, Figma exports, brief, font originals). **Never reference `private/` from the site.** Git-ignored, not deployed.
- `private/design-slices/` — full-res 1440px crops of the mock; view these instead of the downscaled full PNG.
- `.impeccable/` — impeccable detector config; keep its ignore entries. (`design.json` / `surfaces/` describe the old design.)
- `PRODUCT.md` — product context from the old site; still useful for voice/positioning.

## Figma
- Official Figma MCP (https://mcp.figma.com/mcp) is connected and signed in via the `product-management` plugin's figma server (tools `mcp__plugin_product-management_figma__*`). Load the `/figma-design-to-code` skill and call `create_session` before `get_design_context`.
- File: https://www.figma.com/design/CVbbv2lniVmCtdYC2g1f5v/NeXT?node-id=68-2 (fileKey `CVbbv2lniVmCtdYC2g1f5v`, main page frame `68:2`). Pull exact values per section from here before building it.

## Design fidelity guardrails
1. **Match the design exactly.** Figma (via MCP) > `private/mainpage.png` > `DESIGN.md`. Don't "improve", restyle, reorder or add sections.
1b. **Figma is placed, not responsive** (absolute positions, no auto-layout). Take sizes, spacing, colours and type from it, but **never copy absolute `left/top` coordinates** or fixed pixel widths from `get_design_context` output. Rebuild every section with flex/grid, `clamp()` type, and `max-width` containers so it matches the mock at 1440px and flows correctly from 360px to 1920px+ (DESIGN.md §3). Check 360, 390, 768, 1024, 1440 and 1920.
2. **Colors**: only the 4 brand tokens in `DESIGN.md` plus the derived surfaces and dark-mode semantic tokens listed there, all as CSS custom properties. No raw hex in rules, no new colors, no shadows except the project card hover (`--shadow-hover`), no gradients except the iridescent line, no border-radius except the people cards (10px).
3. **Fonts**: Nebula = nav + wordmark only. Sora = headings/display. Montserrat = body/UI. No other families, no system-font fallbacks that visibly differ.
4. **Copy is verbatim** from DESIGN.md (user corrections already applied there). Don't rewrite or "fix" it.
5. **TBD values** in DESIGN.md: read them from Figma. If Figma isn't connected, ask — don't eyeball and move on.
6. **Responsive**: follow DESIGN.md §3 (generated with the user's OK; Figma is desktop only). Floor: no horizontal scroll at 360px, 16px gutters, tap targets ≥ 44px.
7. **Dark mode**: follow DESIGN.md §1 Dark mode; every section must be checked in both themes.
7b. **Motion**: only what DESIGN.md §4 lists (smooth scroll, parallax, 2 loops, 2 typewriters, cursor extras, reveals), in the places it lists, with its tokens. Rich but not busy — anything not in the inventory needs the user's OK first.
8. After building each section, **screenshot at 1440px wide and compare side by side** with the matching slice in `private/design-slices/`, then check 390px and both themes. List any visible difference before calling it done.

## Intro → main page hand-off
- The intro's light circle and gate fill use `--paper`. Set `--paper` to `#F6F7F2` (brand white) so the reveal is seamless.
- Don't break the intro: scroll hold, sound gate (`#gate`, `#snd`), custom cursor, `prefers-reduced-motion` handling must still work after the main page is added.
- Intro CSS/JS currently lives inline in `index.html`. When adding the main page, keep intro code untouched; put main-page styles/scripts in clearly separated blocks (or `public/css/main.css`, `public/js/main.js`).

## Assets
- All photos are done: `public/img/*.webp` (largest 109 KB). Don't re-add the raw SVGs from `private/`.
- `people-tesla` only has 1x (Figma's source was low-res). `oasis-device` now comes from `private/PROJECTOASIS.png` (1x + @2x).
- Project drawings: `public/img/projects/*.webp` (from `private/{SYNAPSE,...}.png`), placed per Figma; inverted with screen blend in dark mode.
- Blog/404 pages (Astro, `src/`) use `public/css/site-pages.css`; the blog footer portrait is `/img/footer-top.webp`, the 404 glasses `/img/glasses-404.webp`.
- `public/img/oasis-logo.svg` uses `currentColor` — inline it so it follows the theme.
- `public/dhanush-science.vcf` is the contact card for `Save contact`.
- All links (email, demo video, socials) are in DESIGN.md §2, taken from the old site.
- Every `<img>` gets `width`/`height`, `alt`, and `loading="lazy"` below the fold.

## Quality bar
- Semantic HTML (`header`, `nav`, `main`, `section` with headings, `footer`), real `<a>`/`<button>`, visible focus states, keyboard-usable chips and cards.
- Respect `prefers-reduced-motion` for every animation.
- Keep it lean: no abstraction or config nobody asked for.

## Open questions (resolve before building the affected part)
- Read node IDs per section from Figma frame `68:2` (Figma is connected).

## SEO / AEO
In place:
- `public/index.html` `<head>`: unique title + description, canonical, robots, theme-color (light/dark), Open Graph + Twitter `summary_large_image` (image `/og-default.jpg?v=3`, 1200x630 baseline JPEG from `private/sharecard.png`; share title/description differ from `<title>` by user request), RSS alternate, JSON-LD `@graph` (`WebSite`, `Person`, `ProfilePage`, `ItemList` of `CreativeWork` projects).
- `src/layouts/Base.astro` handles title/description/canonical/OG/Twitter/`noindex` for blog + 404; posts add `BlogPosting` + `BreadcrumbList`, the index adds `Blog`. Blog index title is "Logbook | Dhanush Science".
- `public/robots.txt` allows everything (AI crawlers included, on purpose, for answer engines) and points to `/sitemap.xml`. `src/pages/sitemap.xml.ts` lists `/`, `/blog/`, extra blog pages, posts (with lastmod). `/rss.xml` from `src/pages/rss.xml.ts`.
- `public/llms.txt`: plain-language answers (who, what built, contact) + links.

Rules for new/changed pages:
- Blog link previews are automatic, keep them that way: `src/pages/share/[slug].jpg.ts` builds a 1200x630 baseline JPEG (< 300 KB, nothing cropped) from the cover or thumbnail; `og:title` is the post title without the suffix; `og:description` is clipped to 110 characters (`clip` in `src/themed.ts`). Never point `og:image` at a raw upload.
- Every page: unique `<title>` (<=60 chars, "| Dhanush Science" suffix), unique description (~150 chars), canonical, one `<h1>`, OG image (default `/og-default.jpg`, 1200x630, < 300 KB). Non-content pages get `noindex`.
- JSON-LD only for facts visible on the page; no invented claims. Validate with `JSON.parse` after editing.
- Do not mark up the conversation question cards as `FAQPage`: they are questions asked *to* him, not answered Q&A.
- When projects, bio, or contact links change, update together: the home JSON-LD, `public/llms.txt`, and the meta description.
- New top-level pages must be added to `src/pages/sitemap.xml.ts`.
