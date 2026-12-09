import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Luggage01Icon, Ticket02Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import { toast } from '@/components/liquid-glass/glass-toast'
import { LuggageDialog } from '@/components/LuggageDialog'
import { RouteMapSection } from '@/components/RouteMapSection'
import { StopDetailDialog } from '@/components/StopDetailDialog'
import { TicketChecklistSection } from '@/components/TicketChecklistSection'
import { TimelineBoard } from '@/components/TimelineBoard'
import type { LuggagePoint, TripRecord } from '@/data/trips'

interface TripViewProps {
  trip: TripRecord
  activeDay: string
  lightboxOpen: boolean
  onOpenImageBySrc: (src: string) => void
}

type ModalStackEntry =
  | { type: 'stop'; stopId: string }
  | { type: 'luggage'; luggageId: string | null }

function buildInitialChecked(trip: TripRecord, storageKey: string): Record<string, boolean> {
  const baseline = [...trip.confirmedTicketIds].sort().join(',')
  const fromBaseline: Record<string, boolean> = {}
  for (const id of trip.confirmedTicketIds) {
    fromBaseline[id] = true
  }
  if (typeof window === 'undefined') return fromBaseline
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return fromBaseline
    const parsed = JSON.parse(raw) as { baseline?: string; checked?: Record<string, boolean> }
    if (parsed && parsed.baseline === baseline && parsed.checked) {
      return parsed.checked
    }
    return fromBaseline
  } catch {
    return fromBaseline
  }
}

export function TripView({
  trip,
  activeDay,
  lightboxOpen,
  onOpenImageBySrc,
}: TripViewProps) {
  const storageKey = `travel-trails-tickets-v3-${trip.slug}`
  const baselineKey = [...trip.confirmedTicketIds].sort().join(',')
  const [checkedTicketIds, setCheckedTicketIds] = useState<Record<string, boolean>>(() =>
    buildInitialChecked(trip, storageKey),
  )
  const baselineSet = new Set(trip.confirmedTicketIds)
  const hasLocalChanges = trip.tickets.some(
    (t) => Boolean(checkedTicketIds[t.id]) !== baselineSet.has(t.id),
  )

  const [activeStopId, setActiveStopId] = useState<string | null>(null)
  const [luggageOpen, setLuggageOpen] = useState(false)
  const [focusedLuggageId, setFocusedLuggageId] = useState<string | null>(null)
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null)
  const [modalStack, setModalStack] = useState<ModalStackEntry[]>([])

  const suspendedStopRef = useRef<string | null>(null)
  const prevLightboxOpen = useRef(false)

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ baseline: baselineKey, checked: checkedTicketIds }),
      )
    } catch {
      // ignore storage errors
    }
  }, [checkedTicketIds, storageKey, baselineKey])

  // Restore parent StopDetailDialog cleanly whenever LightboxDialog closes
  useEffect(() => {
    if (prevLightboxOpen.current && !lightboxOpen && suspendedStopRef.current) {
      const resumeId = suspendedStopRef.current
      suspendedStopRef.current = null
      const timer = setTimeout(() => setActiveStopId(resumeId), 80)
      prevLightboxOpen.current = lightboxOpen
      return () => clearTimeout(timer)
    }
    prevLightboxOpen.current = lightboxOpen
  }, [lightboxOpen])

  const handleToggleTicket = (ticketId: string) => {
    setCheckedTicketIds((prev) => ({ ...prev, [ticketId]: !prev[ticketId] }))
  }

  const handleExportConfirmations = async (): Promise<string> => {
    const confirmedIds = trip.tickets
      .filter((t) => checkedTicketIds[t.id])
      .map((t) => t.id)
    const payload = {
      tripSlug: trip.slug,
      exportedAt: new Date().toISOString(),
      confirmedCount: confirmedIds.length,
      totalCount: trip.tickets.length,
      confirmedTicketIds: confirmedIds,
      items: trip.tickets.map((t) => ({
        id: t.id,
        day: t.dayLabel,
        name: t.name,
        confirmed: Boolean(checkedTicketIds[t.id]),
      })),
    }
    const jsonText = JSON.stringify(payload, null, 2)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(jsonText)
      } else {
        throw new Error('Clipboard API unavailable')
      }
    } catch {
      const ta = document.createElement('textarea')
      ta.value = jsonText
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } finally {
        document.body.removeChild(ta)
      }
    }
    toast({
      title: `已复制确认状态（${confirmedIds.length}/${trip.tickets.length} 项）`,
      description: '直接粘贴发给我即可更新部署到所有设备',
    })
    return jsonText
  }

  const handleResetToBaseline = () => {
    const resetMap: Record<string, boolean> = {}
    for (const id of trip.confirmedTicketIds) {
      resetMap[id] = true
    }
    setCheckedTicketIds(resetMap)
    toast({
      title: '已恢复基准状态',
      description: `已还原为已部署的 ${trip.confirmedTicketIds.length}/${trip.tickets.length} 项`,
    })
  }

  const handleOpenLuggageRoot = (luggageId: string | null) => {
    setModalStack([])
    setActiveStopId(null)
    setFocusedLuggageId(luggageId)
    setLuggageOpen(true)
  }

  const handleOpenLuggageFromStop = (luggageId: string) => {
    if (activeStopId) {
      setModalStack((prev) => [...prev, { type: 'stop', stopId: activeStopId }])
    }
    setActiveStopId(null)
    setFocusedLuggageId(luggageId)
    setTimeout(() => setLuggageOpen(true), 60)
  }

  const handleInspectStopFromLuggage = (stopId: string) => {
    setModalStack((prev) => [...prev, { type: 'luggage', luggageId: focusedLuggageId }])
    setLuggageOpen(false)
    setTimeout(() => setActiveStopId(stopId), 60)
  }

  const handleCloseStop = () => {
    setActiveStopId(null)
    const top = modalStack[modalStack.length - 1]
    if (top?.type === 'luggage') {
      setModalStack((prev) => prev.slice(0, -1))
      setFocusedLuggageId(top.luggageId)
      setTimeout(() => setLuggageOpen(true), 60)
    } else {
      setModalStack([])
    }
  }

  const handleCloseLuggage = () => {
    setLuggageOpen(false)
    const top = modalStack[modalStack.length - 1]
    if (top?.type === 'stop') {
      setModalStack((prev) => prev.slice(0, -1))
      setTimeout(() => setActiveStopId(top.stopId), 60)
    } else {
      setModalStack([])
    }
  }

  const handleHighlightLuggageOnMap = (lp: LuggagePoint) => {
    setModalStack([])
    setLuggageOpen(false)
    const primaryNode = lp.nodeIds[0] ?? null
    setHighlightedNodeId(null)
    requestAnimationFrame(() => {
      setHighlightedNodeId(primaryNode)
      document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const handleOpenImageFromStop = (src: string) => {
    if (activeStopId) {
      suspendedStopRef.current = activeStopId
      setActiveStopId(null)
    }
    setTimeout(() => onOpenImageBySrc(src), 60)
  }

  return (
    <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-12 px-5 py-8 sm:gap-14 sm:py-12">
      <section aria-labelledby="trip-title" className="flex flex-col gap-5">
        <div className="space-y-3">
          <p className="text-sm font-medium tabular-nums text-[var(--pd-color-ink-muted)]">
            {trip.dates} · {trip.days} 天 {trip.nights} 晚 · {trip.origin}出发
          </p>
          <h1
            id="trip-title"
            className="text-[clamp(1.75rem,3.8vw,2.5rem)] font-semibold leading-[1.2] tracking-tight text-[var(--pd-color-ink)]"
          >
            {trip.title}
          </h1>
          <p className="text-sm text-[var(--pd-color-ink-muted)]">{trip.route}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <GlassButton
            size="md"
            className="max-sm:h-11"
            iconPosition="start"
            icon={<HugeiconsIcon icon={Luggage01Icon} aria-hidden="true" />}
            onClick={() => handleOpenLuggageRoot(null)}
          >
            行李寄存点 ({trip.luggagePoints.length})
          </GlassButton>

          <GlassButton
            size="md"
            className="max-sm:h-11"
            iconPosition="start"
            icon={<HugeiconsIcon icon={Ticket02Icon} aria-hidden="true" />}
            onClick={() => {
              document.getElementById('tickets-section')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            购票清单 ({trip.tickets.length})
          </GlassButton>
        </div>
      </section>

      <RouteMapSection
        nodes={trip.mapNodes}
        legs={trip.mapLegs}
        luggagePoints={trip.luggagePoints}
        activeDay={activeDay}
        highlightedNodeId={highlightedNodeId}
        onOpenStopDetail={(stopId) => {
          setModalStack([])
          setActiveStopId(stopId)
        }}
        onOpenLuggage={handleOpenLuggageRoot}
      />

      <TimelineBoard
        days={trip.timeline}
        activeDay={activeDay}
        onOpenStopDetail={(stopId) => {
          setModalStack([])
          setActiveStopId(stopId)
        }}
      />

      <TicketChecklistSection
        tickets={trip.tickets}
        checkedIds={checkedTicketIds}
        onToggleChecked={handleToggleTicket}
        onOpenStopDetail={(stopId) => {
          setModalStack([])
          setActiveStopId(stopId)
        }}
        onExportConfirmations={handleExportConfirmations}
        hasLocalChanges={hasLocalChanges}
        onResetToBaseline={handleResetToBaseline}
      />

      <StopDetailDialog
        stopId={activeStopId}
        trip={trip}
        checkedTicketIds={checkedTicketIds}
        onToggleTicket={handleToggleTicket}
        onSelectStop={(stopId) => setActiveStopId(stopId)}
        onClose={handleCloseStop}
        onOpenImageBySrc={handleOpenImageFromStop}
        onOpenLuggage={handleOpenLuggageFromStop}
      />

      <LuggageDialog
        open={luggageOpen}
        focusedLuggageId={focusedLuggageId}
        luggagePoints={trip.luggagePoints}
        onClose={handleCloseLuggage}
        onInspectStop={handleInspectStopFromLuggage}
        onHighlightOnMap={handleHighlightLuggageOnMap}
      />
    </main>
  )
}
