# Godrej Blue — Google-Ranking SEO Blogs & Pillar Guides Package

This package consolidates your **270 thin/overlapping markdown files** (195 `-topic-` doorway duplicates, 25 70-word cluster stubs, and 50 repetitive summaries) into **12 deeply researched, zero-cannibalization, E-E-A-T-optimized flagship guides** built directly from your verified official brochure (`project.json`), WBRERA filing (`WBRERA/P/KOL/2024/002211`), and Kolkata micro-market data.

## Package Structure (Drop-In Compatible With Your React/Vite Repo)

1. **`content/godrej-blue-blogs/` (6 Cornerstone Cluster Pillar Guides + `articles_metadata.json`)**
   - Drop directly over `Godrej blue/content/godrej-blue-blogs/` (delete the old 50 thin cluster files first).
   - Feeds `frontend/scripts/build-clusters.mjs` automatically, including structured `## Frequently Asked Questions` for `FAQPage` JSON-LD schema.
2. **`kolkata-38-blogs/godrej-blue-blogs/blogs/` (6 Flagship Blog Articles)**
   - Drop directly over `Godrej blue/kolkata-38-blogs/godrej-blue-blogs/blogs/` (replace old thin files).
   - Compatible with `frontend/scripts/build-blogs.mjs` (`{{PUBLISHER_NAME}}`, `{{PUBLISHER_ROLE}}`, `{{AGENT_RERA}}` placeholders auto-populate from `publisherConfig.json`).
   - Staggered publish dates: **3 live immediately** (`2026-12-08`, `2026-12-10`, `2026-12-14`) + **3 scheduled weekly** (`2026-12-18`, `2026-12-22`, `2026-12-26`) for natural Google crawl velocity.
3. **`redirects-301-map.json` & `redirects-301-map.csv` (270 Old URLs -> 12 Flagship Pillars)**
   - Preserves 100% of any existing Google indexation/backlinks by 301-redirecting every retired thin URL to its exact semantic pillar.

## Express 301 Redirect Drop-In (for `backend/server.js`)

Place `redirects-301-map.json` into `frontend/src/data/redirects-301-map.json` and add this middleware before static serving in `backend/server.js`:

```js
const REDIRECT_MAP_PATH = path.join(__dirname, '..', 'frontend', 'src', 'data', 'redirects-301-map.json');
const REDIRECT_MAP = fs.existsSync(REDIRECT_MAP_PATH)
  ? JSON.parse(fs.readFileSync(REDIRECT_MAP_PATH, 'utf8'))
  : {};

app.use((req, res, next) => {
  const target = REDIRECT_MAP[req.path] || REDIRECT_MAP[req.path.replace(/\/+$/, '')];
  if (target && target !== req.path) {
    return res.redirect(301, target);
  }
  next();
});
```

## Pre-Build Checklist
1. Update `frontend/src/data/publisherConfig.json` with your real agency name, WBRERA Agent ID, `"publishAllImmediately": false`, and `"includeLegacyThinBlogs": false`.
2. Empty or remove the 220 thin legacy articles from `frontend/src/data/existingBlogs.json` (set to `[]`).
3. Run `npm run build` and verify `sitemap.xml` contains clean canonical URLs with zero thin stubs or future-dated pages.
4. Submit only `https://godrejblue.co/sitemap.xml` in Google Search Console.
