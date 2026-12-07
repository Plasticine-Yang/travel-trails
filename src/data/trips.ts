export type StopKind = 'flight' | 'hotel' | 'food' | 'spot' | 'transit'

export interface TimelineSegment {
  start: string
  end: string
  kind: StopKind
  label: string
  stopId: string
  detail: string
}

export interface TimelineDay {
  dayId: 'd1' | 'd2' | 'd3' | 'd4'
  dayShort: string
  dayLabel: string
  placeHint: string
  accent: string
  segments: TimelineSegment[]
}

export interface StopConnector {
  distance: string
  duration: string
}

export interface StopItem {
  id: string
  stepNo: string
  kind: StopKind
  timeSpan: string
  duration: string
  badge: string
  title: string
  location: string
  lines: string[]
  image?: string
  imageCaption?: string
  connectorAfter?: StopConnector
}

export interface BranchItem {
  title: string
  detail: string
  image?: string
  imageCaption?: string
}

export interface DayPlan {
  id: 'd1' | 'd2' | 'd3' | 'd4'
  index: number
  label: string
  date: string
  title: string
  subtitle: string
  accent: string
  direction: 'ltr' | 'rtl'
  stops: StopItem[]
  branch?: {
    tag: string
    note: string
    items: BranchItem[]
  }
  uturnAfter?: {
    title: string
    detail: string
  }
}

export interface AuditItem {
  id: string
  title: string
  source: string
  summary: string
}

export interface VideoChapter {
  label: string
  start: number
  day: 'd1' | 'd2' | 'd3' | 'd4'
}

export interface TripRecord {
  id: string
  slug: string
  title: string
  shortTitle: string
  route: string
  dates: string
  days: number
  nights: number
  origin: string
  destinations: string[]
  tags: string[]
  cover: string
  gallery: { src: string; caption: string }[]
  flights: {
    outbound: string
    inbound: string
  }
  hotels: {
    day: string
    name: string
    price: string
    note: string
  }[]
  summary: string
  highlights: string[]
  video: {
    src: string
    poster: string
    duration: number
    chapters: VideoChapter[]
  }
  timeline: TimelineDay[]
  dayPlans: DayPlan[]
  auditNotes: AuditItem[]
}

export function assetUrl(relPath: string): string {
  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  const cleanRel = relPath.startsWith('/') ? relPath.slice(1) : relPath
  return `${cleanBase}${cleanRel}`
}

const HENAN_ASSETS = 'trips/2026-12-henan/assets'

export const TRIPS: TripRecord[] = [
  {
    id: '2026-12-henan',
    slug: '2026-12-henan',
    title: '2026 元旦 · 河南文化与冰雪山岳 4 天 3 晚',
    shortTitle: '河南冰雪与盛唐 4D3N',
    route: '广州 → 洛阳 · 老君山 · 河南博物院 · 少林寺 · 郑州 → 广州',
    dates: '2026.12.31 – 2027.01.03',
    days: 4,
    nights: 3,
    origin: '广州',
    destinations: ['洛阳', '老君山', '郑州', '登封'],
    tags: ['元旦跨年', '全程无牛肉', '小红书排雷复核', '华住会优先', '冰雪金顶'],
    cover: `${HENAN_ASSETS}/laojunshan.jpg`,
    gallery: [
      {
        src: `${HENAN_ASSETS}/laojunshan.jpg`,
        caption: '老君山金顶道观群 · 海拔 2217m 冰雪仙境与 17:50 亮灯投影秀',
      },
      {
        src: `${HENAN_ASSETS}/longmen.jpg`,
        caption: '龙门石窟奉先寺卢舍那大佛 · 西山石窟核心必看',
      },
      {
        src: `${HENAN_ASSETS}/yingtianmen.jpg`,
        caption: '洛阳应天门北广场夜景 · 免费赏盛唐亮灯与 3D 灯光秀',
      },
      {
        src: `${HENAN_ASSETS}/henan_museum.jpg`,
        caption: '河南博物院主馆 · 贾湖骨笛等九大镇馆之宝与 16:00 华夏古乐',
      },
      {
        src: `${HENAN_ASSETS}/shaolin.jpg`,
        caption: '嵩山少林寺历代塔林 · 09:00 前入园避堵 + 10:30 免费武术表演',
      },
      {
        src: `${HENAN_ASSETS}/sanhuangzhai.jpg`,
        caption: '嵩山三皇寨绝壁悬空栈道 · 视索道排队与天气弹性决定',
      },
      {
        src: `${HENAN_ASSETS}/mingtang.jpg`,
        caption: '明堂天堂外景 · 紧邻应天门 0.4km，外拍免费',
      },
      {
        src: `${HENAN_ASSETS}/gumu.jpg`,
        caption: '洛阳古墓博物馆 · 免费预约地下真古墓群与壁画',
      },
      {
        src: `${HENAN_ASSETS}/baimasi.jpg`,
        caption: '洛阳白马寺 · 中国第一古刹 + 中印缅泰四国佛殿',
      },
    ],
    flights: {
      outbound: '去程 12.31 07:20 南航 CZ3363（广州白云 CAN → 洛阳北郊 LYA · 09:50 落地）',
      inbound: '回程 01.03 21:10 南航 CZ3395（郑州新郑 CGO → 广州白云 CAN · 23:40 落地）',
    },
    hotels: [
      {
        day: 'D1',
        name: '全季酒店（洛阳隋唐应天门店）',
        price: '约 ¥350–700 / 晚',
        note: '华住会 5.0 新版 · 步行即达应天门，支持上午先存箱及次日登老君山寄存大箱',
      },
      {
        day: 'D2',
        name: '老君山金顶枕云悬崖民宿',
        price: '约 ¥800–2000+ / 晚',
        note: '270° 悬崖观景、步 5–10 分看亮灯与日出（冬无独卫洗浴；备选半山 1866 云景星宿 / 山谷地暖民宿）',
      },
      {
        day: 'D3',
        name: '郑州东站万象城城际酒店',
        price: '约 ¥400–650 / 晚',
        note: '华住会优选 · 高铁出站 3 分钟入住放箱小憩，告别拖箱赶场',
      },
    ],
    summary:
      '从盛唐神都洛阳启程，串联龙门石窟与应天门跨年夜景；元旦双索道直上老君山云景天路与金顶投影秀，次日推窗见云海日出；高铁 38 分钟轻装赴郑州深逛河南博物院与华夏古乐，收官嵩山少林寺直飞返穗。',
    highlights: [
      'D1：龙门石窟 + 应天门夜景 + 匡家驴肉汤 / 西工饭庄猪肉锅贴',
      'D2：全坐索道上老君山（¥320 全包）走云景天路 / 十里画屏看 17:50–18:50 亮灯与 18:10 / 18:20 两场投影秀，宿金顶枕云悬崖民宿',
      'D3：07:00 金顶日出 → 双索道下山回洛阳取箱乘 38 分高铁赴郑州先入住 → 轻装深逛河南博物院（延时至 20:30）+ 16:00 华夏古乐 + 刘世昂粗粮小厨',
      'D4：08:30 前抢逛少林寺 + 视索道排队决定三皇寨 → 21:10 郑州飞回广州',
    ],
    video: {
      src: `${HENAN_ASSETS}/overview.mp4`,
      poster: `${HENAN_ASSETS}/video_poster.jpg`,
      duration: 117.3,
      chapters: [
        { label: '行程总览', start: 0.0, day: 'd1' },
        { label: 'D1 · 洛阳石窟与应天门', start: 14.78, day: 'd1' },
        { label: 'D2 · 老君山冰雪金顶', start: 47.98, day: 'd2' },
        { label: 'D3 · 河南博物院与华夏古乐', start: 68.27, day: 'd3' },
        { label: 'D4 · 少林寺与返程', start: 90.62, day: 'd4' },
      ],
    },
    timeline: [
      {
        dayId: 'd1',
        dayShort: 'DAY 1 (12.31)',
        dayLabel: 'DAY 1 · 12.31',
        placeHint: '洛阳 · 宿全季',
        accent: 'var(--d1)',
        segments: [
          {
            start: '07:20',
            end: '09:50',
            kind: 'flight',
            label: '广州→洛阳航班',
            stopId: 'stop-01',
            detail: '南航 CZ3363（广州白云 → 洛阳北郊机场，飞行 2.5h）',
          },
          {
            start: '10:20',
            end: '10:55',
            kind: 'hotel',
            label: '存箱',
            stopId: 'stop-02',
            detail: '全季酒店（洛阳隋唐应天门店）先寄存大行李箱',
          },
          {
            start: '11:05',
            end: '12:20',
            kind: 'food',
            label: '驴肉/鲫鱼汤',
            stopId: 'stop-03',
            detail: '匡家滋补驴肉汤 / 俊青鲫鱼豆腐汤（洛阳老城·无牛）',
          },
          {
            start: '12:50',
            end: '16:45',
            kind: 'spot',
            label: '龙门石窟（卢舍那大佛）',
            stopId: 'stop-04',
            detail: '龙门石窟西山（游览约 4h，17:00 停检 / 18:00 清场）',
          },
          {
            start: '17:20',
            end: '19:00',
            kind: 'spot',
            label: '应天门夜景',
            stopId: 'stop-05',
            detail: '应天门北广场免费看亮灯与灯光秀 + 明堂天堂外拍',
          },
          {
            start: '19:15',
            end: '20:50',
            kind: 'food',
            label: '西工锅贴·卤面',
            stopId: 'stop-06',
            detail: '西工饭庄猪肉锅贴 + 老洛阳面馆卤面（全程无牛）',
          },
          {
            start: '21:05',
            end: '24:00',
            kind: 'hotel',
            label: '宿：全季（应天门店）',
            stopId: 'stop-02',
            detail: '入住全季酒店（洛阳隋唐应天门店）休息备战老君山',
          },
        ],
      },
      {
        dayId: 'd2',
        dayShort: 'DAY 2 (01.01)',
        dayLabel: 'DAY 2 · 01.01',
        placeHint: '老君山 · 宿金顶',
        accent: 'var(--d2)',
        segments: [
          {
            start: '07:30',
            end: '08:30',
            kind: 'food',
            label: '早餐寄箱',
            stopId: 'stop-07',
            detail: '居民楼瓮记包子早餐 + 退房将大行李箱寄存在全季前台',
          },
          {
            start: '08:40',
            end: '11:00',
            kind: 'transit',
            label: '直通车赴老君山',
            stopId: 'stop-07',
            detail: '洛阳汽车站高速直通车往返票（¥68·次日回），直达一级索道口',
          },
          {
            start: '11:00',
            end: '13:15',
            kind: 'transit',
            label: '双索道排队+中天门',
            stopId: 'stop-08',
            detail: '一级中灵/云景索道 → 中天门驿站热食补给 → 左转二级峰林索道',
          },
          {
            start: '13:15',
            end: '18:50',
            kind: 'spot',
            label: '云景天路 · 十里画屏 · 金顶亮灯投影秀',
            stopId: 'stop-09',
            detail: '十里画屏/太白坡/金顶五殿；17:50–18:50亮灯、18:10/18:20两场投影秀',
          },
          {
            start: '19:05',
            end: '24:00',
            kind: 'hotel',
            label: '宿：金顶枕云悬崖民宿',
            stopId: 'stop-10',
            detail: '老君山金顶枕云悬崖民宿（海拔2200m，步5–10分回房；冬无独卫洗浴）',
          },
        ],
      },
      {
        dayId: 'd3',
        dayShort: 'DAY 3 (01.02)',
        dayLabel: 'DAY 3 · 01.02',
        placeHint: '洛→郑 · 宿城际',
        accent: 'var(--d3)',
        segments: [
          {
            start: '07:00',
            end: '07:50',
            kind: 'spot',
            label: '金顶日出',
            stopId: 'stop-11',
            detail: '推窗或步行5分赏老君山金顶云海日出',
          },
          {
            start: '08:00',
            end: '09:30',
            kind: 'transit',
            label: '双索道下山',
            stopId: 'stop-11',
            detail: '08:00趁早乘二级+一级索道下山避大堵（二级¥40+一级¥65）',
          },
          {
            start: '09:45',
            end: '12:00',
            kind: 'transit',
            label: '直通车返洛取箱',
            stopId: 'stop-11',
            detail: '乘返程直通车回洛阳站，打车10分回全季取回寄存大箱',
          },
          {
            start: '12:00',
            end: '12:55',
            kind: 'food',
            label: '洛阳午饭',
            stopId: 'stop-11',
            detail: '洛阳老城从容午餐（全程无牛），随后赴洛阳龙门站',
          },
          {
            start: '13:25',
            end: '14:05',
            kind: 'transit',
            label: '高铁',
            stopId: 'stop-11',
            detail: '洛阳龙门站 → 郑州东站高铁（35–42分钟，二等座约 ¥66–75）',
          },
          {
            start: '14:20',
            end: '15:20',
            kind: 'hotel',
            label: '城际入住',
            stopId: 'stop-12',
            detail: '郑州东站万象城城际酒店先办入住、放箱休整回血',
          },
          {
            start: '15:50',
            end: '19:20',
            kind: 'spot',
            label: '河南博物院主馆 + 16:00华夏古乐',
            stopId: 'stop-13',
            detail: '免费实名预约，冬季20:30闭馆；看贾湖骨笛等九大镇馆之宝 + 华夏古乐',
          },
          {
            start: '19:45',
            end: '21:00',
            kind: 'food',
            label: '刘世昂晚餐',
            stopId: 'stop-14',
            detail: '刘世昂粗粮小厨（烙馍卷菜+免费热粥，全程无牛）',
          },
          {
            start: '21:20',
            end: '24:00',
            kind: 'hotel',
            label: '宿：郑州东城际',
            stopId: 'stop-12',
            detail: '早回郑州东站万象城城际酒店休息，养足精神应对D4少林寺',
          },
        ],
      },
      {
        dayId: 'd4',
        dayShort: 'DAY 4 (01.03)',
        dayLabel: 'DAY 4 · 01.03',
        placeHint: '少林寺 → 广州',
        accent: 'var(--d4)',
        segments: [
          {
            start: '07:00',
            end: '07:30',
            kind: 'food',
            label: '早饭',
            stopId: 'stop-15',
            detail: '郑州东站永平路羊肉/素胡辣汤 + 猪肉水煎包，退房带箱出发',
          },
          {
            start: '07:30',
            end: '09:00',
            kind: 'transit',
            label: '包车赴少林',
            stopId: 'stop-15',
            detail: '包车 85–95 km / 1.5h 直达嵩山少林景区，09:00 前抢进园',
          },
          {
            start: '09:00',
            end: '11:45',
            kind: 'spot',
            label: '嵩山少林寺 + 武术表演',
            stopId: 'stop-16',
            detail: '少林寺常住院、10:30 免费武术表演、千年银杏与塔林',
          },
          {
            start: '12:00',
            end: '13:00',
            kind: 'food',
            label: '登封午餐',
            stopId: 'stop-17',
            detail: '登封焦盖烧饼 + 大锅烩羊肉 / 少林素斋（全程无牛）',
          },
          {
            start: '13:00',
            end: '15:00',
            kind: 'spot',
            label: '三皇寨(视排队)',
            stopId: 'stop-18',
            detail: '11:30判排队≤40分且无冰才上；15:00 硬性下撤保返航',
          },
          {
            start: '15:00',
            end: '16:30',
            kind: 'transit',
            label: '包车返郑州',
            stopId: 'stop-19',
            detail: '包车约 90 km / 1.5h 返郑州/新郑机场周边',
          },
          {
            start: '16:45',
            end: '18:00',
            kind: 'food',
            label: '萧记烩面',
            stopId: 'stop-19',
            detail: '无牛三鲜/羊骨汤萧记三鲜烩面',
          },
          {
            start: '18:50',
            end: '21:10',
            kind: 'transit',
            label: '新郑T2值机候机',
            stopId: 'stop-19',
            detail: '19:00 前抵达郑州新郑机场 T2 办理值机与安检',
          },
          {
            start: '21:10',
            end: '23:40',
            kind: 'flight',
            label: 'CZ3395 飞回广州',
            stopId: 'stop-19',
            detail: '南航 CZ3395 返程航班，23:40 落地广州白云机场 T2',
          },
        ],
      },
    ],
    dayPlans: [
      {
        id: 'd1',
        index: 1,
        label: 'DAY 1',
        date: '12.31 周四 · 跨年夜',
        title: '盛唐神都 · 龙门石窟与应天门',
        subtitle: '早班直飞洛阳，先存箱轻装游西山石窟，夜赏应天门亮灯与老城地道无牛老馆',
        accent: 'var(--d1)',
        direction: 'ltr',
        stops: [
          {
            id: 'stop-01',
            stepNo: '01',
            kind: 'flight',
            timeSpan: '07:20–09:50',
            duration: '2.5h',
            badge: '去程航班',
            title: '广州白云起飞',
            location: '广州 CAN → 洛阳 LYA',
            lines: [
              '12.31 周四 07:20 南航 CZ3363',
              '09:50 落地洛阳北郊机场（LYA）',
              '早班直飞不绕路，稳稳留出下午逛石窟',
            ],
            connectorAfter: { distance: '约 10–11 km', duration: '打车 20–30 分 (¥30–40)' },
          },
          {
            id: 'stop-02',
            stepNo: '02',
            kind: 'hotel',
            timeSpan: '10:20–10:55 · 夜宿',
            duration: '寄存+住宿',
            badge: '华住会',
            title: '全季酒店（洛阳隋唐应天门店）',
            location: '洛阳 · 应天门北广场旁',
            lines: [
              '全季 5.0 新版 · 约 ¥350–700/晚',
              '上午先到店寄存大行李箱，轻装出门',
              '21:05 晚饭后回店入住，步行即达应天门',
            ],
            connectorAfter: { distance: '约 2.5–3 km', duration: '打车约 10 分' },
          },
          {
            id: 'stop-03',
            stepNo: '03',
            kind: 'food',
            timeSpan: '11:05–12:20',
            duration: '1.2h',
            badge: 'D1 午餐',
            title: '匡家滋补驴肉汤 / 俊青鲫鱼豆腐汤',
            location: '洛阳 · 老城区老店',
            lines: [
              '全程无牛 · 本地人评论实名推荐，避开游客高价店',
              '驴肉汤加醋辣盐巴惊艳配饼丝；或选老城俊青鲫鱼豆腐汤',
              '不点网红水席（真不同偏游客向）',
            ],
            connectorAfter: { distance: '约 13 km', duration: '打车 20–25 分 (¥25–35)' },
          },
          {
            id: 'stop-04',
            stepNo: '04',
            kind: 'spot',
            timeSpan: '12:50–16:45',
            duration: '约 4h',
            badge: '核心景点',
            title: '龙门石窟（卢舍那大佛）',
            location: '洛阳 · 龙门西山景区',
            lines: [
              '13:00 前由西北门入，电瓶车省腿力',
              '重点看西山奉先寺卢舍那大佛与万佛洞',
              '冬令 17:00 停检 / 18:00 清场（无夜游）',
            ],
            image: `${HENAN_ASSETS}/longmen.jpg`,
            imageCaption: '龙门石窟奉先寺卢舍那大佛（12:50–16:45游览，17:00停检）',
            connectorAfter: { distance: '约 12–13 km', duration: '打车 20–25 分' },
          },
          {
            id: 'stop-05',
            stepNo: '05',
            kind: 'spot',
            timeSpan: '17:20–19:00',
            duration: '1.7h',
            badge: '跨年夜景',
            title: '应天门北广场',
            location: '洛阳 · 隋唐城遗址区',
            lines: [
              '外广场免费看亮灯与 3D 灯光秀',
              '跳过商业化的洛邑古城，省出时间吃老馆',
              '明堂天堂在旁：仅外广场拍夜景，不买 ¥90 门票',
            ],
            image: `${HENAN_ASSETS}/yingtianmen.jpg`,
            imageCaption: '洛阳应天门夜景（17:20–19:00外广场免费赏灯，步行5–10分回全季）',
            connectorAfter: { distance: '约 2 km', duration: '打车 8 分 / 饭后回全季' },
          },
          {
            id: 'stop-06',
            stepNo: '06',
            kind: 'food',
            timeSpan: '19:15–20:50',
            duration: '1.5h',
            badge: 'D1 晚餐',
            title: '西工饭庄锅贴(猪肉) + 老洛阳面馆卤面',
            location: '洛阳 · 西工区老馆',
            lines: [
              '全程无牛 · 本地评论：吃锅贴去西工饭庄，不去小街排长队',
              '搭老洛阳面馆传统卤面 / 连汤肉片（已删本地人不喝的酸汤类）',
              '顺路吃丹珍汤圆饼夹菜，21:00 打车 10 分回全季',
            ],
          },
        ],
        branch: {
          tag: '洛阳顺路对照与备选插槽',
          note: '商业化严重的「洛邑古城」已跳过；明堂天堂外拍免费；古墓博物馆与白马寺适合有半天空档时替代',
          items: [
            {
              title: '明堂天堂（外拍免费）',
              detail: '紧邻应天门 0.4km · 步 5 分 · 评论区实测内部玻璃栈道且展品少，外拍夜景即够',
              image: `${HENAN_ASSETS}/mingtang.jpg`,
              imageCaption: '明堂天堂外观（左九层天堂塔、右明堂正殿，外拍免费）',
            },
            {
              title: '洛阳古墓博物馆（免费预约）',
              detail: '距全季 10–12km · 打车 20–25 分 · 全国独一无二地下真古墓群与历代壁画',
              image: `${HENAN_ASSETS}/gumu.jpg`,
              imageCaption: '洛阳古墓博物馆（免费实名预约，真地下历代古墓群）',
            },
            {
              title: '洛阳白马寺（门票 ¥35）',
              detail: '距全季 15–18km · 打车 30–40 分 · 中国第一古刹 + 中印缅泰四国佛殿',
              image: `${HENAN_ASSETS}/baimasi.jpg`,
              imageCaption: '洛阳白马寺（门票 ¥35，中国第一古刹 + 四国佛殿）',
            },
          ],
        },
        uturnAfter: {
          title: 'D1 → D2 · 跨年入梦，轻装寄箱赴冰雪山岳',
          detail: '次日 07:30 退房将大箱寄存在全季前台，仅背双肩包乘 08:40 洛阳站高速直通车赴老君山',
        },
      },
      {
        id: 'd2',
        index: 2,
        label: 'DAY 2',
        date: '01.01 周五 · 元旦',
        title: '远赴人间惊鸿宴 · 老君山冰雪金顶',
        subtitle: '双索道上山，晴天走云景天路与十里画屏，守候 17:50 金顶亮灯与两场灯光投影秀',
        accent: 'var(--d2)',
        direction: 'rtl',
        stops: [
          {
            id: 'stop-07',
            stepNo: '07',
            kind: 'food',
            timeSpan: '07:30–11:00',
            duration: '早餐+乘车',
            badge: '出发赴山',
            title: '瓮记包子早餐 → 乘高速直通车上山',
            location: '洛阳应天门 → 洛阳汽车站 → 老君山',
            lines: [
              '07:30–08:30 吃瓮记包子配素豆腐汤（全程无牛），退房把大行李箱寄存在全季前台',
              '08:40–11:00 乘洛阳汽车站高速直通车往返票（¥68·次日回）直达一级索道口省 ¥20 景交',
              '若改乘花都站大巴只到游客中心大门，需另花 ¥5+¥15 坐观光车（购票核实走高速）',
            ],
            connectorAfter: { distance: '约 150 km', duration: '直通车 08:40–11:00' },
          },
          {
            id: 'stop-08',
            stepNo: '08',
            kind: 'transit',
            timeSpan: '11:00–13:15',
            duration: '约 2.2h',
            badge: '双索道上山',
            title: '一级中灵/云景 → 中天门 → 二级峰林',
            location: '栾川 · 老君山索道 & 中天门',
            lines: [
              '门票 ¥100（48h 有效）· 一级中灵/云景索道并行，哪条队短排哪条（单程上 ¥70）',
              '中天门驿站可吃热食补给；门前三岔口必左转坐二级峰林索道（¥45），切勿雪天硬爬直陡台阶',
              '15:30 停上行 · 假期一级索道排队常 1.5–2h，务必 12:00 前抵达',
            ],
            connectorAfter: { distance: '接续栈道', duration: '13:15 起漫游十里画屏' },
          },
          {
            id: 'stop-09',
            stepNo: '09',
            kind: 'spot',
            timeSpan: '13:15–18:50',
            duration: '约 5.5h',
            badge: '核心奇观',
            title: '云景天路 / 十里画屏 → 金顶亮灯投影秀',
            location: '栾川 · 老君山海拔 2000–2217m',
            lines: [
              '峰林上站岔口：晴天早到走左「云景天路」（热评如水墨画）；大雾或赶时间穿右「仙境隧道」省 30 分',
              '经太白坡游五母金殿、道德府、老君庙、亮宝台、玉皇顶（可摸玉如意）',
              '冬季参考：17:50–18:50 亮灯 · 18:10 / 18:20 两场灯光投影秀 · 备冰爪/防风帽/保温杯',
            ],
            image: `${HENAN_ASSETS}/laojunshan.jpg`,
            imageCaption: '老君山金顶道观群（13:15–18:50游览，17:50–18:50亮灯、18:10/18:20两场投影秀）',
            connectorAfter: { distance: '山顶紧邻', duration: '看完亮灯步 5–10 分回房' },
          },
          {
            id: 'stop-10',
            stepNo: '10',
            kind: 'hotel',
            timeSpan: '19:05–次日',
            duration: '山顶过夜',
            badge: 'D2 住宿',
            title: '老君山金顶枕云悬崖民宿',
            location: '栾川 · 老君山金顶悬崖旁（2200m）',
            lines: [
              '270° 悬崖观景 · 约 ¥800–2000+/晚 · 看完亮灯步行 5–10 分回房，吃民宿热面/土鸡汤（避牛）',
              '实住网友提醒：冬季无独卫不能洗澡、夜偏冷需穿抓绒睡，备湿巾与保暖衣物',
              '备选：若决定换可洗澡住宿，下方备选条含半山 1866 云景星宿与景区内山谷地暖民宿',
            ],
          },
        ],
        branch: {
          tag: '老君山冬季住宿备选对照 & 评论区实测排雷',
          note: '当前主方案保留山顶「枕云悬崖民宿」；以下 2 档可解决冬季洗浴痛点，右侧为视频评论区实测提醒',
          items: [
            {
              title: '半山腰折中备选：1866 云景星宿（中天门广场·海拔 1866m）',
              detail:
                '一级索道上站旁（携程 4.7 分）；提前开地暖 + 独立卫浴热水（极寒/晚高峰偶有水压波动，订前须电话核实当日供水）；看完 18:20 投影秀乘二级索道（¥40）即回暖屋',
            },
            {
              title: '100% 稳妥洗浴仍住山里：景区内山谷民宿 / 金顶吾千言',
              detail:
                '景区内一级索道口（崊屿山房 / 宿心民宿 / 洛珠天吉，约 ¥500–1200）全屋水地暖 + 24h 稳定热水，赶 20:30 末班索道下住；执意住金顶又要独卫地暖可看吾千言（约 ¥1500–3500+）',
            },
            {
              title: '视频评论区实测排雷（雪期 / 天气 / 如厕）',
              detail:
                '雪后 1–3 天最净（超 3 天雪易踩黑）；上午晴午后易起浓雾须趁早；山上多为旱厕请备湿巾口罩；林区严禁吸烟',
            },
          ],
        },
        uturnAfter: {
          title: 'D2 → D3 · 金顶云海日出，双索道下山转高铁赴郑州',
          detail: '07:00 看日出 → 08:00 趁早双索道下山避堵 → 回洛阳取箱吃午饭 → 38 分高铁直抵郑州东',
        },
      },
      {
        id: 'd3',
        index: 3,
        label: 'DAY 3',
        date: '01.02 周六',
        title: '松弛转场 · 河南博物院与华夏古乐',
        subtitle: '放弃跨城赶场，抵郑先办入住放箱小憩，轻装深逛九大镇馆之宝与 16:00 古乐现场',
        accent: 'var(--d3)',
        direction: 'ltr',
        stops: [
          {
            id: 'stop-11',
            stepNo: '11',
            kind: 'transit',
            timeSpan: '07:00–14:05',
            duration: '日出+转城',
            badge: '返洛赴郑',
            title: '金顶日出 → 双索道下山 → 洛阳取箱赴郑州',
            location: '老君山金顶 → 洛阳老城 → 郑州东',
            lines: [
              '07:00–07:50 推窗/步 5 分赏金顶云海日出；08:00–09:30 趁早双索道下山（二级下 ¥40 + 一级下 ¥65，全计 ¥320/人）',
              '09:45–12:55 乘返程直通车回洛阳站，回全季取回寄存大箱并在老城吃顿从容午饭（全程无牛）',
              '13:25–14:05 洛阳龙门站乘高铁 35–42 分（二等座约 ¥66–75）直抵郑州东',
            ],
            connectorAfter: { distance: '约 2 km', duration: '抵郑州东打车 3 分入住' },
          },
          {
            id: 'stop-12',
            stepNo: '12',
            kind: 'hotel',
            timeSpan: '14:20–15:20 · 夜宿',
            duration: '先放箱休整',
            badge: 'D3 住宿',
            title: '郑州东站万象城城际酒店（华住会）',
            location: '郑州 · 郑州东站旁',
            lines: [
              '14:20 先办入住放好大行李箱（约 ¥400–650/晚），小憩回血 1 小时',
              '彻底告别拖箱赶场，15:20 轻装打车进城慢逛博物院',
              '21:20 晚饭后回店早休，方便 D4 一早 07:30 退房包车赴少林寺',
            ],
            connectorAfter: { distance: '约 13 km', duration: '15:20 打车 25–30 分' },
          },
          {
            id: 'stop-13',
            stepNo: '13',
            kind: 'spot',
            timeSpan: '15:50–19:20',
            duration: '3.5h',
            badge: 'D3 核心',
            title: '河南博物院主馆（+ 16:00 华夏古乐）',
            location: '郑州 · 金水区农业路',
            lines: [
              '免费实名预约：常规票提前 5 天 16:30 放票；17:00–20:30 夜场提前 2 天 14:00 放票',
              '冬季常态开放至 20:30 闭馆（19:30 停检），细看贾湖骨笛、妇好鸮尊、莲鹤方壶、武则天金简',
              '推荐加购 16:00 华夏古乐厅现场演出（¥50/人，复原骨笛编钟演奏）',
            ],
            image: `${HENAN_ASSETS}/henan_museum.jpg`,
            imageCaption: '河南博物院主馆（15:50–19:20游览，免费实名预约，推荐16:00华夏古乐演出）',
            connectorAfter: { distance: '市区顺路', duration: '19:25 打车 15–20 分' },
          },
          {
            id: 'stop-14',
            stepNo: '14',
            kind: 'food',
            timeSpan: '19:45–21:00',
            duration: '1.2h',
            badge: 'D3 晚餐',
            title: '刘世昂粗粮小厨（烙馍卷菜 + 免费粥）',
            location: '郑州 · 市区本地老馆',
            lines: [
              '全程无牛 · 已按 22 条郑州本地评论淘汰油腻老店，改选本地人实名强推粗粮小馆',
              '现摊薄烙馍卷热炒配免费热粥，暖胃解乏不踩游客坑',
              '备选同城老牌合记 / 萧记三鲜烩面，21:00 饭后打车回东站城际早休',
            ],
          },
        ],
        branch: {
          tag: 'D3 松弛动线弹性插槽',
          note: '利用河南博物院 20:30 闭馆，按体力二选一：纯午休回血 或 洛阳顺路补刷 1 处人文',
          items: [
            {
              title: '纯松弛推荐：14:20 赴郑州先午休 → 15:50 轻装听华夏古乐 + 慢逛豫博',
              detail:
                '爬完老君山腿累时首选：中午取箱后直接坐 38 分高铁到郑州东城际入住休息 1 小时，下午精力饱满听 16:00 华夏古乐、细看九大镇馆之宝。',
            },
            {
              title: '精力充裕加码：12:00–14:30 洛阳补刷「白马寺」或「古墓博物馆」',
              detail:
                '若回洛阳较早且体力好，可继续将大箱寄全季，顺路补逛白马寺（¥35）或古墓博物馆（免费预约）约 2.5h，15:30 龙门站高铁 38 分赴郑州东，17:00 逛豫博延时夜场至 20:00。',
            },
          ],
        },
        uturnAfter: {
          title: 'D3 → D4 · 收官日早出发，包车直奔嵩山少林',
          detail: '登封无高铁，07:30 退房带箱包车 1.5h 直达少林景区，抢在 09:00 前进园避堵',
        },
      },
      {
        id: 'd4',
        index: 4,
        label: 'DAY 4',
        date: '01.03 周日 · 返程',
        title: '禅宗祖庭 · 嵩山少林寺与返穗收官',
        subtitle: '09:00 前抢进园看塔林与武术表演，11:30 视索道排队理性决策三皇寨，稳保 21:10 航班',
        accent: 'var(--d4)',
        direction: 'rtl',
        stops: [
          {
            id: 'stop-15',
            stepNo: '15',
            kind: 'food',
            timeSpan: '07:00–09:00',
            duration: '早餐+车程',
            badge: '早出发防堵',
            title: '东站胡辣汤早餐 → 包车赴嵩山',
            location: '郑州东站永平路 → 登封少林景区',
            lines: [
              '07:00–07:30 避开牛肉底常规方中山，找羊肉/素胡辣汤配猪肉韭菜水煎包',
              '07:30 退房带大行李箱包车出发（登封无高铁，早出发避开景区大堵）',
              '约 85–95 km / 1.5h，稳稳在 09:00 前抵少林景区门口',
            ],
            connectorAfter: { distance: '约 85–95 km', duration: '07:30–09:00 包车 1.5h' },
          },
          {
            id: 'stop-16',
            stepNo: '16',
            kind: 'spot',
            timeSpan: '09:00–11:45',
            duration: '2.8h',
            badge: '核心人文',
            title: '嵩山少林寺核心区',
            location: '登封 · 嵩山少林景区',
            lines: [
              '门票 ¥80 · 必在 09:00 前进园（评论区实测节假日只开单口极易堵）',
              '必坐往返电瓶车 ¥25 · 赶 10:30 免费武术表演（拒 VIP 座套路）',
              '逛千年银杏、千佛殿与二百余座历代砖塔林，11:30 同步看索道排队',
            ],
            image: `${HENAN_ASSETS}/shaolin.jpg`,
            imageCaption: '嵩山少林寺历代塔林（09:00–11:45游览，门票¥80含10:30免费武术表演）',
            connectorAfter: { distance: '11:30 决策', duration: '看索道排队定下午' },
          },
          {
            id: 'stop-17',
            stepNo: '17',
            kind: 'food',
            timeSpan: '12:00–13:00',
            duration: '1h',
            badge: 'D4 午餐',
            title: '登封焦盖烧饼 + 大锅烩羊肉 / 少林素斋',
            location: '登封 · 少林景区周边',
            lines: [
              '全程无牛 · 焦盖烧饼现烤酥脆夹芥菜丝/卤猪肉',
              '配登封大锅烩羊肉（粉皮杏鲍菇老汤）抗冻暖身',
              '清淡可选寺内一苇山房少林素斋 / 少林素饼',
            ],
            connectorAfter: { distance: '少林索道 ¥100', duration: '排队≤40分且无冰才上' },
          },
          {
            id: 'stop-18',
            stepNo: '18',
            kind: 'spot',
            timeSpan: '13:00–15:00',
            duration: '约 2h',
            badge: '备选拔草区',
            title: '三皇寨悬空栈道',
            location: '登封 · 嵩山三皇寨',
            lines: [
              '看悬空栈道与垂直书册崖，但评论区多次吐槽节假日索道排 1–2h 且缺厕所',
              '硬性红线：11:30 前排队 ≤40 分且天气无冰才上；否则果断放弃',
              '15:00 前必须下撤（防 18:00 后无大巴并保 21:10 返程航班）',
            ],
            image: `${HENAN_ASSETS}/sanhuangzhai.jpg`,
            imageCaption: '嵩山三皇寨绝壁悬空栈道（13:00–15:00备选，排队长或结冰果断放弃）',
            connectorAfter: { distance: '约 90 km', duration: '15:00–16:30 包车返郑' },
          },
          {
            id: 'stop-19',
            stepNo: '19',
            kind: 'flight',
            timeSpan: '16:45–23:40',
            duration: '晚餐+返穗',
            badge: '收官返程',
            title: '萧记三鲜烩面 → 郑州新郑飞回广州',
            location: '郑州新郑 CGO → 广州白云 CAN',
            lines: [
              '16:45–18:00 郑州或机场周边吃萧记三鲜烩面（无牛三鲜/羊骨汤）',
              '18:50–21:10 抵新郑机场 T2 值机候机（若在东站吃面乘 17 分城际直达）',
              '21:10 南航 CZ3395 → 23:40 落地广州白云 T2',
            ],
          },
        ],
      },
    ],
    auditNotes: [
      {
        id: 'audit-1',
        title: '老君山攻略视频 + 评论复核',
        source: '@不爱做攻略的兔老师 / @niyk / @不吃肉包',
        summary:
          '当前保持山顶枕云悬崖民宿（明示冬无独卫洗浴提醒，D2 下方提供半山 1866 云景星宿 / 景区山谷地暖民宿 / 金顶吾千言备选）；采纳热评 @niyk 晴天走云景天路，补入 18:10 / 18:20 投影秀、20:30 末班索道及洛阳汽车站往返直通车。',
      },
      {
        id: 'audit-2',
        title: '洛阳美食大换血（全程无牛）',
        source: '@尔梧 / @咸蛋超人 / @泡芙甜子',
        summary:
          '评论区本地人集体劝退不翻汤、小街锅贴、真不同水席、浆面条；已改用匡家驴肉汤、俊青鲫鱼豆腐汤、西工饭庄猪肉锅贴、老洛阳面馆卤面。',
      },
      {
        id: 'audit-3',
        title: 'D3 去繁就简：放弃跨城赶场，深逛河南博物院',
        source: '动线复核与冬季开放时间实测',
        summary:
          '取消高强度拉车赶场的开封线，改为老君山直通车回洛阳顺取寄存大箱 → 38 分钟高铁抵郑州东先办入住 → 轻装深逛河南博物院（延时至 20:30）与 16:00 华夏古乐，全程零拖箱赶场。',
      },
      {
        id: 'audit-4',
        title: '郑州烩面与少林三皇寨红线',
        source: '@美酒夜光杯 / @ironheadboy',
        summary:
          '22 条本地评论一致吐槽葛记焖饼油腻，改用刘世昂粗粮小厨与萧记三鲜烩面；少林寺改 09:00 前入园，三皇寨排队 >40 分即放弃以保 21:10 返航。',
      },
    ],
  },
]
