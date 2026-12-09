import { useEffect, useMemo, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Cancel01Icon,
  Location01Icon,
  Luggage01Icon,
  MinusSignIcon,
  PlusSignIcon,
  Route01Icon,
} from '@hugeicons/core-free-icons'
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassButtonGroupText,
  GlassTabs,
  RangeSlider,
} from '@/components/liquid-glass'
import type { LuggagePoint, MapLeg, MapNode } from '@/data/trips'

export type MapDayFilter = 'all' | 'd1' | 'd2' | 'd3' | 'd4'
type DayId = 'd1' | 'd2' | 'd3' | 'd4'

interface RouteMapSectionProps {
  nodes: MapNode[]
  legs: MapLeg[]
  luggagePoints: LuggagePoint[]
  activeDay: string
  highlightedNodeId?: string | null
  onOpenStopDetail: (stopId: string) => void
  onOpenLuggage: (luggageId: string | null) => void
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

const DESKTOP_W = 1080
const DESKTOP_H = 640
const MOBILE_W = 360
const MOBILE_H = 340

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
  all: '4 天全景路线图 · 四色动线与跨城里程',
  d1: 'DAY 1 · 洛阳机场 → 美仑酒店 → 龙门石窟 → 应天门 → 西工',
  d2: 'DAY 2 · 洛阳美仑 → 寻迹民宿(云景索道) ⇋ 老君山金顶',
  d3: 'DAY 3 · 寻迹民宿 → 洛阳白马寺 → 汉魏故城博 → 郑州东 → 豫博',
  d4: 'DAY 4 · 郑州东 → 嵩山少林寺 → 萧记烩面 → 新郑机场',
}

const REGION_HINTS: { label: string; x: number; y: number }[] = [
  { label: '洛阳城区', x: 185, y: 48 },
  { label: '洛阳东郊', x: 525, y: 48 },
  { label: '郑州都市圈', x: 855, y: 48 },
  { label: '栾川 · 老君山', x: 112, y: 618 },
  { label: '登封 · 嵩山', x: 615, y: 540 },
]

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
  'leg-d2-1',
  'leg-d3-1',
  'leg-d3-3',
  'leg-d4-1',
  'leg-d4-3',
  'leg-d4-4',
])

const LUGGAGE_SHORT_TAG: Record<string, string> = {
  'lug-d1-meilun': 'D1 存箱',
  'lug-d2-xunji': 'D2 放箱',
  'lug-d3-luoyang-east': 'D3 随车存',
  'lug-d3-zhengzhou': 'D3 卸箱',
  'lug-d4-shaolin': 'D4 随车存',
}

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
  zoomPct: number,
  activeLegId: string | null,
  selectedNodeId: string | null,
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
  const posMap = new Map<string, Point2D>()

  if (dayFilter === 'all') {
    const padX = isMobile ? 42 : 0
    const padY = isMobile ? 34 : 0
    for (const n of visibleNodes) {
      const nx = n.mapX / DESKTOP_W
      const ny = n.mapY / DESKTOP_H
      posMap.set(n.id, {
        x: padX + nx * (width - padX * 2),
        y: padY + ny * (height - padY * 2),
      })
    }
  } else {
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const n of visibleNodes) {
      if (n.mapX < minX) minX = n.mapX
      if (n.mapX > maxX) maxX = n.mapX
      if (n.mapY < minY) minY = n.mapY
      if (n.mapY > maxY) maxY = n.mapY
    }
    const padX = isMobile ? 54 : 140
    const padY = isMobile ? 52 : 86
    const usableW = width - padX * 2
    const usableH = height - padY * 2
    const spanX = Math.max(maxX - minX, 40)
    const spanY = Math.max(maxY - minY, 40)
    const scale = Math.min(usableW / spanX, usableH / spanY)
    const drawnW = spanX * scale
    const drawnH = spanY * scale
    const offX = padX + (usableW - drawnW) / 2
    const offY = padY + (usableH - drawnH) / 2
    for (const n of visibleNodes) {
      posMap.set(n.id, {
        x: offX + (n.mapX - minX) * scale,
        y: offY + (n.mapY - minY) * scale,
      })
    }

    const minDist = isMobile ? 74 : 150
    const ids = visibleNodes.map((n) => n.id)
    for (let iter = 0; iter < 50; iter++) {
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const a = posMap.get(ids[i])!
          const b = posMap.get(ids[j])!
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy) || 0.1
          if (dist < minDist) {
            const push = (minDist - dist) * 0.45
            a.x -= (dx / dist) * push
            a.y -= (dy / dist) * push
            b.x += (dx / dist) * push
            b.y += (dy / dist) * push
          }
        }
      }
    }
    for (const id of ids) {
      const p = posMap.get(id)!
      p.x = Math.max(padX, Math.min(width - padX, p.x))
      p.y = Math.max(padY, Math.min(height - padY, p.y))
    }
  }

  const orderMap = new Map<string, number>()
  let seq = 1
  for (const leg of visibleLegs) {
    if (!orderMap.has(leg.fromNodeId)) orderMap.set(leg.fromNodeId, seq++)
    if (!orderMap.has(leg.toNodeId)) orderMap.set(leg.toNodeId, seq++)
  }

  const revealDenseDetail = dayFilter !== 'all' || zoomPct >= 135
  const pillFontSize = isMobile ? 10 : 11
  const legGeom = visibleLegs.map((leg) => {
    const from = posMap.get(leg.fromNodeId)!
    const to = posMap.get(leg.toNodeId)!
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const bend = (leg.curveBend ?? 0.14) * Math.min(len * 0.65, isMobile ? 48 : 84)
    const ctrl = {
      x: (from.x + to.x) / 2 + nx * bend,
      y: (from.y + to.y) / 2 + ny * bend,
    }
    const mid = evalBezier(from, ctrl, to, 0.5)
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI
    const pillText = `${leg.distance} · ${leg.duration}`
    const pillW = Math.ceil(approxTextWidth(pillText, pillFontSize) + 24)
    const pillH = isMobile ? 20 : 22

    const isConnectedToSelected =
      selectedNodeId !== null &&
      (leg.fromNodeId === selectedNodeId || leg.toNodeId === selectedNodeId)
    const showPill =
      revealDenseDetail ||
      leg.id === activeLegId ||
      isConnectedToSelected ||
      (isMobile ? OVERVIEW_MOBILE_PILL_IDS.has(leg.id) : Boolean(leg.showLabelInOverview))

    return { leg, from, to, ctrl, mid, nx, ny, angleDeg, pillW, pillH, showPill }
  })

  const nodeR = isMobile ? 8 : 10
  const occupiedBoxes: Box2D[] = visibleNodes.map((n) => {
    const p = posMap.get(n.id)!
    return { x0: p.x - nodeR - 6, y0: p.y - nodeR - 6, x1: p.x + nodeR + 6, y1: p.y + nodeR + 6 }
  })

  const nodeFontSize = isMobile ? 11 : 12.5
  const labelOffsets: { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }[] = [
    { dx: 0, dy: -18, anchor: 'middle' },
    { dx: 15, dy: 4, anchor: 'start' },
    { dx: -15, dy: 4, anchor: 'end' },
    { dx: 0, dy: 24, anchor: 'middle' },
    { dx: 13, dy: -15, anchor: 'start' },
    { dx: -13, dy: -15, anchor: 'end' },
    { dx: 13, dy: 20, anchor: 'start' },
    { dx: -13, dy: 20, anchor: 'end' },
  ]

  const projectedNodes: ProjectedNode[] = visibleNodes.map((node) => {
    const pos = posMap.get(node.id)!
    const showLabel =
      revealDenseDetail ||
      OVERVIEW_PRIMARY_NODE_IDS.has(node.id) ||
      node.id === selectedNodeId ||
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

    const textW = approxTextWidth(node.label, nodeFontSize) + 8
    const textH = 18
    let best = labelOffsets[0]
    let bestBox: Box2D = { x0: 0, y0: 0, x1: 0, y1: 0 }
    let bestScore = Infinity

    for (const cand of labelOffsets) {
      const lx = pos.x + cand.dx
      const ly = pos.y + cand.dy
      const x0 =
        cand.anchor === 'middle' ? lx - textW / 2 : cand.anchor === 'start' ? lx : lx - textW
      const box: Box2D = { x0, y0: ly - 13, x1: x0 + textW, y1: ly - 13 + textH }

      let score = 0
      if (box.x0 < 8 || box.x1 > width - 8 || box.y0 < 8 || box.y1 > height - 8) score += 8000
      for (const occ of occupiedBoxes) {
        score += boxOverlapArea(box, occ) * 20
      }
      for (const g of legGeom) {
        const distToMid = Math.hypot((box.x0 + box.x1) / 2 - g.mid.x, (box.y0 + box.y1) / 2 - g.mid.y)
        if (distToMid < 26) score += 180
      }

      if (score < bestScore) {
        bestScore = score
        best = cand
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
      node,
      pos,
      orderBadge: String(orderMap.get(node.id) ?? ''),
      showLabel: true,
      labelX: Math.max(8, Math.min(width - 8, pos.x + best.dx)),
      labelY: Math.max(16, Math.min(height - 8, pos.y + best.dy)),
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
    const tSteps = [0.5, 0.36, 0.64, 0.28, 0.72]
    const nOffsets = [0, 24, -24, 46, -46, 68, -68]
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

function clampPan(pan: Point2D, baseW: number, baseH: number, zoomPct: number): Point2D {
  const scale = zoomPct / 100
  if (scale <= 1) return { x: 0, y: 0 }
  const maxX = Math.max(0, (baseW - baseW / scale) / 2)
  const maxY = Math.max(0, (baseH - baseH / scale) / 2)
  return {
    x: Math.max(-maxX, Math.min(maxX, pan.x)),
    y: Math.max(-maxY, Math.min(maxY, pan.y)),
  }
}

function computeViewBox(baseW: number, baseH: number, zoomPct: number, pan: Point2D): string {
  const scale = Math.max(1, zoomPct / 100)
  const vw = baseW / scale
  const vh = baseH / scale
  const clamped = clampPan(pan, baseW, baseH, zoomPct)
  const vx = Math.max(0, Math.min(baseW - vw, (baseW - vw) / 2 + clamped.x))
  const vy = Math.max(0, Math.min(baseH - vh, (baseH - vh) / 2 + clamped.y))
  return `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`
}

export function RouteMapSection({
  nodes,
  legs,
  luggagePoints,
  activeDay,
  highlightedNodeId = null,
  onOpenStopDetail,
  onOpenLuggage,
}: RouteMapSectionProps) {
  const [mapDay, setMapDay] = useState<MapDayFilter>(
    activeDay === 'd1' || activeDay === 'd2' || activeDay === 'd3' || activeDay === 'd4'
      ? activeDay
      : 'all',
  )
  const [zoomPct, setZoomPct] = useState<number>(100)
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 })
  const [activeLegId, setActiveLegId] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [showLuggageOnly, setShowLuggageOnly] = useState<boolean>(false)

  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    startPanX: number
    startPanY: number
    moved: boolean
    baseW: number
    baseH: number
  } | null>(null)
  const ignoreNextClickRef = useRef<boolean>(false)

  const luggageMap = useMemo(() => {
    const m = new Map<string, LuggagePoint>()
    for (const lp of luggagePoints) m.set(lp.id, lp)
    return m
  }, [luggagePoints])

  useEffect(() => {
    const next: MapDayFilter =
      activeDay === 'd1' || activeDay === 'd2' || activeDay === 'd3' || activeDay === 'd4'
        ? activeDay
        : 'all'
    setMapDay(next)
    setActiveLegId(null)
    setSelectedNodeId(null)
    setPan({ x: 0, y: 0 })
  }, [activeDay])

  useEffect(() => {
    if (!highlightedNodeId) return
    setMapDay('all')
    setShowLuggageOnly(true)
    setSelectedNodeId(highlightedNodeId)
    setActiveLegId(null)
  }, [highlightedNodeId])

  useEffect(() => {
    if (zoomPct <= 100) {
      setPan({ x: 0, y: 0 })
    }
  }, [zoomPct])

  useEffect(() => {
    const clearDrag = () => {
      dragRef.current = null
    }
    window.addEventListener('blur', clearDrag)
    return () => window.removeEventListener('blur', clearDrag)
  }, [])

  const visibleLegs = useMemo(
    () => (mapDay === 'all' ? legs : legs.filter((l) => l.dayId === mapDay)),
    [legs, mapDay],
  )

  const totalKm = useMemo(
    () => Math.round(visibleLegs.reduce((sum, l) => sum + l.distanceKm, 0)),
    [visibleLegs],
  )

  const desktopLayout = useMemo(
    () =>
      projectNodesAndLegs(
        nodes,
        legs,
        mapDay,
        DESKTOP_W,
        DESKTOP_H,
        false,
        zoomPct,
        activeLegId,
        selectedNodeId,
      ),
    [nodes, legs, mapDay, zoomPct, activeLegId, selectedNodeId],
  )

  const mobileLayout = useMemo(
    () =>
      projectNodesAndLegs(
        nodes,
        legs,
        mapDay,
        MOBILE_W,
        MOBILE_H,
        true,
        zoomPct,
        activeLegId,
        selectedNodeId,
      ),
    [nodes, legs, mapDay, zoomPct, activeLegId, selectedNodeId],
  )

  const activeLeg = visibleLegs.find((l) => l.id === activeLegId) ?? null
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null
  const selectedNodeLuggage = selectedNode?.luggagePointId
    ? luggageMap.get(selectedNode.luggagePointId) ?? null
    : null

  const isCoarseOrNarrowViewport = () =>
    typeof window !== 'undefined' &&
    (window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(pointer: coarse)').matches)

  const handleLegClick = (legId: string) => {
    if (ignoreNextClickRef.current) return
    setSelectedNodeId(null)
    setActiveLegId((cur) => (cur === legId ? null : legId))
  }

  const handleNodeClick = (node: MapNode) => {
    if (ignoreNextClickRef.current) return
    if (isCoarseOrNarrowViewport()) {
      if (selectedNodeId === node.id) {
        onOpenStopDetail(node.primaryStopId)
      } else {
        setActiveLegId(null)
        setSelectedNodeId(node.id)
      }
      return
    }
    setSelectedNodeId(node.id)
    setActiveLegId(null)
    onOpenStopDetail(node.primaryStopId)
  }

  const handlePointerDown = (
    e: PointerEvent<HTMLDivElement>,
    baseW: number,
    baseH: number,
  ) => {
    if (zoomPct <= 100 || e.button !== 0) return
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
      baseW,
      baseH,
    }
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    const dxPx = e.clientX - d.startX
    const dyPx = e.clientY - d.startY
    if (!d.moved && Math.hypot(dxPx, dyPx) > 5) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (!d.moved) return
    const rect = e.currentTarget.getBoundingClientRect()
    const scale = zoomPct / 100
    const unitPerPxX = (d.baseW / scale) / Math.max(rect.width, 1)
    const unitPerPxY = (d.baseH / scale) / Math.max(rect.height, 1)
    setPan(
      clampPan(
        {
          x: d.startPanX - dxPx * unitPerPxX,
          y: d.startPanY - dyPx * unitPerPxY,
        },
        d.baseW,
        d.baseH,
        zoomPct,
      ),
    )
  }

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    if (d.moved) {
      ignoreNextClickRef.current = true
      setTimeout(() => {
        ignoreNextClickRef.current = false
      }, 60)
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    dragRef.current = null
  }

  const handleWheelZoom = (e: WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    setZoomPct((cur) => {
      const next = cur + (e.deltaY < 0 ? 15 : -15)
      return Math.max(100, Math.min(250, next))
    })
  }

  const renderSvgCanvas = (
    layout: { nodes: ProjectedNode[]; legs: ProjectedLeg[] },
    vbW: number,
    vbH: number,
    isMobile: boolean,
  ) => (
    <div
      onPointerDown={(e) => handlePointerDown(e, vbW, vbH)}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={() => {
        dragRef.current = null
      }}
      onWheel={handleWheelZoom}
      className={zoomPct > 100 ? 'cursor-grab touch-none active:cursor-grabbing' : 'touch-pan-y'}
    >
      <svg
        viewBox={computeViewBox(vbW, vbH, zoomPct, pan)}
        role="img"
        aria-label={DAY_TITLES[mapDay]}
        className="block h-auto w-full select-none"
      >
        {/* Subtle gridlines */}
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

        {/* Macro region watermarks on overview desktop canvas */}
        {mapDay === 'all' &&
          !isMobile &&
          REGION_HINTS.map((hint) => (
            <text
              key={hint.label}
              x={hint.x}
              y={hint.y}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              fill="var(--pd-color-ink-muted)"
              fillOpacity={0.45}
              letterSpacing="0.12em"
              aria-hidden="true"
              className="pointer-events-none"
            >
              {hint.label}
            </text>
          ))}

        {/* Curved directed route legs + generous invisible touch target */}
        {layout.legs.map((item) => {
          const isConnectedToSelected =
            selectedNodeId !== null &&
            (item.leg.fromNodeId === selectedNodeId || item.leg.toNodeId === selectedNodeId)
          const isActive = item.leg.id === activeLegId || isConnectedToSelected
          const hasFocus = activeLegId !== null || selectedNodeId !== null || showLuggageOnly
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
                stroke="transparent"
                strokeWidth={isMobile ? 26 : 20}
                className="cursor-pointer"
                onMouseEnter={() => setActiveLegId(item.leg.id)}
                onMouseLeave={() => setActiveLegId((cur) => (cur === item.leg.id ? null : cur))}
                onClick={() => handleLegClick(item.leg.id)}
              />
              <path
                d={d}
                fill="none"
                stroke={legColor}
                strokeWidth={isActive ? 3.5 : isTransitLong ? 2.4 : 1.8}
                strokeOpacity={
                  hasFocus ? (isActive ? 1 : 0.24) : isTransitLong ? 0.92 : 0.78
                }
                strokeDasharray={item.leg.mode.includes('索道') ? '5 3' : undefined}
                className="pointer-events-none transition-opacity duration-150"
              />
              <polygon
                points="-4.5,-3.2 4.5,0 -4.5,3.2"
                fill={legColor}
                fillOpacity={hasFocus ? (isActive ? 1 : 0.25) : 0.92}
                transform={`translate(${item.mid.x.toFixed(1)}, ${item.mid.y.toFixed(1)}) rotate(${item.angleDeg.toFixed(1)})`}
                className="pointer-events-none"
              />
            </g>
          )
        })}

        {/* Node markers + luggage rings + collision-free labels */}
        {layout.nodes.map(({ node, pos, orderBadge, showLabel, labelX, labelY, anchor }) => {
          const isHighlightNode = node.kind === 'spot' || node.kind === 'flight'
          const hasLuggage = Boolean(node.luggagePointId)
          const isSelected = node.id === selectedNodeId
          const isDimmed = showLuggageOnly && !hasLuggage && !isSelected
          const r = isMobile ? 8 : 9.5
          const nodeDay = mapDay !== 'all' ? mapDay : node.primaryDayId
          const nodeColor = DAY_COLOR[nodeDay]
          const luggageTag = node.luggagePointId ? LUGGAGE_SHORT_TAG[node.luggagePointId] : undefined

          return (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-label={`${node.label}（${node.city}）${hasLuggage ? ' · 含行李寄存点' : ''}，点击查看`}
              className="cursor-pointer transition-opacity duration-150"
              style={{ opacity: isDimmed ? 0.34 : 1 }}
              onClick={() => handleNodeClick(node)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleNodeClick(node)
                }
              }}
            >
              {/* Invisible expanded tap target */}
              <circle cx={pos.x} cy={pos.y} r={isMobile ? 22 : 18} fill="transparent" />

              {(isSelected || (showLuggageOnly && hasLuggage)) && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r + 5.5}
                  fill="none"
                  stroke={hasLuggage ? 'var(--pd-color-luggage)' : nodeColor}
                  strokeWidth={2}
                  strokeDasharray={isSelected ? undefined : '3 2'}
                />
              )}

              <circle
                cx={pos.x}
                cy={pos.y}
                r={r}
                fill={isHighlightNode ? nodeColor : 'var(--pd-color-surface-raised)'}
                stroke={nodeColor}
                strokeWidth={2}
              />
              <text
                x={pos.x}
                y={pos.y + 0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isMobile ? 9 : 10}
                fontWeight={700}
                fill={isHighlightNode ? 'var(--pd-color-accent-ink)' : 'var(--pd-color-ink)'}
                className="pointer-events-none font-mono"
              >
                {orderBadge}
              </text>

              {/* Corner luggage dot */}
              {hasLuggage && (
                <circle
                  cx={pos.x + r * 0.78}
                  cy={pos.y - r * 0.78}
                  r={isMobile ? 3.5 : 4}
                  fill="var(--pd-color-luggage)"
                  stroke="var(--pd-color-surface)"
                  strokeWidth={1.5}
                  className="pointer-events-none"
                />
              )}

              {showLabel && (
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={anchor}
                  fontSize={isMobile ? 11 : 12.5}
                  fontWeight={600}
                  fill="var(--pd-color-ink)"
                  stroke="var(--pd-color-surface)"
                  strokeWidth={4}
                  paintOrder="stroke"
                  className="pointer-events-none"
                >
                  {node.label}
                </text>
              )}

              {/* Callout badge when Luggage layer is active */}
              {showLuggageOnly && hasLuggage && luggageTag && (() => {
                const placeAbove = node.id === 'hanwei-museum'
                const badgeY = placeAbove ? pos.y - r - 23 : pos.y + r + 5
                return (
                  <g className="pointer-events-none">
                    <rect
                      x={pos.x - 28}
                      y={badgeY}
                      width={56}
                      height={17}
                      rx={8.5}
                      fill="var(--pd-color-luggage)"
                    />
                    <text
                      x={pos.x}
                      y={badgeY + 8.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={9.5}
                      fontWeight={600}
                      fill="var(--pd-color-accent-ink)"
                      className="font-mono"
                    >
                      {luggageTag}
                    </text>
                  </g>
                )
              })()}
            </g>
          )
        })}

        {/* Distance + duration pills */}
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
                onClick={() => handleLegClick(item.leg.id)}
              >
                {distFromMid > 24 && (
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
                  strokeWidth={isActive ? 1.6 : 1.2}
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
                  fontSize={isMobile ? 10 : 11}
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
    </div>
  )

  return (
    <section
      id="map-section"
      aria-labelledby="map-heading"
      className="scroll-mt-36 space-y-4 sm:scroll-mt-24"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--pd-color-border)] pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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

          <div className="flex flex-wrap items-center gap-2.5">
            <GlassTabs
              size="md"
              className="max-sm:[&_button]:h-11 max-sm:[&_button]:px-3"
              value={mapDay}
              onValueChange={(next) => {
                setMapDay(next)
                setActiveLegId(null)
                setSelectedNodeId(null)
              }}
              options={DAY_FILTER_OPTIONS}
              aria-label="切换路线地图天数范围"
            />
          </div>
        </div>

        {/* Liquid Glass controls row: Luggage toggle + RangeSlider & GlassButtonGroup Zoom */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <GlassButton
              size="md"
              material={showLuggageOnly ? 'tinted' : 'clear'}
              className={
                showLuggageOnly
                  ? 'bg-[var(--pd-color-luggage)] text-[var(--pd-color-accent-ink)]'
                  : ''
              }
              aria-pressed={showLuggageOnly}
              iconPosition="start"
              icon={<HugeiconsIcon icon={Luggage01Icon} aria-hidden="true" />}
              onClick={() => setShowLuggageOnly((prev) => !prev)}
            >
              行李寄存点 ({luggagePoints.length})
            </GlassButton>

            <GlassButton
              size="md"
              onClick={() => onOpenLuggage(null)}
            >
              全部寄存指南
            </GlassButton>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-36 sm:w-44">
              <RangeSlider
                label=""
                showValue={false}
                min={100}
                max={250}
                step={15}
                value={zoomPct}
                onChange={setZoomPct}
                size="sm"
                startIcon="none"
                endIcon="none"
              />
            </div>
            <GlassButtonGroup size="md" aria-label="路线图缩放控制">
              <GlassButtonGroupItem
                aria-label="缩小地图"
                disabled={zoomPct <= 100}
                onClick={() => setZoomPct((cur) => Math.max(100, cur - 15))}
              >
                <HugeiconsIcon icon={MinusSignIcon} aria-hidden="true" />
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupText className="px-2.5 font-mono text-xs tabular-nums">
                {zoomPct}%
              </GlassButtonGroupText>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem
                aria-label="放大地图"
                disabled={zoomPct >= 250}
                onClick={() => setZoomPct((cur) => Math.min(250, cur + 15))}
              >
                <HugeiconsIcon icon={PlusSignIcon} aria-hidden="true" />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
            {zoomPct > 100 && (
              <GlassButton
                size="md"
                onClick={() => {
                  setZoomPct(100)
                  setPan({ x: 0, y: 0 })
                }}
              >
                重置视野
              </GlassButton>
            )}
          </div>
        </div>
      </div>

      {/* Interactive 4-day color legend */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="路线分日图例">
        {DAY_LEGEND.map((item) => {
          const isSelected = mapDay === item.id
          return (
            <GlassButton
              key={item.id}
              size="sm"
              material={isSelected ? 'tinted' : 'clear'}
              className={
                isSelected
                  ? 'border border-[var(--pd-color-ink)] bg-[var(--pd-color-surface-raised)] text-[var(--pd-color-ink)]'
                  : ''
              }
              aria-pressed={isSelected}
              onClick={() => {
                setMapDay((cur) => (cur === item.id ? 'all' : item.id))
                setActiveLegId(null)
                setSelectedNodeId(null)
              }}
            >
              <span
                aria-hidden="true"
                className="inline-block size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: DAY_COLOR[item.id] }}
              />
              <span className="tabular-nums">{item.label}</span>
            </GlassButton>
          )
        })}
      </div>

      {/* Plain surface map canvas + Interactive Inspector Bar */}
      <div className="overflow-hidden rounded-[var(--pd-radius-md)] border border-[var(--pd-color-border)] bg-[var(--pd-color-surface)]">
        <div className="hidden md:block">
          {renderSvgCanvas(desktopLayout, DESKTOP_W, DESKTOP_H, false)}
        </div>
        <div className="md:hidden">
          {renderSvgCanvas(mobileLayout, MOBILE_W, MOBILE_H, true)}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] px-4 py-2.5 text-xs text-[var(--pd-color-ink-muted)]">
          <div className="min-w-0 flex-1 tabular-nums">
            {activeLeg ? (
              <span className="text-[var(--pd-color-ink)]">
                <span className="font-mono font-semibold text-[var(--pd-color-accent)]">
                  {activeLeg.dayId.toUpperCase()}
                </span>{' '}
                · {activeLeg.fromLabel} → {activeLeg.toLabel}（{activeLeg.mode} · {activeLeg.distance} ·{' '}
                {activeLeg.duration}）
              </span>
            ) : selectedNode ? (
              <span className="text-[var(--pd-color-ink)]">
                <span className="font-semibold">{selectedNode.label}</span>
                <span className="text-[var(--pd-color-ink-muted)]">
                  {' '}
                  · {selectedNode.city}
                  {selectedNodeLuggage ? ` · ${selectedNodeLuggage.badge}` : ''}
                </span>
              </span>
            ) : (
              <span>
                {zoomPct > 100
                  ? '已放大地图（可按住画面拖动平移视野）；点击路段高亮里程，点击站点查看详情弹窗'
                  : '点击任意路段查看里程耗时（不跳转）；点击站点弹窗看详情与购票，放大可展开全站点标签'}
              </span>
            )}
          </div>

          {(activeLeg || selectedNode) && (
            <div className="flex flex-wrap items-center gap-2">
              {selectedNodeLuggage && (
                <GlassButton
                  size="sm"
                  iconPosition="start"
                  icon={<HugeiconsIcon icon={Luggage01Icon} aria-hidden="true" />}
                  onClick={() => onOpenLuggage(selectedNodeLuggage.id)}
                >
                  寄存说明
                </GlassButton>
              )}
              <GlassButton
                size="sm"
                material="tinted"
                className="bg-[var(--pd-color-accent)] text-[var(--pd-color-accent-ink)]"
                iconPosition="start"
                icon={<HugeiconsIcon icon={Location01Icon} aria-hidden="true" />}
                onClick={() =>
                  onOpenStopDetail(
                    activeLeg ? activeLeg.stopId : selectedNode!.primaryStopId,
                  )
                }
              >
                查看站点详情
              </GlassButton>
              <GlassButton
                size="sm"
                aria-label="取消高亮"
                icon={<HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
                onClick={() => {
                  setActiveLegId(null)
                  setSelectedNodeId(null)
                }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
