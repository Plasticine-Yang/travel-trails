# Xiaohongshu Audit Protocol

## 1. Browser Session Discipline (`ego-browser`)

- Inspect `await listTaskSpaces()` first. When the user already has a Xiaohongshu tab open in a `user`-owned space, claim it with `await claimTaskSpace(spaceId)` and adopt the existing Xiaohongshu tab without opening duplicate spaces.
- Never attempt to solve or bypass a login wall or CAPTCHA/human verification. Call `await task.handOff()`, leave `finish()` uncalled, and ask the user to complete verification in the browser.
- When research completes, release every `openedBy === "unknown"` tab via `await task.release(p.label)` before calling `await task.finish({ keep: [] })`, leaving the user's tab open.
- Never use the user's claimed space to preview local HTML files; launch a fresh `await taskSpace("verify ...")` for local verification and close it with `finish({ keep: [] })`.

## 2. Anti-Ad Filtering Rubric

Before clicking a search card, scan title, author, and engagement. Skip posts matching any shill pattern:
- Author names containing `文旅`, `国旅`, `旅行社`, `定制`, `严选`, `探店`, `官方`, `主理人`, or agency handles.
- Clickbait superlatives without concrete trade-offs (`封神`, `闭眼冲`, `保姆级`, `绝美`) paired with `私信`, `扣1`, `领攻略`, or pinned booking links.
- Comment sections dominated by short bot replies (`码住`, `冲`, `求路线`) with zero specific place critiques.

Prefer ordinary personal handles (`momo`, everyday nicknames) posting specific complaints, receipts, or candid comparisons (`避雷`, `劝退`, `客观评价`, `本地人`, `踩坑`, `实话`).

## 3. Comment-First Extraction Pattern

For every opened note modal:
1. Wait for `#detail-desc, .note-scroller`.
2. Scroll `.note-scroller` multiple times (`scrollTop += 600`, waiting ~400ms per step) so lazy-loaded comments render.
3. Extract `title`, `author`, `date`, `desc`, and the first **15–25 `.comment-item` entries** (capture commenter name, IP/province tag if shown, and full comment text).

## 4. Video Note Extraction Protocol (SRT + Key Frames + Comments)

Xiaohongshu travel videos frequently hide crucial details (bus fare cards, lighting/show timetables, fork arrows, map labels) in on-screen overlays that are never spoken aloud, while comment sections often overturn blogger shortcuts. Process video notes in three layers:

1. **Extract metadata, subtitles, and stream URL** inside `page.evaluate()`:
   - Read `window.__INITIAL_STATE__.note.noteDetailMap`: locate `note.video`.
   - Parse `JSON.parse(note.video.mediaV2)`:
     - Official Chinese subtitles: `video.subtitles["zh-CN"][0].url` (fallback: `video.subtitles.source[0].url`).
     - MP4 stream: `stream.h264[0].master_url` (fallback: `note.video.media.stream.h264[0].masterUrl`).
   - Fetch the `.srt` and `.mp4` via Node `fetch()` with `{ headers: { Referer: "https://www.xiaohongshu.com/" } }` into the conversation scratch directory (never save raw downloaded Xiaohongshu videos inside the git repository).
2. **Read both speech and visual overlays**:
   - Read the full `.srt` transcript first to index timestamps for transport, lodging, tickets, forks, and schedules.
   - Generate tiled contact sheets with `ffmpeg` (`-vf "fps=1/6,scale=360:480,tile=3x2"`), plus targeted high-res frames (`-ss <sec> -frames:v 1`) or `fps=1` mini-sheets around dense tables/signs, and inspect them with `read_file`. Note: macOS Homebrew `ffmpeg` may lack `drawtext`, so avoid relying on it in filtergraphs.
   - Treat unnamed "friend recommended" spots with covered signs as unverified until independently audited.
3. **Cross-check with the video's comment section**:
   - Scroll `.note-scroller` and extract top human comments alongside the video. Whenever top commenters contradict a video shortcut (e.g., skipping a scenic trail via a tunnel, ignoring winter washroom/shower conditions), preserve both viewpoints as a conditional rule (weather/time-dependent).
   - If the browser is not logged into Xiaohongshu, note transparently that unlogged sessions expose full SRT + MP4 + ~10 top comments, while expanding sub-replies or loading deeper comments requires the user to sign in via `task.handOff()`. Never bypass login or CAPTCHA gates.

## 5. Revision Rules From Comment Findings

- **Food**: When local commenters repeatedly flag a famous spot as oily, degraded, or tourist-only, remove it from the itinerary and adopt the specific neighborhood shop named by local commenters.
- **Timing & Queues**: When real visitors report holiday slot exhaustion or single-gate congestion (e.g., afternoon entry failing to book shows, afternoon cableway queues >1.5h), shift arrival earlier, remove midday detours, or add a strict cutoff rule.
- **Lodging**: When real guests report deal-breaking seasonal drawbacks (e.g., winter pipe freezing / no shower on high summits), replace the primary pick with a verified option at the right elevation/tier (e.g., mid-mountain floor-heated rooms or scenic-area valley stays) and surface any residual winter caveats transparently alongside concrete alternatives.
