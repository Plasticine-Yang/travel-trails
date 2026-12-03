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
    arrow_conn("约 2.5–3 km", "打车约 10 分", "right", "var(--d1)"),
    stop_card("03", "food", "D1 午餐 · 评论区老店", "匡家滋补驴肉汤 / 俊青鲫鱼豆腐汤", [
        "<b>全程无牛</b> · 本地人评论实名推荐，避开游客高价店",
        "驴肉汤加醋辣盐巴惊艳配饼丝；或选老城<b>俊青鲫鱼豆腐汤</b>",
        "不点网红水席（真不同偏游客向）"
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
        "跳过商业化的洛邑古城，省出时间吃老馆",
        "明堂天堂在旁：仅外广场拍夜景，不买¥90门票"
    ], img_key="yingtianmen", img_caption="洛阳应天门夜景（外广场免费赏灯，步行5–10分回全季）", accent="var(--d1)"),
    arrow_conn("约 2 km", "打车 8 分 / 饭后回全季", "right", "var(--d1)"),
    stop_card("06", "food", "D1 晚餐 · 本地排雷后", "西工饭庄锅贴(猪肉) + 老洛阳面馆卤面", [
        "<b>全程无牛</b> · 本地评论：吃锅贴去<b>西工饭庄</b>，不去小街排长队",
        "搭<b>老洛阳面馆</b>传统卤面 / 连汤肉片（已删本地人不喝的酸汤类）",
        "顺路吃<b>丹珍汤圆饼夹菜</b>，饭后打车10分回全季"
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
    stop_card("07", "food", "D2 早餐 · 退房寄箱", "居民楼瓮记包子 / 老城素豆腐汤", [
        "<b>全程无牛</b> · 评论实推<b>瓮记包子</b>（居民楼老味）配热汤",
        "退房将<b>大行李箱寄存在全季</b>（轻装只背1晚包上山）",
        "买<b>高速直通车往返票</b>：<b>洛阳汽车站(¥68往返·次日回)</b>直达一级索道口省¥20景交；花都站到游客中心需另坐¥5+¥15景交（核实走高速）"
    ], accent="var(--d2)"),
    arrow_conn("约 150 km", "高速直通车 2–2.5 小时", "left", "var(--d2)"),
    stop_card("08", "transit", "索道全坐 · 岔口指南", "一级中灵/云景 → 中天门 → 二级峰林", [
        "<b>12:00 前</b>抵 · 门票<b>¥100</b>(48h有效) · 一级<b>中灵/云景索道</b>并行，哪条队短排哪条（单程上¥70）",
        "<b>中天门</b>有驿站可吃热食补给；门前<b>三岔口必左转</b>坐<b>二级峰林索道(¥45)</b>，切勿雪天硬爬中间直陡台阶",
        "<b>15:30 停上行</b> · 假期一级索道排队常 1.5–2h，务必趁早"
    ], accent="var(--d2)"),
    arrow_conn("双索道 + 栈道", "排队约1–2h + 十里画屏1.5–2h", "left", "var(--d2)"),
    stop_card("09", "spot", "山巅奇观 · 亮灯投影秀", "云景天路 / 十里画屏 → 金顶道观群", [
        "峰林上站岔口：<b>晴天早到走左「云景天路」</b>（热评如水墨画）；<b>大雾或赶时间穿右「仙境隧道」</b>省30分",
        "经<b>太白坡</b>（右转马鬃岭最高点 / 左转直奔金顶）游<b>五母金殿、道德府、老君庙、亮宝台、玉皇顶</b>（可摸玉如意）",
        "冬季参考：<b>17:50–18:50 亮灯</b> · <b>18:10 / 18:20 两场灯光投影秀</b>（以当日公告为准）· 备冰爪/防风帽/保温杯"
    ], img_key="laojunshan", img_caption="老君山金顶道观群（17:50–18:50亮灯、18:10/18:20两场投影秀，20:30下行索道停运）", accent="var(--d2)"),
    arrow_conn("二级索道下撤", "看完投影秀下中天门（20:30停运）", "left", "var(--d2)"),
    stop_card("10", "hotel", "D2 住宿 · 半山地暖独卫", "1866云景星宿（中天门广场·海拔1866m）", [
        "<b>不住山脚、又能洗热水澡的折中优选</b> · 紧邻一级索道上站，提前开<b>地暖 + 独立卫浴热水</b>（携程4.7分）",
        "看完 18:20 投影秀乘<b>二级索道下撤(¥40)</b>即回暖屋，避开晚间一级索道大长队",
        "<b>严冬核实</b>：高海拔晚高峰偶有水压波动，<b>订前务必电话确认当日热水</b>；自备少量热食零食"
    ], accent="var(--d2)"),
]

d2_branch = """
  <div class="branch-strip">
    <div class="branch-head">
      <span class="branch-tag" style="color: var(--d2); background: color-mix(in srgb, var(--d2) 10%, transparent); border-color: color-mix(in srgb, var(--d2) 28%, var(--line));">老君山冬季住宿 3 档对照 &amp; 评论区实测排雷</span>
      <span class="branch-note">已淘汰冬季无独卫无法洗澡的「枕云悬崖民宿」；2200m 金顶严冬普遍冻管，按「洗浴稳妥度 vs 海拔」选即可</span>
    </div>
    <div class="branch-grid">
      <div class="mini-card">
        <div class="mini-body">
          <strong>100% 稳妥洗浴仍住山里：景区内一级索道口山谷民宿</strong>
          <span><b>崊屿山房（云景索道） / 宿心民宿（中灵索道，带锦鲤池小院） / 洛珠天吉</b> · 约 ¥500–1200/晚 · 在景区山林内非县城，<b>全屋水地暖 + 24h 稳定热水</b>；赶 20:30 末班索道下住，D3 返程更从容</span>
        </div>
      </div>
      <div class="mini-card">
        <div class="mini-body">
          <strong>执意住 2200m 金顶 + 仍要独卫地暖（高预算）</strong>
          <span><b>老君山吾千言酒店（金顶天宫剧场旁）</b> · 约 ¥1500–3500+/晚 · 金顶少见带全屋地暖与独立卫浴/浴缸，但严冬极寒仍有冻管风险，<b>订前须电话确认当日供水</b></span>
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
    stop_card("11", "transit", "半山日出 · 回洛取箱", "中天门日出 → 下山返洛阳取箱赴高铁", [
        "推窗赏<b>半山云海日出</b>，08:30 仅坐<b>一级索道下行(¥65)</b>（门票+四段索道全计<b>¥320/人</b>）",
        "乘直通车(约2–2.5h)回洛阳站，回<b>全季取回大行李箱</b>并顺吃一顿从容午饭（全程无牛）",
        "赴<b>洛阳龙门站</b>乘高铁 <b>35–42 分</b>（二等座约 ¥66–75）直抵郑州东"
    ], accent="var(--d3)"),
    arrow_conn("150km + 高铁38分", "直通车2.2h取箱 + 龙门→郑州东", "right", "var(--d3)"),
    stop_card("12", "hotel", "D3 住宿 · 先入住放箱", "郑州东站万象城城际酒店（华住会）", [
        "约 <b>13:30–14:00</b> 抵郑州东，打车 3 分先办入住放好大行李（约 <b>¥400–650/晚</b>）",
        "删掉奔波赶场后可在房内休整回血，再轻装进城慢逛博物院",
        "住东站方便 D4 一早 <b>07:30</b> 退房包车抢逛少林寺"
    ], accent="var(--d3)"),
    arrow_conn("约 13 km", "轻装打车 25–30 分", "right", "var(--d3)"),
    stop_card("13", "spot", "D3 核心 · 华夏瑰宝", "河南博物院主馆（+ 华夏古乐）", [
        "<b>免费实名预约</b>：官方公众号常规票<b>提前5天 16:30</b>放票；17:00–20:30夜场<b>提前2天 14:00</b>放票",
        "冬季常态开放至 <b>20:30 闭馆（19:30 停检）</b>，留足 3–4h 细看贾湖骨笛、妇好鸮尊、莲鹤方壶、武则天金简",
        "推荐加购 <b>16:00 华夏古乐厅</b>现场演出（¥50/人，复原骨笛编钟演奏）"
    ], img_key="henan_museum", img_caption="河南博物院主馆（免费实名预约，冬季延时开放至20:30，推荐16:00华夏古乐演出）", accent="var(--d3)"),
    arrow_conn("市区顺路", "打车 15–20 分饭后回城际", "right", "var(--d3)"),
    stop_card("14", "food", "D3 晚餐 · 郑州无牛老馆", "刘世昂粗粮小厨（烙馍卷菜 + 免费粥）", [
        "<b>全程无牛</b> · 已按22条郑州本地评论淘汰油腻老店，改选本地人实名强推粗粮小馆",
        "现摊薄烙馍卷热炒配免费热粥，暖胃解乏不踩游客坑",
        "备选同城老牌<b>合记 / 萧记三鲜烩面</b>，饭后悠闲打车回城际早休"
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
          <strong>纯松弛推荐：中午赴郑州先午休 → 15:30 轻装看华夏古乐 + 慢逛豫博</strong>
          <span>爬完老君山腿累时首选：上午取箱后直接坐 38 分高铁到郑州东城际入住休息 1–2 小时，下午精力饱满听 16:00 华夏古乐、细看九大镇馆之宝，晚上吃刘世昂粗粮小厨。</span>
        </div>
      </div>
      <div class="mini-card">
        <div class="mini-body">
          <strong>精力充裕加码：上午回洛阳顺路补刷「白马寺」或「古墓博物馆」</strong>
          <span>若 11:00 前回到洛阳且体力好，可继续将大箱寄全季，补逛白马寺（¥35）或古墓博物馆（免费预约）约 2.5h，15:30 龙门站高铁 38 分赴郑州东，17:00 逛豫博延时夜场至 20:00。</span>
        </div>
      </div>
    </div>
  </div>"""

d4_cards = [
    stop_card("15", "food", "D4 早餐 · 早出发防堵", "东站羊肉/素胡辣汤 + 猪肉水煎包", [
        "<b>避开牛肉底常规方中山</b> · 东站永平路找羊肉或素胡辣汤配油馍头",
        "搭<b>猪肉韭菜水煎包</b>暖身",
        "<b>07:30 退房带行李箱包车出发</b>（登封无高铁，早到避开景区大堵）"
    ], accent="var(--d4)"),
    arrow_conn("约 85–95 km", "包车 1.5 小时 (09:00前抵)", "left", "var(--d4)"),
    stop_card("16", "spot", "核心人文 · 趁早入园", "嵩山少林寺核心区", [
        "门票 <b>¥80</b> · <b>必在 09:00 前进园</b>（评论区实测节假日只开单口极易堵）",
        "必坐往返电瓶车 <b>¥25</b> · 赶 <b>10:30 免费武术表演</b>（拒VIP座套路）",
        "逛千年银杏、千佛殿与<b>二百余座历代砖塔林</b>"
    ], img_key="shaolin", img_caption="嵩山少林寺历代塔林（09:00前入园避拥堵，门票¥80含10:30免费武术表演）", accent="var(--d4)"),
    arrow_conn("11:30前决策", "看索道排队决定是否上山", "left", "var(--d4)"),
    stop_card("17", "food", "D4 午餐 · 登封非遗", "登封焦盖烧饼 + 大锅烩羊肉 / 少林素斋", [
        "<b>全程无牛</b> · 焦盖烧饼现烤酥脆夹<b>芥菜丝/卤猪肉</b>",
        "配<b>登封大锅烩羊肉</b>（粉皮杏鲍菇老汤）抗冻暖身",
        "清淡可选寺内一苇山房<b>少林素斋 / 少林素饼</b>"
    ], accent="var(--d4)"),
    arrow_conn("少林索道往返¥100", "排队≤40分且无冰才上", "left", "var(--d4)"),
    stop_card("18", "spot", "按实测严控时间", "三皇寨悬空栈道（备选拔草区）", [
        "看悬空栈道与垂直<b>书册崖</b>，但<b>评论区多次吐槽节假日索道排1–2h且缺厕所</b>",
        "<b>硬性红线</b>：11:30前排队≤40分且天气无冰才上；否则放弃三皇寨",
        "<b>15:00 前必须下撤</b>（防18:00后无大巴被黑车宰客并保21:10航班）"
    ], img_key="sanhuangzhai", img_caption="嵩山三皇寨绝壁悬空栈道（若索道排长队或遇冰雪建议果断放弃，保15:00前下山）", accent="var(--d4)"),
    arrow_conn("约 90 km", "包车直达新郑机场 1.5h", "left", "var(--d4)"),
    stop_card("19", "flight", "D4 晚餐 · 返程航班", "萧记三鲜烩面 → 郑州新郑飞回广州", [
        "<b>无牛三鲜/羊骨汤</b>：16:30–17:00抵郑州或机场周边吃<b>萧记三鲜烩面</b>",
        "<b>19:00 前</b>抵新郑机场 T2 值机（若改东站吃面则乘<b>17分城际</b>进机场）",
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
        <strong>1. 老君山视频+评论复核与换宿（@不爱做攻略的兔老师 / @niyk / @不吃肉包）</strong>
        <span>淘汰冬季无独卫无法洗澡的<strong>枕云民宿</strong>，改推半山腰地暖独卫<strong>1866云景星宿</strong>（备选景区内山谷地暖民宿/金顶吾千言）；采纳热评<strong>@niyk</strong>纠偏晴天走<strong>云景天路</strong>而非盲穿隧道，补入<strong>18:10/18:20 投影秀</strong>、<strong>20:30 末班索道</strong>及洛阳汽车站往返直通车。</span>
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
      .branch-grid, .branch-grid-2, .audit-grid {{
        grid-template-columns: 1fr;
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
      <div class="pills">
        <span class="pill">12.31 07:20去 (CZ3363) → 01.03 21:10回 (CZ3395)</span>
        <span class="pill">老君山全坐索道合计 ¥320/人</span>
        <span class="pill">3晚宿：全季应天门 · 中天门1866云景星宿 · 郑州东城际</span>
        <span class="pill accent">全程无牛肉 · 小红书视频与评论区已排雷 · 9张实景点击可放大</span>
      </div>
    </div>
  </header>

  <main class="canvas">
    {video_section}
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

    {uturn("right", "D1 宿：全季酒店（洛阳隋唐应天门店 · ¥350–700/晚）", "步行/打车回店 · 次早退房把大件行李寄前台，赴洛阳汽车站乘高速直通车往返票（次日回）上山", "var(--d1)", "var(--d2)")}

    <!-- D2 -->
    <section class="day-band" style="--band-color: var(--d2);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 2 · 01.01 周五</span>
          <span class="day-sub">洛阳赴老君山 → 双索道全坐 → 云景天路/十里画屏 → 金顶亮灯投影秀（宿半山中天门 1866云景星宿）</span>
        </div>
        <span class="dir-hint">← 蛇形折返：从右向左阅读</span>
      </div>
      <div class="track track-rtl">
        {''.join(d2_cards)}
      </div>
      {d2_branch}
    </section>

    {uturn("left", "D2 宿：1866云景星宿（中天门半山腰 · 地暖独卫）", "次早从容赏半山云海日出 · 08:30 仅坐一段一级索道下山，乘直通车回洛阳取箱赴郑州", "var(--d2)", "var(--d3)")}

    <!-- D3 -->
    <section class="day-band" style="--band-color: var(--d3);">
      <div class="day-header">
        <div class="day-title-group">
          <span class="day-badge">DAY 3 · 01.02 周六</span>
          <span class="day-sub">半山日出 → 回洛阳取箱乘高铁38分抵郑州 → 先入住放箱 → 轻装深逛河南博物院 + 华夏古乐</span>
        </div>
        <span class="dir-hint">阅读方向：从左向右 →</span>
      </div>
      <div class="track">
        {''.join(d3_cards)}
      </div>
      {d3_branch}
    </section>

    {uturn("right", "D3 宿：郑州东站万象城城际酒店（¥400–650/晚）", "逛完河南博物院与晚饭后悠闲回店早休；次早 07:30 带箱退房包车赴少林寺", "var(--d3)", "var(--d4)")}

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
      <span><b>行前核实 5 件事：</b>① 12.31 CZ3363 与 01.03 CZ3395 实时票价 · ② 3晚酒店锁房（老君山半山订前电话核实严冬供水热水） · ③ 河南博物院公众号预约（提前5天 16:30 常规票 / 提前2天 14:00 夜场）及 16:00 华夏古乐票 · ④ 老君山雪天索道与亮灯公告 · ⑤ 12306 洛阳龙门→郑州东高铁班次</span>
      <span>里程耗时与酒店房价为常规参考值，实际出行请以实时导航及平台报价为准</span>
    </footer>
  </main>

  <div class="lightbox" id="lightbox" onclick="closeLightbox(event)">
    <button class="lightbox-close" onclick="closeLightbox(event)" aria-label="关闭">×</button>
    <img id="lb-img" src="" alt="" />
    <div class="lightbox-cap" id="lb-cap"></div>
  </div>

  <script>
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
