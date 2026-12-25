import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkBadge01Icon,
  Copy01Icon,
  GlobalRefreshIcon,
  Location01Icon,
} from '@hugeicons/core-free-icons'
import { Badge, Button, Card, CardBody, CardHeader, Checkbox, SegmentedControl } from '@/components/ui'
import type { TicketCategory, TicketItem } from '@/data/trips'

interface TicketChecklistSectionProps {
  tickets: TicketItem[]
  checkedIds: Record<string, boolean>
  selectedDate: string | null
  onClearDate: () => void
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
  internal: '园内消费',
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
  selectedDate,
  onClearDate,
  onToggleChecked,
  onOpenStopDetail,
  onExportConfirmations,
  hasLocalChanges,
  onResetToBaseline,
}: TicketChecklistSectionProps) {
  const [filter, setFilter] = useState<TicketFilter>('all')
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
    <Card id="tickets-section" className="scroll-mt-24 overflow-hidden">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="tickets-heading"
              className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] text-[var(--pd-color-ink)]"
            >
              全程购票与预约清单
            </h2>
            <Badge variant="solid" className="font-mono tabular-nums">
              {readyCount} / {tickets.length} 已备妥
            </Badge>
          </div>
          <p className="text-sm leading-5 text-[var(--pd-color-ink-muted)]">
            勾选进度自动保存在本机浏览器；点击导出可复制 JSON 同步清单。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={exportedJustNow ? 'primary' : 'secondary'}
            size="sm"
            iconStart={
              <HugeiconsIcon
                icon={exportedJustNow ? CheckmarkBadge01Icon : Copy01Icon}
                aria-hidden="true"
              />
            }
            onClick={handleExport}
          >
            {exportedJustNow ? '已复制 JSON' : '导出确认状态'}
          </Button>

          <Button
            variant="destructive"
            size="sm"
            disabled={!hasLocalChanges}
            iconStart={<HugeiconsIcon icon={GlobalRefreshIcon} aria-hidden="true" />}
            onClick={onResetToBaseline}
          >
            恢复基准状态
          </Button>
        </div>
      </CardHeader>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pd-color-border)] bg-[var(--pd-color-surface)] px-5 py-3">
        <div className="overflow-x-auto thin-scroll">
          <SegmentedControl
            compact
            value={filter}
            options={FILTER_OPTIONS}
            onValueChange={setFilter}
            aria-label="筛选购票清单场景"
          />
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--pd-color-ink-muted)]">
          当前显示 {visibleTickets.length} 项
        </span>
      </div>

      <CardBody className="p-0">
        {visibleTickets.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-[var(--pd-color-ink-muted)]">
            <span>当前日期与分类组合下无购票项目</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFilter('all')
                onClearDate()
              }}
            >
              显示全部 ({tickets.length})
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--pd-color-border)]">
            {visibleTickets.map((item) => {
              const checked = Boolean(checkedIds[item.id])
              const isUrgent = Boolean(item.bookingUrgent && !checked)

              return (
                <li
                  key={item.id}
                  id={`ticket-${item.id}`}
                  className="scroll-mt-24 space-y-3 px-5 py-5"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-x-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 pl-7">
                        <Badge variant="solid" className="font-mono">
                          {item.dayLabel}
                        </Badge>
                        <Badge
                          variant={isUrgent ? 'destructive' : 'outline'}
                          className="font-mono tabular-nums"
                        >
                          {formatBookingBadge(item)}
                        </Badge>
                        <span className="text-xs text-[var(--pd-color-ink-muted)]">
                          {CATEGORY_TEXT[item.category]} · {item.required ? '必买 / 必约' : '按需选购'}
                        </span>
                      </div>

                      <Checkbox
                        checked={checked}
                        onChange={() => onToggleChecked(item.id)}
                        label={item.name}
                      />
                    </div>

                    <span className="shrink-0 pl-7 font-mono text-sm font-semibold tabular-nums text-[var(--pd-color-ink)] sm:pl-0 sm:pt-7">
                      {item.price}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 gap-y-1.5 pl-7 text-sm leading-5 sm:grid-cols-[88px_minmax(0,1fr)] sm:gap-x-4">
                    <dt className="text-[var(--pd-color-ink-muted)]">购买渠道</dt>
                    <dd className="max-w-[68ch] text-[var(--pd-color-ink)]">{item.channel}</dd>

                    <dt className="text-[var(--pd-color-ink-muted)]">放票时机</dt>
                    <dd className="max-w-[68ch] tabular-nums text-[var(--pd-color-ink)]">{item.timing}</dd>

                    <dt className="text-[var(--pd-color-ink-muted)]">核验方式</dt>
                    <dd className="max-w-[68ch] text-[var(--pd-color-ink)]">{item.entryMethod}</dd>

                    <dt className="text-[var(--pd-color-ink-muted)]">防坑提示</dt>
                    <dd className="max-w-[68ch] text-[var(--pd-color-ink-muted)]">{item.tip}</dd>
                  </dl>

                  <div className="flex flex-wrap items-center gap-2 pl-7 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      iconStart={<HugeiconsIcon icon={Location01Icon} aria-hidden="true" />}
                      onClick={() => onOpenStopDetail(item.stopId)}
                    >
                      查看站点详情
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}
