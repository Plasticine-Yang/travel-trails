import { useEffect, useMemo, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Route01Icon } from '@hugeicons/core-free-icons'
import { GlassTabs } from '@/components/liquid-glass'
import type { MapLeg, MapNode } from '@/data/trips'

export type MapDayFilter = 'all' | 'd1' | 'd2' | 'd3' | 'd4'
type DayId = 'd1' | 'd2' | 'd3' | 'd4'

interface RouteMapSectionProps {
  nodes: MapNode[]
  legs: MapLeg[]
  activeDay: string
  onSelectStopFromMap: (stopId: string, dayId: string) => void
}

interface Point2D {
  x: number
  y: number
}

interface Box2D {
  x0: number
  y0: number
  x1: number
  y1: number
}

interface ProjectedLeg {
  leg: MapLeg
  from: Point2D
  to: Point2D
  ctrl: Point2D
  mid: Point2D
  angleDeg: number
  pillW: number
  pillH: number
  pillX: number
  pillY: number
  showPill: boolean
}

interface ProjectedNode {
  node: MapNode
  pos: Point2D
  orderBadge: string
  showLabel: boolean
  labelX: number
  labelY: number
  anchor: 'start' | 'end' | 'middle'
}

const DAY_COLOR: Record<DayId, string> = {
  d1: 'var(--pd-color-day-1)',
  d2: 'var(--pd-color-day-2)',
  d3: 'var(--pd-color-day-3)',
  d4: 'var(--pd-color-day-4)',
}

const DAY_LEGEND: { id: DayId; label: string }[] = [
  { id: 'd1', label: 'D1 · 12.31 洛阳' },
  { id: 'd2', label: 'D2 · 01.01 老君山' },
  { id: 'd3', label: 'D3 · 01.02 白马寺·汉魏·豫博' },
  { id: 'd4', label: 'D4 · 01.03 少林寺·返穗' },
]

const DAY_FILTER_OPTIONS: { value: MapDayFilter; label: string }[] = [
  { value: 'all', label: '全部 4 天' },
  { value: 'd1', label: 'D1' },
  { value: 'd2', label: 'D2' },
  { value: 'd3', label: 'D3' },
  { value: 'd4', label: 'D4' },
]

const DAY_TITLES: Record<MapDayFilter, string> = {
  all: '4 天全景路线图 · 分日四色动线与跨城里程',
  d1: 'DAY 1 · 洛阳机场 → 美仑酒店 → 龙门石窟 → 应天门 → 西工',
  d2: 'DAY 2 · 洛阳美仑 → 寻迹民宿(云景索道) ⇋ 老君山金顶',
  d3: 'DAY 3 · 寻迹民宿 → 洛阳白马寺 → 汉魏故城博 → 郑州东 → 豫博',
  d4: 'DAY 4 · 郑州东 → 嵩山少林寺 → 萧记烩面 → 新郑机场',
}

const OVERVIEW_PRIMARY_NODE_IDS = new Set([
  'lya-airport',
  'meilun-hotel',
  'longmen',
  'xunji-homestay',
  'laojun-summit',
  'baimasi',
  'hanwei-museum',
  'zz-east-hotel',
  'henan-museum',
  'shaolin',
  'cgo-airport',
])

const OVERVIEW_MOBILE_PILL_IDS = new Set([
  'leg-d2-1', // 148 km · 2h20m
  'leg-d3-1', // 162 km · 2h15m
  'leg-d3-3', // 122 km · 1h35m
  'leg-d4-1', // 88 km · 1.5h
  'leg-d4-3', // 86 km · 1.5h
  'leg-d4-4', // 34 km · 40分
])

function approxTextWidth(text: string, fontSize: number): number {
  let width = 0
  for (const ch of text) {
    width += ch.charCodeAt(0) > 127 ? fontSize * 0.98 : fontSize * 0.6
  }
  return width
}

function boxOverlapArea(a: Box2D, b: Box2D): number {
  const ox = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0))
  const oy = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))
  return ox * oy
}

function evalBezier(from: Point2D, ctrl: Point2D, to: Point2D, t: number): Point2D {
  const u = 1 - t
  return {
    x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
    y: u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y,
  }
}

function projectNodesAndLegs(
  allNodes: MapNode[],
  allLegs: MapLeg[],
  dayFilter: MapDayFilter,
  width: number,
  height: number,
  isMobile: boolean,
  activeLegId: string | null,
): { nodes: ProjectedNode[]; legs: ProjectedLeg[] } {
  const visibleLegs =
    dayFilter === 'all' ? allLegs : allLegs.filter((l) => l.dayId === dayFilter)

  const usedIds = new Set<string>()
  for (const leg of visibleLegs) {
    usedIds.add(leg.fromNodeId)
    usedIds.add(leg.toNodeId)
  }
  const visibleNodes = allNodes.filter((n) => usedIds.has(n.id))
  if (visibleNodes.length === 0) return { nodes: [], legs: [] }

  const activeLegObj = activeLegId ? visibleLegs.find((l) => l.id === activeLegId) ?? null : null

  const cosLat = Math.cos((34.3 * Math.PI) / 180)
  const rawPts = new Map<string, Point2D>()
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (const n of visibleNodes) {
    const px = n.lng * cosLat
    const adjLat =
      dayFilter === 'all' && n.lat < 34.4 ? 34.4 - (34.4 - n.lat) * 0.42 : n.lat
    const py = -adjLat
    rawPts.set(n.id, { x: px, y: py })
    if (px < minX) minX = px
    if (px > maxX) maxX = px
    if (py < minY) minY = py
    if (py > maxY) maxY = py
  }

  const padX = isMobile ? 54 : 108
  const padTop = isMobile ? 42 : 52
  const padBottom = isMobile ? 42 : 50
  const spanX = Math.max(maxX - minX, 0.02)
  const spanY = Math.max(maxY - minY, 0.02)
  const usableW = width - padX * 2
  const usableH = height - padTop - padBottom

  const baseScale = Math.min(usableW / spanX, usableH / spanY)
  const scaleX = Math.min(usableW / spanX, baseScale * 2.4)
  const scaleY = Math.min(usableH / spanY, baseScale * 1.8)
  const drawnW = spanX * scaleX
  const drawnH = spanY * scaleY
  const offsetX = padX + (usableW - drawnW) / 2
  const offsetY = padTop + (usableH - drawnH) / 2

  const posMap = new Map<string, Point2D>()
  for (const n of visibleNodes) {
    const r = rawPts.get(n.id)!
    posMap.set(n.id, {
      x: offsetX + (r.x - minX) * scaleX,
      y: offsetY + (r.y - minY) * scaleY,
    })
  }

  const minNodeDist = isMobile
    ? dayFilter === 'all'
      ? 44
      : 74
    : dayFilter === 'all'
      ? 72
      : 116
  const ids = visibleNodes.map((n) => n.id)
  for (let iter = 0; iter < 75; iter++) {
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = posMap.get(ids[i])!
        const b = posMap.get(ids[j])!
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist = Math.hypot(dx, dy) || 0.01
        if (dist < minNodeDist) {
          const push = (minNodeDist - dist) * 0.5
          const ux = dx / dist
          const uy = dy / dist
          a.x -= ux * push
          a.y -= uy * push
          b.x += ux * push
          b.y += uy * push
        }
      }
    }
  }

  let rMinX = Infinity
  let rMaxX = -Infinity
  let rMinY = Infinity
  let rMaxY = -Infinity
  for (const id of ids) {
    const p = posMap.get(id)!
    if (p.x < rMinX) rMinX = p.x
    if (p.x > rMaxX) rMaxX = p.x
    if (p.y < rMinY) rMinY = p.y
    if (p.y > rMaxY) rMaxY = p.y
  }
  const safeX0 = padX * 0.85
  const safeX1 = width - padX * 0.85
  const safeY0 = padTop * 0.82
  const safeY1 = height - padBottom * 0.82
  const safeW = safeX1 - safeX0
  const safeH = safeY1 - safeY0
  const curW = Math.max(rMaxX - rMinX, 1)
  const curH = Math.max(rMaxY - rMinY, 1)
  const fitScale = Math.min(1, safeW / curW, safeH / curH)
  const fittedW = curW * fitScale
  const fittedH = curH * fitScale
  const fitOffX = safeX0 + (safeW - fittedW) / 2
  const fitOffY = safeY0 + (safeH - fittedH) / 2
  for (const id of ids) {
    const p = posMap.get(id)!
    p.x = fitOffX + (p.x - rMinX) * fitScale
    p.y = fitOffY + (p.y - rMinY) * fitScale
  }

  const orderMap = new Map<string, number>()
  let seq = 1
  for (const leg of visibleLegs) {
    if (!orderMap.has(leg.fromNodeId)) orderMap.set(leg.fromNodeId, seq++)
    if (!orderMap.has(leg.toNodeId)) orderMap.set(leg.toNodeId, seq++)
  }

  const pillFontSize = isMobile ? 10.5 : 11
  const legGeom = visibleLegs.map((leg) => {
    const from = posMap.get(leg.fromNodeId)!
    const to = posMap.get(leg.toNodeId)!
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const bend = (leg.curveBend ?? 0.14) * Math.min(len * 0.85, isMobile ? 54 : 88)
    const ctrl = {
      x: (from.x + to.x) / 2 + nx * bend,
      y: (from.y + to.y) / 2 + ny * bend,
    }
    const mid = evalBezier(from, ctrl, to, 0.5)
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI
    const pillText = `${leg.distance} · ${leg.duration}`
    const pillW = Math.ceil(approxTextWidth(pillText, pillFontSize) + 24)
    const pillH = isMobile ? 21 : 22

    const showPill =
      leg.id === activeLegId ||
      dayFilter !== 'all' ||
      (isMobile ? OVERVIEW_MOBILE_PILL_IDS.has(leg.id) : Boolean(leg.showLabelInOverview))

    return { leg, from, to, ctrl, mid, nx, ny, angleDeg, pillW, pillH, showPill }
  })

  const nodeR = isMobile ? 8 : 9
  const occupiedBoxes: Box2D[] = visibleNodes.map((n) => {
    const p = posMap.get(n.id)!
    return { x0: p.x - nodeR - 4, y0: p.y - nodeR - 4, x1: p.x + nodeR + 4, y1: p.y + nodeR + 4 }
  })

  const nodeFontSize = isMobile ? 11 : 12
  const labelOffsets: { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }[] = [
    { dx: 0, dy: -16, anchor: 'middle' },
    { dx: 13, dy: 4, anchor: 'start' },
    { dx: -13, dy: 4, anchor: 'end' },
    { dx: 0, dy: 21, anchor: 'middle' },
    { dx: 11, dy: -13, anchor: 'start' },
    { dx: -11, dy: -13, anchor: 'end' },
    { dx: 11, dy: 18, anchor: 'start' },
    { dx: -11, dy: 18, anchor: 'end' },
  ]

  const projectedNodes: ProjectedNode[] = visibleNodes.map((node) => {
    const pos = posMap.get(node.id)!
    const showLabel =
      dayFilter !== 'all' ||
      OVERVIEW_PRIMARY_NODE_IDS.has(node.id) ||
      activeLegObj?.fromNodeId === node.id ||
      activeLegObj?.toNodeId === node.id

    if (!showLabel) {
      return {
        node,
        pos,
        orderBadge: String(orderMap.get(node.id) ?? ''),
        showLabel: false,
        labelX: pos.x,
        labelY: pos.y,
        anchor: 'middle',
      }
    }

    const textW = approxTextWidth(node.label, nodeFontSize) + 6
    const textH = 16
    let best = labelOffsets[0]
    let bestBox: Box2D = { x0: 0, y0: 0, x1: 0, y1: 0 }
    let bestScore = Infinity

    for (const cand of labelOffsets) {
      const lx = pos.x + cand.dx
      const ly = pos.y + cand.dy
      const x0 =
        cand.anchor === 'middle' ? lx - textW / 2 : cand.anchor === 'start' ? lx : lx - textW
      const box: Box2D = { x0, y0: ly - 12, x1: x0 + textW, y1: ly - 12 + textH }

      let score = 0
      if (box.x0 < 6 || box.x1 > width - 6 || box.y0 < 6 || box.y1 > height - 6) score += 8000
      for (const occ of occupiedBoxes) {
        score += boxOverlapArea(box, occ) * 20
      }
      for (const g of legGeom) {
        const distToMid = Math.hypot((box.x0 + box.x1) / 2 - g.mid.x, (box.y0 + box.y1) / 2 - g.mid.y)
        if (distToMid < 24) score += 180
      }

      if (score < bestScore) {
        bestScore = score
        best = cand
        bestBox = box
      }
    }

    occupiedBoxes.push({
      x0: bestBox.x0 - 2,
      y0: bestBox.y0 - 2,
      x1: bestBox.x1 + 2,
      y1: bestBox.y1 + 2,
    })

    return {
      node,
      pos,
      orderBadge: String(orderMap.get(node.id) ?? ''),
      showLabel: true,
      labelX: Math.max(8, Math.min(width - 8, pos.x + best.dx)),
      labelY: Math.max(15, Math.min(height - 8, pos.y + best.dy)),
      anchor: best.anchor,
    }
  })

  const projectedLegs: ProjectedLeg[] = legGeom.map((g) => {
    if (!g.showPill) {
      return {
        leg: g.leg,
        from: g.from,
        to: g.to,
        ctrl: g.ctrl,
        mid: g.mid,
        angleDeg: g.angleDeg,
        pillW: g.pillW,
        pillH: g.pillH,
        pillX: g.mid.x,
        pillY: g.mid.y,
        showPill: false,
      }
    }

    const candidates: Point2D[] = []
    const tSteps = [0.5, 0.36, 0.64, 0.26, 0.74]
    const nOffsets = [0, 22, -22, 42, -42, 62, -62, 84, -84]
    for (const nOff of nOffsets) {
      for (const t of tSteps) {
        const pt = evalBezier(g.from, g.ctrl, g.to, t)
        candidates.push({ x: pt.x + g.nx * nOff, y: pt.y + g.ny * nOff })
      }
    }

    let bestPt = candidates[0]
    let bestScore = Infinity
    let bestBox: Box2D = {
      x0: bestPt.x - g.pillW / 2,
      y0: bestPt.y - g.pillH / 2,
      x1: bestPt.x + g.pillW / 2,
      y1: bestPt.y + g.pillH / 2,
    }

    for (let idx = 0; idx < candidates.length; idx++) {
      const c = candidates[idx]
      const cx = Math.max(g.pillW / 2 + 8, Math.min(width - g.pillW / 2 - 8, c.x))
      const cy = Math.max(g.pillH / 2 + 8, Math.min(height - g.pillH / 2 - 8, c.y))
      const box: Box2D = {
        x0: cx - g.pillW / 2,
        y0: cy - g.pillH / 2,
        x1: cx + g.pillW / 2,
        y1: cy + g.pillH / 2,
      }
      let score = idx * 1.8 + Math.hypot(cx - g.mid.x, cy - g.mid.y) * 0.25
      if (
        c.x < g.pillW / 2 + 8 ||
        c.x > width - g.pillW / 2 - 8 ||
        c.y < g.pillH / 2 + 8 ||
        c.y > height - g.pillH / 2 - 8
      ) {
        score += 3000
      }
      for (const occ of occupiedBoxes) {
        score += boxOverlapArea(box, occ) * 40
      }
      if (score < bestScore) {
        bestScore = score
        bestPt = { x: cx, y: cy }
        bestBox = box
      }
    }

    occupiedBoxes.push({
      x0: bestBox.x0 - 3,
      y0: bestBox.y0 - 3,
      x1: bestBox.x1 + 3,
      y1: bestBox.y1 + 3,
    })

    return {
      leg: g.leg,
      from: g.from,
      to: g.to,
      ctrl: g.ctrl,
      mid: g.mid,
      angleDeg: g.angleDeg,
      pillW: g.pillW,
      pillH: g.pillH,
      pillX: bestPt.x,
      pillY: bestPt.y,
      showPill: true,
    }
  })

  return { nodes: projectedNodes, legs: projectedLegs }
}

export function RouteMapSection({
  nodes,
  legs,
  activeDay,
  onSelectStopFromMap,
}: RouteMapSectionProps) {
  const [mapDay, setMapDay] = useState<MapDayFilter>(
    activeDay === 'd1' || activeDay === 'd2' || activeDay === 'd3' || activeDay === 'd4'
      ? activeDay
      : 'all',
  )
  const [activeLegId, setActiveLegId] = useState<string | null>(null)

  useEffect(() => {
    const next: MapDayFilter =
      activeDay === 'd1' || activeDay === 'd2' || activeDay === 'd3' || activeDay === 'd4'
        ? activeDay
        : 'all'
    setMapDay(next)
    setActiveLegId(null)
  }, [activeDay])

  const visibleLegs = useMemo(
    () => (mapDay === 'all' ? legs : legs.filter((l) => l.dayId === mapDay)),
    [legs, mapDay],
  )

  const totalKm = useMemo(
    () => Math.round(visibleLegs.reduce((sum, l) => sum + l.distanceKm, 0)),
    [visibleLegs],
  )

  const desktopLayout = useMemo(
    () => projectNodesAndLegs(nodes, legs, mapDay, 860, 500, false, activeLegId),
    [nodes, legs, mapDay, activeLegId],
  )

  const mobileLayout = useMemo(
    () => projectNodesAndLegs(nodes, legs, mapDay, 350, 420, true, activeLegId),
    [nodes, legs, mapDay, activeLegId],
  )

  const activeLeg = visibleLegs.find((l) => l.id === activeLegId) ?? null

  const renderSvgCanvas = (
    layout: { nodes: ProjectedNode[]; legs: ProjectedLeg[] },
    vbW: number,
    vbH: number,
    isMobile: boolean,
  ) => (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      role="img"
      aria-label={DAY_TITLES[mapDay]}
      className="block h-auto w-full select-none"
    >
      {/* Subtle geographic gridlines */}
      {[0.25, 0.5, 0.75].map((ratio) => (
        <g key={ratio} aria-hidden="true">
          <line
            x1={0}
            y1={vbH * ratio}
            x2={vbW}
            y2={vbH * ratio}
            stroke="var(--pd-color-border)"
            strokeWidth={0.75}
            strokeDasharray="3 5"
          />
          <line
            x1={vbW * ratio}
            y1={0}
            x2={vbW * ratio}
            y2={vbH}
            stroke="var(--pd-color-border)"
            strokeWidth={0.75}
            strokeDasharray="3 5"
          />
        </g>
      ))}

      {/* Curved directed route legs colored by day */}
      {layout.legs.map((item) => {
        const isActive = item.leg.id === activeLegId
        const isTransitLong = item.leg.distanceKm >= 30
        const legColor = DAY_COLOR[item.leg.dayId]
        const d = `M ${item.from.x.toFixed(1)} ${item.from.y.toFixed(1)} Q ${item.ctrl.x.toFixed(
          1,
        )} ${item.ctrl.y.toFixed(1)} ${item.to.x.toFixed(1)} ${item.to.y.toFixed(1)}`

        return (
          <g key={item.leg.id}>
            <path
              d={d}
              fill="none"
              stroke={legColor}
              strokeWidth={isActive ? 3.2 : isTransitLong ? 2.2 : 1.7}
              strokeOpacity={activeLegId ? (isActive ? 1 : 0.28) : isTransitLong ? 0.9 : 0.74}
              strokeDasharray={item.leg.mode.includes('索道') ? '5 3' : undefined}
              className="cursor-pointer transition-opacity duration-150"
              onMouseEnter={() => setActiveLegId(item.leg.id)}
              onMouseLeave={() => setActiveLegId((cur) => (cur === item.leg.id ? null : cur))}
              onClick={() => onSelectStopFromMap(item.leg.stopId, item.leg.dayId)}
            />
            <polygon
              points="-4,-3 4,0 -4,3"
              fill={legColor}
              fillOpacity={activeLegId ? (isActive ? 1 : 0.3) : 0.9}
              transform={`translate(${item.mid.x.toFixed(1)}, ${item.mid.y.toFixed(1)}) rotate(${item.angleDeg.toFixed(1)})`}
              className="pointer-events-none"
            />
          </g>
        )
      })}

      {/* Node markers colored by day + collision-free labels */}
      {layout.nodes.map(({ node, pos, orderBadge, showLabel, labelX, labelY, anchor }) => {
        const isHighlightNode = node.kind === 'spot' || node.kind === 'flight'
        const r = isMobile ? 7.5 : 8.5
        const nodeDay = mapDay !== 'all' ? mapDay : node.primaryDayId
        const nodeColor = DAY_COLOR[nodeDay]

        return (
          <g
            key={node.id}
            role="button"
            tabIndex={0}
            aria-label={`${node.label}（${node.city}），点击跳转至行程站点`}
            className="cursor-pointer"
            onClick={() => onSelectStopFromMap(node.primaryStopId, node.primaryDayId)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectStopFromMap(node.primaryStopId, node.primaryDayId)
              }
            }}
          >
            <circle
              cx={pos.x}
              cy={pos.y}
              r={r}
              fill={isHighlightNode ? nodeColor : 'var(--pd-color-surface-raised)'}
              stroke={nodeColor}
              strokeWidth={1.85}
            />
            <text
              x={pos.x}
              y={pos.y + 0.5}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={isMobile ? 9 : 9.5}
              fontWeight={700}
              fill={isHighlightNode ? 'var(--pd-color-accent-ink)' : 'var(--pd-color-ink)'}
              className="pointer-events-none font-mono"
            >
              {orderBadge}
            </text>
            {showLabel && (
              <text
                x={labelX}
                y={labelY}
                textAnchor={anchor}
                fontSize={isMobile ? 11 : 12}
                fontWeight={600}
                fill="var(--pd-color-ink)"
                stroke="var(--pd-color-surface)"
                strokeWidth={3.5}
                paintOrder="stroke"
                className="pointer-events-none"
              >
                {node.label}
              </text>
            )}
          </g>
        )
      })}

      {/* Distance + duration pills with per-day color dot & click-to-stop */}
      {layout.legs
        .filter((item) => item.showPill)
        .sort((a, b) => (a.leg.id === activeLegId ? 1 : b.leg.id === activeLegId ? -1 : 0))
        .map((item) => {
          const isActive = item.leg.id === activeLegId
          const legColor = DAY_COLOR[item.leg.dayId]
          const pillText = `${item.leg.distance} · ${item.leg.duration}`
          const distFromMid = Math.hypot(item.pillX - item.mid.x, item.pillY - item.mid.y)
          return (
            <g
              key={`pill-${item.leg.id}`}
              className="cursor-pointer"
              onMouseEnter={() => setActiveLegId(item.leg.id)}
              onMouseLeave={() => setActiveLegId((cur) => (cur === item.leg.id ? null : cur))}
              onClick={() => onSelectStopFromMap(item.leg.stopId, item.leg.dayId)}
            >
              {distFromMid > 22 && (
                <line
                  x1={item.mid.x}
                  y1={item.mid.y}
                  x2={item.pillX}
                  y2={item.pillY}
                  stroke={legColor}
                  strokeWidth={1}
                  strokeOpacity={isActive ? 0.9 : 0.48}
                  strokeDasharray="2 2"
                  className="pointer-events-none"
                />
              )}
              <rect
                x={item.pillX - item.pillW / 2}
                y={item.pillY - item.pillH / 2}
                width={item.pillW}
                height={item.pillH}
                rx={item.pillH / 2}
                fill={isActive ? legColor : 'var(--pd-color-surface-raised)'}
                stroke={legColor}
                strokeWidth={isActive ? 1.5 : 1.2}
              />
              <circle
                cx={item.pillX - item.pillW / 2 + 9}
                cy={item.pillY}
                r={3.2}
                fill={isActive ? 'var(--pd-color-accent-ink)' : legColor}
                className="pointer-events-none"
              />
              <text
                x={item.pillX + 4}
                y={item.pillY + 0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isMobile ? 10.5 : 11}
                fontWeight={600}
                fill={isActive ? 'var(--pd-color-accent-ink)' : 'var(--pd-color-ink)'}
                className="font-mono tabular-nums"
              >
                {pillText}
              </text>
            </g>
          )
        })}
    </svg>
  )

  return (
    <section
      id="map-section"
      aria-labelledby="map-heading"
      className="scroll-mt-32 space-y-4 sm:scroll-mt-24"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--pd-color-border)] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={Route01Icon}
              className="size-4 shrink-0 text-[var(--pd-color-accent)]"
              aria-hidden="true"
            />
            <h2 id="map-heading" className="text-base font-semibold text-[var(--pd-color-ink)]">
              路线地图与分段里程
            </h2>
          </div>
          <p className="text-xs text-[var(--pd-color-ink-muted)] tabular-nums">
            {DAY_TITLES[mapDay]} · 共 {visibleLegs.length} 段路程 · 累计约 {totalKm} km
          </p>
        </div>

        <div className="flex shrink-0">
          <GlassTabs
            size="md"
            className="max-sm:[&_button]:h-11 max-sm:[&_button]:px-3"
            value={mapDay}
            onValueChange={(next) => {
              setMapDay(next)
              setActiveLegId(null)
            }}
            options={DAY_FILTER_OPTIONS}
            aria-label="切换路线地图天数范围"
          />
        </div>
      </div>

      {/* Interactive 4-day color legend */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="路线分日图例">
        {DAY_LEGEND.map((item) => {
          const isSelected = mapDay === item.id
          const isDimmed = mapDay !== 'all' && !isSelected
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setMapDay((cur) => (cur === item.id ? 'all' : item.id))
                setActiveLegId(null)
              }}
              className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-opacity duration-150 ${
                isSelected
                  ? 'border-[var(--pd-color-ink)] bg-[var(--pd-color-surface-raised)] text-[var(--pd-color-ink)]'
                  : 'border-[var(--pd-color-border)] bg-[var(--pd-color-surface)] text-[var(--pd-color-ink)] hover:border-[var(--pd-color-ink-muted)]'
              } ${isDimmed ? 'opacity-50 hover:opacity-100' : ''}`}
            >
              <span
                aria-hidden="true"
                className="inline-block size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: DAY_COLOR[item.id] }}
              />
              <span className="tabular-nums">{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* Plain surface map canvas (desktop & mobile 1:1 viewBoxes) */}
      <div className="overflow-hidden rounded-[var(--pd-radius-md)] border border-[var(--pd-color-border)] bg-[var(--pd-color-surface)]">
        <div className="hidden md:block">
          {renderSvgCanvas(desktopLayout, 860, 500, false)}
        </div>
        <div className="md:hidden">
          {renderSvgCanvas(mobileLayout, 350, 420, true)}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] px-4 py-2.5 text-xs text-[var(--pd-color-ink-muted)]">
          <span className="truncate tabular-nums">
            {activeLeg
              ? `${activeLeg.dayId.toUpperCase()} · ${activeLeg.fromLabel} → ${activeLeg.toLabel}（${activeLeg.mode} · ${activeLeg.distance} · ${activeLeg.duration}），点击跳转对应行程`
              : mapDay === 'all'
                ? '点击地图上的任意站点或里程胶囊，即可直接跳至下方对应行程细节'
                : '单日视图已标记全部路段公里数与耗时，点击站点或胶囊可直接跳至行程细节'}
          </span>
        </div>
      </div>
    </section>
  )
}
