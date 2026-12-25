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
import { Badge, Button, Card, CardFooter, CardHeader } from '@/components/ui'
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

interface ProjectedZone {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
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
  isDefaultPill: boolean
  anchorPt: Point2D
}

interface ProjectedNode {
  node: MapNode
  pos: Point2D
  orderBadge: string
  r: number
  showLabel: boolean
  labelX: number
  labelY: number
  anchor: 'start' | 'end' | 'middle'
  labelBox: Box2D
  labelLeaderFrom?: Point2D
  labelLeaderTo?: Point2D
}

interface ProjectedLayout {
  nodes: ProjectedNode[]
  legs: ProjectedLeg[]
  zones: ProjectedZone[]
  pxPerKm: number
  isSchematic: boolean
}

const DESKTOP_W = 1080
const DESKTOP_H = 600
const MOBILE_W = 360
const MOBILE_H = 440

const KM_PER_DEG_LAT = 111.32
const COS_MID_LAT = Math.cos((34.3 * Math.PI) / 180)
const KM_PER_DEG_LNG = KM_PER_DEG_LAT * COS_MID_LAT

// Flying Papers riso-ink stroke encoding per day
const DAY_STROKE: Record<DayId, { color: string; dash?: string }> = {
  d1: { color: 'var(--pd-color-ink)' },
  d2: { color: 'var(--pd-color-stage-deep)', dash: '8 4' },
  d3: { color: 'var(--pd-color-magenta)', dash: '10 4 2 4' },
  d4: { color: 'var(--pd-color-danger)', dash: '4 3' },
}

const DAY_FILTERS: { id: MapDayFilter; label: string; dayId?: DayId }[] = [
  { id: 'all', label: '全部' },
  { id: 'd1', label: 'D1 洛阳', dayId: 'd1' },
  { id: 'd2', label: 'D2 老君山', dayId: 'd2' },
  { id: 'd3', label: 'D3 白马寺·汉魏·豫博', dayId: 'd3' },
  { id: 'd4', label: 'D4 少林寺', dayId: 'd4' },
]

const OVERVIEW_PRIMARY_NODE_IDS = new Set([
  'longmen',
  'laojun-summit',
  'baimasi',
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
    if (ch === ' ' || ch === '·') {
      width += fontSize * 0.48
    } else if (ch.charCodeAt(0) > 127) {
      width += fontSize * 1.06
    } else {
      width += fontSize * 0.68
    }
  }
  // Account for .fp-mono letter-spacing: 0.05em
  return width + Math.max(0, text.length - 1) * fontSize * 0.05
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

function buildMonotonicAxisMap(values: number[]): (v: number) => number {
  const sorted = [...values].sort((a, b) => a - b)
  const unique: number[] = []
  for (const v of sorted) {
    if (unique.length === 0 || Math.abs(v - unique[unique.length - 1]) > 1e-6) {
      unique.push(v)
    }
  }
  const mapped: number[] = [0]
  for (let i = 1; i < unique.length; i++) {
    const gap = unique[i] - unique[i - 1]
    const compressed = gap > 0.25 ? Math.max(Math.pow(gap, 0.52), 0.9) : gap * 2.5
    mapped.push(mapped[i - 1] + compressed)
  }
  const lookup = new Map<number, number>()
  unique.forEach((u, i) => lookup.set(u, mapped[i]))
  return (v: number) => {
    const exact = lookup.get(v)
    if (exact !== undefined) return exact
    for (let i = 1; i < unique.length; i++) {
      if (v <= unique[i]) {
        const span = unique[i] - unique[i - 1]
        const t = span > 0 ? (v - unique[i - 1]) / span : 0
        return mapped[i - 1] + t * (mapped[i] - mapped[i - 1])
      }
    }
    return mapped[mapped.length - 1] ?? 0
  }
}

function nodeRadius(kind: MapNode['kind'], isMobile: boolean): number {
  if (kind === 'spot' || kind === 'flight') return isMobile ? 8 : 10
  if (kind === 'hotel' || kind === 'transit') return isMobile ? 7.5 : 9.5
  return isMobile ? 7 : 8.5
}

function nodePriority(kind: MapNode['kind']): number {
  if (kind === 'flight' || kind === 'spot') return 0
  if (kind === 'hotel' || kind === 'transit') return 1
  return 2
}

function zoneDisplayLabel(city: string, cityNodes: MapNode[]): string {
  if (city === '栾川') return '栾川 · 老君山'
  if (city === '登封') return '登封 · 嵩山'
  if (city === '郑州') {
    return cityNodes.some((n) => n.id === 'cgo-airport') ? '郑州 · 空港' : '郑州'
  }
  return city
}

function closestPointOnBox(pt: Point2D, box: Box2D): Point2D {
  return {
    x: Math.max(box.x0, Math.min(box.x1, pt.x)),
    y: Math.max(box.y0, Math.min(box.y1, pt.y)),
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
  focusNodeIds: Set<string>,
): ProjectedLayout {
  const visibleLegs =
    dayFilter === 'all' ? allLegs : allLegs.filter((l) => l.dayId === dayFilter)

  const usedIds = new Set<string>()
  for (const leg of visibleLegs) {
    usedIds.add(leg.fromNodeId)
    usedIds.add(leg.toNodeId)
  }
  const visibleNodes = allNodes.filter((n) => usedIds.has(n.id))
  if (visibleNodes.length === 0) {
    return { nodes: [], legs: [], zones: [], pxPerKm: 1, isSchematic: false }
  }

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
  const isSchematic = Math.max(spanKmX, spanKmY) > 35

  const rawKm = new Map<string, Point2D>()
  for (const n of visibleNodes) {
    rawKm.set(n.id, {
      x: (n.lng - minLng) * KM_PER_DEG_LNG,
      y: (maxLat - n.lat) * KM_PER_DEG_LAT,
    })
  }

  const padX = isMobile ? 42 : 96
  const padTop = isMobile ? 44 : 68
  const padBottom = isMobile ? 46 : 62
  const usableW = Math.max(width - padX * 2, 120)
  const usableH = Math.max(height - padTop - padBottom, 120)

  const truePosMap = new Map<string, Point2D>()
  const posMap = new Map<string, Point2D>()
  let pxPerKm = 1

  if (!isSchematic) {
    pxPerKm = Math.min(usableW / spanKmX, usableH / spanKmY)
    const drawnW = spanKmX * pxPerKm
    const drawnH = spanKmY * pxPerKm
    const offX = padX + (usableW - drawnW) / 2
    const offY = padTop + (usableH - drawnH) / 2
    for (const n of visibleNodes) {
      const km = rawKm.get(n.id)!
      const p = { x: offX + km.x * pxPerKm, y: offY + km.y * pxPerKm }
      truePosMap.set(n.id, { ...p })
      posMap.set(n.id, { ...p })
    }
  } else {
    const mapX = buildMonotonicAxisMap([...rawKm.values()].map((p) => p.x))
    const mapY = buildMonotonicAxisMap([...rawKm.values()].map((p) => p.y))
    const mappedPts = visibleNodes.map((n) => {
      const km = rawKm.get(n.id)!
      return { id: n.id, mx: mapX(km.x), my: mapY(km.y) }
    })
    const maxMx = Math.max(...mappedPts.map((p) => p.mx), 1)
    const maxMy = Math.max(...mappedPts.map((p) => p.my), 1)
    // Scale axes smoothly to occupy the landscape canvas while preserving relative order
    const sx = usableW / maxMx
    const sy = usableH / maxMy
    const scaleX = isMobile ? Math.min(sx, sy * 1.15) : Math.min(sx, sy * 1.45)
    const scaleY = isMobile ? Math.min(sy, sx * 1.35) : Math.min(sy, sx * 1.15)
    const drawnW = maxMx * scaleX
    const drawnH = maxMy * scaleY
    const offX = padX + (usableW - drawnW) / 2
    const offY = padTop + (usableH - drawnH) / 2
    pxPerKm = Math.min(usableW / spanKmX, usableH / spanKmY)

    for (const pt of mappedPts) {
      const p = { x: offX + pt.mx * scaleX, y: offY + pt.my * scaleY }
      truePosMap.set(pt.id, { ...p })
      posMap.set(pt.id, { ...p })
    }
  }

  // Pairwise repulsion to separate dense intra-city clusters cleanly
  const minDotDist = isMobile ? 32 : 48
  const maxDrift = isMobile ? 22 : 36
  const safeX0 = padX * 0.65
  const safeX1 = width - padX * 0.65
  const safeY0 = padTop * 0.72
  const safeY1 = height - padBottom * 0.72
  const nodeIds = visibleNodes.map((n) => n.id)

  for (let iter = 0; iter < 60; iter++) {
    for (let i = 0; i < nodeIds.length; i++) {
      for (let j = i + 1; j < nodeIds.length; j++) {
        const a = posMap.get(nodeIds[i])!
        const b = posMap.get(nodeIds[j])!
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist = Math.hypot(dx, dy)
        const ux = dist > 0.05 ? dx / dist : Math.cos(i * 1.9 + j)
        const uy = dist > 0.05 ? dy / dist : Math.sin(i * 1.9 + j)
        if (dist < minDotDist) {
          const push = (minDotDist - dist) * 0.42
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
      p.x = Math.max(safeX0, Math.min(safeX1, p.x))
      p.y = Math.max(safeY0, Math.min(safeY1, p.y))
    }
  }

  // Dynamic macro-zone pads grouped by city
  const cityBuckets = new Map<string, MapNode[]>()
  for (const n of visibleNodes) {
    const bucket = cityBuckets.get(n.city) ?? []
    bucket.push(n)
    cityBuckets.set(n.city, bucket)
  }

  const zones: ProjectedZone[] = []
  if (cityBuckets.size >= 2) {
    const zPad = isMobile ? 22 : 34
    for (const [city, cityNodes] of cityBuckets.entries()) {
      let x0 = Infinity
      let y0 = Infinity
      let x1 = -Infinity
      let y1 = -Infinity
      for (const n of cityNodes) {
        const p = posMap.get(n.id)!
        if (p.x < x0) x0 = p.x
        if (p.y < y0) y0 = p.y
        if (p.x > x1) x1 = p.x
        if (p.y > y1) y1 = p.y
      }
      const bx0 = Math.max(10, x0 - zPad)
      const by0 = Math.max(24, y0 - zPad)
      const bx1 = Math.min(width - 10, x1 + zPad)
      const by1 = Math.min(height - 34, y1 + zPad)
      const label = zoneDisplayLabel(city, cityNodes)
      zones.push({
        id: `zone-${city}`,
        label,
        x: bx0,
        y: by0,
        w: Math.max(bx1 - bx0, 44),
        h: Math.max(by1 - by0, 44),
        labelX: bx0 + 10,
        labelY: by0 - 7,
      })
    }
  }

  const orderMap = new Map<string, number>()
  let seq = 1
  for (const leg of visibleLegs) {
    if (!orderMap.has(leg.fromNodeId)) orderMap.set(leg.fromNodeId, seq++)
    if (!orderMap.has(leg.toNodeId)) orderMap.set(leg.toNodeId, seq++)
  }

  const occupiedBoxes: Box2D[] = visibleNodes.map((n) => {
    const p = posMap.get(n.id)!
    const r = nodeRadius(n.kind, isMobile)
    return {
      x0: p.x - r - 4,
      y0: p.y - r - 4,
      x1: p.x + r + 4,
      y1: p.y + r + 4,
    }
  })

  for (const z of zones) {
    const zFont = isMobile ? 10 : 11
    const zw = approxTextWidth(z.label, zFont) + 8
    occupiedBoxes.push({
      x0: z.labelX - 2,
      y0: z.labelY - 12,
      x1: z.labelX + zw,
      y1: z.labelY + 3,
    })
  }

  // Pre-compute route leg curves so labels avoid cutting across route strokes
  const legGeom = visibleLegs.map((leg) => {
    const from = posMap.get(leg.fromNodeId)!
    const to = posMap.get(leg.toNodeId)!
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const bend = (leg.curveBend ?? 0.14) * Math.min(len * 0.42, isMobile ? 26 : 52)
    const ctrl = {
      x: (from.x + to.x) / 2 + nx * bend,
      y: (from.y + to.y) / 2 + ny * bend,
    }
    const mid = evalBezier(from, ctrl, to, 0.5)
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI
    const pillFontSize = isMobile ? 9 : 10.5
    const pillText = isMobile
      ? `${leg.distance.replace(/\s+/g, '')}·${leg.duration}`
      : `${leg.distance} · ${leg.duration}`
    const pillW = Math.ceil(approxTextWidth(pillText, pillFontSize) + (isMobile ? 22 : 28))
    const pillH = isMobile ? 18 : 22
    const isDefaultPill = dayFilter !== 'all' || zoomPct >= 175 || leg.distanceKm >= 30

    return { leg, from, to, ctrl, mid, nx, ny, len, angleDeg, pillW, pillH, isDefaultPill }
  })

  const legSamplePoints: Point2D[] = []
  for (const g of legGeom) {
    for (const t of [0.2, 0.35, 0.5, 0.65, 0.8]) {
      legSamplePoints.push(evalBezier(g.from, g.ctrl, g.to, t))
    }
  }

  // Node labels: all visible on desktop, core landmarks + focused on mobile overview
  const revealAllNodeLabels = !isMobile || dayFilter !== 'all' || zoomPct >= 145
  const labelAnglesDeg = [0, 180, -90, 90, -28, 28, 152, -152, -55, 55, 125, -125]
  const labelRadii = isMobile ? [13, 22, 32] : [16, 26, 38, 52]

  const orderedForLabels = [...visibleNodes].sort((a, b) => nodePriority(a.kind) - nodePriority(b.kind))
  const placedLabels = new Map<string, ProjectedNode>()

  for (const node of orderedForLabels) {
    const pos = posMap.get(node.id)!
    const r = nodeRadius(node.kind, isMobile)
    const showLabel =
      revealAllNodeLabels ||
      OVERVIEW_PRIMARY_NODE_IDS.has(node.id) ||
      focusNodeIds.has(node.id)

    if (!showLabel) {
      placedLabels.set(node.id, {
        node,
        pos,
        r,
        orderBadge: String(orderMap.get(node.id) ?? ''),
        showLabel: false,
        labelX: pos.x,
        labelY: pos.y,
        anchor: 'middle',
        labelBox: { x0: pos.x, y0: pos.y, x1: pos.x, y1: pos.y },
      })
      continue
    }

    const fontSize =
      node.kind === 'spot' || node.kind === 'flight'
        ? isMobile
          ? 10
          : 12
        : node.kind === 'food'
          ? isMobile
            ? 9.5
            : 11
          : isMobile
            ? 10
            : 11.5
    const textW = approxTextWidth(node.label, fontSize) + 4
    const textH = fontSize + 5

    let bestPt: Point2D = { x: pos.x, y: pos.y - r - 8 }
    let bestAnchor: 'start' | 'end' | 'middle' = 'middle'
    let bestBox: Box2D = { x0: 0, y0: 0, x1: 0, y1: 0 }
    let bestRad = labelRadii[0]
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
        const box: Box2D = { x0, y0: ly - fontSize, x1: x0 + textW, y1: ly - fontSize + textH }

        const isCardinal = deg === 0 || deg === 180 || deg === -90 || deg === 90
        let score = rad * 1.55 + (isCardinal ? 0 : 7)

        if (box.x0 < 8 || box.x1 > width - 8 || box.y0 < 10 || box.y1 > height - 34) {
          score += 35000
        }
        for (const occ of occupiedBoxes) {
          score += boxOverlapArea(box, occ) * 200
        }
        // Soft penalty for labels sitting on top of route strokes
        for (const lp of legSamplePoints) {
          if (lp.x >= box.x0 - 2 && lp.x <= box.x1 + 2 && lp.y >= box.y0 - 2 && lp.y <= box.y1 + 2) {
            score += 65
          }
        }
        if (score < bestScore) {
          bestScore = score
          bestPt = { x: lx, y: ly }
          bestAnchor = anchor
          bestBox = box
          bestRad = rad
        }
      }
    }

    occupiedBoxes.push({
      x0: bestBox.x0 - 2.5,
      y0: bestBox.y0 - 2,
      x1: bestBox.x1 + 2.5,
      y1: bestBox.y1 + 2,
    })

    let labelLeaderFrom: Point2D | undefined
    let labelLeaderTo: Point2D | undefined
    if (bestRad > 24) {
      const target = closestPointOnBox(pos, bestBox)
      const dx = target.x - pos.x
      const dy = target.y - pos.y
      const dist = Math.hypot(dx, dy)
      if (dist > r + 4) {
        labelLeaderFrom = {
          x: pos.x + (dx / dist) * (r + 1.5),
          y: pos.y + (dy / dist) * (r + 1.5),
        }
        labelLeaderTo = target
      }
    }

    placedLabels.set(node.id, {
      node,
      pos,
      r,
      orderBadge: String(orderMap.get(node.id) ?? ''),
      showLabel: true,
      labelX: Math.max(8, Math.min(width - 8, bestPt.x)),
      labelY: Math.max(16, Math.min(height - 32, bestPt.y)),
      anchor: bestAnchor,
      labelBox: bestBox,
      labelLeaderFrom,
      labelLeaderTo,
    })
  }

  const projectedNodes = visibleNodes.map((n) => placedLabels.get(n.id)!)

  // Place default-visible pills first (avoiding nodes, zone titles, node labels), then hidden pills
  const placePill = (
    g: (typeof legGeom)[number],
    obstacles: Box2D[],
  ): { pillX: number; pillY: number; box: Box2D; anchorPt: Point2D } => {
    const candidates: { x: number; y: number; anchor: Point2D; baseCost: number }[] = []
    for (const t of [0.5, 0.42, 0.58, 0.34, 0.66]) {
      const p = evalBezier(g.from, g.ctrl, g.to, t)
      const baseCost = Math.abs(t - 0.5) * 28
      candidates.push({ x: p.x, y: p.y, anchor: p, baseCost })
      for (const off of isMobile ? [14, -14, 24, -24] : [16, -16, 28, -28]) {
        candidates.push({
          x: p.x + g.nx * off,
          y: p.y + g.ny * off,
          anchor: p,
          baseCost: baseCost + Math.abs(off) * 0.75,
        })
      }
    }
    const ringRadii = isMobile ? [34, 52, 72] : [42, 64, 88, 114]
    for (const rad of ringRadii) {
      for (let aIdx = 0; aIdx < 12; aIdx++) {
        const theta = (aIdx * 2 * Math.PI) / 12
        candidates.push({
          x: g.mid.x + Math.cos(theta) * rad,
          y: g.mid.y + Math.sin(theta) * rad,
          anchor: g.mid,
          baseCost: rad * 0.85,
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
      const cx = Math.max(g.pillW / 2 + 8, Math.min(width - g.pillW / 2 - 8, c.x))
      const cy = Math.max(g.pillH / 2 + 8, Math.min(height - g.pillH / 2 - 34, c.y))
      const box: Box2D = {
        x0: cx - g.pillW / 2,
        y0: cy - g.pillH / 2,
        x1: cx + g.pillW / 2,
        y1: cy + g.pillH / 2,
      }

      let score = c.baseCost + Math.hypot(cx - g.mid.x, cy - g.mid.y) * 0.35
      if (
        c.x < g.pillW / 2 + 8 ||
        c.x > width - g.pillW / 2 - 8 ||
        c.y < g.pillH / 2 + 8 ||
        c.y > height - g.pillH / 2 - 34
      ) {
        score += 45000
      }
      for (const occ of obstacles) {
        score += boxOverlapArea(box, occ) * 200
      }

      if (score < bestScore) {
        bestScore = score
        bestPt = { x: cx, y: cy, anchor: c.anchor, baseCost: 0 }
        bestBox = box
      }
    }

    return { pillX: bestPt.x, pillY: bestPt.y, box: bestBox, anchorPt: bestPt.anchor }
  }

  const placedPills = new Map<string, { pillX: number; pillY: number; anchorPt: Point2D }>()
  const defaultLegs = legGeom.filter((g) => g.isDefaultPill).sort((a, b) => a.len - b.len)
  const hiddenLegs = legGeom.filter((g) => !g.isDefaultPill).sort((a, b) => a.len - b.len)

  for (const g of defaultLegs) {
    const res = placePill(g, occupiedBoxes)
    occupiedBoxes.push({
      x0: res.box.x0 - 3,
      y0: res.box.y0 - 3,
      x1: res.box.x1 + 3,
      y1: res.box.y1 + 3,
    })
    placedPills.set(g.leg.id, { pillX: res.pillX, pillY: res.pillY, anchorPt: res.anchorPt })
  }

  for (const g of hiddenLegs) {
    const res = placePill(g, occupiedBoxes)
    placedPills.set(g.leg.id, { pillX: res.pillX, pillY: res.pillY, anchorPt: res.anchorPt })
  }

  const projectedLegs: ProjectedLeg[] = legGeom.map((g) => {
    const placed = placedPills.get(g.leg.id)!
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
      isDefaultPill: g.isDefaultPill,
      anchorPt: placed.anchorPt,
    }
  })

  return {
    nodes: projectedNodes,
    legs: projectedLegs,
    zones,
    pxPerKm,
    isSchematic,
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

function normalizeDayFilter(activeDay: string): MapDayFilter {
  return activeDay === 'd1' || activeDay === 'd2' || activeDay === 'd3' || activeDay === 'd4'
    ? activeDay
    : 'all'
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
  const [localMapDay, setLocalMapDay] = useState<MapDayFilter>(() => normalizeDayFilter(activeDay))
  const [zoomPct, setZoomPct] = useState<number>(100)
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 })
  const [activeLegId, setActiveLegId] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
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
    setLocalMapDay(normalizeDayFilter(activeDay))
  }, [activeDay])

  useEffect(() => {
    setActiveLegId(null)
    setSelectedNodeId(null)
    setHoveredNodeId(null)
    setPan({ x: 0, y: 0 })
  }, [localMapDay])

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

  const focusNodeId = hoveredNodeId ?? selectedNodeId
  const focusNodeIds = useMemo(() => {
    const set = new Set<string>()
    if (selectedNodeId) set.add(selectedNodeId)
    if (hoveredNodeId) set.add(hoveredNodeId)
    return set
  }, [selectedNodeId, hoveredNodeId])

  const visibleLegs = useMemo(
    () => (localMapDay === 'all' ? legs : legs.filter((l) => l.dayId === localMapDay)),
    [legs, localMapDay],
  )

  const totalKm = useMemo(
    () => Math.round(visibleLegs.reduce((sum, l) => sum + l.distanceKm, 0)),
    [visibleLegs],
  )

  const desktopLayout = useMemo(
    () => projectNodesAndLegs(nodes, legs, localMapDay, DESKTOP_W, DESKTOP_H, false, zoomPct, focusNodeIds),
    [nodes, legs, localMapDay, zoomPct, focusNodeIds],
  )

  const mobileLayout = useMemo(
    () => projectNodesAndLegs(nodes, legs, localMapDay, MOBILE_W, MOBILE_H, true, zoomPct, focusNodeIds),
    [nodes, legs, localMapDay, zoomPct, focusNodeIds],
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
    const unitPerPxX = d.baseW / scale / Math.max(rect.width, 1)
    const unitPerPxY = d.baseH / scale / Math.max(rect.height, 1)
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
    layout: ProjectedLayout,
    vbW: number,
    vbH: number,
    isMobile: boolean,
  ) => {
    const vb = computeViewBoxRect(vbW, vbH, zoomPct, pan)
    const scaleKm = pickScaleBarKm(layout.pxPerKm, zoomPct, isMobile)
    const barLenVw = scaleKm * layout.pxPerKm
    const barX0 = vb.vx + 14 * vb.hudScale
    const barY0 = vb.vy + vb.vh - 15 * vb.hudScale
    const stampText = isMobile
      ? '方位示意 · 点单日看城内分段'
      : '方位示意 · 实际里程（点单日看城内分段）'
    const stampW = Math.ceil(approxTextWidth(stampText, 10) + 18) * vb.hudScale
    const hasFocus = activeLegId !== null || focusNodeId !== null || showLuggageOnly

    const visiblePills = layout.legs
      .filter((item) => {
        if (item.isDefaultPill) return true
        if (item.leg.id === activeLegId) return true
        if (
          focusNodeId !== null &&
          (item.leg.fromNodeId === focusNodeId || item.leg.toNodeId === focusNodeId)
        ) {
          return true
        }
        return false
      })
      .sort((a, b) => (a.leg.id === activeLegId ? 1 : b.leg.id === activeLegId ? -1 : 0))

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
          {/* Dynamic macro-zone pads */}
          {layout.zones.map((zone) => (
            <g key={zone.id} aria-hidden="true" className="pointer-events-none">
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.w}
                height={zone.h}
                rx={18}
                ry={18}
                fill="var(--pd-color-surface-recessed)"
                fillOpacity={0.75}
                stroke="var(--pd-color-stage-deep)"
                strokeOpacity={0.35}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <text
                x={zone.labelX}
                y={zone.labelY}
                textAnchor="start"
                fontSize={isMobile ? 10 : 11}
                fontWeight={700}
                fill="var(--pd-color-ink)"
                stroke="var(--pd-color-surface)"
                strokeWidth={3.5}
                paintOrder="stroke"
                className="fp-mono"
              >
                {zone.label}
              </text>
            </g>
          ))}

          {/* Curved directed route legs */}
          {layout.legs.map((item) => {
            const isConnectedToFocus =
              focusNodeId !== null &&
              (item.leg.fromNodeId === focusNodeId || item.leg.toNodeId === focusNodeId)
            const isActive = item.leg.id === activeLegId || isConnectedToFocus
            const isTransitLong = item.leg.distanceKm >= 30
            const style = DAY_STROKE[item.leg.dayId]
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
                  stroke={style.color}
                  strokeWidth={isActive ? 3 : isTransitLong ? 2.2 : 1.5}
                  strokeOpacity={hasFocus ? (isActive ? 1 : 0.18) : isTransitLong ? 0.92 : 0.78}
                  strokeDasharray={item.leg.mode.includes('索道') ? '3 3' : style.dash}
                  className="pointer-events-none transition-opacity duration-150"
                />
                <polygon
                  points="-4,-3 4,0 -4,3"
                  fill={style.color}
                  fillOpacity={hasFocus ? (isActive ? 1 : 0.2) : 0.95}
                  transform={`translate(${item.mid.x.toFixed(1)}, ${item.mid.y.toFixed(1)}) rotate(${item.angleDeg.toFixed(1)})`}
                  className="pointer-events-none"
                />
              </g>
            )
          })}

          {/* Subtle leader ticks for offset node labels */}
          {layout.nodes.map(({ node, labelLeaderFrom, labelLeaderTo }) => {
            if (!labelLeaderFrom || !labelLeaderTo) return null
            return (
              <line
                key={`ll-${node.id}`}
                x1={labelLeaderFrom.x}
                y1={labelLeaderFrom.y}
                x2={labelLeaderTo.x}
                y2={labelLeaderTo.y}
                stroke="var(--pd-color-ink-secondary)"
                strokeWidth={0.9}
                strokeOpacity={0.35}
                className="pointer-events-none"
              />
            )
          })}

          {/* Node markers */}
          {layout.nodes.map(({ node, pos, orderBadge, r, showLabel, labelX, labelY, anchor }) => {
            const isPrimarySpot = node.kind === 'spot' || node.kind === 'flight'
            const isFood = node.kind === 'food'
            const hasLuggage = Boolean(node.luggagePointId)
            const isSelected = node.id === selectedNodeId
            const isHovered = node.id === hoveredNodeId
            const isKeyFocused = node.id === keyboardFocusedNodeId
            const isDimmed = showLuggageOnly && !hasLuggage && !isSelected
            const luggageTag = node.luggagePointId ? LUGGAGE_SHORT_TAG[node.luggagePointId] : undefined
            const labelFontSize = isPrimarySpot
              ? isMobile
                ? 10
                : 12
              : isFood
                ? isMobile
                  ? 9.5
                  : 11
                : isMobile
                  ? 10
                  : 11.5

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}（${node.city}）`}
                className="cursor-pointer transition-opacity duration-150"
                style={{ opacity: isDimmed ? 0.28 : 1 }}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId((cur) => (cur === node.id ? null : cur))}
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
                <circle cx={pos.x} cy={pos.y} r={isMobile ? 22 : 17} fill="transparent" />

                {isKeyFocused && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 5.5}
                    fill="none"
                    stroke="var(--pd-color-ink-pure)"
                    strokeWidth={2.4}
                    className="pointer-events-none"
                  />
                )}

                {(isSelected || isHovered || (showLuggageOnly && hasLuggage)) && !isKeyFocused && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 4.5}
                    fill="none"
                    stroke="var(--pd-color-ink-pure)"
                    strokeWidth={1.8}
                    strokeDasharray={isSelected || isHovered ? undefined : '3 2'}
                    className="pointer-events-none"
                  />
                )}

                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill={isPrimarySpot ? 'var(--pd-color-accent)' : 'var(--pd-color-surface)'}
                  stroke={isFood ? 'var(--pd-color-ink)' : 'var(--pd-color-ink-pure)'}
                  strokeWidth={isFood ? 1.6 : 2}
                />
                <text
                  x={pos.x}
                  y={pos.y + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isMobile ? 8.5 : 9.5}
                  fontWeight={700}
                  fill="var(--pd-color-ink-pure)"
                  className="pointer-events-none fp-mono"
                >
                  {orderBadge}
                </text>

                {hasLuggage && (
                  <circle
                    cx={pos.x + r * 0.78}
                    cy={pos.y - r * 0.78}
                    r={isMobile ? 3.5 : 4}
                    fill="var(--pd-color-matcha)"
                    stroke="var(--pd-color-ink-pure)"
                    strokeWidth={1.6}
                    className="pointer-events-none"
                  />
                )}

                {showLabel && (
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor={anchor}
                    fontSize={labelFontSize}
                    fontWeight={isPrimarySpot ? 700 : isFood ? 500 : 600}
                    fill={
                      isPrimarySpot
                        ? 'var(--pd-color-ink-pure)'
                        : isFood
                          ? 'var(--pd-color-ink-secondary)'
                          : 'var(--pd-color-ink)'
                    }
                    stroke="var(--pd-color-surface)"
                    strokeWidth={3.8}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    className="pointer-events-none"
                  >
                    {node.label}
                  </text>
                )}

                {showLuggageOnly &&
                  hasLuggage &&
                  luggageTag &&
                  (() => {
                    const placeAbove = node.id === 'hanwei-museum'
                    const badgeY = placeAbove ? pos.y - r - 22 : pos.y + r + 5
                    return (
                      <g className="pointer-events-none">
                        <rect
                          x={pos.x - 30}
                          y={badgeY}
                          width={60}
                          height={17}
                          rx={8.5}
                          ry={8.5}
                          fill="var(--pd-color-matcha)"
                          stroke="var(--pd-color-ink-pure)"
                          strokeWidth={1.2}
                        />
                        <text
                          x={pos.x}
                          y={badgeY + 8.5}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={9}
                          fontWeight={700}
                          fill="var(--pd-color-ink-pure)"
                          className="fp-mono"
                        >
                          {luggageTag}
                        </text>
                      </g>
                    )
                  })()}
              </g>
            )
          })}

          {/* Progressive-disclosure distance + duration capsules */}
          {visiblePills.map((item) => {
            const isActive =
              item.leg.id === activeLegId ||
              (focusNodeId !== null &&
                (item.leg.fromNodeId === focusNodeId || item.leg.toNodeId === focusNodeId))
            const pillText = isMobile
              ? `${item.leg.distance.replace(/\s+/g, '')}·${item.leg.duration}`
              : `${item.leg.distance} · ${item.leg.duration}`
            const distFromAnchor = Math.hypot(
              item.pillX - item.anchorPt.x,
              item.pillY - item.anchorPt.y,
            )

            return (
              <g
                key={`pill-${item.leg.id}`}
                className="cursor-pointer"
                onMouseEnter={() => setActiveLegId(item.leg.id)}
                onMouseLeave={() => setActiveLegId((cur) => (cur === item.leg.id ? null : cur))}
                onClick={() => handleLegClick(item.leg.id)}
              >
                {distFromAnchor > 26 && (
                  <line
                    x1={item.anchorPt.x}
                    y1={item.anchorPt.y}
                    x2={item.pillX}
                    y2={item.pillY}
                    stroke="var(--pd-color-ink-secondary)"
                    strokeWidth={0.9}
                    strokeOpacity={isActive ? 0.85 : 0.45}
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
                  ry={item.pillH / 2}
                  fill={isActive ? 'var(--pd-color-accent)' : 'var(--pd-color-surface)'}
                  stroke="var(--pd-color-ink-pure)"
                  strokeWidth={isActive ? 1.8 : 1.2}
                />
                <circle
                  cx={item.pillX - item.pillW / 2 + (isMobile ? 8 : 10)}
                  cy={item.pillY}
                  r={isMobile ? 2.2 : 2.8}
                  fill={isActive ? 'var(--pd-color-ink-pure)' : DAY_STROKE[item.leg.dayId].color}
                  className="pointer-events-none"
                />
                <text
                  x={item.pillX + (isMobile ? 4.5 : 5)}
                  y={item.pillY + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isMobile ? 9 : 10.5}
                  fontWeight={600}
                  fill="var(--pd-color-ink-pure)"
                  className="fp-mono tabular-nums"
                >
                  {pillText}
                </text>
              </g>
            )
          })}

          {/* Scale bar (linear single-city) or schematic disclaimer stamp */}
          {layout.isSchematic ? (
            <g aria-hidden="true" className="pointer-events-none">
              <rect
                x={barX0 - 4 * vb.hudScale}
                y={barY0 - 15 * vb.hudScale}
                width={stampW}
                height={22 * vb.hudScale}
                rx={6 * vb.hudScale}
                ry={6 * vb.hudScale}
                fill="var(--pd-color-surface)"
                stroke="var(--pd-color-ink-pure)"
                strokeWidth={1.1 * vb.hudScale}
              />
              <text
                x={barX0 + 4.5 * vb.hudScale}
                y={barY0 - 4 * vb.hudScale}
                textAnchor="start"
                dominantBaseline="central"
                fontSize={10 * vb.hudScale}
                fontWeight={600}
                fill="var(--pd-color-ink)"
                className="fp-mono"
              >
                {stampText}
              </text>
            </g>
          ) : (
            <g aria-hidden="true" className="pointer-events-none">
              <rect
                x={barX0 - 6 * vb.hudScale}
                y={barY0 - 18 * vb.hudScale}
                width={barLenVw + 12 * vb.hudScale}
                height={26 * vb.hudScale}
                rx={6 * vb.hudScale}
                ry={6 * vb.hudScale}
                fill="var(--pd-color-surface)"
                stroke="var(--pd-color-ink-pure)"
                strokeWidth={1.2 * vb.hudScale}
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
                fontWeight={500}
                fill="var(--pd-color-ink)"
                className="fp-mono tabular-nums"
              >
                比例尺 {scaleKm} km
              </text>
            </g>
          )}
        </svg>
      </div>
    )
  }

  return (
    <Card id="map-section" tone="bone" className="scroll-mt-6 overflow-hidden">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <HugeiconsIcon
              icon={Route01Icon}
              className="size-5 shrink-0 text-[var(--pd-color-ink-pure)]"
              aria-hidden="true"
            />
            <h2
              id="map-heading"
              className="fp-display text-[28px] leading-[0.95] font-black tracking-[0.02em] text-[var(--pd-color-ink-pure)] sm:text-[34px]"
            >
              路线地图与分段里程
            </h2>
            <Badge variant="yellow" className="tabular-nums">
              {visibleLegs.length} 段 · 约 {totalKm} km
            </Badge>
          </div>

          <div
            role="group"
            aria-label="按天筛选地图路线"
            className="flex flex-wrap items-center gap-1.5"
          >
            {DAY_FILTERS.map((item) => {
              const isActive = localMapDay === item.id
              const style = item.dayId ? DAY_STROKE[item.dayId] : null
              return (
                <button
                  key={item.id}
                  type="button"
                  data-map-day={item.id}
                  aria-pressed={isActive}
                  onClick={() => setLocalMapDay(item.id)}
                  className={`fp-mono inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--pd-radius-full)] px-3 text-xs whitespace-nowrap transition-colors duration-150 max-sm:min-h-11 ${
                    isActive
                      ? 'border-[1.5px] border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-accent)] font-bold text-[var(--pd-color-ink-pure)]'
                      : 'border border-[var(--pd-color-ink)] bg-[var(--pd-color-surface)] font-semibold text-[var(--pd-color-ink)] hover:bg-[var(--pd-color-buttery)]'
                  }`}
                >
                  {style && (
                    <svg viewBox="0 0 20 6" className="h-1.5 w-5 shrink-0" aria-hidden="true">
                      <line
                        x1="0"
                        y1="3"
                        x2="20"
                        y2="3"
                        stroke={style.color}
                        strokeWidth="2.4"
                        strokeDasharray={style.dash}
                      />
                    </svg>
                  )}
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={showLuggageOnly ? 'yellow-pill' : 'ink-outline'}
            size="sm"
            aria-pressed={showLuggageOnly}
            iconStart={<HugeiconsIcon icon={Luggage01Icon} aria-hidden="true" />}
            onClick={() => setShowLuggageOnly((prev) => !prev)}
          >
            寄存点图层
          </Button>

          <div className="flex items-center gap-1" role="group" aria-label="路线图缩放控制">
            <Button
              variant="ink-outline"
              size="icon"
              aria-label="缩小地图"
              disabled={zoomPct <= 100}
              onClick={() => setZoomPct((cur) => Math.max(100, cur - 25))}
              iconStart={<HugeiconsIcon icon={MinusSignIcon} aria-hidden="true" />}
            />
            <span className="fp-mono min-w-[3.25rem] text-center text-xs font-semibold tabular-nums text-[var(--pd-color-ink)]">
              {zoomPct}%
            </span>
            <Button
              variant="ink-outline"
              size="icon"
              aria-label="放大地图"
              disabled={zoomPct >= 400}
              onClick={() => setZoomPct((cur) => Math.min(400, cur + 25))}
              iconStart={<HugeiconsIcon icon={PlusSignIcon} aria-hidden="true" />}
            />
          </div>

          {zoomPct > 100 && (
            <Button
              variant="gate"
              size="sm"
              onClick={() => {
                setZoomPct(100)
                setPan({ x: 0, y: 0 })
              }}
            >
              重置
            </Button>
          )}
        </div>
      </CardHeader>

      <div className="bg-[var(--pd-color-surface)]">
        <div className="hidden md:block">
          {renderSvgCanvas(desktopLayout, DESKTOP_W, DESKTOP_H, false)}
        </div>
        <div className="md:hidden">
          {renderSvgCanvas(mobileLayout, MOBILE_W, MOBILE_H, true)}
        </div>
      </div>

      {(activeLeg || selectedNode) && (
        <CardFooter className="flex flex-wrap items-center justify-between gap-2.5 bg-[var(--pd-color-buttery)] text-[var(--pd-color-ink-pure)]">
          <div className="min-w-0 flex-1 text-sm leading-5 font-medium tabular-nums">
            {activeLeg ? (
              <span>
                <Badge variant="ink" className="mr-2">
                  {activeLeg.dayId.toUpperCase()}
                </Badge>
                {activeLeg.fromLabel} → {activeLeg.toLabel}（{activeLeg.mode} · {activeLeg.distance} ·{' '}
                {activeLeg.duration}）
              </span>
            ) : selectedNode ? (
              <span>
                <span className="font-bold">{selectedNode.label}</span>
                <span>
                  {' '}
                  · {selectedNode.city}
                  {selectedNodeLuggage ? ` · ${selectedNodeLuggage.badge}` : ''}
                </span>
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedNodeLuggage && (
              <Button
                variant="ink-outline"
                size="sm"
                iconStart={<HugeiconsIcon icon={Luggage01Icon} aria-hidden="true" />}
                onClick={() => onOpenLuggage(selectedNodeLuggage.id)}
              >
                寄存说明
              </Button>
            )}
            <Button
              variant="gate"
              size="sm"
              iconStart={<HugeiconsIcon icon={Location01Icon} aria-hidden="true" />}
              onClick={() =>
                onOpenStopDetail(activeLeg ? activeLeg.stopId : selectedNode!.primaryStopId)
              }
            >
              查看站点详情
            </Button>
            <Button
              variant="ink-outline"
              size="icon"
              aria-label="取消高亮"
              onClick={() => {
                setActiveLegId(null)
                setSelectedNodeId(null)
              }}
              iconStart={<HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
            />
          </div>
        </CardFooter>
      )}
    </Card>
  )
}
