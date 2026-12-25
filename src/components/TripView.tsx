import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Luggage01Icon, Ticket02Icon } from '@hugeicons/core-free-icons'
import { Button, toast } from '@/components/ui'
import { BookingCalendar } from '@/components/BookingCalendar'
import { LuggageDialog } from '@/components/LuggageDialog'
import { RouteMapSection } from '@/components/RouteMapSection'
import { StopDetailDialog } from '@/components/StopDetailDialog'
import { TicketChecklistSection } from '@/components/TicketChecklistSection'
import { TimelineBoard } from '@/components/TimelineBoard'
import type { PendingJump } from '@/App'
import type { LuggagePoint, TripRecord } from '@/data/trips'

interface TripViewProps {
  trip: TripRecord
  activeDay: string
  lightboxOpen: boolean
  pendingJump: PendingJump | null
  onConsumeJump: () => void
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
  pendingJump,
  onConsumeJump,
  onOpenImageBySrc,
}: TripViewProps) {
  const storageKey = `travel-trails-tickets-v3-${trip.slug}`
  const baselineKey = [...trip.confirmedTicketIds].sort().join(',')
  const [checkedTicketIds, setCheckedTicketIds] = useState<Record<string, boolean>>(() =>
    buildInitialChecked(trip, storageKey),
  )
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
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

  const readyCount = trip.tickets.filter((t) => checkedTicketIds[t.id]).length
  const readyPct = trip.tickets.length > 0 ? Math.round((readyCount / trip.tickets.length) * 100) : 0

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

  // Consume navigation jumps from AppSidebar or CommandPalette
  useEffect(() => {
    if (!pendingJump) return
    onConsumeJump()
    if (pendingJump.type === 'section') {
      requestAnimationFrame(() => {
        document.getElementById(pendingJump.targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    } else if (pendingJump.type === 'stop') {
      setModalStack([])
      setLuggageOpen(false)
      setActiveStopId(pendingJump.targetId)
    } else if (pendingJump.type === 'luggage') {
      setModalStack([])
      setActiveStopId(null)
      setFocusedLuggageId(pendingJump.targetId || null)
      setLuggageOpen(true)
    } else if (pendingJump.type === 'ticket') {
      setSelectedDate(null)
      requestAnimationFrame(() => {
        document
          .getElementById(`ticket-${pendingJump.targetId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
    }
  }, [pendingJump, onConsumeJump])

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
      description: '可直接粘贴保存或同步到其他设备',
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
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
      {/* Trip Header + Typographic Stat Strip (no card chrome) */}
      <section aria-labelledby="trip-title" className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <h1
            id="trip-title"
            className="max-w-[26ch] text-[28px] leading-[1.1] font-semibold tracking-[-0.05em] text-[var(--pd-color-ink)] sm:text-[36px] lg:text-[48px]"
          >
            {trip.title}
          </h1>
          <p className="max-w-[68ch] text-sm leading-5 text-[var(--pd-color-ink-muted)]">
            {trip.route}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button
              id="open-luggage-btn"
              variant="primary"
              size="lg"
              iconStart={<HugeiconsIcon icon={Luggage01Icon} aria-hidden="true" />}
              onClick={() => handleOpenLuggageRoot(null)}
            >
              行李寄存点 ({trip.luggagePoints.length})
            </Button>

            <Button
              variant="outline"
              size="lg"
              iconStart={<HugeiconsIcon icon={Ticket02Icon} aria-hidden="true" />}
              onClick={() => {
                document.getElementById('tickets-section')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              购票清单 ({trip.tickets.length})
            </Button>
          </div>
        </div>

        {/* Stat Blocks — typographic hierarchy alone */}
        <div className="grid grid-cols-2 gap-6 border-y border-[var(--pd-color-border)] py-5 lg:grid-cols-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              行程日期
            </span>
            <span className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)] sm:text-[30px] sm:leading-[1.2]">
              {trip.days}天{trip.nights}晚
            </span>
            <span className="text-sm leading-5 tabular-nums text-[var(--pd-color-ink-muted)]">
              {trip.dates}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              已备妥票务
            </span>
            <span className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)] sm:text-[30px] sm:leading-[1.2]">
              {readyCount} / {trip.tickets.length}
            </span>
            <div className="flex items-center gap-2">
              <div
                aria-hidden="true"
                className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--pd-color-border)]"
              >
                <div
                  className="h-full rounded-full bg-[var(--pd-color-ink)] transition-[width] duration-200"
                  style={{ width: `${readyPct}%` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-[var(--pd-color-ink-muted)]">
                {readyPct}%
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              寄存节点
            </span>
            <span className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)] sm:text-[30px] sm:leading-[1.2]">
              {trip.luggagePoints.length} 处
            </span>
            <span className="text-sm leading-5 text-[var(--pd-color-ink-muted)]">
              含过夜与随车方案
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              核心站点
            </span>
            <span className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)] sm:text-[30px] sm:leading-[1.2]">
              {trip.mapNodes.length} 站
            </span>
            <span className="text-sm leading-5 text-[var(--pd-color-ink-muted)]">
              {trip.destinations.join(' · ')}
            </span>
          </div>
        </div>
      </section>

      {/* Four top-level Paper Cards — zero nested cards */}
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

      <BookingCalendar
        tickets={trip.tickets}
        checkedIds={checkedTicketIds}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      <TicketChecklistSection
        tickets={trip.tickets}
        checkedIds={checkedTicketIds}
        selectedDate={selectedDate}
        onClearDate={() => setSelectedDate(null)}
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
