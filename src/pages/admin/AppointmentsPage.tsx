import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Filter,
  Loader2,
  Mail,
  Phone,
  Search,
  StickyNote,
  X,
  XCircle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Appointment, AppointmentStatus, Service } from '../../types/database'
import StatusPill from '../../components/admin/StatusPill'
import SectionHeader from '../../components/admin/SectionHeader'
import EmptyState from '../../components/admin/EmptyState'
import Drawer from '../../components/admin/Drawer'
import { useToast } from '../../context/ToastProvider'
import { initialsFrom, safeFormatDate, safeFormatTime } from '../../lib/format'
import { useBusinessToday } from '../../lib/useBusinessToday'

interface Joined extends Appointment {
  services: Pick<Service, 'name' | 'duration_minutes' | 'price'> | null
}

type FilterValue = AppointmentStatus | 'all' | 'today' | 'upcoming'

const STATUS_FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function AppointmentsPage() {
  const [items, setItems] = useState<Joined[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterValue>('upcoming')
  const [search, setSearch] = useState('')
  const [active, setActive] = useState<Joined | null>(null)
  const [updating, setUpdating] = useState(false)
  const { toast } = useToast()

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('appointments')
      .select('*, services:service_id (name, duration_minutes, price)')
      .order('appointment_date', { ascending: true })
      .order('start_time', { ascending: true })
    if (!error) setItems((data ?? []) as unknown as Joined[])
    else toast('Could not load appointments', 'error')
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const today = useBusinessToday()

  const filtered = useMemo(() => {
    let list = items
    if (filter === 'today') list = list.filter((a) => a.appointment_date === today)
    else if (filter === 'upcoming')
      list = list.filter(
        (a) =>
          a.appointment_date >= today && a.status !== 'cancelled' && a.status !== 'completed'
      )
    else if (filter !== 'all') list = list.filter((a) => a.status === filter)

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (a) =>
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          (a.services?.name ?? '').toLowerCase().includes(q)
      )
    }
    return list
  }, [items, filter, today, search])

  const counts = useMemo(() => {
    const map = { all: items.length, pending: 0, confirmed: 0, completed: 0, cancelled: 0 }
    for (const a of items) map[a.status]++
    return map
  }, [items])

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdating(true)
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id)
    if (error) {
      // The row keeps its previous status; 23P01 = overlaps another booking.
      toast(error.code === '23P01' ? 'This time overlaps another booking.' : 'Could not update status', 'error')
    } else {
      toast(`Status set to ${status}`, 'success')
      setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
      setActive((prev) => (prev && prev.id === id ? { ...prev, status } : prev))
    }
    setUpdating(false)
  }

  return (
    <div>
      <SectionHeader
        title="Appointments"
        description="Filter, review, and update the status of every booking that hits the studio."
        actions={
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-bone-100/10 bg-white/[0.03] px-3 py-1.5 text-[12px] text-bone-300/70 sm:flex">
              <Filter size={12} /> {filtered.length} of {items.length}
            </div>
          </div>
        }
      />

      {/* Filters + search */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bone-300/50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone…"
            className="h-10 w-64 rounded-xl border border-bone-100/10 bg-white/[0.03] pl-9 pr-3 text-[13px] placeholder:text-bone-300/40 focus:border-bone-100/20 focus:outline-none"
          />
        </div>

        <div className="scrollbar-thin flex max-w-full overflow-x-auto rounded-full border border-bone-100/10 bg-white/[0.03] p-1">
          {STATUS_FILTERS.map((f) => {
            const isActive = filter === f.value
            const count =
              f.value === 'all'
                ? counts.all
                : f.value === 'today'
                ? items.filter((a) => a.appointment_date === today).length
                : f.value === 'upcoming'
                ? items.filter(
                    (a) =>
                      a.appointment_date >= today &&
                      a.status !== 'cancelled' &&
                      a.status !== 'completed'
                  ).length
                : (counts as any)[f.value] ?? 0
            return (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={[
                  'inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition',
                  isActive
                    ? 'bg-bone-50 text-ink-950'
                    : 'text-bone-200 hover:bg-white/[0.06]',
                ].join(' ')}
              >
                {f.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    isActive ? 'bg-ink-950/10 text-ink-700' : 'bg-white/5 text-bone-300/70'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60">
        {loading ? (
          <div className="grid place-items-center py-20">
            <Loader2 className="animate-spin text-volt-300" size={24} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarDays}
              title="No appointments match"
              description="Try a different filter or clear the search to see everything."
            />
          </div>
        ) : (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-bone-100/10 bg-white/[0.02] text-left">
                  <Th>Client</Th>
                  <Th>Program</Th>
                  <Th>Date</Th>
                  <Th>Time</Th>
                  <Th>Contact</Th>
                  <Th>Status</Th>
                  <Th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => setActive(a)}
                    className="cursor-pointer border-b border-bone-100/5 transition hover:bg-white/[0.025]"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-volt-300/15 font-mono text-[11px] font-bold text-volt-200">
                          {initialsFrom(a.full_name)}
                        </span>
                        <div>
                          <div className="text-[13.5px] font-semibold text-bone-50">
                            {a.full_name}
                          </div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-bone-300/50">
                            ID · {a.id.slice(0, 6)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-bone-100">
                      {a.services?.name ?? '—'}
                      <div className="text-[11px] text-bone-300/60">
                        {a.services?.duration_minutes ?? 0} min
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-bone-100">
                      {safeFormatDate(a.appointment_date, 'MMM d, yyyy')}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-bone-100">
                      {safeFormatTime(a.start_time)} – {safeFormatTime(a.end_time)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-[12.5px] text-bone-100">{a.email}</div>
                      <div className="text-[11.5px] text-bone-300/60">{a.phone}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill status={a.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="text-[12px] text-bone-300/60">View →</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Drawer
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.full_name ?? 'Appointment'}
        subtitle="Review, confirm, or release this session."
        size="lg"
        footer={
          active && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(['confirmed', 'completed'] as AppointmentStatus[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(active.id, s)}
                    disabled={updating || active.status === s}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition disabled:opacity-50 ${
                      s === 'confirmed'
                        ? 'bg-volt-300 text-ink-950 hover:bg-volt-200'
                        : 'border border-bone-100/15 bg-white/[0.04] text-bone-50 hover:bg-white/[0.08]'
                    }`}
                  >
                    {s === 'confirmed' ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <CheckCircle2 size={13} />
                    )}
                    Mark {s}
                  </button>
                ))}
              </div>
              <button
                onClick={() => updateStatus(active.id, 'cancelled')}
                disabled={updating || active.status === 'cancelled'}
                className="inline-flex items-center gap-1.5 rounded-full border border-ember-400/30 bg-ember-500/10 px-3.5 py-2 text-[12.5px] font-semibold text-ember-300 transition hover:bg-ember-500/15 disabled:opacity-50"
              >
                <XCircle size={13} />
                Cancel session
              </button>
            </div>
          )
        }
      >
        {active && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-bone-100/10 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                    Program
                  </div>
                  <div className="mt-1 text-lg font-bold text-bone-50">
                    {active.services?.name ?? '—'}
                  </div>
                </div>
                <StatusPill status={active.status} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <Detail icon={CalendarDays} label="Date" value={safeFormatDate(active.appointment_date)} />
                <Detail
                  icon={Clock}
                  label="Time"
                  value={`${safeFormatTime(active.start_time)} – ${safeFormatTime(active.end_time)}`}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-bone-100/10 bg-white/[0.03] p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                Client
              </div>
              <div className="mt-1 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-volt-300/15 font-mono text-[12px] font-bold text-volt-200">
                  {initialsFrom(active.full_name)}
                </span>
                <div>
                  <div className="text-base font-bold text-bone-50">{active.full_name}</div>
                  <div className="text-[12px] text-bone-300/70">
                    Booked {safeFormatDate(active.created_at, 'MMM d, yyyy')}
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Contact icon={Mail} label="Email" value={active.email} href={`mailto:${active.email}`} />
                <Contact icon={Phone} label="Phone" value={active.phone} href={`tel:${active.phone}`} />
              </div>
            </div>

            {active.notes && (
              <div className="rounded-2xl border border-bone-100/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                  <StickyNote size={12} /> Client notes
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-bone-100">
                  {active.notes}
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-bone-100/10 bg-white/[0.03] p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                Quick set status
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(['pending', 'confirmed', 'completed', 'cancelled'] as AppointmentStatus[]).map(
                  (s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(active.id, s)}
                      disabled={updating || active.status === s}
                      className={[
                        'rounded-full border px-3 py-1.5 text-[12px] font-medium capitalize transition disabled:opacity-50',
                        active.status === s
                          ? 'border-volt-300/60 bg-volt-300/15 text-volt-200'
                          : 'border-bone-100/10 bg-white/[0.03] text-bone-200 hover:border-bone-100/20',
                      ].join(' ')}
                    >
                      {s}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="px-4 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bone-300/60">
      {children}
    </th>
  )
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.04] text-volt-300">
        <Icon size={14} />
      </span>
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
          {label}
        </div>
        <div className="text-[13.5px] font-semibold text-bone-50">{value}</div>
      </div>
    </div>
  )
}

function Contact({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Mail
  label: string
  value: string
  href: string
}) {
  return (
    <a
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-bone-100/10 bg-ink-900/40 px-3 py-2.5 text-left transition hover:border-bone-100/20 hover:bg-ink-900/70"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.04] text-volt-300">
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
          {label}
        </div>
        <div className="truncate text-[13px] text-bone-50">{value}</div>
      </div>
    </a>
  )
}
