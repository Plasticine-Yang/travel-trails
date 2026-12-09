---
schema: plasticine-design/v1
name: "Travel Trails"
mode: read
dials:
  variance: 4
  motion: 3
  density: 5
colors:
  bg: "oklch(0.988 0.008 232)"
  surface: "oklch(0.956 0.016 232)"
  surface-raised: "oklch(0.996 0.004 232)"
  border: "oklch(0.885 0.022 232)"
  ink: "oklch(0.20 0.022 242)"
  ink-muted: "oklch(0.46 0.025 238)"
  accent: "oklch(0.53 0.145 242)"
  accent-ink: "oklch(0.99 0.004 232)"
  danger: "oklch(0.55 0.19 25)"
  success: "oklch(0.52 0.12 165)"
  day-1: "oklch(0.53 0.155 245)"
  day-2: "oklch(0.53 0.135 168)"
  day-3: "oklch(0.57 0.160 50)"
  day-4: "oklch(0.54 0.168 328)"
  kind-spot: "oklch(0.50 0.190 252)"
  kind-transit: "oklch(0.50 0.160 158)"
  kind-food: "oklch(0.60 0.185 52)"
  kind-hotel: "oklch(0.51 0.185 316)"
  luggage: "oklch(0.49 0.150 198)"
dark:
  bg: "oklch(0.145 0.016 242)"
  surface: "oklch(0.195 0.020 242)"
  surface-raised: "oklch(0.235 0.022 242)"
  border: "oklch(0.31 0.024 242)"
  ink: "oklch(0.95 0.008 232)"
  ink-muted: "oklch(0.71 0.02 234)"
  accent: "oklch(0.70 0.14 238)"
  accent-ink: "oklch(0.14 0.016 242)"
  day-1: "oklch(0.72 0.145 242)"
  day-2: "oklch(0.73 0.135 168)"
  day-3: "oklch(0.76 0.148 56)"
  day-4: "oklch(0.74 0.152 328)"
  kind-spot: "oklch(0.70 0.165 250)"
  kind-transit: "oklch(0.72 0.150 158)"
  kind-food: "oklch(0.76 0.165 56)"
  kind-hotel: "oklch(0.73 0.165 316)"
  luggage: "oklch(0.73 0.140 198)"
typography:
  display: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif"
  body: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif"
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  base-size: "16px"
  line-height: 1.65
radius:
  sm: "6px"
  md: "10px"
  lg: "16px"
motion:
  fast: "140ms"
  base: "220ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
---

# Visual North Star

- **产品定位与受众**：个人实景旅行路线手账（Travel Trails），以清透淡白蓝纸面与克制的 Apple Liquid Glass 交互控件呈现，兼顾极简阅读秩序与通透的光学触感。
- **单一视觉锚点**：
  - 门户首页：单幅无遮挡实景摄影 + 干净的标题、路线摘要与 `查看完整路线` 液态玻璃主按钮。
  - 行程详情页：宽裕可缩放的四色路线图 + 按类型分色的可缩放时间轴 + 全程购票与预约清单；点击地图站点或时间轴色块后通过液态玻璃弹窗呈现完整站点详情与票务/寄存指引。
- **色彩与层次分工**：整体以淡白蓝（Ice-White-Blue，色相 `232–242`）为主调，顶部辅以极轻柔的单色淡蓝光晕为液态玻璃提供折射层次；全站交互控件收敛为单一清透冰蓝强调色（`--pd-color-accent`）；路线地图使用 `--pd-color-day-1` 至 `--pd-color-day-4` 区分 `D1`–`D4` 动线；时间轴与站点详情使用 `--pd-color-kind-spot` / `kind-transit` / `kind-food` / `kind-hotel` 区分景点、交通/航班、餐食与住宿，并用 `--pd-color-luggage` 标记行李寄存点。

## Component & Layout Rules

- **素面面板，玻璃控件**：大块内容区、矢量路线地图、时间轴与购票清单行保持素面平铺与 1px 淡蓝分割线，绝不堆砌 `GlassCard` 或嵌套卡片；所有交互按钮、分段切换、缩放滑块、清单勾选与详情/寄存/图集浮层统一采用原生 Liquid Glass UI 组件（`GlassButton`、`GlassButtonGroup`、`GlassTabs`、`GlassDialog`、`GlassToaster`、`Checkbox`、`RangeSlider`）。
- **行高与间距统一**：同一行玻璃控件统一 `size="md"`（40px）或 `size="lg"`，相邻玻璃按钮间距 ≥ `8px`（`gap-2`）。
- **单栏宽裕秩序**：主体内容约束在 `max-w-[1120px]`，为四日全景路线图与完整展开时间轴提供充足横向呼吸空间；时间段、价格、车程与航班号统一 `tabular-nums`。
- **无障碍与降级**：纯图标按钮必带 `aria-label`，提供清晰 `:focus-visible` 焦点环及 `prefers-reduced-motion` 降级。

## Anti-Slop Redlines

- 禁止多色彩虹渐变背景与无意义状态徽章堆砌（四日分色仅限路线地图动线及图例 `--pd-color-day-1`..`day-4`；四类行程分色仅限时间轴及对应图例/标签 `--pd-color-kind-*`；行李标记仅限 `--pd-color-luggage`）。
- 禁止卡片套卡片与无意义悬浮统计卡。
- 禁止修改或简化 Liquid Glass UI 的 WebGL2 引擎与 shader 参数，仅通过公开 props 与语义变量定制外观。

## Page Overrides

- 全局契约同时覆盖门户首页与行程详情页。
