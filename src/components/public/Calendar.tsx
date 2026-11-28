import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  addMonths,
  endOfMonth,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
} from 'date-fns'
import { useMemo, useState } from 'react'
import type { BlockedDate, BusinessHour } from '../../types/database'
import { toDateString } from '../../lib/format'
import { businessNow } from '../../lib/businessTime'

interface Props {
  selected: Date | null
  onSelect: (d: Date) => void
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  noticeHours: number
  timeZone?: string
}

export default function Calendar({
  selected,
  onSelect,
  businessHours,
  blockedDates,
  noticeHours,
  timeZone,
}: Props) {
  const [view, setView] = useState<Date>(selected ?? businessNow(timeZone))

  const days = useMemo(() => {
    const start = startOfMonth(view)
    const end = endOfMonth(view)
    const startWeekday = start.getDay()
    const total = end.getDate()
    const cells: Array<{ date: Date | null }> = []
    for (let i = 0; i < startWeekday; i++) cells.push({ date: null })
    for (let d = 1; d <= total; d++) {
      cells.push({ date: new Date(view.getFullYear(), view.getMonth(), d) })
    }
    while (cells.length % 7 !== 0) cells.push({ date: null })
    return cells
  }, [view])

  const today = startOfDay(businessNow(timeZone))
  const minBookable = new Date(today.getTime() + (noticeHours - 24) * 60 * 60 * 1000)

  const blocked = new Set(blockedDates.map((b) => b.blocked_date))
  const closedDays = new Set(
    businessHours.filter((h) => !h.is_open).map((h) => h.weekday)
  )

  const isDisabled = (d: Date) => {
    if (isBefore(d, today)) return true
    if (closedDays.has(d.getDay())) return true
    if (blocked.has(toDateString(d))) return true
    if (isBefore(d, startOfDay(minBookable))) return true
    return false
  }

  return (
    <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60 p-4">
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => setView(addMonths(view, -1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-bone-100/10 bg-white/5 text-bone-100 transition hover:border-bone-100/20 hover:bg-white/10"
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
            Select date
          </div>
          <div className="text-base font-bold text-bone-50">{format(view, 'MMMM yyyy')}</div>
        </div>
        <button
          onClick={() => setView(addMonths(view, 1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-bone-100/10 bg-white/5 text-bone-100 transition hover:border-bone-100/20 hover:bg-white/10"
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7 text-center">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/50">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((c, i) => {
          if (!c.date) return <div key={i} className="h-10" />
          const isToday = isSameDay(c.date, today)
          const isSel = selected && isSameDay(c.date, selected)
          const inMonth = isSameMonth(c.date, view)
          const disabled = isDisabled(c.date)
          return (
            <button
              key={i}
              onClick={() => !disabled && onSelect(c.date!)}
              disabled={disabled}
              className={[
                'relative h-10 rounded-xl text-sm transition-all',
                disabled
                  ? 'cursor-not-allowed text-bone-300/20 line-through decoration-bone-300/30'
                  : 'text-bone-100 hover:bg-white/5',
                !inMonth && !disabled ? 'text-bone-300/40' : '',
                isSel
                  ? '!bg-volt-300 !text-ink-950 font-bold shadow-[0_8px_24px_-8px_rgba(191,255,63,0.5)]'
                  : '',
                isToday && !isSel ? 'ring-1 ring-bone-100/20' : '',
              ].join(' ')}
            >
              {c.date.getDate()}
              {isToday && !isSel && (
                <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-volt-300" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
