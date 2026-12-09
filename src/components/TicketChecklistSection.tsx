import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkCircle02Icon,
  Copy01Icon,
  Location01Icon,
} from '@hugeicons/core-free-icons'
import { GlassTabs } from '@/components/liquid-glass'
import type { TicketCategory, TicketItem } from '@/data/trips'

interface TicketChecklistSectionProps {
  tripSlug: string
  tickets: TicketItem[]
  highlightedTicketId: string | null
  onSelectStop: (stopId: string, dayId: string) => void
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
  tripSlug,
  tickets,
  highlightedTicketId,
  onSelectStop,
  onCopyChannel,
}: TicketChecklistSectionProps) {
  const storageKey = `travel-trails-tickets-v2-${tripSlug}`
  const [filter, setFilter] = useState<TicketFilter>('all')
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {}
    try {
      const raw = localStorage.getItem(storageKey)
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedIds))
    } catch {
      // ignore storage errors
    }
  }, [checkedIds, storageKey])

  const toggleChecked = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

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
      className="scroll-mt-32 space-y-6 border-t-2 border-[var(--pd-color-ink)] pt-6 sm:scroll-mt-24"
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
            独立梳理景点门票、景区内索道/小交通/讲解/演艺与跨城包车乘车票，勾选状态本地保存。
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
              className={`scroll-mt-24 py-4 transition-colors duration-200 ${
                isHighlighted ? 'stop-highlight px-3 -mx-3 rounded-[var(--pd-radius-sm)]' : ''
              }`}
            >
              <div className="flex items-start gap-2 sm:gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  aria-label={`标记「${item.name}」为${checked ? '未备妥' : '已备妥'}`}
                  onClick={() => toggleChecked(item.id)}
                  className="mt-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:text-[var(--pd-color-accent)]"
                >
                  {checked ? (
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      className="size-5 text-[var(--pd-color-success)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-5 rounded-full border-2 border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)]"
                    />
                  )}
                </button>

                <div className="min-w-0 flex-1 space-y-2.5 pt-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--pd-color-ink-muted)]">
                        <span className="font-mono font-semibold text-[var(--pd-color-accent)] tabular-nums">
                          {item.dayLabel}
                        </span>
                        <span>·</span>
                        <span>{CATEGORY_TEXT[item.category]}</span>
                        <span>·</span>
                        <span>{item.required ? '必买 / 必约' : '按需选购'}</span>
                      </div>
                      <h3
                        className={`text-[15px] font-semibold leading-snug ${
                          checked
                            ? 'line-through text-[var(--pd-color-ink-muted)]'
                            : 'text-[var(--pd-color-ink)]'
                        }`}
                      >
                        {item.name}
                      </h3>
                    </div>

                    <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[var(--pd-color-ink)]">
                      {item.price}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 gap-y-1.5 text-xs leading-relaxed text-[var(--pd-color-ink)] sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-x-4">
                    <dt className="font-medium text-[var(--pd-color-ink-muted)]">购买渠道</dt>
                    <dd>{item.channel}</dd>

                    <dt className="font-medium text-[var(--pd-color-ink-muted)]">放票时机</dt>
                    <dd className="tabular-nums">{item.timing}</dd>

                    <dt className="font-medium text-[var(--pd-color-ink-muted)]">核验方式</dt>
                    <dd>{item.entryMethod}</dd>

                    <dt className="font-medium text-[var(--pd-color-ink-muted)]">防坑提示</dt>
                    <dd className="text-[var(--pd-color-ink-muted)]">{item.tip}</dd>
                  </dl>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {item.copyKeyword && (
                      <button
                        type="button"
                        onClick={() => onCopyChannel('购票渠道名', item.copyKeyword!)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] px-3.5 text-xs font-medium text-[var(--pd-color-ink)] transition-colors duration-150 hover:border-[var(--pd-color-accent)] hover:text-[var(--pd-color-accent)] sm:min-h-9"
                      >
                        <HugeiconsIcon icon={Copy01Icon} className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>复制「{item.copyKeyword}」</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectStop(item.stopId, item.dayId)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--pd-color-accent)] transition-colors duration-150 hover:bg-[var(--pd-color-surface)] sm:min-h-9"
                    >
                      <HugeiconsIcon icon={Location01Icon} className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>查看行程站点</span>
                    </button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
