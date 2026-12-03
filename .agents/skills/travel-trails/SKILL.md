---
name: travel-trails
description: >-
  Plan real-world travel itineraries audited against non-ad Xiaohongshu posts, video guides (SRT subtitles + key-frame visual tables/maps), and human comment sections, render them as single-canvas Anthropic Claude-styled S-curve HTML maps with embedded local photos and point-to-point taxi/transit distances, and publish them to the travel-trails multi-trip GitHub Pages portal. Use when planning a new trip, summarizing a Xiaohongshu video or post into a route, reviewing or de-shilling an existing itinerary with Xiaohongshu comments, or adding/deploying a trip in travel-trails.
---

# Travel Trails

End-to-end travel planner that audits routes through genuine Xiaohongshu comments, compiles one self-contained Anthropic Claude-styled S-curve visual page per trip, and publishes to this repository (`Plasticine-Yang/travel-trails`).

## Workflow

Execute these 5 steps in order. Every step ends on a verifiable state before moving on.

### 1. Lock Hard Constraints First
Capture the user's non-negotiable parameters before searching:
- **Dates & endpoints**: departure city/time, return city/time, target stops.
- **Transport & lodging preferences**: specific flights, HSR stations, hotel brands (e.g., 华住会).
- **Dietary & style filters**: foods excluded (e.g., `不吃牛肉`), preference for non-commercial local shops over tourist streets.
- **Completion criterion**: every constraint listed explicitly so later steps never contradict it.

### 2. Deep Anti-Ad Xiaohongshu Audit (`ego-browser`) + Objective Checks (`search_web`)
Read [Xiaohongshu Audit Protocol](references/xiaohongshu-audit.md) before launching `ego-browser`.
- Claim the user's open Xiaohongshu space (or open a fresh space) and run targeted 避雷/真实/本地人 searches across: lodging, local food, key attractions, and transit bottlenecks.
- Filter out agency/MCN/shill posts; open **2 genuine non-ad posts per topic**, scroll the modal comment list, and extract **15–25 real comments + sub-comments** per post.
- **When processing Xiaohongshu video notes** (including user-shared links): extract official `.srt` subtitles and the MP4 stream from `window.__INITIAL_STATE__` into a scratch folder, render timestamped `ffmpeg` contact sheets to read on-screen maps/price tables/schedules via `read_file`, and cross-check every video claim against real comments (do not blindly adopt blogger shortcuts or unnamed sponsored plugs).
- Use `search_web` only for objective schedules/closures/prices (flight timetables, HSR durations, winter opening hours, cableway ticket validity, winter hotel heating/water policies).
- Revise the route around real comment pitfalls (swap tourist traps for comment-verified local spots, replace lodging with unacceptable seasonal drawbacks, tighten cutoff buffers).
- Always `release()` any `openedBy === "unknown"` tab and call `finish({ keep: [] })` when browser research ends.
- **Completion criterion**: concrete pitfall list backed by named real posts/videos/comments, zero unverified food/hotel picks, user's browser tabs preserved.

### 3. Gather & Visually Verify Real Scenic Photos
Save 1 clean, text-banner-free photograph per core landmark into `trips/<slug>/assets/<spot>.jpg`:
- Prefer Wikimedia Commons API (`iiurlwidth=960`) or clean photography extracted via `page.fetch()`.
- Resize with `sips -Z 900 <file>` so pages load fast on GitHub Pages.
- Inspect every downloaded image with `read_file` to confirm subject accuracy and absence of watermarks or promo banners.
- **Completion criterion**: every photo referenced in the trip exists locally in `trips/<slug>/assets/` and passed visual inspection.

### 4. Build Claude-Styled Trip Page & Register in Portal
Read [Claude UI & Portal Spec](references/claude-ui-and-portal.md) before authoring HTML/CSS.
- Create `scripts/render_<slug>.py` generating `trips/<slug>/index.html`:
  - Single continuous S-curve (L→R odd days, R→L even days) inside warm parchment (`#F5F4EF`) light-only Claude styling.
  - Inline distance (`km`) + taxi/transit duration pills on every arrow connector and U-turn bridge.
  - Inline `assets/<spot>.jpg` thumbnails with click-to-zoom lightbox, `"← 返回行程总览"` (`../../index.html`), and an inline `"小红书非广告帖 & 评论区真人排雷复核"` strip.
  - Keep dark/light toggles and print-PDF buttons omitted, and enforce automated string checks for dietary exclusions.
- Append the trip entry to `data/trips.json` and run `python3 scripts/build.py` to rebuild both the trip page and root `index.html`.
- Open a **brand-new temporary** `ego-browser` TaskSpace (`taskSpace("verify travel-trails")`), inspect both `index.html` and `trips/<slug>/index.html` for `brokenCount === 0` and zero horizontal overflow, capture screenshots, visually verify via `read_file`, then close the temporary space with `finish({ keep: [] })`.
- **Completion criterion**: `build.py` passes with zero errors, visual screenshots inspected, zero broken images.

### 5. Commit, Push & Verify Live GitHub Pages
From the repository root:
- Commit changes (`git add -A && git commit -m "..."`) and `git push origin main`.
- Verify `gh api repos/Plasticine-Yang/travel-trails/pages/builds/latest` reaches `"status": "built"` and confirm `curl -sI` returns `HTTP 200` on both `https://plasticine-yang.github.io/travel-trails/` and `https://plasticine-yang.github.io/travel-trails/trips/<slug>/` (plus a sample `assets/*.jpg`).
- **Completion criterion**: live `HTTP 200` confirmed for portal, trip page, and image assets.
