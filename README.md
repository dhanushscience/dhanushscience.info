# dhanushscience.info

Personal website of Dhanush S. (Dhanush Science): a scroll-driven intro, a one-page portfolio, and a blog ("Logbook").

## Stack
- Home page: static `public/index.html` (plain HTML/CSS/vanilla JS; GSAP + Lenis from jsdelivr). Styles in `public/css/`, scripts in `public/js/`.
- Astro builds the blog (`src/pages/blog`), projects (`src/pages/projects`), achievements, RSS (`/rss.xml`), sitemap (`/sitemap.xml`) and the 404 page.

## Run locally
```
npm ci
npx astro dev     # http://localhost:4321/  (home is at /index.html in dev)
npx astro build   # must pass before committing
```

## Content
- Blog posts: `src/content/blog/*.md` (title, description, date, optional thumbnail/cover, draft). Editable through Pages CMS (`.pages.yml`).
- Projects: `src/content/projects/*.md`, shown at `/projects/`. Achievements: `src/content/achievements/*.json`, shown at `/achievements/`. Both editable through Pages CMS.
- Home copy and the seven home project cards: `public/index.html` (not in the CMS).
- SEO/AEO files: `public/robots.txt`, `public/llms.txt`, `public/og-default.jpg`.

## Deploy
Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`. Redesign work lives on the `redesign` branch and reaches `main` through a PR.
