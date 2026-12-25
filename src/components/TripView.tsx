import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Luggage01Icon, Ticket02Icon } from '@hugeicons/core-free-icons'
import { LuggageMascotStamp } from '@/components/CartoonMascot'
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
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-[40px] px-2.5 py-4 sm:px-8 sm:py-8">
      {/* Poster Hero Stage Block */}
      <section
        aria-labelledby="trip-title"
        className="fp-card border-2 border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)] px-5 py-7 text-[var(--pd-color-ink-on-dark)] sm:px-10 sm:py-10"
      >
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="flex flex-col items-start gap-4">
            <h1
              id="trip-title"
              className="fp-display flex flex-col gap-1.5 font-black tracking-[0.02em]"
            >
              <span className="flex flex-wrap items-baseline gap-x-3 text-[clamp(44px,7vw,92px)] leading-[0.86]">
                <span className="text-[var(--pd-color-accent)]">ROUTE</span>
                <span className="text-[var(--pd-color-buttery)]">PLAN</span>
              </span>
              <span className="max-w-[26ch] text-[clamp(22px,2.8vw,34px)] leading-[1.15] font-extrabold text-[var(--pd-color-ink-on-dark)]">
                {trip.title}
              </span>
            </h1>

            <p className="max-w-[46ch] text-[14px] leading-[1.5] text-[var(--pd-color-ink-on-dark)]">
              {trip.route}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                id="open-luggage-btn"
                variant="gate"
                size="lg"
                iconStart={<HugeiconsIcon icon={Luggage01Icon} aria-hidden="true" />}
                onClick={() => handleOpenLuggageRoot(null)}
              >
                行李寄存点 ({trip.luggagePoints.length})
              </Button>
              <Button
                variant="outlined"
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

          <div className="hidden items-center justify-end lg:flex">
            <LuggageMascotStamp className="h-auto w-[190px]" />
          </div>
        </div>

        {/* Inline 4-stat poster bar */}
        <div className="mt-7 grid grid-cols-2 gap-5 border-t-[1.5px] border-[var(--pd-color-ink-on-dark)]/30 pt-5 lg:grid-cols-4">
          <div className="flex flex-col gap-1">
            <span className="fp-mono text-xs leading-none text-[var(--pd-color-ink-on-dark)]">
              行程日期
            </span>
            <span className="fp-display text-[32px] leading-[0.95] font-black tabular-nums text-[var(--pd-color-accent)]">
              {trip.days}天{trip.nights}晚
            </span>
            <span className="fp-mono text-xs leading-4 tabular-nums text-[var(--pd-color-ink-on-dark)]">
              {trip.dates}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="fp-mono text-xs leading-none text-[var(--pd-color-ink-on-dark)]">
              已备妥票务
            </span>
            <span className="fp-display text-[32px] leading-[0.95] font-black tabular-nums text-[var(--pd-color-accent)]">
              {readyCount} / {trip.tickets.length}
            </span>
            <div className="flex items-center gap-2">
              <div
                aria-hidden="true"
                className="h-2.5 flex-1 overflow-hidden rounded-[var(--pd-radius-full)] border border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-ink-pure)]"
              >
                <div
                  className="h-full rounded-[var(--pd-radius-full)] bg-[var(--pd-color-accent)] transition-[width] duration-200"
                  style={{ width: `${readyPct}%` }}
                />
              </div>
              <span className="fp-mono text-xs font-semibold tabular-nums text-[var(--pd-color-ink-on-dark)]">
                {readyPct}%
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="fp-mono text-xs leading-none text-[var(--pd-color-ink-on-dark)]">
              寄存节点
            </span>
            <span className="fp-display text-[32px] leading-[0.95] font-black tabular-nums text-[var(--pd-color-accent)]">
              {trip.luggagePoints.length} 处
            </span>
            <span className="fp-mono text-xs leading-4 text-[var(--pd-color-ink-on-dark)]">
              含过夜与随车方案
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="fp-mono text-xs leading-none text-[var(--pd-color-ink-on-dark)]">
              核心站点
            </span>
            <span className="fp-display text-[32px] leading-[0.95] font-black tabular-nums text-[var(--pd-color-accent)]">
              {trip.mapNodes.length} 站
            </span>
            <span className="fp-mono text-xs leading-4 text-[var(--pd-color-ink-on-dark)]">
              {trip.destinations.join(' · ')}
            </span>
          </div>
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
