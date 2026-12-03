# Anthropic Claude UI & Multi-Trip Portal Spec

## 1. Visual Tokens & Typography

Apply the warm light-only editorial Anthropic Claude palette and avoid busy dot-grid backgrounds or loud thick rainbow card borders:

- **Light Palette (`:root`)**:
  - `--bg: #F5F4EF` (warm parchment canvas)
  - `--band: #EFECE3`, `--band-line: #DCD6C8` (quiet oatmeal day bands)
  - `--card: #FFFFFF`, `--card-subtle: #FAF9F5`, `--line: #E3DFD4`
  - `--ink: #141413`, `--ink-2: #5E5D59`, `--muted: #87867F`
  - `--clay: #D97757`, `--clay-deep: #B85838`, `--clay-soft: rgba(217, 119, 87, 0.11)`
  - Subtle earthy day accents: `--d1: #C15F3C`, `--d2: #9E7632`, `--d3: #387266`, `--d4: #476282`
- **Typography**:
  - Headings (`h1`, `.day-sub`, `.card-title`): `"Newsreader", "Source Serif 4", "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`
  - Body & metadata: system sans with `font-variant-numeric: tabular-nums` on times, prices, and distances.
- **No Theme Switching**: Keep both the portal and trip pages strictly in this warm parchment light style without dark-mode CSS or light/dark toggle buttons.

## 2. Minimal Portal Rules (`index.html`)

- **Topbar only**: Left brand mark `✦ Travel Trails`; right search input (`width: 280px` on desktop) with a concise placeholder (`"搜索目的地或景点"`) that never clips.
- **Zero fluff**: No hero marketing headline or explanatory paragraph, no tag filter bar, no preview/audit modal, no tag pills on cards, and no developer placeholder cards (`data/trips.json`, `trips/<slug>/`, or Skill hints).
- **Full-card navigation**: Render each trip in `data/trips.json` inside a 2-column responsive grid as one clickable `<a class="trip-card">` linking directly to `trips/<slug>/index.html`, showing cover photo + date badge, 4-photo filmstrip, serif title, route line, concise summary of attractions, and a subtle `"查看路线 →"` cue.

## 3. Single-Canvas S-Curve Trip Page Rules

- Keep the entire trip in one continuous S-curve flow (odd days L→R, even days R→L via `flex-direction: row-reverse` on desktop, stacking vertically below `1260px`).
- Keep `.topbar` ultra-lean (`← 返回行程总览` + concise serif title only, **no redundant summary tag pills**); make `.topbar` `position: static` on mobile (`<= 768px`) so it never occludes content while scrolling.
- Include a **shared-axis chronological Time Strip (`.timeline-band`, e.g., `07:00 – 24:00`)** directly above Day 1 so the reader can see at a glance which hour is spent where across all days (uniformly spaced ruler ticks with zero right-edge collision, color-coded by sight/food/transit/hotel, interactive live hover readout, click-to-scroll & pulse highlight on the matching `#stop-XX` card). On mobile (`<= 768px`), switch `.timeline-band` to a **day-tabbed vertical chronological agenda list** so every time slot and place displays in full with zero truncation or awkward horizontal scroll.
- Lead every `.stop-card` with a prominent **clock-window pill** (`.card-time-pill`, `tabular-nums`, e.g. `12:50–16:45`), explicit duration + category tag, and a clean `.card-loc` location subline right under the title so times and places are never buried inside bullet copy.
- Place **distance (`km`) + taxi/transit duration** directly inside `.conn-pill` above each `1.5px` SVG arrow connector, and summarize overnight hotel & next-morning departure on the U-turn `.uturn-badge` between consecutive days. When stacking vertically below `1260px`, give rotated `.arrow-svg` a square layout box (`28px × 28px`) and auto-sized `.conn-pill` so downward arrows never overlap pill text, and hide desktop-only reading-direction hints.
- Embed spot photos via relative paths (`assets/<spot>.jpg`) inside `.photo-wrap` with a click-to-zoom lightbox modal; include `"← 返回行程总览"` (`../../index.html`) in `.topbar`, and omit dark/light toggles and browser print-PDF buttons.
- When an overview video is requested, place `assets/overview.mp4` (`1280×720` H.264/AAC with `+faststart`), `assets/video_poster.jpg`, and `assets/video_meta.json` inside `trips/<slug>/assets/` and embed an editorial `.video-band` (`<video controls poster="assets/video_poster.jpg">` + interactive day chapter jump list + collapse toggle) at the top of `<main class="canvas">`.
- Place optional non-commercial alternatives inside a subtle dashed `.branch-strip` under the relevant day band, and summarize Xiaohongshu comment audit findings inside `.audit-band` near the footer.

## 4. Portal Registry (`data/trips.json`)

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
  "summary": "Concise 1-sentence summary of core sights & experiences",
  "highlights": ["D1 ...", "D2 ..."],
  "auditNotes": ["Pitfall 1 fixed ...", "Pitfall 2 fixed ..."],
  "url": "trips/<slug>/index.html"
}
```
Always bake `data/trips.json` inline inside root `index.html` via `scripts/build.py` so opening `index.html` via `file://` works identically to GitHub Pages. Keep `.nojekyll` at repo root.
