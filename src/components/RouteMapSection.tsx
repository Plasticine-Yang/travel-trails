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

interface GeoRegion {
  id: string
  label: string
  lat: number
  lng: number
  radiusKm: number
}

interface ProjectedRegion {
  id: string
  label: string
  cx: number
  cy: number
  r: number
  labelX: number
  labelY: number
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
const DESKTOP_H = 680
const MOBILE_W = 360
const MOBILE_H = 380

const KM_PER_DEG_LAT = 111.32
const COS_MID_LAT = Math.cos((34.3 * Math.PI) / 180)
const KM_PER_DEG_LNG = KM_PER_DEG_LAT * COS_MID_LAT

const DAY_COLOR: Record<DayId, string> = {
  d1: 'var(--pd-color-day-1)',
  d2: 'var(--pd-color-day-2)',
  d3: 'var(--pd-color-day-3)',
  d4: 'var(--pd-color-day-4)',
}

const DAY_LEGEND: { id: DayId; label: string }[] = [
  { id: 'd1', label: 'D1 洛阳' },
  { id: 'd2', label: 'D2 老君山' },
  { id: 'd3', label: 'D3 白马寺·汉魏·豫博' },
  { id: 'd4', label: 'D4 少林寺' },
]

const GEO_REGIONS: GeoRegion[] = [
  { id: 'ly-city', label: '洛阳城区', lat: 34.688, lng: 112.440, radiusKm: 8 },
  { id: 'ly-longmen', label: '洛阳南 · 龙门', lat: 34.566, lng: 112.470, radiusKm: 4.5 },
  { id: 'ly-east', label: '洛阳东郊', lat: 34.724, lng: 112.614, radiusKm: 4.5 },
  { id: 'laojun', label: '栾川 · 老君山', lat: 33.740, lng: 111.641, radiusKm: 6 },
  { id: 'shaolin', label: '登封 · 嵩山', lat: 34.492, lng: 112.957, radiusKm: 6.5 },
  { id: 'zz-city', label: '郑州都市圈', lat: 34.767, lng: 113.715, radiusKm: 9 },
  { id: 'zz-airport', label: '新郑空港', lat: 34.520, lng: 113.841, radiusKm: 5 },
]

const OVERVIEW_PRIMARY_NODE_IDS = new Set([
  'lya-airport',
  'meilun-hotel',
  'longmen',
  'laojun-cablebase',
  'laojun-summit',
  'baimasi',
  'hanwei-museum',
  'zz-east-hotel',
  'henan-museum',
  'shaolin',
  'cgo-airport',
])

const LUGGAGE_SHORT_TAG: Record<string, string> = {
  'lug-d1-meilun': 'D1 存箱',
  'lug-d2-laojun-base': 'D2 过夜存箱',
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
): { nodes: ProjectedNode[]; legs: ProjectedLeg[]; regions: ProjectedRegion[]; pxPerKm: number } {
  const visibleLegs =
    dayFilter === 'all' ? allLegs : allLegs.filter((l) => l.dayId === dayFilter)

  const usedIds = new Set<string>()
  for (const leg of visibleLegs) {
    usedIds.add(leg.fromNodeId)
    usedIds.add(leg.toNodeId)
  }
  const visibleNodes = allNodes.filter((n) => usedIds.has(n.id))
  if (visibleNodes.length === 0) return { nodes: [], legs: [], regions: [], pxPerKm: 1 }

  // Uniform 1:1 true geographic projection (real kilometers X and Y)
  let minLng = Infinity
  let maxLng = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const n of visibleNodes) {
    if (n.lng < minLng) minLng = n.lng
    if (n.lng > maxLng) maxLng = n.lng
    if (n.lat < minLat) minLat = n.lat
    if (n.lat > maxLat) maxLat = n.lat
  }

  const spanKmX = Math.max((maxLng - minLng) * KM_PER_DEG_LNG, 3)
  const spanKmY = Math.max((maxLat - minLat) * KM_PER_DEG_LAT, 3)

  const padX = isMobile ? 54 : 138
  const padTop = isMobile ? 50 : 84
  const padBottom = isMobile ? 58 : 90
  const usableW = Math.max(width - padX * 2, 120)
  const usableH = Math.max(height - padTop - padBottom, 120)

  const pxPerKm = Math.min(usableW / spanKmX, usableH / spanKmY)
  const drawnW = spanKmX * pxPerKm
  const drawnH = spanKmY * pxPerKm
  const offX = padX + (usableW - drawnW) / 2
  const offY = padTop + (usableH - drawnH) / 2

  const projectGeo = (lat: number, lng: number): Point2D => ({
    x: offX + (lng - minLng) * KM_PER_DEG_LNG * pxPerKm,
    y: offY + (maxLat - lat) * KM_PER_DEG_LAT * pxPerKm,
  })

  const truePosMap = new Map<string, Point2D>()
  const posMap = new Map<string, Point2D>()
  for (const n of visibleNodes) {
    const p = projectGeo(n.lat, n.lng)
    truePosMap.set(n.id, { ...p })
    posMap.set(n.id, { ...p })
  }

  // Strictly bounded micro-clearance only so overlapping city dots stay clickable without warping true scale
  const minDotDist = isMobile ? 16 : 22
  const maxDrift = isMobile ? 9 : 13
  const nodeIds = visibleNodes.map((n) => n.id)
  for (let iter = 0; iter < 40; iter++) {
    for (let i = 0; i < nodeIds.length; i++) {
      for (let j = i + 1; j < nodeIds.length; j++) {
        const a = posMap.get(nodeIds[i])!
        const b = posMap.get(nodeIds[j])!
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist = Math.hypot(dx, dy)
        const ux = dist > 0.05 ? dx / dist : Math.cos(i * 1.7 + j)
        const uy = dist > 0.05 ? dy / dist : Math.sin(i * 1.7 + j)
        if (dist < minDotDist) {
          const push = (minDotDist - dist) * 0.45
          a.x -= ux * push
          a.y -= uy * push
          b.x += ux * push
          b.y += uy * push
        }
      }
    }
    for (const id of nodeIds) {
      const p = posMap.get(id)!
      const t = truePosMap.get(id)!
      const d = Math.hypot(p.x - t.x, p.y - t.y)
      if (d > maxDrift) {
        p.x = t.x + ((p.x - t.x) / d) * maxDrift
        p.y = t.y + ((p.y - t.y) / d) * maxDrift
      }
    }
  }

  // Regions active for current nodes (visible in BOTH 'all' and single-day modes)
  const projectedRegions: ProjectedRegion[] = []
  for (const reg of GEO_REGIONS) {
    const nearVisible = visibleNodes.some((n) => {
      const kmD = Math.hypot(
        (n.lng - reg.lng) * KM_PER_DEG_LNG,
        (n.lat - reg.lat) * KM_PER_DEG_LAT,
      )
      return kmD <= Math.max(reg.radiusKm * 1.9, 10)
    })
    if (!nearVisible) continue
    const center = projectGeo(reg.lat, reg.lng)
    const r = Math.min(isMobile ? 48 : 95, Math.max(isMobile ? 24 : 38, reg.radiusKm * pxPerKm))
    const labelY = center.y - r - 6 < 18 ? center.y + r + 14 : center.y - r - 6
    const labelX = Math.max(46, Math.min(width - 46, center.x))
    projectedRegions.push({
      id: reg.id,
      label: reg.label,
      cx: center.x,
      cy: center.y,
      r,
      labelX,
      labelY: Math.max(16, Math.min(height - 16, labelY)),
    })
  }

  const orderMap = new Map<string, number>()
  let seq = 1
  for (const leg of visibleLegs) {
    if (!orderMap.has(leg.fromNodeId)) orderMap.set(leg.fromNodeId, seq++)
    if (!orderMap.has(leg.toNodeId)) orderMap.set(leg.toNodeId, seq++)
  }

  const pillFontSize = isMobile ? 9.5 : 10.5
  const legGeom = visibleLegs.map((leg) => {
    const from = posMap.get(leg.fromNodeId)!
    const to = posMap.get(leg.toNodeId)!
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const bend = (leg.curveBend ?? 0.14) * Math.min(len * 0.42, isMobile ? 28 : 54)
    const ctrl = {
      x: (from.x + to.x) / 2 + nx * bend,
      y: (from.y + to.y) / 2 + ny * bend,
    }
    const mid = evalBezier(from, ctrl, to, 0.5)
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI
    const pillText = isMobile
      ? `${leg.distance.replace(/\s+/g, '')}·${leg.duration}`
      : `${leg.distance} · ${leg.duration}`
    const pillW = Math.ceil(approxTextWidth(pillText, pillFontSize) + (isMobile ? 16 : 22))
    const pillH = isMobile ? 18 : 21

    return { leg, from, to, ctrl, mid, nx, ny, len, angleDeg, pillW, pillH }
  })

  const nodeR = isMobile ? 7.5 : 9
  const occupiedBoxes: Box2D[] = visibleNodes.map((n) => {
    const p = posMap.get(n.id)!
    return { x0: p.x - nodeR - 4, y0: p.y - nodeR - 4, x1: p.x + nodeR + 4, y1: p.y + nodeR + 4 }
  })

  // Protect region labels from being covered
  for (const reg of projectedRegions) {
    const rw = approxTextWidth(reg.label, isMobile ? 9.5 : 11) + 6
    occupiedBoxes.push({
      x0: reg.labelX - rw / 2,
      y0: reg.labelY - 12,
      x1: reg.labelX + rw / 2,
      y1: reg.labelY + 3,
    })
  }

  const revealAllNodeLabels = dayFilter !== 'all' || zoomPct >= 145
  const nodeFontSize = isMobile ? 10 : 12
  const labelAnglesDeg = [-90, 0, 180, 90, -45, -135, 45, 135, -25, 25, 155, -155]
  const labelRadii = isMobile ? [12, 24, 38] : [15, 28, 44, 62]

  const projectedNodes: ProjectedNode[] = visibleNodes.map((node) => {
    const pos = posMap.get(node.id)!
    const showLabel = revealAllNodeLabels || OVERVIEW_PRIMARY_NODE_IDS.has(node.id)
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
    let bestPt: Point2D = { x: pos.x, y: pos.y - 16 }
    let bestAnchor: 'start' | 'end' | 'middle' = 'middle'
    let bestBox: Box2D = { x0: 0, y0: 0, x1: 0, y1: 0 }
    let bestScore = Infinity

    for (const rad of labelRadii) {
      for (const deg of labelAnglesDeg) {
        const theta = (deg * Math.PI) / 180
        const lx = pos.x + Math.cos(theta) * rad
        const ly = pos.y + Math.sin(theta) * rad + 4
        const cosT = Math.cos(theta)
        const anchor: 'start' | 'end' | 'middle' =
          Math.abs(cosT) < 0.35 ? 'middle' : cosT > 0 ? 'start' : 'end'
        const x0 = anchor === 'middle' ? lx - textW / 2 : anchor === 'start' ? lx : lx - textW
        const box: Box2D = { x0, y0: ly - 12, x1: x0 + textW, y1: ly - 12 + textH }

        let score = rad * 1.4
        if (box.x0 < 8 || box.x1 > width - 8 || box.y0 < 10 || box.y1 > height - 28) {
          score += 20000
        }
        for (const occ of occupiedBoxes) {
          score += boxOverlapArea(box, occ) * 60
        }
        if (score < bestScore) {
          bestScore = score
          bestPt = { x: lx, y: ly }
          bestAnchor = anchor
          bestBox = box
        }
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
      labelX: Math.max(8, Math.min(width - 8, bestPt.x)),
      labelY: Math.max(16, Math.min(height - 26, bestPt.y)),
      anchor: bestAnchor,
    }
  })

  // Place ALL visible leg distance+duration pills collision-free (shortest urban legs claim nearby ring slots first)
  const sortedForPlacement = [...legGeom].sort((a, b) => a.len - b.len)
  const placedMap = new Map<string, { pillX: number; pillY: number }>()
  const searchRadii = isMobile
    ? [0, 20, 38, 56, 76, 98, 122]
    : [0, 24, 46, 70, 96, 124, 154, 186]
  const angleSteps = 16

  for (const g of sortedForPlacement) {
    const candidates: { x: number; y: number; baseCost: number }[] = []
    for (const t of [0.5, 0.36, 0.64]) {
      const p = evalBezier(g.from, g.ctrl, g.to, t)
      candidates.push({ x: p.x, y: p.y, baseCost: Math.abs(t - 0.5) * 20 })
    }
    for (const rad of searchRadii) {
      if (rad === 0) continue
      for (let aIdx = 0; aIdx < angleSteps; aIdx++) {
        const theta = (aIdx * 2 * Math.PI) / angleSteps
        candidates.push({
          x: g.mid.x + Math.cos(theta) * rad,
          y: g.mid.y + Math.sin(theta) * rad,
          baseCost: rad * 0.65,
        })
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

    for (const c of candidates) {
      const cx = Math.max(g.pillW / 2 + 6, Math.min(width - g.pillW / 2 - 6, c.x))
      const cy = Math.max(g.pillH / 2 + 6, Math.min(height - g.pillH / 2 - 28, c.y))
      const box: Box2D = {
        x0: cx - g.pillW / 2,
        y0: cy - g.pillH / 2,
        x1: cx + g.pillW / 2,
        y1: cy + g.pillH / 2,
      }

      let score = c.baseCost + Math.hypot(cx - g.mid.x, cy - g.mid.y) * 0.35
      if (
        c.x < g.pillW / 2 + 6 ||
        c.x > width - g.pillW / 2 - 6 ||
        c.y < g.pillH / 2 + 6 ||
        c.y > height - g.pillH / 2 - 28
      ) {
        score += 40000
      }
      for (const occ of occupiedBoxes) {
        score += boxOverlapArea(box, occ) * 140
      }

      if (score < bestScore) {
        bestScore = score
        bestPt = { x: cx, y: cy, baseCost: 0 }
        bestBox = box
      }
    }

    occupiedBoxes.push({
      x0: bestBox.x0 - 2.5,
      y0: bestBox.y0 - 2.5,
      x1: bestBox.x1 + 2.5,
      y1: bestBox.y1 + 2.5,
    })
    placedMap.set(g.leg.id, { pillX: bestPt.x, pillY: bestPt.y })
  }

  const projectedLegs: ProjectedLeg[] = legGeom.map((g) => {
    const placed = placedMap.get(g.leg.id)!
    return {
      leg: g.leg,
      from: g.from,
      to: g.to,
      ctrl: g.ctrl,
      mid: g.mid,
      angleDeg: g.angleDeg,
      pillW: g.pillW,
      pillH: g.pillH,
      pillX: placed.pillX,
      pillY: placed.pillY,
    }
  })

  return {
    nodes: projectedNodes,
    legs: projectedLegs,
    regions: projectedRegions,
    pxPerKm,
  }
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

function computeViewBoxRect(baseW: number, baseH: number, zoomPct: number, pan: Point2D) {
  const scale = Math.max(1, zoomPct / 100)
  const vw = baseW / scale
  const vh = baseH / scale
  const clamped = clampPan(pan, baseW, baseH, zoomPct)
  const vx = Math.max(0, Math.min(baseW - vw, (baseW - vw) / 2 + clamped.x))
  const vy = Math.max(0, Math.min(baseH - vh, (baseH - vh) / 2 + clamped.y))
  return { vx, vy, vw, vh, hudScale: vw / baseW }
}

function pickScaleBarKm(pxPerKm: number, zoomPct: number, isMobile: boolean): number {
  const effectivePxPerKm = pxPerKm * (zoomPct / 100)
  const maxPx = isMobile ? 84 : 132
  for (const km of [50, 20, 10, 5, 2, 1]) {
    if (km * effectivePxPerKm <= maxPx) return km
  }
  return 1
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
  const mapDay: MapDayFilter =
    activeDay === 'd1' || activeDay === 'd2' || activeDay === 'd3' || activeDay === 'd4'
      ? activeDay
      : 'all'

  const [zoomPct, setZoomPct] = useState<number>(100)
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 })
  const [activeLegId, setActiveLegId] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [keyboardFocusedNodeId, setKeyboardFocusedNodeId] = useState<string | null>(null)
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
    setActiveLegId(null)
    setSelectedNodeId(null)
    setPan({ x: 0, y: 0 })
  }, [mapDay])

  useEffect(() => {
    if (!highlightedNodeId) return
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
      projectNodesAndLegs(nodes, legs, mapDay, DESKTOP_W, DESKTOP_H, false, zoomPct),
    [nodes, legs, mapDay, zoomPct],
  )

  const mobileLayout = useMemo(
    () =>
      projectNodesAndLegs(nodes, legs, mapDay, MOBILE_W, MOBILE_H, true, zoomPct),
    [nodes, legs, mapDay, zoomPct],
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
      const next = cur + (e.deltaY < 0 ? 25 : -25)
      return Math.max(100, Math.min(400, next))
    })
  }

  const renderSvgCanvas = (
    layout: { nodes: ProjectedNode[]; legs: ProjectedLeg[]; regions: ProjectedRegion[]; pxPerKm: number },
    vbW: number,
    vbH: number,
    isMobile: boolean,
  ) => {
    const vb = computeViewBoxRect(vbW, vbH, zoomPct, pan)
    const scaleKm = pickScaleBarKm(layout.pxPerKm, zoomPct, isMobile)
    const barLenVw = scaleKm * layout.pxPerKm
    const barX0 = vb.vx + 14 * vb.hudScale
    const barY0 = vb.vy + vb.vh - 16 * vb.hudScale

    return (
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
          viewBox={`${vb.vx.toFixed(1)} ${vb.vy.toFixed(1)} ${vb.vw.toFixed(1)} ${vb.vh.toFixed(1)}`}
          role="img"
          aria-label={`路线地图 · 共 ${visibleLegs.length} 段 · 约 ${totalKm} km`}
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

          {/* Geo-anchored region divisions (rendered in BOTH 'all' and single-day views) */}
          {layout.regions.map((reg) => (
            <g key={reg.id} aria-hidden="true" className="pointer-events-none">
              <circle
                cx={reg.cx}
                cy={reg.cy}
                r={reg.r}
                fill="var(--pd-color-accent)"
                fillOpacity={0.04}
                stroke="var(--pd-color-border)"
                strokeWidth={0.9}
                strokeDasharray="4 4"
              />
              <text
                x={reg.labelX}
                y={reg.labelY}
                textAnchor="middle"
                fontSize={isMobile ? 9.5 : 11}
                fontWeight={600}
                fill="var(--pd-color-ink-muted)"
                fillOpacity={0.72}
                stroke="var(--pd-color-surface)"
                strokeWidth={3}
                paintOrder="stroke"
                letterSpacing="0.06em"
              >
                {reg.label}
              </text>
            </g>
          ))}

          {/* Curved directed route legs + wide hit targets */}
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
                  strokeWidth={isMobile ? 24 : 18}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveLegId(item.leg.id)}
                  onMouseLeave={() => setActiveLegId((cur) => (cur === item.leg.id ? null : cur))}
                  onClick={() => handleLegClick(item.leg.id)}
                />
                <path
                  d={d}
                  fill="none"
                  stroke={legColor}
                  strokeWidth={isActive ? 3.2 : isTransitLong ? 2.4 : 1.8}
                  strokeOpacity={
                    hasFocus ? (isActive ? 1 : 0.24) : isTransitLong ? 0.92 : 0.78
                  }
                  strokeDasharray={item.leg.mode.includes('索道') ? '5 3' : undefined}
                  className="pointer-events-none transition-opacity duration-150"
                />
                <polygon
                  points="-4,-3 4,0 -4,3"
                  fill={legColor}
                  fillOpacity={hasFocus ? (isActive ? 1 : 0.25) : 0.92}
                  transform={`translate(${item.mid.x.toFixed(1)}, ${item.mid.y.toFixed(1)}) rotate(${item.angleDeg.toFixed(1)})`}
                  className="pointer-events-none"
                />
              </g>
            )
          })}

          {/* Node markers (no browser rectangle focus box) */}
          {layout.nodes.map(({ node, pos, orderBadge, showLabel, labelX, labelY, anchor }) => {
            const isHighlightNode = node.kind === 'spot' || node.kind === 'flight'
            const hasLuggage = Boolean(node.luggagePointId)
            const isSelected = node.id === selectedNodeId
            const isKeyFocused = node.id === keyboardFocusedNodeId
            const isDimmed = showLuggageOnly && !hasLuggage && !isSelected
            const r = isMobile ? 7.5 : 9
            const nodeDay = mapDay !== 'all' ? mapDay : node.primaryDayId
            const nodeColor = DAY_COLOR[nodeDay]
            const luggageTag = node.luggagePointId ? LUGGAGE_SHORT_TAG[node.luggagePointId] : undefined

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}（${node.city}）`}
                className="cursor-pointer outline-none focus:outline-none focus-visible:outline-none transition-opacity duration-150"
                style={{ opacity: isDimmed ? 0.34 : 1 }}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) {
                    setKeyboardFocusedNodeId(node.id)
                  }
                }}
                onBlur={() => setKeyboardFocusedNodeId((cur) => (cur === node.id ? null : cur))}
                onClick={() => handleNodeClick(node)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleNodeClick(node)
                  }
                }}
              >
                <circle cx={pos.x} cy={pos.y} r={isMobile ? 19 : 16} fill="transparent" />

                {isKeyFocused && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 5.5}
                    fill="none"
                    stroke="var(--pd-color-accent)"
                    strokeWidth={2.2}
                    className="pointer-events-none"
                  />
                )}

                {(isSelected || (showLuggageOnly && hasLuggage)) && !isKeyFocused && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 4.5}
                    fill="none"
                    stroke={hasLuggage ? 'var(--pd-color-luggage)' : nodeColor}
                    strokeWidth={1.8}
                    strokeDasharray={isSelected ? undefined : '3 2'}
                    className="pointer-events-none"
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
                  fontSize={isMobile ? 8.5 : 9.5}
                  fontWeight={700}
                  fill={isHighlightNode ? 'var(--pd-color-accent-ink)' : 'var(--pd-color-ink)'}
                  className="pointer-events-none font-mono"
                >
                  {orderBadge}
                </text>

                {hasLuggage && (
                  <circle
                    cx={pos.x + r * 0.78}
                    cy={pos.y - r * 0.78}
                    r={isMobile ? 3.2 : 3.8}
                    fill="var(--pd-color-luggage)"
                    stroke="var(--pd-color-surface)"
                    strokeWidth={1.4}
                    className="pointer-events-none"
                  />
                )}

                {showLabel && (
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor={anchor}
                    fontSize={isMobile ? 10 : 12}
                    fontWeight={600}
                    fill="var(--pd-color-ink)"
                    stroke="var(--pd-color-surface)"
                    strokeWidth={3.8}
                    paintOrder="stroke"
                    className="pointer-events-none"
                  >
                    {node.label}
                  </text>
                )}

                {showLuggageOnly && hasLuggage && luggageTag && (() => {
                  const placeAbove = node.id === 'hanwei-museum'
                  const badgeY = placeAbove ? pos.y - r - 22 : pos.y + r + 5
                  return (
                    <g className="pointer-events-none">
                      <rect
                        x={pos.x - 27}
                        y={badgeY}
                        width={54}
                        height={16}
                        rx={8}
                        fill="var(--pd-color-luggage)"
                      />
                      <text
                        x={pos.x}
                        y={badgeY + 8}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={9}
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

          {/* ALL visible leg distance + duration pills rendered simultaneously with leader lines */}
          {[...layout.legs]
            .sort((a, b) => (a.leg.id === activeLegId ? 1 : b.leg.id === activeLegId ? -1 : 0))
            .map((item) => {
              const isActive = item.leg.id === activeLegId
              const legColor = DAY_COLOR[item.leg.dayId]
              const pillText = isMobile
                ? `${item.leg.distance.replace(/\s+/g, '')}·${item.leg.duration}`
                : `${item.leg.distance} · ${item.leg.duration}`
              const distFromMid = Math.hypot(item.pillX - item.mid.x, item.pillY - item.mid.y)
              return (
                <g
                  key={`pill-${item.leg.id}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveLegId(item.leg.id)}
                  onMouseLeave={() => setActiveLegId((cur) => (cur === item.leg.id ? null : cur))}
                  onClick={() => handleLegClick(item.leg.id)}
                >
                  {distFromMid > 18 && (
                    <line
                      x1={item.mid.x}
                      y1={item.mid.y}
                      x2={item.pillX}
                      y2={item.pillY}
                      stroke={legColor}
                      strokeWidth={0.95}
                      strokeOpacity={isActive ? 0.9 : 0.45}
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
                    strokeWidth={isActive ? 1.6 : 1.1}
                  />
                  <circle
                    cx={item.pillX - item.pillW / 2 + (isMobile ? 7.5 : 8.5)}
                    cy={item.pillY}
                    r={isMobile ? 2.5 : 3}
                    fill={isActive ? 'var(--pd-color-accent-ink)' : legColor}
                    className="pointer-events-none"
                  />
                  <text
                    x={item.pillX + 3.5}
                    y={item.pillY + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={isMobile ? 9.5 : 10.5}
                    fontWeight={600}
                    fill={isActive ? 'var(--pd-color-accent-ink)' : 'var(--pd-color-ink)'}
                    className="font-mono tabular-nums"
                  >
                    {pillText}
                  </text>
                </g>
              )
            })}

          {/* True-scale cartographic scale bar */}
          <g aria-hidden="true" className="pointer-events-none">
            <rect
              x={barX0 - 6 * vb.hudScale}
              y={barY0 - 18 * vb.hudScale}
              width={barLenVw + 12 * vb.hudScale}
              height={26 * vb.hudScale}
              rx={5 * vb.hudScale}
              fill="var(--pd-color-surface-raised)"
              fillOpacity={0.86}
            />
            <line
              x1={barX0}
              y1={barY0}
              x2={barX0 + barLenVw}
              y2={barY0}
              stroke="var(--pd-color-ink)"
              strokeWidth={1.6 * vb.hudScale}
            />
            <line
              x1={barX0}
              y1={barY0 - 4 * vb.hudScale}
              x2={barX0}
              y2={barY0 + 1 * vb.hudScale}
              stroke="var(--pd-color-ink)"
              strokeWidth={1.6 * vb.hudScale}
            />
            <line
              x1={barX0 + barLenVw}
              y1={barY0 - 4 * vb.hudScale}
              x2={barX0 + barLenVw}
              y2={barY0 + 1 * vb.hudScale}
              stroke="var(--pd-color-ink)"
              strokeWidth={1.6 * vb.hudScale}
            />
            <text
              x={barX0 + barLenVw / 2}
              y={barY0 - 6 * vb.hudScale}
              textAnchor="middle"
              fontSize={10 * vb.hudScale}
              fontWeight={600}
              fill="var(--pd-color-ink)"
              className="font-mono tabular-nums"
            >
              比例尺 {scaleKm} km
            </text>
          </g>
        </svg>
      </div>
    )
  }

  return (
    <section
      id="map-section"
      aria-labelledby="map-heading"
      className="scroll-mt-36 space-y-3 sm:scroll-mt-24"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--pd-color-border)] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={Route01Icon}
              className="size-4 shrink-0 text-[var(--pd-color-accent)]"
              aria-hidden="true"
            />
            <h2 id="map-heading" className="text-base font-semibold text-[var(--pd-color-ink)]">
              路线地图与分段里程
            </h2>
            <span className="font-mono text-xs text-[var(--pd-color-ink-muted)] tabular-nums">
              {visibleLegs.length} 段 · 约 {totalKm} km
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--pd-color-ink-muted)]">
            {DAY_LEGEND.map((item) => {
              const isDimmed = mapDay !== 'all' && mapDay !== item.id
              return (
                <span
                  key={item.id}
                  className={`inline-flex items-center gap-1.5 ${isDimmed ? 'opacity-40' : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: DAY_COLOR[item.id] }}
                  />
                  <span>{item.label}</span>
                </span>
              )
            })}
          </div>
        </div>

        {/* Single clean toolbar row: Luggage layer toggle + RangeSlider & GlassButtonGroup Zoom */}
        <div className="flex flex-wrap items-center gap-2.5">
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
            寄存点图层
          </GlassButton>

          <div className="w-32 sm:w-40">
            <RangeSlider
              label=""
              showValue={false}
              min={100}
              max={400}
              step={25}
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
              onClick={() => setZoomPct((cur) => Math.max(100, cur - 25))}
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
              disabled={zoomPct >= 400}
              onClick={() => setZoomPct((cur) => Math.min(400, cur + 25))}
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
              重置
            </GlassButton>
          )}
        </div>
      </div>

      {/* Plain surface map canvas + active-only compact inspector bar */}
      <div className="overflow-hidden rounded-[var(--pd-radius-md)] border border-[var(--pd-color-border)] bg-[var(--pd-color-surface)]">
        <div className="hidden md:block">
          {renderSvgCanvas(desktopLayout, DESKTOP_W, DESKTOP_H, false)}
        </div>
        <div className="md:hidden">
          {renderSvgCanvas(mobileLayout, MOBILE_W, MOBILE_H, true)}
        </div>

        {(activeLeg || selectedNode) && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] px-4 py-2.5 text-xs">
            <div className="min-w-0 flex-1 tabular-nums text-[var(--pd-color-ink)]">
              {activeLeg ? (
                <span>
                  <span className="font-mono font-semibold text-[var(--pd-color-accent)]">
                    {activeLeg.dayId.toUpperCase()}
                  </span>{' '}
                  · {activeLeg.fromLabel} → {activeLeg.toLabel}（{activeLeg.mode} · {activeLeg.distance} ·{' '}
                  {activeLeg.duration}）
                </span>
              ) : selectedNode ? (
                <span>
                  <span className="font-semibold">{selectedNode.label}</span>
                  <span className="text-[var(--pd-color-ink-muted)]">
                    {' '}
                    · {selectedNode.city}
                    {selectedNodeLuggage ? ` · ${selectedNodeLuggage.badge}` : ''}
                  </span>
                </span>
              ) : null}
            </div>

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
          </div>
        )}
      </div>
    </section>
  )
}
