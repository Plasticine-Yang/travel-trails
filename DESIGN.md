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
  - 门户首页：单幅无遮挡实景摄影 + 干净的标题、路线摘要与一行液态玻璃操作控件。
  - 行程详情页：清晰的单栏纵向分日动线（等宽时段 + 站点要点 + 实景图 + 交通衔接），顶栏与操作区使用液态玻璃控件。
- **色彩与层次分工**：整体以淡白蓝（Ice-White-Blue，色相 `232–242`）为主调，顶部辅以极轻柔的单色淡蓝光晕为液态玻璃提供折射层次；全站交互控件收敛为单一清透冰蓝强调色（`--pd-color-accent`），按用户显式需求，路线地图采用 `--pd-color-day-1` 至 `--pd-color-day-4` 四日专属语义色区分 `D1`–`D4` 动线。

## Component & Layout Rules

- **素面面板，玻璃控件**：大块内容区、矢量路线地图、时间轴、分日行程详单与全程购票清单全部保持素面平铺与 1px 淡蓝分割线，绝不堆砌 `GlassCard` 或嵌套卡片；WebGL2 Liquid Glass 仅用于真实交互控件（`GlassButton`、`GlassTabs`、`GlassButtonGroup`、`GlassDialog`、`GlassToaster`）及站点票务指引浮层（`TicketSheetDialog`）。
- **行高与间距统一**：同一行玻璃控件统一 `size="md"`（40px）或 `size="lg"`，相邻玻璃按钮间距 ≥ `8px`（`gap-2`）。
- **单栏极简秩序**：主体内容约束在 `max-w-[920px]`，时间段、价格、车程与航班号统一 `tabular-nums`。
- **无障碍与降级**：纯图标按钮必带 `aria-label`，提供清晰 `:focus-visible` 焦点环及 `prefers-reduced-motion` 降级。

## Anti-Slop Redlines

- 禁止多色彩虹渐变背景与多色分类徽章汤（四日分色仅限路线地图动线及对应图例使用 `--pd-color-day-1` 至 `--pd-color-day-4`）。
- 禁止卡片套卡片与无意义悬浮统计卡。
- 禁止修改或简化 Liquid Glass UI 的 WebGL2 引擎与 shader 参数，仅通过公开 props 与语义变量定制外观。

## Page Overrides

- 全局契约同时覆盖门户首页与行程详情页。
