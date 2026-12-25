import { useEffect, useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Location01Icon,
  Luggage01Icon,
  Route01Icon,
  Search01Icon,
  Ticket02Icon,
} from '@hugeicons/core-free-icons'
import { Dialog } from './Dialog'
import { Badge } from './Badge'
import type { TripRecord } from '@/data/trips'

export type CommandAction =
  | { type: 'nav-portal' }
  | { type: 'nav-trip'; slug: string }
  | { type: 'section'; sectionId: string }
  | { type: 'stop'; stopId: string }
  | { type: 'luggage'; luggageId: string }
  | { type: 'ticket'; ticketId: string }

interface PaletteItem {
  id: string
  group: string
  title: string
  subtitle: string
  keywords: string
  action: CommandAction
  kind: 'section' | 'stop' | 'luggage' | 'ticket'
}

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trip: TripRecord
  onExecute: (action: CommandAction) => void
}

export function CommandPalette({
  open,
  onOpenChange,
  trip,
  onExecute,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const items = useMemo<PaletteItem[]>(() => {
    const out: PaletteItem[] = [
      {
        id: 'sec-portal',
        group: '导航',
        title: '行程总览',
        subtitle: '返回海报总览入口',
        keywords: 'portal home overview 总览 首页',
        action: { type: 'nav-portal' },
        kind: 'section',
      },
      {
        id: 'sec-map',
        group: '导航',
        title: '路线地图与分段里程',
        subtitle: '跳转至交互式路线图',
        keywords: 'map route 地图 路线 里程',
        action: { type: 'section', sectionId: 'map-section' },
        kind: 'section',
      },
      {
        id: 'sec-timeline',
        group: '导航',
        title: '四天时间轴',
        subtitle: '跳转至可缩放四天日程轨道',
        keywords: 'timeline schedule 时间轴 日程',
        action: { type: 'section', sectionId: 'timeline-section' },
        kind: 'section',
      },
      {
        id: 'sec-calendar',
        group: '导航',
        title: '购票日历',
        subtitle: '跳转至两周放票截止日历',
        keywords: 'calendar booking 日历 放票',
        action: { type: 'section', sectionId: 'calendar-section' },
        kind: 'section',
      },
      {
        id: 'sec-tickets',
        group: '导航',
        title: '全程购票与预约清单',
        subtitle: `共 ${trip.tickets.length} 项票务与预约`,
        keywords: 'ticket list 购票 清单 预约',
        action: { type: 'section', sectionId: 'tickets-section' },
        kind: 'section',
      },
    ]

    for (const day of trip.dayPlans) {
      for (const stop of day.stops) {
        out.push({
          id: `stop-${stop.id}`,
          group: '站点',
          title: stop.title,
          subtitle: `${day.label} · ${stop.timeSpan} · ${stop.location}`,
          keywords: `${day.label} ${stop.title} ${stop.location} ${stop.badge}`,
          action: { type: 'stop', stopId: stop.id },
          kind: 'stop',
        })
      }
    }

    for (const lp of trip.luggagePoints) {
      out.push({
        id: `lug-${lp.id}`,
        group: '寄存',
        title: lp.title,
        subtitle: `${lp.dayLabel} · ${lp.badge} · ${lp.cost}`,
        keywords: `${lp.dayLabel} ${lp.title} ${lp.location} ${lp.badge} 行李 寄存`,
        action: { type: 'luggage', luggageId: lp.id },
        kind: 'luggage',
      })
    }

    for (const ticket of trip.tickets) {
      out.push({
        id: `tkt-${ticket.id}`,
        group: '票务',
        title: ticket.name,
        subtitle: `${ticket.dayLabel} · ${ticket.price} · ${ticket.channel}`,
        keywords: `${ticket.dayLabel} ${ticket.name} ${ticket.channel} ${ticket.price}`,
        action: { type: 'ticket', ticketId: ticket.id },
        kind: 'ticket',
      })
    }

    return out
  }, [trip])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 14)
    return items
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.subtitle.toLowerCase().includes(q) ||
          it.keywords.toLowerCase().includes(q),
      )
      .slice(0, 20)
  }, [items, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIdx(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  const runItem = (item: PaletteItem) => {
    onOpenChange(false)
    onExecute(item.action)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      ariaLabelledBy="command-palette-title"
      className="w-[min(38rem,calc(100%-1.5rem))]"
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2 border-b-[1.5px] border-[var(--pd-color-ink)] bg-[var(--pd-color-stage-deep)] p-[17px]">
          <h2 id="command-palette-title" className="sr-only">
            快速搜索行程节点、寄存点与购票项
          </h2>
          <div className="ui-input-shell flex flex-1 items-center gap-2 px-3 py-2">
            <HugeiconsIcon
              icon={Search01Icon}
              className="size-4 shrink-0 text-[var(--pd-color-ink)]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setActiveIdx((i) => Math.min(filtered.length - 1, i + 1))
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  setActiveIdx((i) => Math.max(0, i - 1))
                } else if (e.key === 'Enter' && filtered[activeIdx]) {
                  e.preventDefault()
                  runItem(filtered[activeIdx])
                }
              }}
              placeholder="搜索站点、寄存点、门票或区块..."
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--pd-color-ink)] placeholder:text-[var(--pd-color-ink-secondary)]"
            />
          </div>
          <Badge variant="yellow">ESC</Badge>
        </div>

        <div className="max-h-[55dvh] overflow-y-auto p-2 thin-scroll">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-[var(--pd-color-ink-secondary)]">
              未找到匹配结果，请尝试其他关键词。
            </p>
          ) : (
            <ul role="listbox" aria-label="搜索结果" className="space-y-1">
              {filtered.map((item, idx) => {
                const active = idx === activeIdx
                const icon =
                  item.kind === 'stop'
                    ? Location01Icon
                    : item.kind === 'luggage'
                      ? Luggage01Icon
                      : item.kind === 'ticket'
                        ? Ticket02Icon
                        : Route01Icon
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => runItem(item)}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-[var(--pd-radius-sm)] border px-3 py-2.5 text-left transition-colors duration-100 max-sm:min-h-11 ${
                        active
                          ? 'border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)]'
                          : 'border-transparent bg-transparent text-[var(--pd-color-ink)] hover:bg-[var(--pd-color-buttery)]'
                      }`}
                    >
                      <HugeiconsIcon
                        icon={icon}
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{item.title}</span>
                        <span
                          className={`block truncate text-xs ${
                            active
                              ? 'text-[var(--pd-color-ink-pure)]'
                              : 'text-[var(--pd-color-ink-secondary)]'
                          }`}
                        >
                          {item.subtitle}
                        </span>
                      </span>
                      <Badge variant={active ? 'ink' : 'stamp'}>{item.group}</Badge>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </Dialog>
  )
}
