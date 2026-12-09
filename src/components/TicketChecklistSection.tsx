import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkBadge01Icon,
  Copy01Icon,
  GlobalRefreshIcon,
  Location01Icon,
} from '@hugeicons/core-free-icons'
import { Checkbox, GlassButton, GlassTabs } from '@/components/liquid-glass'
import { BookingCalendar } from '@/components/BookingCalendar'
import type { TicketCategory, TicketItem } from '@/data/trips'

interface TicketChecklistSectionProps {
  tickets: TicketItem[]
  checkedIds: Record<string, boolean>
  onToggleChecked: (id: string) => void
  onOpenStopDetail: (stopId: string) => void
  onExportConfirmations: () => Promise<string>
  hasLocalChanges: boolean
  onResetToBaseline: () => void
}

type TicketFilter = 'all' | 'advance' | TicketCategory

const FILTER_OPTIONS: { value: TicketFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'advance', label: '必买' },
  { value: 'entry', label: '门票' },
  { value: 'internal', label: '园内' },
  { value: 'transit', label: '交通' },
]

const CATEGORY_TEXT: Record<TicketCategory, string> = {
  entry: '景点门票',
  internal: '园内消费 · 索道 / 车 / 讲解 / 演艺',
  transit: '跨城 / 市内交通',
}

function formatBookingBadge(item: TicketItem): string {
  if (!item.bookingDate) return '现场/随刷'
  const [, m, d] = item.bookingDate.split('-')
  return item.bookingTime ? `${m}.${d} ${item.bookingTime}` : `${m}.${d}`
}

export function TicketChecklistSection({
  tickets,
  checkedIds,
  onToggleChecked,
  onOpenStopDetail,
  onExportConfirmations,
  hasLocalChanges,
  onResetToBaseline,
}: TicketChecklistSectionProps) {
  const [filter, setFilter] = useState<TicketFilter>('all')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [exportedJustNow, setExportedJustNow] = useState(false)

  const readyCount = tickets.filter((t) => checkedIds[t.id]).length

  const visibleTickets = tickets.filter((t) => {
    if (selectedDate === 'onsite' && t.bookingDate) return false
    if (selectedDate && selectedDate !== 'onsite' && t.bookingDate !== selectedDate) return false
    if (filter === 'all') return true
    if (filter === 'advance') return t.required
    return t.category === filter
  })

  const handleExport = async () => {
    await onExportConfirmations()
    setExportedJustNow(true)
    setTimeout(() => setExportedJustNow(false), 2000)
  }

  return (
    <section
      id="tickets-section"
      aria-labelledby="tickets-heading"
      className="scroll-mt-36 space-y-5 border-t-2 border-[var(--pd-color-ink)] pt-6 sm:scroll-mt-24"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold tracking-wider text-[var(--pd-color-accent)] tabular-nums">
            已备妥 {readyCount} / {tickets.length} 项
          </p>
          <h2
            id="tickets-heading"
            className="text-xl font-semibold tracking-tight text-[var(--pd-color-ink)] sm:text-2xl"
          >
            全程购票与预约清单
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GlassButton
            size="md"
            material={exportedJustNow ? 'tinted' : 'clear'}
            className={`max-sm:h-11 ${
              exportedJustNow
                ? 'bg-[var(--pd-color-success)] text-[var(--pd-color-accent-ink)]'
                : ''
            }`}
            iconPosition="start"
            icon={
              <HugeiconsIcon
                icon={exportedJustNow ? CheckmarkBadge01Icon : Copy01Icon}
                aria-hidden="true"
              />
            }
            onClick={handleExport}
          >
            {exportedJustNow ? '已复制 JSON' : '导出确认状态'}
          </GlassButton>

          <GlassButton
            size="md"
            className="max-sm:h-11"
            disabled={!hasLocalChanges}
            iconPosition="start"
            icon={<HugeiconsIcon icon={GlobalRefreshIcon} aria-hidden="true" />}
            onClick={onResetToBaseline}
          >
            恢复基准状态
          </GlassButton>

          <GlassTabs
            size="md"
            className="max-sm:[&_button]:h-11 max-sm:[&_button]:px-3"
            value={filter}
            onValueChange={setFilter}
            options={FILTER_OPTIONS}
            aria-label="筛选购票清单场景"
          />
        </div>
      </div>

      {/* 2-Week Visual Booking Calendar */}
      <BookingCalendar
        tickets={tickets}
        checkedIds={checkedIds}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      {visibleTickets.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--pd-color-border)] px-3 py-6 text-sm text-[var(--pd-color-ink-muted)]">
          <span>当前日期与分类组合下无购票项目</span>
          <GlassButton
            size="sm"
            onClick={() => {
              setFilter('all')
              setSelectedDate(null)
            }}
          >
            显示全部 ({tickets.length})
          </GlassButton>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--pd-color-border)] border-y border-[var(--pd-color-border)]">
          {visibleTickets.map((item) => {
            const checked = Boolean(checkedIds[item.id])

            return (
              <li
                key={item.id}
                id={`ticket-${item.id}`}
                className="scroll-mt-24 space-y-3 px-3 py-4"
              >
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-x-4">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 pl-8 text-xs text-[var(--pd-color-ink-muted)]">
                      <span className="font-mono font-semibold text-[var(--pd-color-accent)] tabular-nums">
                        {item.dayLabel}
                      </span>
                      <span>·</span>
                      <span
                        className={`font-mono tabular-nums ${
                          item.bookingUrgent && !checked
                            ? 'font-semibold text-[var(--pd-color-danger)]'
                            : ''
                        }`}
                      >
                        {formatBookingBadge(item)}
                      </span>
                      <span>·</span>
                      <span>{CATEGORY_TEXT[item.category]}</span>
                      <span>·</span>
                      <span>{item.required ? '必买 / 必约' : '按需选购'}</span>
                    </div>

                    <Checkbox
                      shape="circle"
                      size="md"
                      checked={checked}
                      onChange={() => onToggleChecked(item.id)}
                      label={item.name}
                    />
                  </div>

                  <span className="shrink-0 pl-8 font-mono text-sm font-semibold tabular-nums text-[var(--pd-color-ink)] sm:pl-0 sm:pt-5">
                    {item.price}
                  </span>
                </div>

                <dl className="grid grid-cols-1 gap-y-1.5 pl-8 text-xs leading-relaxed text-[var(--pd-color-ink)] sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-x-4">
                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">购买渠道</dt>
                  <dd>{item.channel}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">放票时机</dt>
                  <dd className="tabular-nums">{item.timing}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">核验方式</dt>
                  <dd>{item.entryMethod}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">防坑提示</dt>
                  <dd className="text-[var(--pd-color-ink-muted)]">{item.tip}</dd>
                </dl>

                <div className="flex flex-wrap items-center gap-2.5 pl-8 pt-0.5">
                  <GlassButton
                    size="sm"
                    className="max-sm:h-11"
                    iconPosition="start"
                    icon={<HugeiconsIcon icon={Location01Icon} aria-hidden="true" />}
                    onClick={() => onOpenStopDetail(item.stopId)}
                  >
                    查看站点详情
                  </GlassButton>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
