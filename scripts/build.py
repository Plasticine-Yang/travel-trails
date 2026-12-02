import os

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPOTS_DIR = os.path.join(ROOT_DIR, "assets", "spots")
OUT_HTML = os.path.join(ROOT_DIR, "index.html")

SPOT_NAMES = [
    "longmen",
    "yingtianmen",
    "laojunshan",
    "gumu",
    "baimasi",
    "mingtang",
    "wansuishan",
    "shaolin",
    "sanhuangzhai",
    "henan_museum",
]

imgs = {}
for name in SPOT_NAMES:
    rel = f"assets/spots/{name}.jpg"
    full = os.path.join(ROOT_DIR, rel)
    if not os.path.isfile(full):
        raise SystemExit(f"MISSING IMAGE ASSET: {full}")
    imgs[name] = rel

def stop_card(step_no, kind, badge, title, lines, img_key=None, img_caption="", accent="var(--d1)"):
    photo_html = ""
    if img_key:
        photo_html = f"""
        <div class="photo-wrap" onclick="openLightbox(this)" data-caption="{img_caption}">
          <img src="{imgs[img_key]}" alt="{img_caption}" loading="eager" />
          <span class="zoom-hint">放大</span>
        </div>"""
    items_html = "".join(f"<li>{line}</li>" for line in lines)
    return f"""
      <article class="stop-card kind-{kind}" style="--accent: {accent};">
        <div class="card-top">
          <span class="step-num">{step_no}</span>
          <span class="kind-pill">{badge}</span>
        </div>
        <h3 class="card-title">{title}</h3>
        {photo_html}
        <ul class="card-meta">{items_html}</ul>
      </article>"""

def arrow_conn(dist_text, time_text, direction="right", accent="var(--d1)"):
    if direction == "right":
        svg = """<svg viewBox="0 0 64 16" class="arrow-svg" aria-hidden="true">
          <line x1="2" y1="8" x2="55" y2="8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <polyline points="49,3.5 56,8 49,12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>"""
    else:
        svg = """<svg viewBox="0 0 64 16" class="arrow-svg" aria-hidden="true">
          <line x1="62" y1="8" x2="9" y2="8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <polyline points="15,3.5 8,8 15,12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>"""
    return f"""
      <div class="connector dir-{direction}" style="--accent: {accent};">
        <div class="conn-pill">
          <span class="conn-dist">{dist_text}</span>
          <span class="conn-time">{time_text}</span>
        </div>
        {svg}
      </div>"""

def uturn(side, title, detail, accent_from, accent_to):
    return f"""
    <div class="uturn-row uturn-{side}">
      <div class="uturn-bridge" style="--from-c: {accent_from}; --to-c: {accent_to};">
        <div class="uturn-line"></div>
        <div class="uturn-badge">
          <strong>{title}</strong>
          <span>{detail}</span>
        </div>
        <svg viewBox="0 0 24 20" class="uturn-down" aria-hidden="true">
          <line x1="12" y1="1" x2="12" y2="16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <polyline points="7,11.5 12,16.5 17,11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>"""

d1_cards = [
    stop_card("01", "flight", "去程航班", "广州白云起飞", [
        "12.31 周四 <b>07:20</b> 南航 CZ3363",
        "<b>09:50</b> 落地洛阳北郊机场（LYA）",
        "飞行约 2.5 小时 · 早班不误下午石窟"
    ], accent="var(--d1)"),
    arrow_conn("约 10–11 km", "打车 20–30 分 (¥30–40)", "right", "var(--d1)"),
    stop_card("02", "hotel", "D1 住宿 · 华住会", "全季酒店（洛阳隋唐应天门店）", [
        "全季 5.0 新版 · 约 <b>¥350–700/晚</b>",
        "上午先到店寄存行李，轻装出发",
        "紧邻应天门北广场与九洲池"
    ], accent="var(--d1)"),
    arrow_conn("约 2.5 km", "打车约 8–10 分", "right", "var(--d1)"),
    stop_card("03", "food", "D1 午餐 · 本地老汤", "匡家驴肉汤 / 刘氏三兄弟羊肉汤", [
        "<b>全程无牛</b> · 丽景门/老城非网红老店",
        "清汤鲜醇配撕碎<b>死面饼丝 / 油旋</b>",
        "洛阳独有头锅汤文化，本地食客为主"
    ], accent="var(--d1)"),
    arrow_conn("约 13 km", "打车 20–25 分 (¥25–35)", "right", "var(--d1)"),
    stop_card("04", "spot", "核心景点", "龙门石窟（卢舍那大佛）", [
        "建议 <b>13:00 前</b>由西北门入，电瓶车省腿力",
        "重点看西山奉先寺卢舍那大佛与万佛洞",
        "冬令 <b>17:00 停检 / 18:00 清场</b>（无夜游）"
    ], img_key="longmen", img_caption="龙门石窟奉先寺卢舍那大佛（距全季打车20–25分，17:00停检）", accent="var(--d1)"),
    arrow_conn("约 12–13 km", "打车 20–25 分", "right", "var(--d1)"),
    stop_card("05", "spot", "跨年夜景", "应天门北广场", [
        "外广场<b>免费看亮灯与 3D 灯光秀</b>",
        "跳过高度商业化的洛邑古城",
        "明堂天堂在旁：仅在外广场顺便拍全景"
    ], img_key="yingtianmen", img_caption="洛阳应天门夜景（外广场免费赏灯，步行5–10分回全季）", accent="var(--d1)"),
    arrow_conn("老城约 1.5 km", "打车 6 分 / 饭后步8分回全季", "right", "var(--d1)"),
    stop_card("06", "food", "D1 晚餐 · 老城风味", "小街锅贴(猪肉) + 酸浆面 / 不翻汤", [
        "<b>全程无牛</b> · 认准原味<b>猪肉韭菜锅贴</b>",
        "配东大街<b>百岁不翻汤</b>与绿豆发酵<b>酸浆面</b>",
        "逛吃结束步行 300–800m（5–10分）回全季"
    ], accent="var(--d1)"),
]

d1_branch = f"""
  <div class="branch-strip">
    <div class="branch-head">
      <span class="branch-tag">洛阳顺路对照与备选插槽（不商业化）</span>
      <span class="branch-note">商业化严重的「洛邑古城」已跳过；明堂天堂外拍免费不花冤枉钱；古墓博物馆与白马寺适合有半天空档时替代</span>
    </div>
    <div class="branch-grid">
      <div class="mini-card">
        <div class="photo-wrap mini-photo" onclick="openLightbox(this)" data-caption="明堂天堂外观（左九层天堂塔、右明堂正殿，外拍免费；距应天门紧邻0.4km步行5分）">
          <img src="{imgs['mingtang']}" alt="明堂天堂外观" />
          <span class="zoom-hint">放大</span>
        </div>
        <div class="mini-body">
          <strong>明堂天堂（外拍免费）</strong>
          <span>紧邻应天门 0.4km · 步5分 · 内部玻璃栈道展品少，外拍夜景即够</span>
        </div>
      </div>
      <div class="mini-card">
        <div class="photo-wrap mini-photo" onclick="openLightbox(this)" data-caption="洛阳古墓博物馆（免费实名预约，真地下历代古墓群与壁画，距全季打车10–12km约20–25分）">
          <img src="{imgs['gumu']}" alt="洛阳古墓博物馆" />
          <span class="zoom-hint">放大</span>
        </div>
        <div class="mini-body">
          <strong>洛阳古墓博物馆（免费预约）</strong>
          <span>距全季 10–12km · 打车 20–25分 · 全国独一无二地下真古墓群</span>
        </div>
      </div>
      <div class="mini-card">
        <div class="photo-wrap mini-photo" onclick="openLightbox(this)" data-caption="洛阳白马寺（门票¥35，中国第一古刹+中印缅泰四国佛殿，距全季打车15–18km约30–40分）">
          <img src="{imgs['baimasi']}" alt="洛阳白马寺" />
          <span class="zoom-hint">放大</span>
        </div>
        <div class="mini-body">
          <strong>洛阳白马寺（门票 ¥35）</strong>
          <span>距全季 15–18km · 打车 30–40分 · 中国第一古刹+四国佛殿</span>
        </div>
      </div>
    </div>
  </div>"""

d2_cards = [
    stop_card("07", "food", "D2 早餐 · 退房寄箱", "南关张记豆腐汤 + 饼丝", [
        "<b>无牛素/丸子热汤</b> · 油豆腐+粉条+嫩豆腐",
        "退房并将<b>大行李箱寄存在全季</b>（或山脚中心）",
        "08:00 拼车/包车出发（普通出租超¥300不建议）"
    ], accent="var(--d2)"),
    arrow_conn("约 150 km", "拼车/包车 2–2.5 小时", "left", "var(--d2)"),
    stop_card("08", "transit", "索道全坐上山", "老君山游客中心 → 一二级索道", [
        "<b>12:30 前</b>抵达 · 大门票 <b>¥100</b>（2日有效）",
        "<b>分开买单程</b>：一级上¥70 + 二级上¥45（防跨天作废）",
        "<b>15:30 停上行</b> · 山脚栾川顺路可尝<b>柴火炖豆腐</b>"
    ], accent="var(--d2)"),
    arrow_conn("双索道 + 栈道", "排队约1h + 十里画屏徒步2h", "left", "var(--d2)"),
    stop_card("09", "spot", "山巅奇观 · 日落亮灯", "十里画屏 → 金顶道观群", [
        "穿过十里画屏雪景栈道直抵金顶",
        "<b>17:50–18:30 金顶亮灯</b>，日落抢蜜雪旁高坡机位",
        "备冰爪、防风帽、墨镜、手套与保温杯"
    ], img_key="laojunshan", img_caption="老君山金顶道观群（双索道上山+十里画屏徒步约2h，17:50–18:30日落亮灯）", accent="var(--d2)"),
    arrow_conn("山顶紧邻", "步行 5–10 分回房", "left", "var(--d2)"),
    stop_card("10", "hotel", "D2 住宿与山顶晚餐", "老君山金顶枕云悬崖民宿", [
        "270° 悬崖落地窗 · 约 <b>¥800–2000+/晚</b>",
        "山顶晚餐：民宿热汤面 / <b>土鸡汤家常菜（避牛）</b>",
        "零下低温注意保暖，多带湿巾（山顶水紧）"
    ], accent="var(--d2)"),
]

d3_cards = [
    stop_card("11", "transit", "日出 · 索道下山", "07:00 金顶日出 → 下山赴龙门站", [
        "推窗或步行5分至高台看<b>云海日出</b>",
        "买单程下：<b>二级下¥40 + 一级下¥65</b>（全程票+索道共<b>¥320/人</b>）",
        "下山约 1 小时，山脚拼车/大巴返回洛阳龙门站"
    ], accent="var(--d3)"),
    arrow_conn("150km + 高铁 + 1.3km", "车2.2h + 高铁35分 + 打车3分", "right", "var(--d3)"),
    stop_card("12", "hotel", "D3 住宿 · 华住会", "郑州东站万象城城际酒店", [
        "<b>13:00 左右抵店放行李</b> · 约 <b>¥400–650/晚</b>",
        "距高铁东站仅 1.3km（打车 3 分），轻装再出发",
        "立即转东站乘高铁赴<b>开封北站</b>（仅20分/约¥20）"
    ], accent="var(--d3)"),
    arrow_conn("高铁20分 + 打车11km", "到开封北+打车20分 (总约45分)", "right", "var(--d3)"),
    stop_card("13", "spot", "新增核心 · 下午+夜场", "开封 · 万岁山武侠城", [
        "<b>14:30 入园</b>（门票约¥100，21:00停入/23:00闭园）",
        "入园5分后进小程序「侠客服务」抢<b>17:00《三打祝家庄》</b>与<b>20:00《打铁花》</b>",
        "打卡水浒街武侠短剧、NPC互动与夜间仙侠古建灯景"
    ], img_key="wansuishan", img_caption="非遗《打铁花》夜场实景（万岁山武侠城核心压轴大戏，20:00开演，入园后立即预约名额）", accent="var(--d3)"),
    arrow_conn("景区内 / 老城顺路", "出园顺吃地道开封晚饭", "right", "var(--d3)"),
    stop_card("14", "food", "D3 晚餐 · 开封地道味", "灌汤包 + 桶子鸡 + 羊肉炕馍", [
        "<b>全程无牛</b> · 认准<b>猪肉/三鲜灌汤包</b>（黄家老店/老字号）",
        "配开封名菜<b>桶子鸡</b>、现压<b>羊肉炕馍</b>与<b>铁板炒凉粉</b>",
        "21:00 打车20分赴开封北站，乘高铁20分回郑州东"
    ], accent="var(--d3)"),
]

d3_branch = f"""
  <div class="branch-strip">
    <div class="branch-head">
      <span class="branch-tag" style="color: var(--d3); background: color-mix(in srgb, var(--d3) 10%, transparent); border-color: color-mix(in srgb, var(--d3) 28%, var(--line));">D3 省力备选与住宿替换方案</span>
      <span class="branch-note">若 D3 下山后体力有限不想跨市赴开封，或不想夜返郑州东，可直接按以下两项任一微调</span>
    </div>
    <div class="branch-grid branch-grid-2">
      <div class="mini-card">
        <div class="photo-wrap mini-photo" onclick="openLightbox(this)" data-caption="河南博物院主馆（若D3不去万岁山，可留郑州打车13km/30分逛豫博延时夜场至20:30，顺吃经一路无牛葛记焖饼）">
          <img src="{imgs['henan_museum']}" alt="河南博物院主馆" />
          <span class="zoom-hint">放大</span>
        </div>
        <div class="mini-body">
          <strong>体力备选：留郑州逛「河南博物院夜场 + 葛记焖饼」</strong>
          <span>距城际打车 13km / 30分 · 免费看贾湖骨笛（夜场19:30停检）· 顺路打车3.5km/12分吃经一路<b>无牛五花坛子肉焖饼配红豆粥</b></span>
        </div>
      </div>
      <div class="mini-card">
        <div class="mini-body">
          <strong>住宿备选：D3 也可改住开封万岁山旁（省去21:00夜返车程）</strong>
          <span>若不想当晚赶回郑州东，D3 可改订华住会<b>全季酒店（开封万岁山东门河大夜市店）</b>约 ¥250–450/晚；代价是 D4 早赴少林寺包车车程从 1.5 小时增至约 2 小时（约140km）</span>
        </div>
      </div>
    </div>
  </div>"""

d4_cards = [
    stop_card("15", "food", "D4 早餐 · 带箱退房", "东站羊肉/素胡辣汤 + 猪肉水煎包", [
        "<b>避开牛肉底常规方中山</b> · 东站永平路找羊肉或素胡辣汤",
        "配刚出锅脆皮<b>油馍头</b>与<b>猪肉韭菜水煎包</b>",
        "<b>08:00 包车带行李箱出发</b>（登封无高铁，带箱省绕路1.5h）"
    ], accent="var(--d4)"),
    arrow_conn("约 85–95 km", "包车/直通车 1.5 小时", "left", "var(--d4)"),
    stop_card("16", "spot", "核心人文", "嵩山少林寺核心区", [
        "门票 <b>¥80</b>（含武术表演、常住院、塔林、三皇寨）",
        "必坐往返电瓶车 <b>¥25</b> · 赶 <b>10:30 免费武术表演</b>",
        "逛千年银杏、千佛殿脚窝与<b>二百余座历代砖塔林</b>"
    ], img_key="shaolin", img_caption="嵩山少林寺历代塔林（距郑州东站90km/1.5h，门票¥80含10:30武术表演）", accent="var(--d4)"),
    arrow_conn("景区口 / 登封", "顺路就近用餐", "left", "var(--d4)"),
    stop_card("17", "food", "D4 午餐 · 登封非遗", "登封焦盖烧饼 + 大锅烩羊肉 / 少林素斋", [
        "<b>全程无牛</b> · 焦盖烧饼现烤酥脆夹<b>芥菜丝/卤猪肉</b>",
        "配<b>登封大锅烩羊肉</b>（粉皮杏鲍菇老汤）抗冻暖身",
        "清淡可选寺内一苇山房<b>少林素斋 / 少林素饼</b>"
    ], accent="var(--d4)"),
    arrow_conn("塔林旁索道", "少林索道往返 ¥100", "left", "var(--d4)"),
    stop_card("18", "spot", "地质奇观", "三皇寨悬空栈道与书册崖", [
        "坐少林索道直上少室山绝壁栈道，省 3 小时爬坡",
        "看垂直立起如巨书的白色石英岩<b>书册崖</b>与山寺",
        "注意索道 <b>16:00–16:30 停运</b>，务必 16:00 前下撤"
    ], img_key="sanhuangzhai", img_caption="嵩山三皇寨绝壁悬空栈道与山寺（塔林旁乘少林索道往返¥100，16:00前下山）", accent="var(--d4)"),
    arrow_conn("约 90 km", "行李随车直达机场 1.5h", "left", "var(--d4)"),
    stop_card("19", "flight", "D4 晚餐 · 返程航班", "萧记三鲜烩面 → 郑州新郑飞回广州", [
        "<b>无牛三鲜/羊骨汤</b>：若回东站取箱吃<b>萧记东站分店</b>，再乘<b>17分城际</b>进机场",
        "<b>19:00 前</b>抵新郑机场 T2 值机",
        "<b>21:10 南航 CZ3395 → 23:40 落地广州白云 T2</b>"
    ], accent="var(--d4)"),
]

html_doc = f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>2026元旦 广州→洛阳·老君山·万岁山·少林寺·郑州 全景实景一图览</title>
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
      --band-line: #DCD6C8;
      --clay: #D97757;
      --clay-deep: #B85838;
      --clay-soft: rgba(217, 119, 87, 0.11);
      --shadow: 0 1px 2px rgba(20, 20, 19, 0.04), 0 4px 12px rgba(20, 20, 19, 0.03);
      --d1: #C15F3C;
      --d2: #9E7632;
      --d3: #387266;
      --d4: #476282;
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
      --band-line: #3D3B35;
      --clay: #E08B6C;
      --clay-deep: #E79B7E;
      --clay-soft: rgba(224, 139, 108, 0.14);
      --shadow: 0 2px 6px rgba(0, 0, 0, 0.28), 0 8px 20px rgba(0, 0, 0, 0.22);
      --d1: #E08B6C;
      --d2: #D4A455;
      --d3: #64A99A;
      --d4: #7C9BC2;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      font-family: var(--sans);
      color: var(--ink);
      background-color: var(--bg);
      line-height: 1.58;
      -webkit-font-smoothing: antialiased;
    }}
    .topbar {{
      position: sticky;
      top: 0;
      z-index: 40;
      background: color-mix(in srgb, var(--bg) 92%, transparent);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--line);
      padding: 14px 28px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }}
    .title-area h1 {{
      margin: 0;
      font-family: var(--serif);
      font-size: 21px;
      font-weight: 600;
      letter-spacing: -0.015em;
      display: flex;
      align-items: center;
      gap: 8px;
    }}
    .claude-mark {{
      color: var(--clay);
      font-size: 18px;
      line-height: 1;
    }}
    .title-area .pills {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
    }}
    .pill {{
      font-size: 12px;
      padding: 2px 11px;
      border-radius: 999px;
      background: var(--card);
      border: 1px solid var(--line);
      color: var(--ink-2);
      font-weight: 500;
      font-variant-numeric: tabular-nums;
    }}
    .pill.accent {{
      color: var(--clay-deep);
      border-color: color-mix(in srgb, var(--clay) 38%, var(--line));
      background: var(--clay-soft);
      font-weight: 600;
    }}
    .actions {{
      display: flex;
      gap: 8px;
    }}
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
    .btn:hover {{
      border-color: var(--clay);
      background: var(--card-subtle);
    }}
    .canvas {{
      max-width: 1760px;
      margin: 24px auto 40px;
      padding: 0 24px;
    }}
    .day-band {{
      border: 1px solid var(--band-line);
      background: var(--band);
      border-radius: 18px;
      padding: 18px 20px 22px;
      position: relative;
    }}
    .day-header {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 16px;
    }}
    .day-title-group {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }}
    .day-badge {{
      background: var(--band-color);
      color: #fff;
      font-size: 11.5px;
      font-weight: 600;
      padding: 3px 11px;
      border-radius: 999px;
      letter-spacing: 0.03em;
      font-variant-numeric: tabular-nums;
    }}
    .day-sub {{
      font-family: var(--serif);
      font-size: 15.5px;
      font-weight: 600;
      color: var(--ink);
    }}
    .dir-hint {{
      font-size: 12px;
      font-weight: 500;
      color: var(--ink-2);
      background: var(--card);
      border: 1px solid var(--line);
      padding: 3px 11px;
      border-radius: 999px;
    }}
    .track {{
      display: flex;
      align-items: stretch;
      gap: 0;
    }}
    .track-rtl {{
      flex-direction: row-reverse;
    }}
    .stop-card {{
      flex: 1 1 0;
      min-width: 0;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 14px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      gap: 9px;
      transition: border-color 0.15s ease;
    }}
    .stop-card:hover {{
      border-color: color-mix(in srgb, var(--accent) 45%, var(--line));
    }}
    .stop-card.kind-hotel,
    .stop-card.kind-food {{
      background: var(--card-subtle);
    }}
    .card-top {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }}
    .step-num {{
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--accent);
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 24%, transparent);
      padding: 1px 7px;
      border-radius: 6px;
    }}
    .kind-pill {{
      font-size: 11px;
      font-weight: 500;
      color: var(--muted);
    }}
    .card-title {{
      margin: 0;
      font-family: var(--serif);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.35;
      color: var(--ink);
    }}
    .photo-wrap {{
      position: relative;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid var(--line);
      aspect-ratio: 16 / 10;
      cursor: zoom-in;
      background: var(--card-subtle);
    }}
    .photo-wrap img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.28s ease;
    }}
    .photo-wrap:hover img {{
      transform: scale(1.03);
    }}
    .zoom-hint {{
      position: absolute;
      right: 7px;
      bottom: 7px;
      font-size: 10.5px;
      background: rgba(20, 20, 19, 0.72);
      color: #F5F4EF;
      padding: 2px 7px;
      border-radius: 6px;
      pointer-events: none;
      letter-spacing: 0.02em;
    }}
    .card-meta {{
      margin: 0;
      padding-left: 15px;
      font-size: 12.2px;
      color: var(--ink-2);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }}
    .card-meta b {{
      color: var(--ink);
      font-weight: 600;
    }}
    .connector {{
      flex: 0 0 92px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
      color: var(--ink-2);
    }}
    .conn-pill {{
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 9px;
      padding: 5px 6px;
      text-align: center;
      box-shadow: 0 1px 3px rgba(20, 20, 19, 0.04);
      margin-bottom: 5px;
      width: 100%;
      font-variant-numeric: tabular-nums;
    }}
    .conn-dist {{
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: var(--accent);
      line-height: 1.25;
    }}
    .conn-time {{
      display: block;
      font-size: 10.5px;
      color: var(--ink-2);
      line-height: 1.25;
      margin-top: 2px;
    }}
    .arrow-svg {{
      width: 56px;
      height: 14px;
      color: var(--muted);
    }}
    .uturn-row {{
      display: flex;
      padding: 0 54px;
    }}
    .uturn-right {{ justify-content: flex-end; }}
    .uturn-left {{ justify-content: flex-start; }}
    .uturn-bridge {{
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 4px 0;
      color: var(--muted);
    }}
    .uturn-line {{
      width: 1.5px;
      height: 14px;
      background: linear-gradient(to bottom, var(--from-c), var(--to-c));
      opacity: 0.7;
    }}
    .uturn-badge {{
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 5px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: var(--shadow);
      font-size: 12.5px;
    }}
    .uturn-badge strong {{
      color: var(--to-c);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }}
    .uturn-badge span {{ color: var(--ink-2); }}
    .uturn-down {{
      width: 18px;
      height: 18px;
      margin-top: 2px;
      color: var(--to-c);
    }}
    .branch-strip {{
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px dashed var(--band-line);
    }}
    .branch-head {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }}
    .branch-tag {{
      font-size: 11.5px;
      font-weight: 600;
      color: var(--clay-deep);
      background: var(--clay-soft);
      border: 1px solid color-mix(in srgb, var(--clay) 30%, var(--line));
      padding: 2px 11px;
      border-radius: 999px;
    }}
    .branch-note {{
      font-size: 12px;
      color: var(--ink-2);
    }}
    .branch-grid {{
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }}
    .branch-grid-2 {{
      grid-template-columns: 1.35fr 1fr;
    }}
    .mini-card {{
      display: flex;
      gap: 12px;
      align-items: center;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 10px 12px;
      box-shadow: 0 1px 2px rgba(20, 20, 19, 0.03);
    }}
    .mini-photo {{
      flex: 0 0 124px;
      aspect-ratio: 16 / 10;
    }}
    .mini-body {{
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      color: var(--ink-2);
      min-width: 0;
    }}
    .mini-body strong {{
      font-family: var(--serif);
      font-size: 13.5px;
      font-weight: 600;
      color: var(--ink);
    }}
    .mini-body b {{
      color: var(--ink);
      font-weight: 600;
    }}
    .footnote {{
      margin-top: 20px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 12px 18px;
      font-size: 12.5px;
      color: var(--ink-2);
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      justify-content: space-between;
    }}
    .footnote b {{ color: var(--ink); font-weight: 600; }}

    /* Lightbox */
    .lightbox {{
      position: fixed;
      inset: 0;
      background: rgba(20, 20, 19, 0.88);
      backdrop-filter: blur(6px);
      display: none;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      padding: 24px;
      z-index: 100;
    }}
    .lightbox.open {{ display: flex; }}
    .lightbox img {{
      max-width: min(92vw, 1100px);
      max-height: 78vh;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 20px 52px rgba(0, 0, 0, 0.55);
      object-fit: contain;
    }}
    .lightbox-cap {{
      color: #F4F3EE;
      margin-top: 14px;
      font-size: 14px;
      text-align: center;
      max-width: 760px;
    }}
    .lightbox-close {{
      position: fixed;
      top: 18px;
      right: 24px;
      background: rgba(255, 255, 255, 0.14);
      color: #F4F3EE;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      width: 38px;
      height: 38px;
      font-size: 20px;
      cursor: pointer;
    }}

    @media (max-width: 1260px) {{
      .track, .track-rtl {{
        flex-direction: column;
        gap: 6px;
      }}
      .connector {{
        flex: 0 0 auto;
        padding: 4px 0;
      }}
      .arrow-svg {{
        transform: rotate(90deg);
      }}
      .connector.dir-left .arrow-svg {{
        transform: rotate(-90deg);
      }}
      .uturn-row {{
        justify-content: center;
        padding: 0;
      }}
      .branch-grid, .branch-grid-2 {{
        grid-template-columns: 1fr;
      }}
    }}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="title-area">
      <h1><span class="claude-mark">✦</span>2026元旦 广州 → 洛阳 · 老君山 · 万岁山 · 少林寺 · 郑州 全景实景路线图</h1>
      <div class="pills">
        <span class="pill">12.31 07:20去 (CZ3363) → 01.03 21:10回 (CZ3395)</span>
        <span class="pill">老君山全坐索道合计 ¥320/人</span>
        <span class="pill">3晚宿：全季应天门 · 金顶枕云 · 郑州东城际</span>
        <span class="pill accent">全程无牛肉 · 含开封万岁山夜场 · 10张实景点击可放大</span>
      </div>
    </div>
    <div class="actions">
      <button class="btn" onclick="document.documentElement.classList.toggle('dark')">深色 / 浅色</button>
    </div>
  </header>

  <main class="canvas">
    <!-- D1 -->
    <section class="day-band" style="--band-color: var(--d1);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 1 · 12.31 周四</span>
          <span class="day-sub">广州飞洛阳 → 龙门石窟 → 应天门跨年夜景（宿全季隋唐应天门店）</span>
        </div>
        <span class="dir-hint">阅读方向：从左向右 →</span>
      </div>
      <div class="track">
        {''.join(d1_cards)}
      </div>
      {d1_branch}
    </section>

    {uturn("right", "D1 宿：全季酒店（洛阳隋唐应天门店 · ¥350–700/晚）", "步行5–10分回店 · 次早退房把大件行李寄前台轻装上山", "var(--d1)", "var(--d2)")}

    <!-- D2 -->
    <section class="day-band" style="--band-color: var(--d2);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 2 · 01.01 周五</span>
          <span class="day-sub">洛阳赴老君山 → 一二级索道全坐 → 十里画屏与金顶日落亮灯（宿枕云悬崖民宿）</span>
        </div>
        <span class="dir-hint">← 蛇形折返：从右向左阅读</span>
      </div>
      <div class="track track-rtl">
        {''.join(d2_cards)}
      </div>
    </section>

    {uturn("left", "D2 宿：老君山金顶枕云悬崖民宿（¥800–2000+/晚）", "次早 07:00 推窗或步行5分至高台看金顶云海日出", "var(--d2)", "var(--d3)")}

    <!-- D3 -->
    <section class="day-band" style="--band-color: var(--d3);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 3 · 01.02 周六</span>
          <span class="day-sub">金顶日出 → 双索道下山 → 城际放行李 → 高铁赴开封「万岁山武侠城」夜场 + 开封晚饭</span>
        </div>
        <span class="dir-hint">阅读方向：从左向右 →</span>
      </div>
      <div class="track">
        {''.join(d3_cards)}
      </div>
      {d3_branch}
    </section>

    {uturn("right", "D3 晚返宿：郑州东站万象城城际酒店（¥400–650/晚）", "21:00打车20分到开封北+末班高铁20分回郑州东（提前锁12306车次）；若误末班直打车78km/1.2h", "var(--d3)", "var(--d4)")}

    <!-- D4 -->
    <section class="day-band" style="--band-color: var(--d4);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 4 · 01.03 周日</span>
          <span class="day-sub">郑州早汤 → 嵩山少林寺 + 三皇寨 → 郑州新郑机场 21:10 飞回广州</span>
        </div>
        <span class="dir-hint">← 蛇形折返：从右向左收官</span>
      </div>
      <div class="track track-rtl">
        {''.join(d4_cards)}
      </div>
    </section>

    <footer class="footnote">
      <span><b>行前核实 5 件事：</b>① 12.31 CZ3363 与 01.03 CZ3395 实时票价 · ② 3晚酒店元旦锁房 · ③ 万岁山入园抢约《三打祝家庄》与《打铁花》及 12306 开封北→郑州东晚班高铁 · ④ 老君山雪天索道公告 · ⑤ 备选豫博夜场抢票</span>
      <span>里程耗时与酒店房价为常规参考值，实际出行请以实时导航及平台报价为准</span>
    </footer>
  </main>

  <div class="lightbox" id="lightbox" onclick="closeLightbox(event)">
    <button class="lightbox-close" onclick="closeLightbox(event)" aria-label="关闭">×</button>
    <img id="lb-img" src="" alt="" />
    <div class="lightbox-cap" id="lb-cap"></div>
  </div>

  <script>
    function openLightbox(el) {{
      const img = el.querySelector('img');
      document.getElementById('lb-img').src = img.src;
      document.getElementById('lb-cap').textContent = el.dataset.caption || img.alt || '';
      document.getElementById('lightbox').classList.add('open');
    }}
    function closeLightbox(e) {{
      if (e.target.id === 'lightbox' || e.target.classList.contains('lightbox-close')) {{
        document.getElementById('lightbox').classList.remove('open');
      }}
    }}
    document.addEventListener('keydown', (e) => {{
      if (e.key === 'Escape') document.getElementById('lightbox').classList.remove('open');
    }});
  </script>
</body>
</html>
"""

with open(OUT_HTML, "w", encoding="utf-8") as f:
    f.write(html_doc)

print("WROTE:", OUT_HTML, "SIZE:", os.path.getsize(OUT_HTML), "bytes")
for bad in ["牛肉汤", "涮牛肚", "牛肉水煎包", "牛肉面", "打印 / 存PDF", "window.print"]:
    if bad in html_doc:
        raise SystemExit(f"FORBIDDEN TERM FOUND: {bad}")
print("CHECKS: CLEAN (0 beef terms, 0 print buttons)")
