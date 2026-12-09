import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Luggage01Icon, Ticket02Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import { LuggageDialog } from '@/components/LuggageDialog'
import { RouteMapSection } from '@/components/RouteMapSection'
import { StopDetailDialog } from '@/components/StopDetailDialog'
import { TicketChecklistSection } from '@/components/TicketChecklistSection'
import { TimelineBoard } from '@/components/TimelineBoard'
import type { LuggagePoint, TripRecord } from '@/data/trips'

interface TripViewProps {
  trip: TripRecord
  activeDay: string
  onOpenImageBySrc: (src: string) => void
  onCopyText: (label: string, text: string) => void
}

export function TripView({
  trip,
  activeDay,
  onOpenImageBySrc,
  onCopyText,
}: TripViewProps) {
  const storageKey = `travel-trails-tickets-v2-${trip.slug}`
  const [checkedTicketIds, setCheckedTicketIds] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {}
    try {
      const raw = localStorage.getItem(storageKey)
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {}
    } catch {
      return {}
    }
  })
  const [activeStopId, setActiveStopId] = useState<string | null>(null)
  const [luggageOpen, setLuggageOpen] = useState(false)
  const [focusedLuggageId, setFocusedLuggageId] = useState<string | null>(null)
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null)
  const [highlightedTicketId, setHighlightedTicketId] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedTicketIds))
    } catch {
      // ignore storage errors
    }
  }, [checkedTicketIds, storageKey])

  const handleToggleTicket = (ticketId: string) => {
    setCheckedTicketIds((prev) => ({ ...prev, [ticketId]: !prev[ticketId] }))
  }

  const handleOpenLuggage = (luggageId: string | null) => {
    setActiveStopId(null)
    setFocusedLuggageId(luggageId)
    setLuggageOpen(true)
  }

  const handleHighlightLuggageOnMap = (lp: LuggagePoint) => {
    setLuggageOpen(false)
    const primaryNode = lp.nodeIds[0] ?? null
    setHighlightedNodeId(null)
    requestAnimationFrame(() => {
      setHighlightedNodeId(primaryNode)
      document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const handleJumpToChecklist = (ticketId: string) => {
    setActiveStopId(null)
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el =
          document.getElementById(`ticket-${ticketId}`) ??
          document.getElementById('tickets-section')
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
          setHighlightedTicketId(ticketId)
          setTimeout(() => setHighlightedTicketId((cur) => (cur === ticketId ? null : cur)), 1600)
        }
      }, 80)
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-12 px-5 py-8 sm:gap-14 sm:py-12">
      {/* Clean Editorial Trip Header — only的行李寄存点 & 购票清单 Liquid Glass controls */}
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
            onClick={() => handleOpenLuggage(null)}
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

      {/* Interactive 4-Day & Per-Day Route Map with Zoom, Luggage Layer & Mobile Highlight */}
      <RouteMapSection
        nodes={trip.mapNodes}
        legs={trip.mapLegs}
        luggagePoints={trip.luggagePoints}
        activeDay={activeDay}
        highlightedNodeId={highlightedNodeId}
        onOpenStopDetail={(stopId) => setActiveStopId(stopId)}
        onOpenLuggage={handleOpenLuggage}
      />

      {/* Color-Coded, Zoomable, Horizontally Scrollable 4-Day Timeline */}
      <TimelineBoard
        days={trip.timeline}
        activeDay={activeDay}
        onOpenStopDetail={(stopId) => setActiveStopId(stopId)}
      />

      {/* Dedicated All-Scenario Ticket & Booking Checklist */}
      <TicketChecklistSection
        tickets={trip.tickets}
        checkedIds={checkedTicketIds}
        onToggleChecked={handleToggleTicket}
        highlightedTicketId={highlightedTicketId}
        onOpenStopDetail={(stopId) => setActiveStopId(stopId)}
        onCopyChannel={onCopyText}
      />

      {/* Interactive Stop Detail GlassDialog (replaces inline DAY X blocks) */}
      <StopDetailDialog
        stopId={activeStopId}
        trip={trip}
        checkedTicketIds={checkedTicketIds}
        onToggleTicket={handleToggleTicket}
        onSelectStop={(stopId) => setActiveStopId(stopId)}
        onClose={() => setActiveStopId(null)}
        onOpenImageBySrc={(src) => {
          setActiveStopId(null)
          onOpenImageBySrc(src)
        }}
        onCopyText={onCopyText}
        onJumpToChecklist={handleJumpToChecklist}
        onOpenLuggage={handleOpenLuggage}
      />

      {/* Interactive 5-Point Luggage Storage GlassDialog */}
      <LuggageDialog
        open={luggageOpen}
        focusedLuggageId={focusedLuggageId}
        luggagePoints={trip.luggagePoints}
        onClose={() => setLuggageOpen(false)}
        onInspectStop={(stopId) => {
          setLuggageOpen(false)
          setActiveStopId(stopId)
        }}
        onHighlightOnMap={handleHighlightLuggageOnMap}
      />
    </main>
  )
}
