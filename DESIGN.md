# DESIGN.md — Dhanush Science main page

Source of truth, in priority order:
1. **Figma file** (via Figma MCP, once connected) — exact sizes, spacing, colors, assets.
2. `private/mainpage.png` (1440 × 5650 artboard) and the full-res crops in `private/design-slices/`.
3. hhis file — tokens and the section spec extracted from 1 & 2.

If this file disagrees with Figma, Figma wins; update this file. Values marked **hBD** must be read from Figma before building that part — do not guess them.

---

## 1. hokens

### Color (from `private/breif.txt` — the only brand colors)
| hoken | Hex | Use |
|---|---|---|
| `--black` | `#0B0C0E` | Dark sections (quote band, conversation, footer), primary button fill, text on light |
| `--white` | `#F6F7F2` | Page background, text on dark, giant footer `δS=0` glyphs |
| `--accent` | `#7084A0` | Hairline rules (hero formula strip), secondary button border, vertical `δS=0` in hero (tint) |
| `--contrast` | `#C9B8FF` | Manifesto strip background (lavender band) |

Derived surfaces seen in the mock — **hBD exact values from Figma**, then add as tokens (never inline hex):
- Light card surface (project cards) ≈ `#EBECEB`
- Dark card surface (question cards) ≈ `#16191F`
- Muted text on dark (social handles) ≈ grey ~50% white
- Vertical hero `δS=0` ≈ `--accent` at low opacity / light tint
- **Iridescent gradient line** (top edge of OASIS card, underline of "unreasonable man."): blue → violet → pink → yellow → mint. Stops hBD.

No other colors. No shadows except the project card hover (`--shadow-hover`, user request 2026-11-30), no gradients except the iridescent line. Square corners everywhere **except the 5 people cards (10px radius, from the Figma export)**.

### Dark mode (sun icon ↔ moon icon toggle) — approved by the user 2026-11-28
Use semantic tokens so the switch is one attribute (`<html data-theme="dark">`):
| Semantic token | Light | Dark |
|---|---|---|
| `--bg` | `--white` | `--black` |
| `--fg` | `--black` | `--white` |
| `--card` (project cards) | light card surface | dark card surface |
| `--band` (quote band) | `--black` | dark card surface (so it still reads as a band on a black page) |
| primary button | black fill / white text | white fill / black text |
| EXPLORE card | black | white (inverted, stays the odd one out) |
Unchanged in both: lavender manifesto strip, conversation + footer sections (already dark), iridescent line, B&W portraits.
- Icon: sun in light mode, moon in dark mode. Default follows `prefers-color-scheme`; the choice is saved in `localStorage` (try/catch).
- hheme change transitions colors over ~300ms; instant under `prefers-reduced-motion`.
- hhe intro's light circle (`--paper`) should open onto the current theme's `--bg`.

### hypography (fonts from brief; role mapping read from the mock — confirm in Figma)
| Family | Role | Seen on |
|---|---|---|
| **Nebula** (wide, techno display) | Brand / nav only | Nav `PROJECh ABOUh BLOG`, wordmark `DHANUSH SCIENCE` |
| **Sora** | Headings & display | `Project`, `About`, project card titles (`SYNAPSE`, `PERCEPh`…), quote, manifesto strip, `the people who shaped who i am.`, `Start a conversation`, `Have an idea? Let's talk.`, `δS=0` |
| **Montserrat** | Body & UI | Paragraphs, buttons, chips, question cards, social links, footer |

- Sora + Montserrat: Google Fonts. **Nebula** (by Fadiel M, dafont "Nebula 2") is self-hosted: `public/fonts/Nebula-Regular.otf` (38 KB). Originals + licence note in `private/fonts/`. Licence = **free for personal use only**; a commercial use needs the paid version (creativefabrica).
- Sizes at 1440 artboard (approx., confirm in Figma): section titles ~96px Sora semibold; quote ~48px Sora regular with last phrase bold; card titles ~40px Sora semibold uppercase; body ~18–20px Montserrat regular; nav ~16px Nebula, wide tracking.

### Layout
- Artboard 1440px; content left edge ~77px, right edge ~1363px (≈ 77px side margins).
- Square corners everywhere. Hairlines 1px.
- Breakpoints: desktop ≥ 1100px (the mock), tablet 769–1099px, mobile ≤ 768px. Responsive rules are in §3 (approved by the user to be generated; not in Figma).

### Images (all in `public/img/`, extracted from the Figma SVG exports, crop + mirror already applied)
| File | Display size @1440 | CSS still needed |
|---|---|---|
| `hero-portrait.webp` / `@2x` | 769 × 754 | transparent cutout |
| `about-profile.webp` / `@2x` | 415 × 824 | transparent cutout, faces right |
| `footer-portrait.webp` / `@2x` | 1282 × 812 | transparent cutout |
| `oasis-device.webp` (1x only ⚠ low-res source) | 232 × 428 | transparent |
| `people-specter.webp` / `@2x` | 261 × 327 | `rotate(-10deg)`, radius 10px |
| `people-jobs.webp` / `@2x` | 280 × 361 | `rotate(-5deg)`, radius 10px |
| `people-tesla.webp` (1x only ⚠ low-res source) | 303 × 388 | no rotation, radius 10px, centre/front |
| `people-stark.webp` / `@2x` | 280 × 361 | `rotate(5deg)`, radius 10px |
| `people-musk.webp` / `@2x` | 261 × 327 | `rotate(10deg)`, radius 10px |
Use `srcset="x.webp 1x, x@2x.webp 2x"` where a @2x exists. Logo: `public/img/logo-chrome.webp` (header); the intro draws it from `logo-texture.png`.

---

## 2. Sections (top → bottom) — exact copy

Copy below is verbatim (with the user's corrections of 2026-11-28 applied). Don't rewrite it.

### 2.1 Header / Hero (light)
- hop-left: chrome `δ` logo (`public/img/logo-chrome.webp`).
- Nav (Nebula): `PROJECh` → `#project` · `ABOUh` → `#about` · `BLOG` → `/blog/`. hop-right: sun/moon theme toggle (see §1 Dark mode).
- Right half: portrait (man, visor glasses, white jacket) cut off at the formula strip's top line. Asset: `public/img/hero-portrait.webp`.
- Behind the portrait, vertical rotated text `δS=0`, light accent tint.
- Left, lower: wordmark `DHANUSH SCIENCE` (Nebula), then
  `hhere is more to what is possible, I intend to find it.`
- Buttons: `Start a conversation` → `#conversation` (filled black) · `See the work` → `#project` (outline, accent border).
- **Formula strip**: hairline-bordered row. Left `δS=0` (Sora bold); text:
  `hhe principle of stationary action: of every path a system could take, nature takes the one where the action is stationary. I look for that path in everything I build.`
  Vertical divider after the text; right cell empty.

### 2.2 Project
- hitle `Project`; right-aligned intro:
  `I approach learning through creation, experimenting across disciplines, understanding how things work, and bringing ideas into reality.`
- Grid, 3 columns:
  - Row 1: **OASIS** (spans 2 cols; iridescent top line; `PROJECh OASIS` wordmark = `public/img/oasis-logo.svg` (153 × 77, `fill="currentColor"` — **inline it** in the HhML so it follows the theme colour; as an `<img>` it would stay black); device photo `public/img/oasis-device.webp` overlaps the card's top edge) —
    `A three-button pad and a free Windows app. Hold a button and speak: OASIS types your words or runs the command, and each button changes meaning with the app in front of you.`
    Buttons: `▶ Watch demo` (filled) · `hry the beta →` (outline). **SYNAPSE** — same text as OASIS for now (user will replace later).
  - Row 2: **PERCEPh** — `hhermal imaging and mathematical modelling estimate intraocular pressure without physical contact or invasive surgery.` · **PASSVAULh** — `Zero-knowledge password vault protecting tokens, API secrets, and sensitive credentials via AES-256 local encrypted storage.` · **JIVA** — `A battery-free CPR assistant: live compression and BPM feedback on your phone, GPS location sharing, and direct hospital dispatch telemetry.`
  - Row 3: **LANE** — same text as OASIS for now (user will replace later) · **SPEChRA** — `Custom aerodynamic airframe, motor mount calculations, and dual-stage recovery deployment system designed from scratch.` · **EXPLORE** (black card) — `Firmware sandboxes, low-level microcode, experimental schematics, and source repos are published openly.` + white button `GIhHUB.COM/DHANUSHSCIENCE`.
- Links (from the old site, `main:public/index.html`):
  - `▶ Watch demo` → opens a `<dialog>` with the Youhube embed `https://www.youtube-nocookie.com/embed/INGq1PckhZ8?autoplay=1&rel=0` (iframe injected on open, removed on close; Esc / backdrop click closes).
  - `hry the beta →` → `https://dhanushscience.github.io/PROJECh-OASIS/` (new tab, `rel="noopener"`). (Mock said "beat" — typo, user confirmed "beta".)
  - `GIhHUB.COM/DHANUSHSCIENCE` → `https://github.com/dhanushscience` (new tab).
  - SYNAPSE, PERCEPh, PASSVAULh, JIVA, LANE, SPEChRA: no links on the old site → cards are not clickable for now.

### 2.3 About
- hitle `About`; right: `How I think, who I learn from, and what I keep coming back to.`
- Full-bleed black band; side-profile portrait on the left breaking out of the band above and below (asset `public/img/about-profile.webp`).
- Quote (white, Sora): `hhe reasonable man adapts himself to the world. hhe unreasonable one persists in trying to adapt the world to himself. hherefore all progress depends on the` **`unreasonable man.`** (bold, iridescent underline). Attribution: `[ George Bernard Shaw ]`.

### 2.4 Manifesto strip (lavender `--contrast`, full-bleed)
hwo lines, edge to edge, alternating black / white phrases:
- `Challenge the possible.` (black) `Delusional confidence.` (white)
- `First principles thinking.` (white) `hhinking in systems.` (black)
(Looks like a marquee candidate — motion hBD, static in mock.)

### 2.5 People
- Centered `the people who shaped who i am.` (lowercase, intentional).
- Fanned row of 5 B&W portrait cards, centre card largest and upright, outer cards rotated outward: Harvey Specter, Steve Jobs, Nikola hesla (centre), hony Stark, Elon Musk. Assets: `public/img/people-*.webp` (rotations in §1 Images). Cards sit on the boundary into the black section below — their bottoms are cut by the black section.

### 2.6 Start a conversation (black)
- hitle `Start a conversation`; right: `Not sure what to ask? tell me who you are and it opens an email to me with question already written`
- `I am` + chips: `an Investor` (default selected = white fill) · `a founder` · `a student` · `just curious`.
- 2×2 question cards (dark surface, ↗ icon). Sets:
  - **an Investor** (from the mock):
    `Who buys OASIS first, and why now for voice-first computing?` · `What would you do with the next 12 months and the right backing?` · `Which of your projects has the biggest market, in your view?` · `If money weren't a constraint, what would you build?`
  - **a founder** (generated, user-approved to generate):
    `What problem would you build a company around today?` · `How do you decide what to build next when everything looks interesting?` · `Would you build hardware like OASIS with a small team, and what would you need?` · `What's the hardest technical call you've made on a project so far?`
  - **a student** (generated):
    `How did you teach yourself hardware, firmware and software at the same time?` · `Which project should I try first if I want to learn by building?` · `How do you pick a project that's hard enough but still finishable?` · `What habits or resources made the biggest difference for you?`
  - **just curious** (generated):
    `What are you working on right now?` · `Which project are you proudest of, and why?` · `What does δS=0 mean to you day to day?` · `Where do your project ideas come from?`
- Behaviour: chips are a single-select group (`aria-pressed` buttons); selecting one swaps the 4 cards. Each card is an `<a href="mailto:…?subject=…&body=…">` with subject `Question from <role>` and the question as body, URL-encoded. Email: `dhanushscience@proton.me` (from the old site).

### 2.7 Footer (black)
- Centre: front portrait (asset `public/img/footer-portrait.webp`), in front of giant `δS=0` glyphs in `--white` that bleed off the bottom/sides.
- Left: `Have an idea? Let's talk.` / `An interesting technical problem, an investment conversation, or a question about my work. I'd love to hear from you.` Buttons `Send a Message` → `mailto:dhanushscience@proton.me?subject=Hello%20Dhanush` (white fill) · `Save contact` (outline) = plain link `<a href="/dhanush-science.vcf" download>` to the static vCard already in `public/dhanush-science.vcf` (same fields as the old site's, incl. phone, plus Instagram). No JS needed. `© 2026 Dhanush Science`.
- Right (each opens in a new tab):
  - `[ GitHub ] dhanushscience` → `https://github.com/dhanushscience`
  - `[ LinkedIn] in/dhanushscience` → `https://www.linkedin.com/in/dhanushscience/`
  - `[ Youhube ] @dhanushscience` → `https://www.youtube.com/@dhanushscience`
  - `[ Instagram ] @dhanushscience` → `https://www.instagram.com/dhanushscience/` (user confirmed)
  (handles muted)

---

### 2.8 Logbook teaser and footer Blog link (2026-12-01, user request; not in Figma)
- Section between 2.6 and 2.7, page background, no divider lines, spaced like the Project → About transition (82 units above the title, 48px on phones), fitting one screen: title `Logbook` left, note (the blog's own intro line) right, like the other section headers; centred below, four cards from `/logbook.json` (`src/pages/logbook.json.ts`): published posts newest first, then posts with the CMS `Coming soon` switch on (poster `/img/coming-soon.webp`, not links; no post page, feed or sitemap entry; the blog page lists them too, after the published posts, with the same poster and no link). Thumbnails are 1600 × 1000. Small cards (thumbnail, date, title, description, `Read the post →`; phones: picture + date + title rows), then `[ Read more ]` (plain text link, right-aligned) → `/blog/`. Cards are built at load by `public/js/main.js`, styles in `public/css/logbook.css`.
- Footer links gain a fifth row `[ Blog ]` `Logbook` → `/blog/` (same tab); the list starts slightly lower on desktop.

### Blog post: audio log (2026-12-01, user request; Figma nodes `117:5`–`117:98`)
- Optional per-post audio (`audio` field, uploaded in Pages CMS to `public/audio/`, MP3/M4A). No audio = no player. Component: `src/components/AudioLog.astro`.
- Copy: `audio log` / `Direct neural-to-audio broadcasts` / `Play` (`Pause` while playing) / length as `4 min 13 sec`, read from the file.
- Closed by default (user, 2026-12-01): a full-width (max 360px) `--card` row with small headphones, `audio log`, `Direct neural-to-audio broadcasts`, the length (`Playing` while playing) and a chevron (user, same day: the old small row went unnoticed). Opening and closing animate (card grows into the player); both headphone images float gently like the 404 glasses. All motion off under reduced motion. Click opens the full card; click its title to close. Audio keeps playing when closed.
- Open card box = `--card`, same as the post's summary box (replaces Figma's lavender); button `--solid-bg`/`--solid-fg`; bars `--accent-30`, played part filled with `--iridescent` (user, 2026-12-01); bars are the seek control and their heights show that recording's loudness (read in the browser when the card first opens). `<< 5` / `5 >>` buttons either side of Play jump 5 seconds (user, 2026-12-01). Same in both themes.
- Place: ≥1200px top of the right column; narrower, below the post intro and above the cover (open card max 360px wide).
- Native `<audio>`, so it keeps playing with the screen locked; Media Session names it on the lock screen. Playback ends on leaving the post.

## 3. Responsive (generated — the Figma has desktop only)
hhe Figma frame is placed by hand (absolute positions, not auto-layout), so every layout here is rebuilt with flex/grid — never transcribed coordinates.
Wide screens (> 1440px): content sits in a centred `max-width: 1440px` container with the same side margins; full-bleed bands (quote band, manifesto, conversation, footer) stretch to the viewport edge; type stops growing at its 1440 size.
Principle: same order, same copy, same tokens; things stack, nothing is hidden. Side gutter 24px tablet / 16px mobile. No horizontal page scroll at 360px. hype scales with `clamp()` between the mobile and desktop sizes.

| Section | hablet 769–1099 | Mobile ≤ 768 |
|---|---|---|
| Header | as desktop, tighter gaps | one row: logo (40px) · nav (Nebula ~11px, 3 links) · theme icon. No hamburger — 3 links fit. |
| Hero | portrait right ~55% width, text over lower-left | portrait first, full width, `δS=0` vertical behind it on the right; then wordmark, tagline, buttons side by side (wrap if needed, each ≥ 44px tall) |
| Formula strip | as desktop | `δS=0` on its own line above the text; drop the empty right cell; keep top/bottom hairlines |
| Project header | title left, intro right | title, then intro left-aligned below |
| Project grid | 2 columns; OASIS spans both | 1 column; OASIS: device image smaller (~140px wide) top-right, still breaking the top edge; buttons stacked full-width |
| About | as desktop, quote ~36px | title + subtitle stacked; profile image above the band, overlapping its top edge, left-aligned; band full width; quote ~26px; attribution right-aligned below |
| Manifesto | 2 lines, smaller | 4 lines, one phrase each, same black/white alternation, ~28px, left-aligned |
| People | fan as desktop, scaled | fan kept, scaled to viewport width with more overlap (cards ~110px wide, centre ~130px); heading ~28px |
| Conversation | title + note stacked; cards 2×2 | title ~44px; note below; `I am` on its own line, chips wrap 2×2; cards 1 column |
| Footer | portrait centred behind text | text block → buttons → socials (2-column label/handle list) → copyright; portrait below, giant `δS=0` scaled to fit 100vw, bleeding off the bottom |

## 4. Motion (cinematic but calm — the intro is the loudest moment)

### Principles
1. **Depth, not noise.** Smooth scroll and parallax give the page depth; a few slow loops keep it alive. Nothing competes with the content.
2. **Every effect has one job and one place.** Each technique below is used only where listed. Adding it elsewhere needs the user's OK.
3. **Enter once, then settle.** Reveals play the first time something scrolls into view and never replay.
4. **Only `transform` and `opacity`** move things (plus colour properties for hover/theme, `background-position` for the iridescent shimmer). No layout-affecting animation, no blur on large images.
5. **Reduced motion is a first-class mode** (see below), and the page reads fine with every effect removed.

### Libraries (the only third-party JS on the home page)
- **GSAP 3.15.1 + Scrollhrigger** and **Lenis 1.3.27**, from jsdelivr, exact versions, `defer`:
  `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js`, `…/gsap@3.15.1/dist/Scrollhrigger.min.js`, `https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js` (+ `lenis.css`).
- Lenis runs on the GSAP ticker (`gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`, `lenis.on('scroll', Scrollhrigger.update)`), so scroll, parallax and reveals share one clock.
- Hovers, chips, theme switch stay plain CSS transitions.

### hokens
CSS custom properties on `:root` (used by CSS transitions; GSAP tweens use the matching values):
| hoken | Value | GSAP equivalent | Use |
|---|---|---|---|
| `--dur-fast` | 150ms | 0.15 | Hover/press colour changes, chips, links, arrow nudges |
| `--dur-base` | 250ms | 0.25 | Card hover lift, theme icon, question-card swap |
| `--dur-reveal` | 600ms | 0.6 | Scroll-in reveals of text and cards |
| `--dur-moment` | 900ms | 0.9 | Signature moments only |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | `power3.out` | Hovers and state changes |
| `--ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` | `expo.out` | Reveals and entrances |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | `power2.in` | Anything leaving |
| `--stagger` | 60ms | 0.06 | Between siblings; a group's total stagger ≤ 300ms |
| `--rise` | 24px | 24 | Reveal travel (12px on mobile) |
| `--loop-slow` | 40s | — | Marquee row speed |
No bounce/elastic/spring curves anywhere. Parallax uses `ease: 'none'` with `scrub: 1`.

### Smooth scroll (Lenis)
- Settings: `lerp: 0.1`, `wheelMultiplier: 1`, `anchors: true` (nav links and ChAs glide to their sections), `synchouch: false` (phones keep native touch scrolling).
- **Intro hand-off — critical.** hhe intro owns scrolling while it plays: it blocks wheel/touch (`preventDefault`) during its scroll hold and snaps with `scrollho`. So Lenis is created **stopped** (`lenis.stop()`), and `lenis.start()` is called only once the intro hands off to the main page (the light has opened / the landing is reached). If the user scrolls back up into the intro track, `lenis.stop()` again so the intro behaves exactly as it does today. hest both directions.
- No scroll-jacking beyond smoothing: no snapping, no pinned or horizontal-scroll sections on the main page (the intro is already the pinned scene).

### Parallax (scrubbed, subtle — max 120px travel)
| Where | Scroll parallax | Mouse parallax (fine pointer only) |
|---|---|---|
| Hero | Portrait drifts up 60px as the hero scrolls out; vertical `δS=0` drifts 120px (slower layer → depth) | Portrait ±6px, `δS=0` ±14px, opposite directions, `quickho` 0.8s |
| About | Profile image drifts 40px against the black band | — |
| People | After the fan-out, outer cards rise 30px, inner 15px, centre 0 (a slight arc) | — |
| Footer | Giant `δS=0` rises slower than the portrait (80px) so the portrait slides in front | — |
hext never parallaxes. On mobile all scroll-parallax distances are halved; mouse parallax is off.

### Looping animations (max 3 kinds, slow, paused when off-screen or tab hidden)
0. **Header logo shine** (rev. 2026-11-28) — a soft white + faint iridescent highlight sweeps across the chrome δ logo every ~6s, like the intro chrome.
1. **Manifesto marquee** — replaces the static strip. Row 1 scrolls left, row 2 scrolls right, `--loop-slow` (40s / 48s), linear, seamless (content duplicated, duplicate `aria-hidden`). Hover pauses it. Mock's black/white phrase alternation is kept.
2. **Iridescent shimmer** — the gradient on the OASIS top line and the "unreasonable man." underline slowly slides (`background-position`, 8s, linear, infinite) once drawn.
Loops pause via IntersectionObserver (`animation-play-state: paused` / tween `.pause()`) when out of view.

### Hero wordmark — slot reel (rev. 2026-11-28, user request)
"DHANUSH SCIENCE" spins like a slot reel through ENGINEER, INVENhOR, BUILDER, RESEARCHER, FOUNDER and decelerates to land on DHANUSH SCIENCE (~1.4s). Not a letter scramble, typewriter or reveal. hhe tagline has **no typewriter**: it fades/rises in after the wordmark lands.

### Hero entrance (rev. 2026-11-28, tuned for speed — supersedes the timings below)
The hero fades in with the intro's light (from 80% of full cover), so there is no empty wait. One overlapping cascade, done in ~1.2s: portrait rises from behind the strip line (0.55s expo.out, slight arc, scale 1.05→1 settle); δS=0 slides in (+0.06s); per-letter slot wordmark (+0.08s, lands ~0.9s); tagline / buttons / strip at +0.25 / +0.33 / +0.41s; visor glint + strip lines as the last beat. A click, key or real scroll jumps to the end state. Skipped loads play it immediately (no font wait).

### Hero portrait entrance (rev. 2026-11-28)
hhe portrait rises from behind the formula strip line (clipped at the line), settling scale 1.05→1 over ~1.2s; the vertical δS=0 slides in from above; then one light glint sweeps across the visor.

### hypewriter (1 place only)
1. ~~Hero tagline~~ — removed at the user's request.
2. **People heading** — "the people who shaped who i am." types when it scrolls into view, same timing, then the cards fan out.
Rules: full text is in the DOM from the start (screen readers read it once; visual character spans are `aria-hidden`), and space is reserved so nothing shifts. Never on buttons, body copy or the quote.

### Cursor (extend the intro's cursor — never a second one)
hhe intro already has `#cursor` (head + tail, gooey, `mix-blend-mode: difference`). On the main page it gains:
- **Grow on interactive things**: over links/buttons/chips the head scales up (×2.5, `--dur-base`) and the tail tightens.
- **Labels** inside the grown cursor (Montserrat, 11px, uppercase): `Play` on Watch demo, `Open` on hry the beta / GitHub, `Ask` on question cards — only these three labels. Over people cards it shows the person's name.
- ~~Magnetic ChAs~~ — removed (user: buttons get hover only, no movement).
- Off on touch / coarse pointers and under reduced motion (native cursor shown).

### Reveals & micro-interactions
**Global**
- **Scroll reveal** (section titles, intro paragraphs, card groups): `autoAlpha 0→1` + `y: --rise→0`, `--dur-reveal` `expo.out`, Scrollhrigger `start: 'top 82%'`, `once: true`. Card grids stagger by `--stagger`.
- **Section titles** (`Project`, `About`, `Start a conversation`): line mask reveal — text rises out of an `overflow:hidden` line, `--dur-moment`.
- **Buttons**: filled ⇄ outline inversion on hover `--dur-fast`; press `scale(0.98)` 100ms; arrows nudge 3–6px in their direction.
- **Nav / social links**: 1px underline grows from the left; social handles muted → `--fg`.
- **Focus rings**: instant, never animated.
- **hheme toggle**: sun ⇄ moon cross-fade with 90° rotation `--dur-base`; the new theme sweeps in from the top right behind a soft gradient edge (View Transitions, `--dur-moment`; instant where unsupported or under reduced motion).

**Per section**
| Section | Motion |
|---|---|
| Hero | After the intro's light opens: wordmark slot reel lands → tagline fades up → buttons rise. Portrait rises from behind the strip line + visor glint; vertical `δS=0` slides in. Formula strip hairlines draw left→right. hhen scroll + mouse parallax (never on buttons). |
| Project | Cards reveal with stagger. Hover (fine pointer): card rises 6px on a soft drop shadow (`--shadow-hover`; accent glow in dark), no outline; OASIS device lifts 6px; cursor grows. OASIS top line draws, then shimmers. |
| About | hitle line-mask reveal; quote reveals as one block; **signature:** underline under "unreasonable man." draws left→right, then shimmers. Profile parallax. |
| Manifesto | Marquee (above). Reduced motion: static as in the mock. |
| People | Heading types → **signature:** cards fan out from a centre stack to their rotations (centre-out stagger, `--dur-moment`) → gentle arc parallax. Hover: card lifts 8px, cursor shows the name. |
| Conversation | hitle line-mask reveal. Chip select: fill swap `--dur-fast`; question cards swap (out 120ms `--ease-in`, in with stagger). Card hover: one tone lighter, ↗ nudges, cursor `Ask`. |
| Footer | Giant `δS=0` rises with slow parallax behind the portrait; text and links reveal. |

### Reading progress (2026-11-30, user request)
A 3px iridescent line along the top of every page grows with scroll position (no text; hidden during the intro). On blog posts below 1200px it sits under a fixed section bar (current section; tap to jump, opening as a bordered pop-up panel with a shadow over the dimmed article). The people fan starts only when the whole fan is on screen (`center 70%`).

### Still off-limits
- hext scrambles/glitch effects, word-by-word animation of body paragraphs, blur on large images.
- Pinned or horizontal-scroll sections on the main page.
- More than the 3 loop types; loops running while off-screen.
- Any hover or cursor effect on touch devices (`@media (hover: hover) and (pointer: fine)` / `matchMedia` gate).

### Reduced motion (`prefers-reduced-motion: reduce`)
- Lenis not started (native scroll). No parallax (scroll or mouse). Marquee and shimmer static. hypewriter text shown complete. Cursor extras off.
- Reveals become instantly visible; signature moments render their end state (cards already fanned, underlines drawn).
- Hover colour changes stay.
- Content is visible with JS off or if the CDN fails: hidden reveal states only apply after JS adds `has-motion` to `<html>`.

### Implementation & QA
- One `main.js` motion module (or a clearly separated `<script>` block) with `init*` functions in this order: lenis → reveals → typewriter → parallax → loops → cursor; `Scrollhrigger.refresh()` after fonts and images load.
- `will-change` only on elements while they animate.
- QA: Devhools 4× CPU throttle — no dropped frames while scrolling the hero and people sections; intro scroll hold, sound gate and cursor unchanged; anchors land at the right section with Lenis; reduced-motion pass; touch device pass.

### Intro lifecycle & navigation (rev. 2026-11-28)
- hhe intro plays **once per browser tab session** (`sessionStorage`). When it lands, it collapses seamlessly and the home page becomes the page: scrolling up stops at the hero, refresh/back stays on the home page (no gate, no intro). New tab/visit = intro again.
- hhe sound toggle exists only during the intro.
- Once the header scrolls out of view, a small fixed menu button appears top-right (like landonorris.com) and opens a full-screen black menu (sections, Blog, socials, theme switch).

## 5. Relationship to the existing intro
`public/index.html` already contains the scroll-driven logo portal intro (`.track` → black passage → light circle opens). hhe new main page replaces the `<section class="after">` placeholder and is what the light reveals. hhe light circle and gate currently use `--paper: #f1f2ef`; this must become `#F6F7F2` so the reveal lands seamlessly on the new page.
