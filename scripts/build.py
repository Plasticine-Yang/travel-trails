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
    all_tags = []
    for t in trips:
        for tag in t.get("tags", []):
            if tag not in all_tags:
                all_tags.append(tag)
    tags_json = json.dumps(all_tags, ensure_ascii=False)

    portal_doc = f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Travel Trails · 个人旅行全景路线集</title>
  <script>
    if (localStorage.getItem('travel-trails-theme') === 'dark') {{
      document.documentElement.classList.add('dark');
    }}
  </script>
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
    html.dark {{
      --bg: #1B1A18;
      --band: #23221F;
      --card: #2A2926;
      --card-subtle: #2F2E2A;
      --ink: #F4F3EE;
      --ink-2: #B3B1A7;
      --muted: #8B897F;
      --line: #3A3833;
      --clay: #E08B6C;
      --clay-deep: #E79B7E;
      --clay-soft: rgba(224, 139, 108, 0.14);
      --shadow: 0 2px 6px rgba(0, 0, 0, 0.3), 0 10px 24px rgba(0, 0, 0, 0.25);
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
      padding: 14px 32px;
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
    }}
    .claude-mark {{ color: var(--clay); font-size: 18px; }}
    .btn {{
      cursor: pointer;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--ink);
      padding: 7px 14px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 500;
      font-family: var(--sans);
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }}
    .btn:hover {{ border-color: var(--clay); background: var(--card-subtle); }}
    .btn-primary {{
      background: var(--clay);
      border-color: var(--clay);
      color: #fff;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }}
    .btn-primary:hover {{
      background: var(--clay-deep);
      border-color: var(--clay-deep);
    }}
    .wrap {{
      max-width: 1220px;
      margin: 0 auto;
      padding: 36px 28px 60px;
    }}
    .hero {{
      margin-bottom: 28px;
    }}
    .hero h1 {{
      margin: 0 0 8px;
      font-family: var(--serif);
      font-size: clamp(26px, 3.2vw, 36px);
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.25;
    }}
    .hero p {{
      margin: 0;
      color: var(--ink-2);
      font-size: 15px;
      max-width: 720px;
    }}
    .controls {{
      background: var(--band);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 14px 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 24px;
    }}
    .search-box {{
      flex: 1 1 260px;
      max-width: 380px;
      position: relative;
    }}
    .search-box input {{
      width: 100%;
      padding: 8px 14px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--ink);
      font-size: 13.5px;
      font-family: var(--sans);
      outline: none;
    }}
    .search-box input:focus {{
      border-color: var(--clay);
    }}
    .filter-pills {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }}
    .filter-pill {{
      cursor: pointer;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--ink-2);
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 500;
      font-family: var(--sans);
      transition: all 0.15s ease;
    }}
    .filter-pill.active {{
      background: var(--clay-soft);
      border-color: color-mix(in srgb, var(--clay) 45%, var(--line));
      color: var(--clay-deep);
      font-weight: 600;
    }}
    .grid {{
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }}
    .trip-card {{
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 18px;
      overflow: hidden;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      transition: transform 0.18s ease, border-color 0.18s ease;
    }}
    .trip-card:hover {{
      transform: translateY(-2px);
      border-color: color-mix(in srgb, var(--clay) 48%, var(--line));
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
      background: rgba(20, 20, 19, 0.78);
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
      padding: 18px 20px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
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
    .tag-row {{
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }}
    .tag {{
      font-size: 11.5px;
      padding: 2px 9px;
      border-radius: 999px;
      background: var(--card-subtle);
      border: 1px solid var(--line);
      color: var(--ink-2);
    }}
    .card-actions {{
      margin-top: auto;
      padding-top: 8px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }}
    .future-card {{
      border: 1.5px dashed var(--line);
      border-radius: 18px;
      background: var(--card-subtle);
      padding: 28px 24px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 10px;
      color: var(--ink-2);
    }}
    .future-card h3 {{
      margin: 0;
      font-family: var(--serif);
      font-size: 19px;
      color: var(--ink);
    }}
    .future-card code {{
      background: var(--band);
      border: 1px solid var(--line);
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 12.5px;
      color: var(--clay-deep);
    }}
    .modal-mask {{
      position: fixed;
      inset: 0;
      background: rgba(20, 20, 19, 0.72);
      backdrop-filter: blur(5px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 24px;
      z-index: 80;
    }}
    .modal-mask.open {{ display: flex; }}
    .modal {{
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 18px;
      max-width: 680px;
      width: 100%;
      max-height: 86vh;
      overflow-y: auto;
      padding: 24px 26px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
    }}
    .modal-head {{
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 14px;
    }}
    .modal-head h3 {{
      margin: 0;
      font-family: var(--serif);
      font-size: 20px;
    }}
    .modal-sec {{
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--line);
      font-size: 13px;
      color: var(--ink-2);
    }}
    .modal-sec strong {{
      display: block;
      color: var(--ink);
      margin-bottom: 6px;
      font-size: 13.5px;
    }}
    .modal-sec ul {{
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }}
    .modal-foot {{
      margin-top: 18px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }}
    @media (max-width: 900px) {{
      .grid {{ grid-template-columns: 1fr; }}
    }}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <span class="claude-mark">✦</span>
      <span>Travel Trails</span>
    </div>
    <button class="btn" onclick="toggleTheme()">深色 / 浅色</button>
  </header>

  <main class="wrap">
    <section class="hero">
      <h1>每次出发的全景实景路线集</h1>
      <p>沉淀每一次通过小红书非广告帖与真人评论区逐项排雷后的可执行路线：包含航班住宿、打车公里数、无踩雷地道美食与实景图集。</p>
    </section>

    <section class="controls">
      <div class="search-box">
        <input id="search-input" type="search" placeholder="搜索目的地、景点、日期或关键词（如 老君山 / 万岁山 / 无牛肉）..." oninput="renderTrips()" />
      </div>
      <div class="filter-pills" id="filter-pills"></div>
    </section>

    <section class="grid" id="trip-grid"></section>
  </main>

  <div class="modal-mask" id="preview-mask" onclick="closePreview(event)">
    <div class="modal" onclick="event.stopPropagation()">
      <div class="modal-head">
        <div>
          <h3 id="pv-title"></h3>
          <div id="pv-route" class="route-line" style="margin-top:4px;"></div>
        </div>
        <button class="btn" onclick="closePreview()">关闭</button>
      </div>
      <div class="modal-sec">
        <strong>机酒核心</strong>
        <div id="pv-flights"></div>
        <ul id="pv-hotels" style="margin-top:6px;"></ul>
      </div>
      <div class="modal-sec">
        <strong>每日主线</strong>
        <ul id="pv-highlights"></ul>
      </div>
      <div class="modal-sec">
        <strong>小红书评论区真人排雷摘要</strong>
        <ul id="pv-audit"></ul>
      </div>
      <div class="modal-foot">
        <button class="btn" onclick="closePreview()">留在本页</button>
        <a id="pv-link" class="btn btn-primary" href="#">进入完整 S 形实景大图 →</a>
      </div>
    </div>
  </div>

  <script>
    const TRIPS = {trips_json};
    const ALL_TAGS = {tags_json};
    let activeTag = '全部';

    function toggleTheme() {{
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('travel-trails-theme', isDark ? 'dark' : 'light');
    }}

    function renderFilters() {{
      const box = document.getElementById('filter-pills');
      const tags = ['全部', ...ALL_TAGS];
      box.innerHTML = tags.map(tag => `
        <button class="filter-pill ${{tag === activeTag ? 'active' : ''}}" onclick="setTag('${{tag}}')">${{tag}}</button>
      `).join('');
    }}

    function setTag(tag) {{
      activeTag = tag;
      renderFilters();
      renderTrips();
    }}

    function openPreview(id) {{
      const t = TRIPS.find(x => x.id === id);
      if (!t) return;
      document.getElementById('pv-title').textContent = t.title;
      document.getElementById('pv-route').textContent = `${{t.dates}} · ${{t.route}}`;
      document.getElementById('pv-flights').textContent = t.flights;
      document.getElementById('pv-hotels').innerHTML = t.hotels.map(h => `<li>${{h}}</li>`).join('');
      document.getElementById('pv-highlights').innerHTML = t.highlights.map(h => `<li>${{h}}</li>`).join('');
      document.getElementById('pv-audit').innerHTML = t.auditNotes.map(n => `<li>${{n}}</li>`).join('');
      document.getElementById('pv-link').href = t.url;
      document.getElementById('preview-mask').classList.add('open');
    }}

    function closePreview(e) {{
      if (!e || e.target.id === 'preview-mask') {{
        document.getElementById('preview-mask').classList.remove('open');
      }}
    }}

    function renderTrips() {{
      const q = document.getElementById('search-input').value.trim().toLowerCase();
      const filtered = TRIPS.filter(t => {{
        const matchTag = activeTag === '全部' || t.tags.includes(activeTag);
        const hay = [t.title, t.route, t.summary, ...t.destinations, ...t.tags, ...t.highlights].join(' ').toLowerCase();
        return matchTag && (!q || hay.includes(q));
      }});

      const cards = filtered.map(t => `
        <article class="trip-card">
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
            <div class="tag-row">
              ${{t.tags.map(tag => `<span class="tag">${{tag}}</span>`).join('')}}
            </div>
            <div class="card-actions">
              <a class="btn btn-primary" href="${{t.url}}">进入全景实景大图 →</a>
              <button class="btn" onclick="openPreview('${{t.id}}')">行程速览与排雷</button>
            </div>
          </div>
        </article>
      `).join('');

      const addCard = `
        <div class="future-card">
          <h3>＋ 下一段旅途</h3>
          <p style="margin:0;font-size:13.5px;">后续每次新规划只需直接调用 <code>/travel-trails</code> Skill，自动完成小红书非广告帖与真人评论区排雷、Claude 风格实景大图制作，并新增收录到本门户首页。</p>
          <p style="margin:0;font-size:12.5px;color:var(--muted);">数据注册表：<code>data/trips.json</code> · 行程目录：<code>trips/&lt;slug&gt;/</code></p>
        </div>
      `;

      document.getElementById('trip-grid').innerHTML = cards + addCard;
    }}

    document.addEventListener('keydown', (e) => {{
      if (e.key === 'Escape') closePreview();
    }});

    renderFilters();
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
