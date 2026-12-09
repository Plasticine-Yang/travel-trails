import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Location01Icon } from '@hugeicons/core-free-icons'
import { Checkbox, GlassButton, GlassTabs } from '@/components/liquid-glass'
import type { TicketCategory, TicketItem } from '@/data/trips'

interface TicketChecklistSectionProps {
  tickets: TicketItem[]
  checkedIds: Record<string, boolean>
  onToggleChecked: (id: string) => void
  highlightedTicketId: string | null
  onOpenStopDetail: (stopId: string) => void
  onCopyChannel: (label: string, text: string) => void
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

export function TicketChecklistSection({
  tickets,
  checkedIds,
  onToggleChecked,
  highlightedTicketId,
  onOpenStopDetail,
  onCopyChannel,
}: TicketChecklistSectionProps) {
  const [filter, setFilter] = useState<TicketFilter>('all')

  const readyCount = tickets.filter((t) => checkedIds[t.id]).length

  const visibleTickets = tickets.filter((t) => {
    if (filter === 'all') return true
    if (filter === 'advance') return t.required
    return t.category === filter
  })

  return (
    <section
      id="tickets-section"
      aria-labelledby="tickets-heading"
      className="scroll-mt-36 space-y-6 border-t-2 border-[var(--pd-color-ink)] pt-6 sm:scroll-mt-24"
    >
      <div className="flex flex-col gap-4">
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
          <p className="max-w-[64ch] text-sm text-[var(--pd-color-ink-muted)]">
            独立梳理景点门票、景区内索道/小交通/讲解/演艺、白马寺接驳专线与跨城包车乘车票，勾选状态本地保存。
          </p>
        </div>

        <div className="flex">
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

      <ul className="divide-y divide-[var(--pd-color-border)] border-y border-[var(--pd-color-border)]">
        {visibleTickets.map((item) => {
          const checked = Boolean(checkedIds[item.id])
          const isHighlighted = highlightedTicketId === item.id

          return (
            <li
              key={item.id}
              id={`ticket-${item.id}`}
              className={`scroll-mt-24 space-y-3 py-4 transition-colors duration-200 ${
                isHighlighted ? 'stop-highlight -mx-3 rounded-[var(--pd-radius-sm)] px-3' : ''
              }`}
            >
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-x-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 pl-8 text-xs text-[var(--pd-color-ink-muted)]">
                    <span className="font-mono font-semibold text-[var(--pd-color-accent)] tabular-nums">
                      {item.dayLabel}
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
                {item.copyKeyword && (
                  <GlassButton
                    size="sm"
                    className="max-sm:h-11"
                    iconPosition="start"
                    icon={<HugeiconsIcon icon={Copy01Icon} aria-hidden="true" />}
                    onClick={() => onCopyChannel('购票渠道名', item.copyKeyword!)}
                  >
                    复制「{item.copyKeyword}」
                  </GlassButton>
                )}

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
    </section>
  )
}
