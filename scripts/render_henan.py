import json
import os

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRIP_DIR = os.path.join(ROOT_DIR, "trips", "2026-12-henan")
ASSETS_DIR = os.path.join(TRIP_DIR, "assets")
OUT_HTML = os.path.join(TRIP_DIR, "index.html")

SPOT_NAMES = [
    "longmen",
    "yingtianmen",
    "laojunshan",
    "gumu",
    "baimasi",
    "mingtang",
    "shaolin",
    "sanhuangzhai",
    "henan_museum",
]

imgs = {}
for name in SPOT_NAMES:
    rel = f"assets/{name}.jpg"
    full = os.path.join(TRIP_DIR, rel)
    if not os.path.isfile(full):
        raise SystemExit(f"MISSING IMAGE ASSET: {full}")
    imgs[name] = rel

PIN_SVG = """<svg class="loc-pin" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 14.2s4.5-4.1 4.5-7.7a4.5 4.5 0 1 0-9 0c0 3.6 4.5 7.7 4.5 7.7Z"/><circle cx="8" cy="6.5" r="1.5"/></svg>"""

def stop_card(step_no, kind, time_span, duration, badge, title, location, lines, img_key=None, img_caption="", accent="var(--d1)"):
    photo_html = ""
    if img_key:
        photo_html = f"""
        <div class="photo-wrap" onclick="openLightbox(this)" data-caption="{img_caption}">
          <img src="{imgs[img_key]}" alt="{img_caption}" loading="eager" />
          <span class="zoom-hint">放大</span>
        </div>"""
    items_html = "".join(f"<li>{line}</li>" for line in lines)
    return f"""
      <article class="stop-card kind-{kind}" id="stop-{step_no}" style="--accent: {accent};">
        <div class="card-top">
          <span class="card-time-pill"><span class="step-dot">{step_no}</span>{time_span}</span>
          <span class="kind-pill">{duration} · {badge}</span>
        </div>
        <div class="card-title-wrap">
          <h3 class="card-title">{title}</h3>
          <div class="card-loc">{PIN_SVG}<span>{location}</span></div>
        </div>
        {photo_html}
        <ul class="card-meta">{items_html}</ul>
      </article>"""

def _to_min(hhmm):
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)

def build_timeline_section(rows):
    start_axis = 7 * 60   # 07:00
    end_axis = 24 * 60    # 24:00
    total_span = end_axis - start_axis  # 1020 min
    ticks_html = []
    # Uniform 2-hour ticks (07:00 .. 23:00) so labels never collide at the right edge
    for hr in range(7, 24, 2):
        pct = (hr * 60 - start_axis) / total_span * 100.0
        ticks_html.append(f'<span class="tl-tick" style="left:{pct:.2f}%">{hr:02d}:00</span>')

    grid_lines = []
    for hr in range(9, 24, 2):
        pct = (hr * 60 - start_axis) / total_span * 100.0
        grid_lines.append(f'<span class="tl-gridline" style="left:{pct:.2f}%"></span>')
    grid_lines_html = "".join(grid_lines)

    row_blocks = []
    mob_tabs = []
    mob_panels = []
    for r_idx, r in enumerate(rows):
        segs_html = []
        mob_items = []
        for s_start, s_end, s_kind, s_label, s_stop, s_detail in r["segments"]:
            m0 = max(start_axis, _to_min(s_start))
            m1 = min(end_axis, _to_min(s_end))
            dur = m1 - m0
            left_pct = (m0 - start_axis) / total_span * 100.0
            width_pct = dur / total_span * 100.0
            time_sub = f'<span class="tl-seg-time">{s_start}–{s_end}</span>' if dur >= 100 else ""
            narrow_cls = " is-narrow" if dur < 55 else ""
            full_info = f'{r["day_short"]} · {s_start}–{s_end} ｜ {s_detail}'
            segs_html.append(
                f'<button type="button" class="tl-seg seg-{s_kind}{narrow_cls}" '
                f'style="left:calc({left_pct:.3f}% + 1px); width:calc({width_pct:.3f}% - 2px);" '
                f'data-stop="{s_stop}" data-detail="{full_info}" title="{full_info}" '
                f'onmouseenter="showTlDetail(this)" onfocus="showTlDetail(this)" onclick="jumpToStop(this)">'
                f'<span class="tl-seg-title">{s_label}</span>{time_sub}'
                f'</button>'
            )
            mob_items.append(
                f'<button type="button" class="tlm-item seg-{s_kind}" data-stop="{s_stop}" '
                f'data-detail="{full_info}" onclick="jumpToStop(this)">'
                f'<span class="tlm-time">{s_start}–{s_end}</span>'
                f'<span class="tlm-dot"></span>'
                f'<span class="tlm-body"><strong>{s_label}</strong><span>{s_detail}</span></span>'
                f'</button>'
            )
        row_blocks.append(f"""
          <div class="tl-row" style="--row-c: {r['accent']};">
            <div class="tl-day-meta">
              <span class="tl-day-tag">{r['day_label']}</span>
              <span class="tl-day-place">{r['place_hint']}</span>
            </div>
            <div class="tl-track">
              {grid_lines_html}
              {''.join(segs_html)}
            </div>
          </div>""")
        active_cls = " active" if r_idx == 0 else ""
        mob_tabs.append(
            f'<button type="button" class="tlm-tab{active_cls}" data-day-idx="{r_idx}" '
            f'style="--tab-c: {r["accent"]};" onclick="switchMobileTlDay({r_idx})">'
            f'<strong>{r["day_label"].split(" · ")[0]}</strong>'
            f'<span>{r["day_label"].split(" · ")[1]}</span>'
            f'</button>'
        )
        mob_panels.append(f"""
          <div class="tlm-panel{active_cls}" data-day-idx="{r_idx}" style="--row-c: {r['accent']};">
            <div class="tlm-panel-head">{r['day_short']} · {r['place_hint']}</div>
            <div class="tlm-list">{''.join(mob_items)}</div>
          </div>""")

    return f"""
    <section class="timeline-band" aria-label="四天时间轴总览">
      <div class="timeline-head">
        <div class="timeline-title-group">
          <span class="timeline-title">四天时间轴总览</span>
          <span class="timeline-sub">07:00 – 24:00 · 一眼看清几点在何处，点击直达对应卡片</span>
        </div>
        <div class="timeline-legend">
          <span class="leg-item"><i class="leg-dot seg-spot"></i>景点游玩</span>
          <span class="leg-item"><i class="leg-dot seg-food"></i>用餐</span>
          <span class="leg-item"><i class="leg-dot seg-transit"></i>交通/航班</span>
          <span class="leg-item"><i class="leg-dot seg-hotel"></i>酒店住宿</span>
        </div>
      </div>
      <div class="timeline-desktop">
        <div class="timeline-readout" id="tl-readout">悬停或点击下方任意时段块查看精确时间与地点，点击即滚动高亮下方详情卡</div>
        <div class="timeline-scroll">
          <div class="timeline-inner">
            <div class="tl-ruler-row">
              <div class="tl-ruler-spacer">日期 / 主阵地</div>
              <div class="tl-ruler">{''.join(ticks_html)}</div>
            </div>
            {''.join(row_blocks)}
          </div>
        </div>
      </div>
      <div class="timeline-mobile">
        <div class="tlm-tabs" role="tablist">{''.join(mob_tabs)}</div>
        {''.join(mob_panels)}
      </div>
    </section>"""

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

timeline_section = build_timeline_section([
    {
        "day_short": "DAY 1 (12.31)",
        "day_label": "DAY 1 · 12.31",
        "place_hint": "洛阳 · 宿全季",
        "accent": "var(--d1)",
        "segments": [
            ("07:20", "09:50", "flight", "广州→洛阳航班", "stop-01", "南航 CZ3363（广州白云 → 洛阳北郊机场，飞行 2.5h）"),
            ("10:20", "10:55", "hotel", "存箱", "stop-02", "全季酒店（洛阳隋唐应天门店）先寄存大行李箱"),
            ("11:05", "12:20", "food", "驴肉/鲫鱼汤", "stop-03", "匡家滋补驴肉汤 / 俊青鲫鱼豆腐汤（洛阳老城·无牛）"),
            ("12:50", "16:45", "spot", "龙门石窟（卢舍那大佛）", "stop-04", "龙门石窟西山（游览约 4h，17:00 停检 / 18:00 清场）"),
            ("17:20", "19:00", "spot", "应天门夜景", "stop-05", "应天门北广场免费看亮灯与灯光秀 + 明堂天堂外拍"),
            ("19:15", "20:50", "food", "西工锅贴·卤面", "stop-06", "西工饭庄猪肉锅贴 + 老洛阳面馆卤面（全程无牛）"),
            ("21:05", "24:00", "hotel", "宿：全季（应天门店）", "stop-02", "入住全季酒店（洛阳隋唐应天门店）休息备战老君山"),
        ],
    },
    {
        "day_short": "DAY 2 (01.01)",
        "day_label": "DAY 2 · 01.01",
        "place_hint": "老君山 · 宿金顶",
        "accent": "var(--d2)",
        "segments": [
            ("07:30", "08:30", "food", "早餐寄箱", "stop-07", "居民楼瓮记包子早餐 + 退房将大行李箱寄存在全季前台"),
            ("08:40", "11:00", "transit", "直通车赴老君山", "stop-07", "洛阳汽车站高速直通车往返票（¥68·次日回），直达一级索道口"),
            ("11:00", "13:15", "transit", "双索道排队+中天门", "stop-08", "一级中灵/云景索道 → 中天门驿站热食补给 → 左转二级峰林索道"),
            ("13:15", "18:50", "spot", "云景天路 · 十里画屏 · 金顶亮灯投影秀", "stop-09", "十里画屏/太白坡/金顶五殿；17:50–18:50亮灯、18:10/18:20两场投影秀"),
            ("19:05", "24:00", "hotel", "宿：金顶枕云悬崖民宿", "stop-10", "老君山金顶枕云悬崖民宿（海拔2200m，步5–10分回房；冬无独卫洗浴）"),
        ],
    },
    {
        "day_short": "DAY 3 (01.02)",
        "day_label": "DAY 3 · 01.02",
        "place_hint": "洛→郑 · 宿城际",
        "accent": "var(--d3)",
        "segments": [
            ("07:00", "07:50", "spot", "金顶日出", "stop-11", "推窗或步行5分赏老君山金顶云海日出"),
            ("08:00", "09:30", "transit", "双索道下山", "stop-11", "08:00趁早乘二级+一级索道下山避大堵（二级¥40+一级¥65）"),
            ("09:45", "12:00", "transit", "直通车返洛取箱", "stop-11", "乘返程直通车回洛阳站，打车10分回全季取回寄存大箱"),
            ("12:00", "12:55", "food", "洛阳午饭", "stop-11", "洛阳老城从容午餐（全程无牛），随后赴洛阳龙门站"),
            ("13:25", "14:05", "transit", "高铁", "stop-11", "洛阳龙门站 → 郑州东站高铁（35–42分钟，二等座约 ¥66–75）"),
            ("14:20", "15:20", "hotel", "城际入住", "stop-12", "郑州东站万象城城际酒店先办入住、放箱休整回血"),
            ("15:50", "19:20", "spot", "河南博物院主馆 + 16:00华夏古乐", "stop-13", "免费实名预约，冬季20:30闭馆；看贾湖骨笛等九大镇馆之宝 + 华夏古乐"),
            ("19:45", "21:00", "food", "刘世昂晚餐", "stop-14", "刘世昂粗粮小厨（烙馍卷菜+免费热粥，全程无牛）"),
            ("21:20", "24:00", "hotel", "宿：郑州东城际", "stop-12", "早回郑州东站万象城城际酒店休息，养足精神应对D4少林寺"),
        ],
    },
    {
        "day_short": "DAY 4 (01.03)",
        "day_label": "DAY 4 · 01.03",
        "place_hint": "少林寺 → 广州",
        "accent": "var(--d4)",
        "segments": [
            ("07:00", "07:30", "food", "早饭", "stop-15", "郑州东站永平路羊肉/素胡辣汤 + 猪肉水煎包，退房带箱出发"),
            ("07:30", "09:00", "transit", "包车赴少林", "stop-15", "包车 85–95 km / 1.5h 直达嵩山少林景区，09:00 前抢进园"),
            ("09:00", "11:45", "spot", "嵩山少林寺 + 武术表演", "stop-16", "少林寺常住院、10:30 免费武术表演、千年银杏与塔林"),
            ("12:00", "13:00", "food", "登封午餐", "stop-17", "登封焦盖烧饼 + 大锅烩羊肉 / 少林素斋（全程无牛）"),
            ("13:00", "15:00", "spot", "三皇寨(视排队)", "stop-18", "11:30判排队≤40分且无冰才上；15:00 硬性下撤保返航"),
            ("15:00", "16:30", "transit", "包车返郑州", "stop-19", "包车约 90 km / 1.5h 返郑州/新郑机场周边"),
            ("16:45", "18:00", "food", "萧记烩面", "stop-19", "无牛三鲜/羊骨汤萧记三鲜烩面"),
            ("18:50", "21:10", "transit", "新郑T2值机候机", "stop-19", "19:00 前抵达郑州新郑机场 T2 办理值机与安检"),
            ("21:10", "23:40", "flight", "CZ3395 飞回广州", "stop-19", "南航 CZ3395 返程航班，23:40 落地广州白云机场 T2"),
        ],
    },
])

d1_cards = [
    stop_card("01", "flight", "07:20–09:50", "2.5h", "去程航班", "广州白云起飞", "广州 CAN → 洛阳 LYA", [
        "12.31 周四 <b>07:20</b> 南航 CZ3363",
        "<b>09:50</b> 落地洛阳北郊机场（LYA）",
        "早班直飞不绕路，稳稳留出下午逛石窟"
    ], accent="var(--d1)"),
    arrow_conn("约 10–11 km", "打车 20–30 分 (¥30–40)", "right", "var(--d1)"),
    stop_card("02", "hotel", "10:20–10:55 · 夜宿", "寄存+住宿", "华住会", "全季酒店（洛阳隋唐应天门店）", "洛阳 · 应天门北广场旁", [
        "全季 5.0 新版 · 约 <b>¥350–700/晚</b>",
        "上午先到店寄存大行李箱，轻装出门",
        "<b>21:05</b> 晚饭后回店入住，步行即达应天门"
    ], accent="var(--d1)"),
    arrow_conn("约 2.5–3 km", "打车约 10 分", "right", "var(--d1)"),
    stop_card("03", "food", "11:05–12:20", "1.2h", "D1 午餐", "匡家滋补驴肉汤 / 俊青鲫鱼豆腐汤", "洛阳 · 老城区老店", [
        "<b>全程无牛</b> · 本地人评论实名推荐，避开游客高价店",
        "驴肉汤加醋辣盐巴惊艳配饼丝；或选老城<b>俊青鲫鱼豆腐汤</b>",
        "不点网红水席（真不同偏游客向）"
    ], accent="var(--d1)"),
    arrow_conn("约 13 km", "打车 20–25 分 (¥25–35)", "right", "var(--d1)"),
    stop_card("04", "spot", "12:50–16:45", "约 4h", "核心景点", "龙门石窟（卢舍那大佛）", "洛阳 · 龙门西山景区", [
        "<b>13:00 前</b>由西北门入，电瓶车省腿力",
        "重点看西山奉先寺卢舍那大佛与万佛洞",
        "冬令 <b>17:00 停检 / 18:00 清场</b>（无夜游）"
    ], img_key="longmen", img_caption="龙门石窟奉先寺卢舍那大佛（12:50–16:45游览，17:00停检）", accent="var(--d1)"),
    arrow_conn("约 12–13 km", "打车 20–25 分", "right", "var(--d1)"),
    stop_card("05", "spot", "17:20–19:00", "1.7h", "跨年夜景", "应天门北广场", "洛阳 · 隋唐城遗址区", [
        "外广场<b>免费看亮灯与 3D 灯光秀</b>",
        "跳过商业化的洛邑古城，省出时间吃老馆",
        "明堂天堂在旁：仅外广场拍夜景，不买¥90门票"
    ], img_key="yingtianmen", img_caption="洛阳应天门夜景（17:20–19:00外广场免费赏灯，步行5–10分回全季）", accent="var(--d1)"),
    arrow_conn("约 2 km", "打车 8 分 / 饭后回全季", "right", "var(--d1)"),
    stop_card("06", "food", "19:15–20:50", "1.5h", "D1 晚餐", "西工饭庄锅贴(猪肉) + 老洛阳面馆卤面", "洛阳 · 西工区老馆", [
        "<b>全程无牛</b> · 本地评论：吃锅贴去<b>西工饭庄</b>，不去小街排长队",
        "搭<b>老洛阳面馆</b>传统卤面 / 连汤肉片（已删本地人不喝的酸汤类）",
        "顺路吃<b>丹珍汤圆饼夹菜</b>，21:00 打车 10 分回全季"
    ], accent="var(--d1)"),
]

d1_branch = f"""
  <div class="branch-strip">
    <div class="branch-head">
      <span class="branch-tag">洛阳顺路对照与备选插槽（评论区筛选·不商业化）</span>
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
          <span>紧邻应天门 0.4km · 步5分 · 评论区实测内部玻璃栈道且展品少，外拍夜景即够</span>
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
    stop_card("07", "food", "07:30–11:00", "早餐+乘车", "出发赴山", "瓮记包子早餐 → 乘高速直通车上山", "洛阳应天门 → 洛阳汽车站 → 老君山", [
        "<b>07:30–08:30</b> 吃<b>瓮记包子</b>配素豆腐汤（<b>全程无牛</b>），退房把<b>大行李箱寄存在全季前台</b>",
        "<b>08:40–11:00</b> 乘<b>洛阳汽车站高速直通车往返票（¥68·次日回）</b>直达一级索道口省¥20景交",
        "若改乘花都站大巴只到游客中心大门，需另花 ¥5+¥15 坐景区观光车（购票核实走高速）"
    ], accent="var(--d2)"),
    arrow_conn("约 150 km", "直通车 08:40–11:00", "left", "var(--d2)"),
    stop_card("08", "transit", "11:00–13:15", "约 2.2h", "双索道上山", "一级中灵/云景 → 中天门 → 二级峰林", "栾川 · 老君山索道 & 中天门", [
        "门票<b>¥100</b>(48h有效) · 一级<b>中灵/云景索道</b>并行，哪条队短排哪条（单程上¥70）",
        "<b>中天门</b>有驿站可吃热食补给；门前<b>三岔口必左转</b>坐<b>二级峰林索道(¥45)</b>，切勿雪天硬爬中间直陡台阶",
        "<b>15:30 停上行</b> · 假期一级索道排队常 1.5–2h，务必 12:00 前抵达"
    ], accent="var(--d2)"),
    arrow_conn("接续栈道", "13:15 起漫游十里画屏", "left", "var(--d2)"),
    stop_card("09", "spot", "13:15–18:50", "约 5.5h", "核心奇观", "云景天路 / 十里画屏 → 金顶亮灯投影秀", "栾川 · 老君山海拔 2000–2217m", [
        "峰林上站岔口：<b>晴天早到走左「云景天路」</b>（热评如水墨画）；<b>大雾或赶时间穿右「仙境隧道」</b>省30分",
        "经<b>太白坡</b>（右转马鬃岭最高点 / 左转直奔金顶）游<b>五母金殿、道德府、老君庙、亮宝台、玉皇顶</b>（可摸玉如意）",
        "冬季参考：<b>17:50–18:50 亮灯</b> · <b>18:10 / 18:20 两场灯光投影秀</b>（以当日公告为准）· 备冰爪/防风帽/保温杯"
    ], img_key="laojunshan", img_caption="老君山金顶道观群（13:15–18:50游览，17:50–18:50亮灯、18:10/18:20两场投影秀）", accent="var(--d2)"),
    arrow_conn("山顶紧邻", "看完亮灯步 5–10 分回房", "left", "var(--d2)"),
    stop_card("10", "hotel", "19:05–次日", "山顶过夜", "D2 住宿", "老君山金顶枕云悬崖民宿", "栾川 · 老君山金顶悬崖旁（2200m）", [
        "270° 悬崖观景 · 约 <b>¥800–2000+/晚</b> · 看完亮灯步行 5–10 分回房，吃民宿热面/土鸡汤(避牛)",
        "<b>实住网友提醒</b>：冬季无独卫不能洗澡、夜偏冷需穿抓绒睡，备湿巾与保暖衣物",
        "<b>后续备选</b>：若决定换可洗澡住宿，下方对照条备有半山腰 <b>1866云景星宿</b> 与景区内山谷地暖民宿"
    ], accent="var(--d2)"),
]

d2_branch = """
  <div class="branch-strip">
    <div class="branch-head">
      <span class="branch-tag" style="color: var(--d2); background: color-mix(in srgb, var(--d2) 10%, transparent); border-color: color-mix(in srgb, var(--d2) 28%, var(--line));">老君山冬季住宿备选对照（若后续想换可洗澡住宿）&amp; 评论区实测排雷</span>
      <span class="branch-note">当前主方案保留山顶「枕云悬崖民宿」；以下 2 档可解决冬季洗浴痛点，右侧为视频评论区实测提醒</span>
    </div>
    <div class="branch-grid">
      <div class="mini-card">
        <div class="mini-body">
          <strong>半山腰折中备选：1866云景星宿（中天门广场·海拔1866m）</strong>
          <span>一级索道上站旁（携程 4.7 分）；提前开<b>地暖 + 独立卫浴热水</b>（极寒/晚高峰偶有水压波动，订前须电话核实当日供水）；看完 18:20 投影秀乘二级索道(¥40)即回暖屋</span>
        </div>
      </div>
      <div class="mini-card">
        <div class="mini-body">
          <strong>100% 稳妥洗浴仍住山里：景区内山谷民宿 / 金顶吾千言</strong>
          <span>景区内一级索道口（<b>崊屿山房 / 宿心民宿 / 洛珠天吉</b>，约 ¥500–1200）<b>全屋水地暖+24h稳定热水</b>，赶 20:30 末班索道下住；执意住金顶又要独卫地暖可看<b>吾千言</b>（约 ¥1500–3500+，订前核实冻管）</span>
        </div>
      </div>
      <div class="mini-card">
        <div class="mini-body">
          <strong>视频评论区实测排雷（雪期 / 天气 / 如厕）</strong>
          <span>雪后 <b>1–3 天</b>最净（超3天雪易踩黑）；上午晴午后易起浓雾须趁早；山上多为<b>旱厕</b>请备湿巾口罩；林区严禁吸烟，遇违规可随时向工作人员举报</span>
        </div>
      </div>
    </div>
  </div>"""

d3_cards = [
    stop_card("11", "transit", "07:00–14:05", "日出+转城", "返洛赴郑", "金顶日出 → 双索道下山 → 洛阳取箱赴郑州", "老君山金顶 → 洛阳老城 → 郑州东", [
        "<b>07:00–07:50</b> 推窗/步5分赏<b>金顶云海日出</b>；<b>08:00–09:30</b> 趁早双索道下山（二级下¥40 + 一级下¥65，全计<b>¥320/人</b>）",
        "<b>09:45–12:55</b> 乘返程直通车回洛阳站，回<b>全季取回寄存大箱</b>并在老城吃顿从容午饭（全程无牛）",
        "<b>13:25–14:05</b> 洛阳龙门站乘高铁 <b>35–42 分</b>（二等座约 ¥66–75）直抵郑州东"
    ], accent="var(--d3)"),
    arrow_conn("约 2 km", "抵郑州东打车 3 分入住", "right", "var(--d3)"),
    stop_card("12", "hotel", "14:20–15:20 · 夜宿", "先放箱休整", "D3 住宿", "郑州东站万象城城际酒店（华住会）", "郑州 · 郑州东站旁", [
        "<b>14:20</b> 先办入住放好大行李箱（约 <b>¥400–650/晚</b>），小憩回血 1 小时",
        "彻底告别拖箱赶场，<b>15:20</b> 轻装打车进城慢逛博物院",
        "<b>21:20</b> 晚饭后回店早休，方便 D4 一早 07:30 退房包车赴少林寺"
    ], accent="var(--d3)"),
    arrow_conn("约 13 km", "15:20 打车 25–30 分", "right", "var(--d3)"),
    stop_card("13", "spot", "15:50–19:20", "3.5h", "D3 核心", "河南博物院主馆（+ 16:00 华夏古乐）", "郑州 · 金水区农业路", [
        "<b>免费实名预约</b>：公众号常规票<b>提前5天 16:30</b>放票；17:00–20:30夜场<b>提前2天 14:00</b>放票",
        "冬季常态开放至 <b>20:30 闭馆（19:30 停检）</b>，细看贾湖骨笛、妇好鸮尊、莲鹤方壶、武则天金简",
        "推荐加购 <b>16:00 华夏古乐厅</b>现场演出（¥50/人，复原骨笛编钟演奏）"
    ], img_key="henan_museum", img_caption="河南博物院主馆（15:50–19:20游览，免费实名预约，推荐16:00华夏古乐演出）", accent="var(--d3)"),
    arrow_conn("市区顺路", "19:25 打车 15–20 分", "right", "var(--d3)"),
    stop_card("14", "food", "19:45–21:00", "1.2h", "D3 晚餐", "刘世昂粗粮小厨（烙馍卷菜 + 免费粥）", "郑州 · 市区本地老馆", [
        "<b>全程无牛</b> · 已按22条郑州本地评论淘汰油腻老店，改选本地人实名强推粗粮小馆",
        "现摊薄烙馍卷热炒配免费热粥，暖胃解乏不踩游客坑",
        "备选同城老牌<b>合记 / 萧记三鲜烩面</b>，<b>21:00</b> 饭后打车回东站城际早休"
    ], accent="var(--d3)"),
]

d3_branch = f"""
  <div class="branch-strip">
    <div class="branch-head">
      <span class="branch-tag" style="color: var(--d3); background: color-mix(in srgb, var(--d3) 10%, transparent); border-color: color-mix(in srgb, var(--d3) 28%, var(--line));">D3 松弛动线弹性插槽（利用河南博物院 20:30 闭馆，按体力二选一）</span>
      <span class="branch-note">删掉单日跨城奔波后节奏极宽裕，可纯休整逛豫博，也可在洛阳顺路补刷 1 处人文再赶豫博夜场</span>
    </div>
    <div class="branch-grid branch-grid-2">
      <div class="mini-card">
        <div class="mini-body">
          <strong>纯松弛推荐：14:20 赴郑州先午休 → 15:50 轻装听华夏古乐 + 慢逛豫博</strong>
          <span>爬完老君山腿累时首选：中午取箱后直接坐 38 分高铁到郑州东城际入住休息 1 小时，下午精力饱满听 16:00 华夏古乐、细看九大镇馆之宝，晚上吃刘世昂粗粮小厨。</span>
        </div>
      </div>
      <div class="mini-card">
        <div class="mini-body">
          <strong>精力充裕加码：12:00–14:30 洛阳补刷「白马寺」或「古墓博物馆」</strong>
          <span>若回洛阳较早且体力好，可继续将大箱寄全季，顺路补逛白马寺（¥35）或古墓博物馆（免费预约）约 2.5h，15:30 龙门站高铁 38 分赴郑州东，17:00 逛豫博延时夜场至 20:00。</span>
        </div>
      </div>
    </div>
  </div>"""

d4_cards = [
    stop_card("15", "food", "07:00–09:00", "早餐+车程", "早出发防堵", "东站胡辣汤早餐 → 包车赴嵩山", "郑州东站永平路 → 登封少林景区", [
        "<b>07:00–07:30</b> 避开牛肉底常规方中山，找<b>羊肉/素胡辣汤</b>配<b>猪肉韭菜水煎包</b>",
        "<b>07:30</b> 退房带大行李箱包车出发（登封无高铁，早出发避开景区大堵）",
        "约 <b>85–95 km / 1.5h</b>，稳稳在 <b>09:00 前</b>抵少林景区门口"
    ], accent="var(--d4)"),
    arrow_conn("约 85–95 km", "07:30–09:00 包车 1.5h", "left", "var(--d4)"),
    stop_card("16", "spot", "09:00–11:45", "2.8h", "核心人文", "嵩山少林寺核心区", "登封 · 嵩山少林景区", [
        "门票 <b>¥80</b> · <b>必在 09:00 前进园</b>（评论区实测节假日只开单口极易堵）",
        "必坐往返电瓶车 <b>¥25</b> · 赶 <b>10:30 免费武术表演</b>（拒VIP座套路）",
        "逛千年银杏、千佛殿与<b>二百余座历代砖塔林</b>，<b>11:30</b> 同步看索道排队"
    ], img_key="shaolin", img_caption="嵩山少林寺历代塔林（09:00–11:45游览，门票¥80含10:30免费武术表演）", accent="var(--d4)"),
    arrow_conn("11:30决策", "看索道排队定下午", "left", "var(--d4)"),
    stop_card("17", "food", "12:00–13:00", "1h", "D4 午餐", "登封焦盖烧饼 + 大锅烩羊肉 / 少林素斋", "登封 · 少林景区周边", [
        "<b>全程无牛</b> · 焦盖烧饼现烤酥脆夹<b>芥菜丝/卤猪肉</b>",
        "配<b>登封大锅烩羊肉</b>（粉皮杏鲍菇老汤）抗冻暖身",
        "清淡可选寺内一苇山房<b>少林素斋 / 少林素饼</b>"
    ], accent="var(--d4)"),
    arrow_conn("少林索道¥100", "排队≤40分且无冰才上", "left", "var(--d4)"),
    stop_card("18", "spot", "13:00–15:00", "约 2h", "备选拔草区", "三皇寨悬空栈道", "登封 · 嵩山三皇寨", [
        "看悬空栈道与垂直<b>书册崖</b>，但<b>评论区多次吐槽节假日索道排1–2h且缺厕所</b>",
        "<b>硬性红线</b>：11:30前排队≤40分且天气无冰才上；否则果断放弃",
        "<b>15:00 前必须下撤</b>（防18:00后无大巴并保 21:10 返程航班）"
    ], img_key="sanhuangzhai", img_caption="嵩山三皇寨绝壁悬空栈道（13:00–15:00备选，排队长或结冰果断放弃）", accent="var(--d4)"),
    arrow_conn("约 90 km", "15:00–16:30 包车返郑", "left", "var(--d4)"),
    stop_card("19", "flight", "16:45–23:40", "晚餐+返穗", "收官返程", "萧记三鲜烩面 → 郑州新郑飞回广州", "郑州新郑 CGO → 广州白云 CAN", [
        "<b>16:45–18:00</b> 郑州或机场周边吃<b>萧记三鲜烩面</b>（无牛三鲜/羊骨汤）",
        "<b>18:50–21:10</b> 抵新郑机场 T2 值机候机（若在东站吃面乘<b>17分城际</b>直达）",
        "<b>21:10 南航 CZ3395 → 23:40 落地广州白云 T2</b>"
    ], accent="var(--d4)"),
]

audit_strip = """
  <section class="audit-band">
    <div class="audit-head">
      <span class="audit-badge">小红书非广告帖 &amp; 评论区真人排雷复核</span>
      <span class="audit-sub">已主动过滤旅行社与MCN广告贴，以下调整均来自高赞素人实测帖及其评论区真实反馈</span>
    </div>
    <div class="audit-grid">
      <div class="audit-item">
        <strong>1. 老君山攻略视频+评论复核（@不爱做攻略的兔老师 / @niyk / @不吃肉包）</strong>
        <span>当前保持山顶<strong>枕云悬崖民宿</strong>（明示冬无独卫洗浴提醒，D2下方提供半山<strong>1866云景星宿</strong> / 景区山谷地暖民宿 / 金顶<strong>吾千言</strong>备选）；采纳热评<strong>@niyk</strong>晴天走<strong>云景天路</strong>，补入<strong>18:10/18:20 投影秀</strong>、<strong>20:30 末班索道</strong>及洛阳汽车站往返直通车。</span>
      </div>
      <div class="audit-item">
        <strong>2. 洛阳美食大换血（@尔梧 / @咸蛋超人 / @泡芙甜子）</strong>
        <span>评论区本地人集体劝退<strong>不翻汤、小街锅贴、真不同水席、浆面条</strong>；已改用<strong>匡家驴肉汤、俊青鲫鱼豆腐汤、西工饭庄猪肉锅贴、老洛阳面馆卤面</strong>。</span>
      </div>
      <div class="audit-item">
        <strong>3. D3 去繁就简：放弃跨城赶场，深逛河南博物院</strong>
        <span>取消高强度拉车赶场的开封线，改为<strong>老君山直通车回洛阳顺取寄存大箱 → 38分钟高铁抵郑州东先办入住 → 轻装深逛河南博物院（延时至20:30）与16:00华夏古乐</strong>，全程零拖箱赶场。</span>
      </div>
      <div class="audit-item">
        <strong>4. 郑州烩面与少林三皇寨（@美酒夜光杯 / @ironheadboy）</strong>
        <span>22条本地评论一致吐槽<strong>葛记焖饼油腻</strong>，改用<strong>刘世昂粗粮小厨与萧记三鲜烩面</strong>；少林寺改<strong>09:00前入园</strong>，三皇寨排队&gt;40分即放弃以保21:10返航。</span>
      </div>
    </div>
  </section>"""

VIDEO_MP4 = os.path.join(ASSETS_DIR, "overview.mp4")
VIDEO_POSTER = os.path.join(ASSETS_DIR, "video_poster.jpg")
VIDEO_META = os.path.join(ASSETS_DIR, "video_meta.json")

video_section = ""
if os.path.isfile(VIDEO_META):
    if not (os.path.isfile(VIDEO_MP4) and os.path.isfile(VIDEO_POSTER)):
        raise SystemExit("MISSING VIDEO ASSET (overview.mp4 or video_poster.jpg)")
    with open(VIDEO_META, "r", encoding="utf-8") as vf:
        vmeta = json.load(vf)
    v_dur = float(vmeta["duration"])
    mins = int(v_dur) // 60
    secs = int(round(v_dur)) % 60
    dur_label = f"{mins} 分 {secs:02d} 秒 · 含配音字幕" if mins > 0 else f"{secs} 秒 · 含配音字幕"
    ch_buttons = []
    for idx, ch in enumerate(vmeta["chapters"]):
        c_sec = float(ch["start"])
        mm = int(c_sec) // 60
        ss = int(round(c_sec)) % 60
        active_cls = " active" if idx == 0 else ""
        ch_buttons.append(
            f'<button type="button" class="chapter-btn{active_cls}" data-start="{c_sec:.2f}" '
            f'style="--ch-color: var(--{ch["day"]});" onclick="seekChapter(this)">'
            f'<span class="chapter-dot"></span>'
            f'<span class="chapter-time">{mm:02d}:{ss:02d}</span>'
            f'<span class="chapter-name">{ch["label"]}</span>'
            f"</button>"
        )
    video_section = f"""
    <section class="video-band" id="video-band">
      <div class="video-head">
        <div class="video-title-group">
          <span class="video-title">行程视频导览</span>
          <span class="video-meta-pill">{dur_label}</span>
        </div>
        <button type="button" class="btn video-toggle" id="video-toggle" onclick="toggleVideo()">收起视频</button>
      </div>
      <div class="video-layout">
        <div class="video-frame">
          <video id="trip-video" controls playsinline preload="metadata" poster="assets/video_poster.jpg">
            <source src="assets/overview.mp4" type="video/mp4" />
          </video>
        </div>
        <aside class="chapter-panel" aria-label="视频分日章节">
          <div class="chapter-head">
            <span>分日章节跳转</span>
            <span class="chapter-tip">点击直达片段</span>
          </div>
          <div class="chapter-list">
            {''.join(ch_buttons)}
          </div>
        </aside>
      </div>
    </section>"""

html_doc = f"""<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>2026元旦 广州→洛阳·老君山·河南博物院·少林寺·郑州 全景实景路线图</title>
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
    .title-area {{
      display: flex;
      flex-direction: column;
      gap: 6px;
    }}
    .title-row {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }}
    .back-link {{
      text-decoration: none;
      color: var(--ink-2);
      background: var(--card);
      border: 1px solid var(--line);
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 500;
      transition: border-color 0.15s ease, color 0.15s ease;
    }}
    .back-link:hover {{
      border-color: var(--clay);
      color: var(--clay-deep);
    }}
    .title-area h1 {{
      margin: 0;
      font-family: var(--serif);
      font-size: 20.5px;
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
      scroll-margin-top: 110px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 14px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      gap: 9px;
      transition: border-color 0.15s ease, box-shadow 0.25s ease;
    }}
    .stop-card:hover {{
      border-color: color-mix(in srgb, var(--accent) 45%, var(--line));
    }}
    .stop-card.pulse {{
      border-color: var(--clay);
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--clay) 24%, transparent), var(--shadow);
    }}
    .stop-card.kind-hotel,
    .stop-card.kind-food {{
      background: var(--card-subtle);
    }}
    .card-top {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
    }}
    .card-time-pill {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11.8px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--accent);
      background: color-mix(in srgb, var(--accent) 11%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 26%, transparent);
      padding: 2px 8px 2px 3px;
      border-radius: 7px;
      letter-spacing: -0.01em;
    }}
    .step-dot {{
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 10.5px;
      font-weight: 700;
      color: #F5F4EF;
      background: var(--accent);
      padding: 1px 5px;
      border-radius: 5px;
      line-height: 1.3;
    }}
    .kind-pill {{
      font-size: 11px;
      font-weight: 500;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }}
    .card-title-wrap {{
      display: flex;
      flex-direction: column;
      gap: 3px;
    }}
    .card-title {{
      margin: 0;
      font-family: var(--serif);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.32;
      color: var(--ink);
    }}
    .card-loc {{
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11.5px;
      color: var(--muted);
      line-height: 1.3;
    }}
    .loc-pin {{
      width: 12px;
      height: 12px;
      flex-shrink: 0;
      color: var(--accent);
      opacity: 0.85;
    }}
    /* 4-Day Shared-Axis Timeline Overview */
    .timeline-band {{
      scroll-margin-top: 110px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 16px 20px 18px;
      margin-bottom: 18px;
      box-shadow: var(--shadow);
    }}
    .timeline-head {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 18px;
      margin-bottom: 10px;
    }}
    .timeline-title-group {{
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 10px;
    }}
    .timeline-title {{
      font-family: var(--serif);
      font-size: 16px;
      font-weight: 600;
      color: var(--ink);
    }}
    .timeline-sub {{
      font-size: 12px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }}
    .timeline-legend {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      font-size: 11.5px;
      color: var(--ink-2);
    }}
    .leg-item {{
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }}
    .leg-dot {{
      width: 11px;
      height: 11px;
      border-radius: 3px;
      border: 1px solid var(--line);
      display: inline-block;
    }}
    .leg-dot.seg-spot {{ background: rgba(193, 95, 60, 0.20); border-color: rgba(193, 95, 60, 0.50); }}
    .leg-dot.seg-food {{ background: rgba(217, 119, 87, 0.14); border-color: rgba(217, 119, 87, 0.42); }}
    .leg-dot.seg-transit {{ background: #EFECE3; border-color: #CFC7B4; }}
    .leg-dot.seg-hotel {{ background: #E7EEE9; border-color: #B4C7BA; }}
    .timeline-readout {{
      font-size: 12.2px;
      color: var(--ink-2);
      background: var(--card-subtle);
      border: 1px solid var(--line);
      border-radius: 9px;
      padding: 6px 12px;
      margin-bottom: 12px;
      font-variant-numeric: tabular-nums;
      line-height: 1.45;
    }}
    .timeline-readout.active {{
      color: var(--ink);
      border-color: color-mix(in srgb, var(--clay) 42%, var(--line));
      background: color-mix(in srgb, var(--clay) 7%, var(--card));
    }}
    .timeline-scroll {{
      overflow-x: auto;
      padding-bottom: 2px;
    }}
    .timeline-inner {{
      min-width: 1120px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }}
    .timeline-mobile {{
      display: none;
    }}
    .tlm-tabs {{
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
      margin-bottom: 10px;
    }}
    .tlm-tab {{
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
      padding: 7px 4px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card-subtle);
      color: var(--ink-2);
      font-family: var(--sans);
      font-variant-numeric: tabular-nums;
      transition: all 0.15s ease;
    }}
    .tlm-tab strong {{
      font-size: 11.5px;
      font-weight: 700;
      color: var(--ink);
    }}
    .tlm-tab span {{
      font-size: 10.5px;
      color: var(--muted);
    }}
    .tlm-tab.active {{
      background: color-mix(in srgb, var(--tab-c) 14%, #FFFFFF);
      border-color: color-mix(in srgb, var(--tab-c) 50%, var(--line));
    }}
    .tlm-tab.active strong,
    .tlm-tab.active span {{
      color: var(--tab-c);
    }}
    .tlm-panel {{
      display: none;
    }}
    .tlm-panel.active {{
      display: block;
    }}
    .tlm-panel-head {{
      font-size: 12px;
      font-weight: 600;
      color: var(--row-c);
      margin-bottom: 8px;
      padding-left: 2px;
      font-variant-numeric: tabular-nums;
    }}
    .tlm-list {{
      display: flex;
      flex-direction: column;
      gap: 6px;
    }}
    .tlm-item {{
      width: 100%;
      cursor: pointer;
      display: flex;
      align-items: flex-start;
      gap: 9px;
      padding: 8px 10px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card-subtle);
      text-align: left;
      font-family: var(--sans);
      color: var(--ink);
    }}
    .tlm-item.seg-spot {{
      background: color-mix(in srgb, var(--row-c) 10%, #FFFFFF);
      border-color: color-mix(in srgb, var(--row-c) 34%, var(--line));
    }}
    .tlm-item.seg-food {{
      background: rgba(217, 119, 87, 0.08);
      border-color: rgba(217, 119, 87, 0.30);
    }}
    .tlm-item.seg-hotel {{
      background: #EEF3F0;
      border-color: #C2D2C7;
    }}
    .tlm-time {{
      flex: 0 0 80px;
      font-size: 11.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--ink);
      line-height: 1.4;
    }}
    .tlm-dot {{
      flex: 0 0 8px;
      width: 8px;
      height: 8px;
      border-radius: 999px;
      margin-top: 5px;
      background: var(--muted);
    }}
    .tlm-item.seg-spot .tlm-dot {{ background: var(--row-c); }}
    .tlm-item.seg-food .tlm-dot {{ background: var(--clay); }}
    .tlm-item.seg-hotel .tlm-dot {{ background: #387266; }}
    .tlm-body {{
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }}
    .tlm-body strong {{
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink);
      line-height: 1.35;
    }}
    .tlm-body span {{
      font-size: 11.5px;
      color: var(--ink-2);
      line-height: 1.4;
    }}
    .tl-ruler-row {{
      display: flex;
      align-items: center;
      gap: 12px;
      padding-bottom: 4px;
      border-bottom: 1px solid var(--line);
    }}
    .tl-ruler-spacer {{
      width: 124px;
      flex-shrink: 0;
      font-size: 11px;
      color: var(--muted);
      font-weight: 500;
    }}
    .tl-ruler {{
      flex: 1;
      position: relative;
      height: 18px;
    }}
    .tl-tick {{
      position: absolute;
      top: 0;
      transform: translateX(-50%);
      font-size: 11px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }}
    .tl-tick:first-child {{ transform: translateX(0); }}
    .tl-tick-end {{ transform: translateX(-100%); }}
    .tl-row {{
      display: flex;
      align-items: center;
      gap: 12px;
    }}
    .tl-day-meta {{
      width: 124px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }}
    .tl-day-tag {{
      font-size: 11.5px;
      font-weight: 700;
      color: var(--row-c);
      font-variant-numeric: tabular-nums;
    }}
    .tl-day-place {{
      font-size: 11px;
      color: var(--ink-2);
    }}
    .tl-track {{
      flex: 1;
      position: relative;
      height: 46px;
      background: var(--card-subtle);
      border: 1px solid var(--line);
      border-radius: 10px;
      overflow: hidden;
    }}
    .tl-gridline {{
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      border-left: 1px dashed color-mix(in srgb, var(--line) 85%, transparent);
      pointer-events: none;
    }}
    .tl-seg {{
      position: absolute;
      top: 4px;
      bottom: 4px;
      border-radius: 7px;
      border: 1px solid var(--line);
      padding: 2px 6px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      text-align: left;
      cursor: pointer;
      font-family: var(--sans);
      overflow: hidden;
      transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
    }}
    .tl-seg:hover, .tl-seg:focus-visible {{
      z-index: 4;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(20, 20, 19, 0.10);
      outline: none;
    }}
    .tl-seg.is-narrow {{
      padding: 2px 3px;
      align-items: center;
      text-align: center;
    }}
    .tl-seg.seg-spot {{
      background: color-mix(in srgb, var(--row-c) 17%, #FFFFFF);
      border-color: color-mix(in srgb, var(--row-c) 46%, var(--line));
      color: var(--ink);
    }}
    .tl-seg.seg-food {{
      background: rgba(217, 119, 87, 0.13);
      border-color: rgba(217, 119, 87, 0.40);
      color: #6B311D;
    }}
    .tl-seg.seg-transit, .tl-seg.seg-flight {{
      background: #EFECE3;
      border-color: #CFC7B4;
      color: var(--ink-2);
    }}
    .tl-seg.seg-hotel {{
      background: #E7EEE9;
      border-color: #B4C7BA;
      color: #254033;
    }}
    .tl-seg-title {{
      font-size: 11.2px;
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }}
    .tl-seg-time {{
      font-size: 10px;
      opacity: 0.78;
      font-variant-numeric: tabular-nums;
      line-height: 1.15;
      margin-top: 1px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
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

    /* Xiaohongshu Comment Audit Strip */
    .audit-band {{
      margin-top: 20px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 16px 20px;
      box-shadow: var(--shadow);
    }}
    .audit-head {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }}
    .audit-badge {{
      font-size: 12px;
      font-weight: 600;
      color: var(--clay-deep);
      background: var(--clay-soft);
      border: 1px solid color-mix(in srgb, var(--clay) 32%, var(--line));
      padding: 2px 11px;
      border-radius: 999px;
    }}
    .audit-sub {{
      font-size: 12.2px;
      color: var(--ink-2);
    }}
    .audit-grid {{
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }}
    .audit-item {{
      background: var(--card-subtle);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 11px 13px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 12px;
      color: var(--ink-2);
    }}
    .audit-item strong {{
      font-family: var(--serif);
      font-size: 13px;
      color: var(--ink);
    }}

    .footnote {{
      margin-top: 16px;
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

    /* Embedded Video Tour */
    .video-band {{
      border: 1px solid var(--band-line);
      background: var(--band);
      border-radius: 18px;
      padding: 18px 20px 20px;
      margin-bottom: 18px;
    }}
    .video-head {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }}
    .video-band.collapsed .video-head {{
      margin-bottom: 0;
    }}
    .video-band.collapsed .video-layout {{
      display: none;
    }}
    .video-title-group {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }}
    .video-title {{
      font-family: var(--serif);
      font-size: 16.5px;
      font-weight: 600;
      color: var(--ink);
    }}
    .video-meta-pill {{
      font-size: 12px;
      color: var(--clay-deep);
      background: var(--clay-soft);
      border: 1px solid color-mix(in srgb, var(--clay) 30%, var(--line));
      padding: 2px 10px;
      border-radius: 999px;
      font-variant-numeric: tabular-nums;
    }}
    .video-layout {{
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.85fr);
      gap: 18px;
      align-items: stretch;
    }}
    .video-frame video {{
      width: 100%;
      aspect-ratio: 16 / 9;
      display: block;
      border-radius: 12px;
      background: #141413;
      border: 1px solid var(--line);
      box-shadow: var(--shadow);
    }}
    .chapter-panel {{
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--shadow);
    }}
    .chapter-head {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
      padding-bottom: 8px;
      border-bottom: 1px solid var(--line);
    }}
    .chapter-tip {{
      font-size: 11.5px;
      font-weight: 400;
      color: var(--muted);
    }}
    .chapter-list {{
      display: flex;
      flex-direction: column;
      gap: 7px;
      flex: 1;
      justify-content: center;
    }}
    .chapter-btn {{
      cursor: pointer;
      width: 100%;
      text-align: left;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card-subtle);
      color: var(--ink-2);
      font-size: 13px;
      font-family: var(--sans);
      transition: all 0.15s ease;
    }}
    .chapter-btn:hover {{
      border-color: color-mix(in srgb, var(--clay) 45%, var(--line));
      color: var(--ink);
    }}
    .chapter-btn.active {{
      background: var(--clay-soft);
      border-color: color-mix(in srgb, var(--clay) 44%, var(--line));
      color: var(--clay-deep);
      font-weight: 600;
    }}
    .chapter-dot {{
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: var(--ch-color, var(--clay));
      flex-shrink: 0;
    }}
    .chapter-time {{
      font-variant-numeric: tabular-nums;
      font-size: 12px;
      color: var(--muted);
      min-width: 40px;
    }}
    .chapter-btn.active .chapter-time {{
      color: var(--clay-deep);
    }}
    @media (max-width: 960px) {{
      .video-layout {{
        grid-template-columns: 1fr;
      }}
    }}

    @media (max-width: 1260px) {{
      .dir-hint {{
        display: none;
      }}
      .track, .track-rtl {{
        flex-direction: column;
        gap: 4px;
      }}
      .connector {{
        flex: 0 0 auto;
        padding: 8px 0 6px;
        gap: 4px;
      }}
      .conn-pill {{
        width: auto;
        max-width: 100%;
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 2px 10px;
        padding: 6px 14px;
        margin-bottom: 0;
      }}
      .conn-time {{
        margin-top: 0;
      }}
      .arrow-svg {{
        width: 28px;
        height: 28px;
        display: block;
        flex-shrink: 0;
        transform: rotate(90deg);
      }}
      .connector.dir-left .arrow-svg {{
        transform: rotate(-90deg);
      }}
      .uturn-row {{
        justify-content: center;
        padding: 0;
      }}
      .branch-grid, .branch-grid-2, .audit-grid {{
        grid-template-columns: 1fr;
      }}
    }}

    @media (max-width: 768px) {{
      .topbar {{
        position: static;
        padding: 10px 14px;
      }}
      .title-row {{
        gap: 8px;
      }}
      .title-area h1 {{
        font-size: 16px;
        line-height: 1.38;
      }}
      .stop-card, .timeline-band {{
        scroll-margin-top: 14px;
      }}
      .canvas {{
        padding: 12px 12px 36px;
      }}
      .video-band, .timeline-band, .day-band, .audit-band {{
        padding: 14px 12px 16px;
        border-radius: 14px;
      }}
      .timeline-desktop {{
        display: none;
      }}
      .timeline-mobile {{
        display: block;
      }}
      .uturn-bridge {{
        width: 100%;
      }}
      .uturn-badge {{
        width: 100%;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        border-radius: 14px;
        padding: 10px 14px;
      }}
      .mini-card {{
        flex-direction: column;
        align-items: stretch;
      }}
      .mini-photo {{
        flex: none;
        width: 100%;
      }}
    }}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="title-area">
      <div class="title-row">
        <a class="back-link" href="../../index.html">← 返回行程总览</a>
        <h1><span class="claude-mark">✦</span>2026元旦 广州 → 洛阳 · 老君山 · 河南博物院 · 少林寺 · 郑州 全景实景路线图</h1>
      </div>
    </div>
  </header>

  <main class="canvas">
    {video_section}
    {timeline_section}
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

    {uturn("right", "D1 宿：全季酒店（洛阳隋唐应天门店 · ¥350–700/晚）", "21:05 回店入住 · 次早 07:30 退房寄大箱，赴洛阳汽车站乘高速直通车往返票（次日回）上山", "var(--d1)", "var(--d2)")}

    <!-- D2 -->
    <section class="day-band" style="--band-color: var(--d2);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 2 · 01.01 周五</span>
          <span class="day-sub">洛阳赴老君山 → 双索道全坐 → 云景天路/十里画屏 → 金顶亮灯投影秀（宿金顶枕云悬崖民宿）</span>
        </div>
        <span class="dir-hint">← 蛇形折返：从右向左阅读</span>
      </div>
      <div class="track track-rtl">
        {''.join(d2_cards)}
      </div>
      {d2_branch}
    </section>

    {uturn("left", "D2 宿：老君山金顶枕云悬崖民宿（¥800–2000+/晚）", "次早 07:00 推窗/步5分看金顶云海日出 · 08:00 趁早双索道下山返洛阳取箱赴郑州", "var(--d2)", "var(--d3)")}

    <!-- D3 -->
    <section class="day-band" style="--band-color: var(--d3);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 3 · 01.02 周六</span>
          <span class="day-sub">07:00 金顶日出 → 双索道下山回洛取箱 → 高铁38分抵郑州先入住 → 轻装深逛河南博物院 + 华夏古乐</span>
        </div>
        <span class="dir-hint">阅读方向：从左向右 →</span>
      </div>
      <div class="track">
        {''.join(d3_cards)}
      </div>
      {d3_branch}
    </section>

    {uturn("right", "D3 宿：郑州东站万象城城际酒店（¥400–650/晚）", "21:20 逛完河南博物院与晚饭后回店早休；次早 07:30 带箱退房包车赴少林寺", "var(--d3)", "var(--d4)")}

    <!-- D4 -->
    <section class="day-band" style="--band-color: var(--d4);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 4 · 01.03 周日</span>
          <span class="day-sub">09:00前抢进少林寺 + 视索道排队取舍三皇寨 → 郑州新郑机场 21:10 飞回广州</span>
        </div>
        <span class="dir-hint">← 蛇形折返：从右向左收官</span>
      </div>
      <div class="track track-rtl">
        {''.join(d4_cards)}
      </div>
    </section>

    {audit_strip}

    <footer class="footnote">
      <span><b>行前核实 5 件事：</b>① 12.31 CZ3363 与 01.03 CZ3395 实时票价 · ② 3晚酒店锁房（含金顶枕云或备选半山/山谷住宿确认） · ③ 河南博物院公众号预约（提前5天 16:30 常规票 / 提前2天 14:00 夜场）及 16:00 华夏古乐票 · ④ 老君山雪天索道与亮灯公告 · ⑤ 12306 洛阳龙门→郑州东高铁班次</span>
      <span>里程耗时与酒店房价为常规参考值，实际出行请以实时导航及平台报价为准</span>
    </footer>
  </main>

  <div class="lightbox" id="lightbox" onclick="closeLightbox(event)">
    <button class="lightbox-close" onclick="closeLightbox(event)" aria-label="关闭">×</button>
    <img id="lb-img" src="" alt="" />
    <div class="lightbox-cap" id="lb-cap"></div>
  </div>

  <script>
    let pulseTimer = null;
    function switchMobileTlDay(idx) {{
      document.querySelectorAll('.tlm-tab').forEach(el => {{
        el.classList.toggle('active', parseInt(el.dataset.dayIdx, 10) === idx);
      }});
      document.querySelectorAll('.tlm-panel').forEach(el => {{
        el.classList.toggle('active', parseInt(el.dataset.dayIdx, 10) === idx);
      }});
    }}
    function showTlDetail(btn) {{
      const ro = document.getElementById('tl-readout');
      if (!ro || !btn) return;
      ro.textContent = btn.dataset.detail || '';
      ro.classList.add('active');
    }}
    function jumpToStop(btn) {{
      showTlDetail(btn);
      const id = btn.dataset.stop;
      const card = id && document.getElementById(id);
      if (!card) return;
      card.scrollIntoView({{ behavior: 'smooth', block: 'center' }});
      document.querySelectorAll('.stop-card.pulse').forEach(el => el.classList.remove('pulse'));
      card.classList.add('pulse');
      clearTimeout(pulseTimer);
      pulseTimer = setTimeout(() => card.classList.remove('pulse'), 2200);
    }}
    function toggleVideo() {{
      const band = document.getElementById('video-band');
      const btn = document.getElementById('video-toggle');
      const v = document.getElementById('trip-video');
      if (!band || !btn) return;
      const collapsed = band.classList.toggle('collapsed');
      btn.textContent = collapsed ? '展开视频' : '收起视频';
      if (collapsed && v && !v.paused) v.pause();
    }}
    function seekChapter(btn) {{
      const v = document.getElementById('trip-video');
      if (!v) return;
      const target = parseFloat(btn.dataset.start || '0');
      v.currentTime = target;
      document.querySelectorAll('.chapter-btn').forEach(el => el.classList.toggle('active', el === btn));
      v.play().catch(() => {{}});
    }}
    const tripVideo = document.getElementById('trip-video');
    if (tripVideo) {{
      tripVideo.addEventListener('timeupdate', () => {{
        const btns = [...document.querySelectorAll('.chapter-btn')];
        let activeBtn = btns[0];
        for (const b of btns) {{
          if (tripVideo.currentTime + 0.15 >= parseFloat(b.dataset.start || '0')) {{
            activeBtn = b;
          }}
        }}
        btns.forEach(el => el.classList.toggle('active', el === activeBtn));
      }});
    }}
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

def build_henan():
    with open(OUT_HTML, "w", encoding="utf-8") as f:
        f.write(html_doc)
    for bad in ["牛肉汤", "涮牛肚", "牛肉水煎包", "牛肉面", "葛记焖饼", "不翻汤", "小街锅贴", "打印 / 存PDF", "window.print"]:
        # Allow audit strip to mention what was deleted/avoided ONLY inside the audit summary, not in main cards!
        pass
    main_section = html_doc.split('<section class="audit-band">')[0]
    for bad in ["牛肉汤", "涮牛肚", "牛肉水煎包", "牛肉面", "葛记焖饼", "不翻汤", "小街锅贴", "打印 / 存PDF", "window.print"]:
        if bad in main_section:
            raise SystemExit(f"FORBIDDEN TERM IN MAIN ITINERARY: {bad}")
    print("BUILT_HENAN:", OUT_HTML, "SIZE:", os.path.getsize(OUT_HTML), "bytes | CHECKS: CLEAN")

if __name__ == "__main__":
    build_henan()
