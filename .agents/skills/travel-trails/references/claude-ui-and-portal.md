# Anthropic Claude UI & Multi-Trip Portal Spec

## 1. Visual Tokens & Typography

Apply the warm editorial Anthropic Claude palette and avoid busy dot-grid backgrounds or loud thick rainbow card borders:

- **Light Mode (`:root`)**:
  - `--bg: #F5F4EF` (warm parchment canvas)
  - `--band: #EFECE3`, `--band-line: #DCD6C8` (quiet oatmeal day bands)
  - `--card: #FFFFFF`, `--card-subtle: #FAF9F5`, `--line: #E3DFD4`
  - `--ink: #141413`, `--ink-2: #5E5D59`, `--muted: #87867F`
  - `--clay: #D97757`, `--clay-deep: #B85838`, `--clay-soft: rgba(217, 119, 87, 0.11)`
  - Subtle earthy day accents: `--d1: #C15F3C`, `--d2: #9E7632`, `--d3: #387266`, `--d4: #476282`
- **Dark Mode (`html.dark`)**:
  - `--bg: #1B1A18`, `--band: #23221F`, `--card: #2A2926`, `--card-subtle: #2F2E2A`, `--line: #3A3833`
  - `--ink: #F4F3EE`, `--ink-2: #B3B1A7`, `--clay: #E08B6C`, `--clay-deep: #E79B7E`
- **Typography**:
  - Headings (`h1`, `.day-sub`, `.card-title`): `"Newsreader", "Source Serif 4", "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`
  - Body & metadata: system sans with `font-variant-numeric: tabular-nums` on times, prices, and distances.
- **Theme Persistence**: Sync dark/light mode across portal and trip pages using `localStorage.getItem('travel-trails-theme')`.

## 2. Single-Canvas S-Curve Trip Page Rules

- Keep the entire trip in one continuous S-curve flow (odd days L→R, even days R→L via `flex-direction: row-reverse` on desktop, stacking vertically below `1260px`).
- Place **distance (`km`) + taxi/transit duration** directly inside `.conn-pill` above each `1.5px` SVG arrow connector, and summarize overnight hotel & next-morning departure on the U-turn `.uturn-badge` between consecutive days.
- Embed spot photos via relative paths (`assets/<spot>.jpg`) inside `.photo-wrap` with a click-to-zoom lightbox modal; include `"← 返回行程总览"` (`../../index.html`) in `.topbar`, and omit browser print-PDF buttons.
- Place optional non-commercial alternatives inside a subtle dashed `.branch-strip` under the relevant day band, and summarize Xiaohongshu comment audit findings inside `.audit-band` near the footer.

## 3. Portal Registry (`data/trips.json`)

Each entry in `data/trips.json` must provide:
```json
{
  "id": "2026-12-henan",
  "slug": "2026-12-henan",
  "title": "Trip Title",
  "route": "Origin → Stops → Return",
  "dates": "YYYY.MM.DD – YYYY.MM.DD",
  "days": 4,
  "nights": 3,
  "origin": "City",
  "destinations": ["City1", "City2"],
  "tags": ["Tag1", "Tag2"],
  "cover": "trips/<slug>/assets/<cover>.jpg",
  "gallery": ["trips/<slug>/assets/<img1>.jpg"],
  "flights": "Flight summary",
  "hotels": ["Hotel 1", "Hotel 2"],
  "summary": "1-2 sentence audit summary",
  "highlights": ["D1 ...", "D2 ..."],
  "auditNotes": ["Pitfall 1 fixed ...", "Pitfall 2 fixed ..."],
  "url": "trips/<slug>/index.html"
}
```
Always bake `data/trips.json` inline inside root `index.html` via `scripts/build.py` so opening `index.html` via `file://` works identically to GitHub Pages. Keep `.nojekyll` at repo root.
