import json
import os
import sys

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT_DIR, "scripts"))

from render_henan import build_henan

DATA_FILE = os.path.join(ROOT_DIR, "data", "trips.json")
PORTAL_HTML = os.path.join(ROOT_DIR, "index.html")


def render_portal(trips):
    for t in trips:
        for rel in [t["cover"], *t.get("gallery", [])]:
            full = os.path.join(ROOT_DIR, rel)
            if not os.path.isfile(full):
                raise SystemExit(f"MISSING PORTAL IMAGE: {full}")

    trips_json = json.dumps(trips, ensure_ascii=False)

    portal_doc = f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Travel Trails</title>
  <style>
    :root {{
      --bg: #F5F4EF;
      --band: #EFECE3;
      --card: #FFFFFF;
      --card-subtle: #FAF9F5;
      --ink: #141413;
      --ink-2: #5E5D59;
      --muted: #87867F;
      --line: #E3DFD4;
      --clay: #D97757;
      --clay-deep: #B85838;
      --clay-soft: rgba(217, 119, 87, 0.11);
      --shadow: 0 1px 2px rgba(20, 20, 19, 0.04), 0 6px 18px rgba(20, 20, 19, 0.04);
      --serif: "Newsreader", "Source Serif 4", "Songti SC", "STSong", "Noto Serif SC", Georgia, serif;
      --sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Inter", "Microsoft YaHei", sans-serif;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      font-family: var(--sans);
      color: var(--ink);
      background-color: var(--bg);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }}
    .topbar {{
      position: sticky;
      top: 0;
      z-index: 30;
      background: color-mix(in srgb, var(--bg) 92%, transparent);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--line);
    }}
    .topbar-inner {{
      max-width: 1160px;
      margin: 0 auto;
      padding: 14px 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }}
    .brand {{
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--serif);
      font-size: 19px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }}
    .claude-mark {{ color: var(--clay); font-size: 18px; line-height: 1; }}
    .search-box {{
      position: relative;
      width: 280px;
      max-width: 100%;
    }}
    .search-icon {{
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      width: 15px;
      height: 15px;
      color: var(--muted);
      pointer-events: none;
    }}
    .search-box input {{
      width: 100%;
      padding: 8px 14px 8px 36px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--ink);
      font-size: 13.5px;
      font-family: var(--sans);
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }}
    .search-box input::placeholder {{
      color: var(--muted);
    }}
    .search-box input:focus {{
      border-color: var(--clay);
      box-shadow: 0 0 0 3px var(--clay-soft);
    }}
    .wrap {{
      max-width: 1160px;
      margin: 0 auto;
      padding: 28px 28px 64px;
    }}
    .grid {{
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
    }}
    .trip-card {{
      text-decoration: none;
      color: inherit;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 18px;
      overflow: hidden;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    }}
    .trip-card:hover {{
      transform: translateY(-2px);
      border-color: color-mix(in srgb, var(--clay) 48%, var(--line));
      box-shadow: 0 4px 12px rgba(20, 20, 19, 0.06), 0 12px 26px rgba(20, 20, 19, 0.06);
    }}
    .cover-area {{
      position: relative;
      aspect-ratio: 16 / 9;
      background: var(--band);
      overflow: hidden;
    }}
    .cover-area img.cover-img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.35s ease;
    }}
    .trip-card:hover .cover-img {{
      transform: scale(1.03);
    }}
    .date-badge {{
      position: absolute;
      left: 14px;
      top: 14px;
      background: rgba(20, 20, 19, 0.76);
      color: #F5F4EF;
      font-size: 12px;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 999px;
      font-variant-numeric: tabular-nums;
      backdrop-filter: blur(6px);
    }}
    .filmstrip {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
      padding: 4px;
      background: var(--card-subtle);
      border-top: 1px solid var(--line);
      border-bottom: 1px solid var(--line);
    }}
    .filmstrip img {{
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      border-radius: 6px;
      display: block;
    }}
    .card-body {{
      padding: 18px 22px 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }}
    .card-body h2 {{
      margin: 0;
      font-family: var(--serif);
      font-size: 20px;
      font-weight: 600;
      line-height: 1.3;
    }}
    .route-line {{
      font-size: 13px;
      font-weight: 600;
      color: var(--clay-deep);
    }}
    .summary {{
      margin: 0;
      font-size: 13.5px;
      color: var(--ink-2);
    }}
    .card-link {{
      margin-top: auto;
      padding-top: 8px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 500;
      color: var(--clay-deep);
    }}
    .card-link .arrow {{
      transition: transform 0.16s ease;
    }}
    .trip-card:hover .card-link .arrow {{
      transform: translateX(3px);
    }}
    .empty-state {{
      grid-column: 1 / -1;
      text-align: center;
      padding: 56px 24px;
      border: 1px dashed var(--line);
      border-radius: 16px;
      background: var(--card-subtle);
      color: var(--muted);
      font-size: 14px;
    }}
    @media (max-width: 860px) {{
      .grid {{ grid-template-columns: 1fr; }}
    }}
    @media (max-width: 640px) {{
      .topbar-inner {{
        flex-direction: column;
        align-items: stretch;
        padding: 12px 18px;
        gap: 10px;
      }}
      .search-box {{ width: 100%; }}
      .wrap {{ padding: 20px 18px 48px; }}
    }}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span class="claude-mark">✦</span>
        <span>Travel Trails</span>
      </div>
      <div class="search-box">
        <svg class="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <circle cx="9" cy="9" r="6" />
          <line x1="13.5" y1="13.5" x2="17.5" y2="17.5" stroke-linecap="round" />
        </svg>
        <input id="search-input" type="search" placeholder="搜索目的地或景点" oninput="renderTrips()" aria-label="搜索行程" />
      </div>
    </div>
  </header>

  <main class="wrap">
    <section class="grid" id="trip-grid"></section>
  </main>

  <script>
    const TRIPS = {trips_json};

    function renderTrips() {{
      const q = document.getElementById('search-input').value.trim().toLowerCase();
      const filtered = TRIPS.filter(t => {{
        const hay = [t.title, t.route, t.summary, t.dates, ...(t.destinations || []), ...(t.highlights || [])].join(' ').toLowerCase();
        return !q || hay.includes(q);
      }});

      const grid = document.getElementById('trip-grid');
      if (!filtered.length) {{
        grid.innerHTML = '<div class="empty-state">没有匹配的行程</div>';
        return;
      }}

      grid.innerHTML = filtered.map(t => `
        <a class="trip-card" href="${{t.url}}">
          <div class="cover-area">
            <img class="cover-img" src="${{t.cover}}" alt="${{t.title}}" />
            <span class="date-badge">${{t.dates}} · ${{t.days}}天${{t.nights}}晚</span>
          </div>
          <div class="filmstrip">
            ${{t.gallery.map(g => `<img src="${{g}}" alt="${{t.title}} 实景" />`).join('')}}
          </div>
          <div class="card-body">
            <h2>${{t.title}}</h2>
            <div class="route-line">${{t.route}}</div>
            <p class="summary">${{t.summary}}</p>
            <div class="card-link">
              <span>查看路线</span>
              <span class="arrow">→</span>
            </div>
          </div>
        </a>
      `).join('');
    }}

    renderTrips();
  </script>
</body>
</html>
"""

    with open(PORTAL_HTML, "w", encoding="utf-8") as f:
        f.write(portal_doc)
    print("BUILT_PORTAL:", PORTAL_HTML, "SIZE:", os.path.getsize(PORTAL_HTML), "bytes")


if __name__ == "__main__":
    build_henan()
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        trips = json.load(f)
    render_portal(trips)
