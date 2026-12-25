import { useMemo } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlarmClockIcon, Calendar02Icon } from '@hugeicons/core-free-icons'
import { Badge, Button, Card, CardBody, CardFooter, CardHeader } from '@/components/ui'
import type { TicketItem } from '@/data/trips'

interface BookingCalendarProps {
  tickets: TicketItem[]
  checkedIds: Record<string, boolean>
  selectedDate: string | null
  onSelectDate: (date: string | null) => void
}

interface CalendarDay {
  iso: string
  dayNum: string
  shortLabel: string
  tripTag?: string
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

const TRIP_DAY_TAGS: Record<string, string> = {
  '2026-12-31': 'D1',
  '2027-01-01': 'D2',
  '2027-01-02': 'D3',
  '2027-01-03': 'D4',
}

const CALENDAR_DAYS: CalendarDay[] = [
  { iso: '2026-12-21', dayNum: '21', shortLabel: '12.21' },
  { iso: '2026-12-22', dayNum: '22', shortLabel: '12.22' },
  { iso: '2026-12-23', dayNum: '23', shortLabel: '12.23' },
  { iso: '2026-12-24', dayNum: '24', shortLabel: '12.24' },
  { iso: '2026-12-25', dayNum: '25', shortLabel: '12.25' },
  { iso: '2026-12-26', dayNum: '26', shortLabel: '12.26' },
  { iso: '2026-12-27', dayNum: '27', shortLabel: '12.27' },
  { iso: '2026-12-28', dayNum: '28', shortLabel: '12.28' },
  { iso: '2026-12-29', dayNum: '29', shortLabel: '12.29' },
  { iso: '2026-12-30', dayNum: '30', shortLabel: '12.30' },
  { iso: '2026-12-31', dayNum: '31', shortLabel: '12.31', tripTag: TRIP_DAY_TAGS['2026-12-31'] },
  { iso: '2027-01-01', dayNum: '1', shortLabel: '01.01', tripTag: TRIP_DAY_TAGS['2027-01-01'] },
  { iso: '2027-01-02', dayNum: '2', shortLabel: '01.02', tripTag: TRIP_DAY_TAGS['2027-01-02'] },
  { iso: '2027-01-03', dayNum: '3', shortLabel: '01.03', tripTag: TRIP_DAY_TAGS['2027-01-03'] },
]

function getLocalTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function BookingCalendar({
  tickets,
  checkedIds,
  selectedDate,
  onSelectDate,
}: BookingCalendarProps) {
  const todayIso = getLocalTodayIso()

  const { byDate, onsiteTickets, nextPending } = useMemo(() => {
    const grouped = new Map<string, TicketItem[]>()
    const onsite: TicketItem[] = []
    for (const item of tickets) {
      if (item.bookingDate) {
        const list = grouped.get(item.bookingDate)
        if (list) list.push(item)
        else grouped.set(item.bookingDate, [item])
      } else {
        onsite.push(item)
      }
    }

    let nextItem: { day: CalendarDay; items: TicketItem[] } | null = null
    for (const day of CALENDAR_DAYS) {
      const items = grouped.get(day.iso)
      if (!items?.length) continue
      const pending = items.filter((t) => !checkedIds[t.id])
      if (pending.length > 0) {
        nextItem = { day, items: pending }
        break
      }
    }
    return { byDate: grouped, onsiteTickets: onsite, nextPending: nextItem }
  }, [tickets, checkedIds])

  const selectedDayObj = selectedDate ? CALENDAR_DAYS.find((d) => d.iso === selectedDate) : null
  const selectedDayItems =
    selectedDate === 'onsite'
      ? onsiteTickets
      : selectedDate
        ? byDate.get(selectedDate) ?? []
        : []

  return (
    <Card id="calendar-section" tone="bone" className="scroll-mt-6 overflow-hidden">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <HugeiconsIcon
              icon={Calendar02Icon}
              className="size-5 shrink-0 text-[var(--pd-color-ink-pure)]"
              aria-hidden="true"
            />
            <h2
              id="calendar-heading"
              className="fp-display text-[28px] leading-[0.95] font-black tracking-[0.02em] text-[var(--pd-color-ink-pure)] sm:text-[34px]"
            >
              购票日历
            </h2>
          </div>
          <p className="max-w-[46ch] text-sm leading-[1.5] tabular-nums text-[var(--pd-color-ink-secondary)]">
            {nextPending
              ? `最近待办 ${nextPending.day.shortLabel} · ${nextPending.items
                  .map((i) => i.bookingShortLabel ?? i.name.split('（')[0])
                  .join(' / ')}`
              : '提前放票项已全部确认'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={selectedDate === 'onsite' ? 'yellow-pill' : 'ink-outline'}
            size="sm"
            aria-pressed={selectedDate === 'onsite'}
            onClick={() => onSelectDate(selectedDate === 'onsite' ? null : 'onsite')}
          >
            现场/随刷 ({onsiteTickets.length})
          </Button>

          {selectedDate !== null && (
            <Button variant="gate" size="sm" onClick={() => onSelectDate(null)}>
              全部日期
            </Button>
          )}
        </div>
      </CardHeader>

      <CardBody className="p-0">
        <div className="grid grid-cols-7 border-b-[1.5px] border-[var(--pd-color-ink)] bg-[var(--pd-color-stage-deep)] text-[var(--pd-color-ink-on-dark)]">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              className="fp-mono py-2.5 text-center text-xs font-semibold"
            >
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-[var(--pd-color-ink)]/25 bg-[var(--pd-color-surface)]">
          {CALENDAR_DAYS.map((day) => {
            const items = byDate.get(day.iso) ?? []
            const hasItems = items.length > 0
            const pendingItems = items.filter((t) => !checkedIds[t.id])
            const allDone = hasItems && pendingItems.length === 0
            const hasUrgentPending = pendingItems.some((t) => t.bookingUrgent)
            const isSelected = selectedDate === day.iso
            const isToday = day.iso === todayIso

            return (
              <button
                key={day.iso}
                type="button"
                disabled={!hasItems}
                onClick={() => hasItems && onSelectDate(isSelected ? null : day.iso)}
                aria-pressed={hasItems ? isSelected : undefined}
                aria-label={
                  hasItems
                    ? `${day.shortLabel}：${items
                        .map((i) => i.bookingShortLabel ?? i.name)
                        .join('、')}`
                    : `${day.shortLabel} 无放票安排`
                }
                className={`flex min-h-12 flex-col justify-between p-1.5 text-left transition-colors duration-150 sm:min-h-[108px] sm:p-2.5 ${
                  isSelected
                    ? 'bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)] ring-2 ring-inset ring-[var(--pd-color-ink-pure)]'
                    : hasItems
                      ? 'cursor-pointer hover:bg-[var(--pd-color-buttery)]'
                      : 'cursor-default bg-[var(--pd-color-surface-recessed)] text-[var(--pd-color-ink-secondary)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={`fp-mono text-xs tabular-nums ${
                      isToday
                        ? 'font-semibold underline underline-offset-2 text-[var(--pd-color-ink-pure)]'
                        : hasItems
                          ? 'font-semibold text-[var(--pd-color-ink-pure)]'
                          : 'text-[var(--pd-color-ink-secondary)]'
                    }`}
                  >
                    <span className="sm:hidden">{day.dayNum}</span>
                    <span className="hidden sm:inline">{day.shortLabel}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    {day.tripTag && (
                      <Badge variant="ink" className="hidden sm:inline-flex">
                        {day.tripTag}
                      </Badge>
                    )}
                    {hasItems && (
                      <span
                        aria-hidden="true"
                        className={`size-2.5 shrink-0 rounded-full border border-[var(--pd-color-ink-pure)] sm:hidden ${
                          allDone
                            ? 'bg-[var(--pd-color-matcha)]'
                            : hasUrgentPending
                              ? 'bg-[var(--pd-color-danger)]'
                              : 'bg-[var(--pd-color-accent)]'
                        }`}
                      />
                    )}
                  </div>
                </div>

                {/* Desktop booking chips */}
                <div className="mt-2 hidden w-full flex-col gap-1 sm:flex">
                  {items.map((item) => {
                    const checked = Boolean(checkedIds[item.id])
                    const labelText = item.bookingTime
                      ? `${item.bookingTime} ${item.bookingShortLabel ?? ''}`
                      : (item.bookingShortLabel ?? item.name.split('（')[0])
                    return (
                      <span
                        key={item.id}
                        className={`inline-flex items-center gap-1 truncate rounded-[var(--pd-radius-full)] px-2 py-0.5 text-xs leading-4 font-bold tabular-nums ${
                          checked
                            ? 'bg-[var(--pd-color-matcha)] text-[var(--pd-color-ink)] line-through'
                            : item.bookingUrgent
                              ? 'border-[1.5px] border-[var(--pd-color-danger)] bg-[var(--pd-color-surface)] text-[var(--pd-color-danger-ink)]'
                              : 'border border-[var(--pd-color-ink)] bg-[var(--pd-color-surface)] text-[var(--pd-color-ink-pure)]'
                        }`}
                      >
                        {item.bookingUrgent && !checked && (
                          <HugeiconsIcon
                            icon={AlarmClockIcon}
                            className="size-3 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{labelText}</span>
                      </span>
                    )
                  })}
                </div>

                {day.tripTag && (
                  <span className="fp-mono mt-0.5 text-xs leading-none font-semibold text-[var(--pd-color-ink-pure)] sm:hidden">
                    {day.tripTag}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </CardBody>

      {selectedDate !== null && (
        <CardFooter className="flex flex-wrap items-center justify-between gap-2 bg-[var(--pd-color-buttery)] text-sm font-medium text-[var(--pd-color-ink-pure)]">
          <span className="tabular-nums">
            {selectedDate === 'onsite'
              ? `已筛选：现场/随刷（${selectedDayItems.length} 项，无需提前抢票）`
              : `已筛选：${selectedDayObj?.shortLabel ?? selectedDate} 放票/待办（${selectedDayItems.length} 项）`}
          </span>
          <span className="fp-mono text-xs font-semibold tabular-nums">
            {selectedDayItems.filter((t) => checkedIds[t.id]).length} / {selectedDayItems.length} 已确认
          </span>
        </CardFooter>
      )}
    </Card>
  )
}
