import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  CircleDot,
  Dumbbell,
  Loader2,
  Sparkles,
  Users,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Appointment, Service } from '../../types/database'
import StatCard from '../../components/admin/StatCard'
import StatusPill from '../../components/admin/StatusPill'
import { Link } from 'react-router-dom'
import { safeFormatDate, safeFormatTime, initialsFrom } from '../../lib/format'
import { dateKey, parseDateKey } from '../../lib/businessTime'
import { useBusinessToday } from '../../lib/useBusinessToday'

interface Joined extends Appointment {
  services: Pick<Service, 'name' | 'duration_minutes' | 'price'> | null
}

export default function OverviewPage() {
  const [appointments, setAppointments] = useState<Joined[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    Promise.all([
      supabase
        .from('appointments')
        .select('*, services:service_id (name, duration_minutes, price)')
        .order('appointment_date', { ascending: true })
        .order('start_time', { ascending: true }),
      supabase.from('services').select('*'),
    ]).then(([apptRes, svcRes]) => {
      if (!mounted) return
      if (!apptRes.error) setAppointments((apptRes.data ?? []) as unknown as Joined[])
      if (!svcRes.error) setServices((svcRes.data ?? []) as Service[])
      setLoading(false)
    })
    return () => {
      mounted = false
    }
  }, [])

  const today = useBusinessToday()
  const startOfWeek = useMemo(() => {
    const d = parseDateKey(today)
    d.setDate(d.getDate() - d.getDay())
    return dateKey(d)
  }, [today])

  const upcoming = appointments.filter(
    (a) => a.appointment_date >= today && a.status !== 'cancelled' && a.status !== 'completed'
  )
  const pending = appointments.filter((a) => a.status === 'pending')
  const completed = appointments.filter((a) => a.status === 'completed')
  const thisWeek = appointments.filter(
    (a) => a.appointment_date >= startOfWeek && a.status !== 'cancelled'
  )
  const activeServices = services.filter((s) => s.is_active)

  if (loading) {
    return (
      <div className="grid place-items-center py-32 text-bone-300/70">
        <Loader2 className="animate-spin text-volt-300" size={28} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero card */}
      <div className="relative overflow-hidden rounded-3xl border border-bone-100/10 bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950 p-8">
        <div className="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full bg-volt-300/[0.18] blur-[100px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-80 rounded-full bg-ember-500/[0.12] blur-[100px]" />

        <div className="relative grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
              {safeFormatDate(today, 'EEEE · MMM d, yyyy')}
            </div>
            <h2 className="display mt-3 text-[44px] leading-none tracking-tight text-bone-50 sm:text-[56px]">
              Welcome back to the floor.
            </h2>
            <p className="mt-3 max-w-lg text-[14px] text-bone-300/70">
              {upcoming.length > 0
                ? `You have ${upcoming.length} upcoming session${upcoming.length === 1 ? '' : 's'}, ${pending.length} pending review.`
                : 'No upcoming sessions yet — your schedule is clear.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Link to="/admin/appointments" className="btn-primary !py-2.5 !px-4 !text-[13px]">
                Review pending
                <ArrowUpRight size={13} strokeWidth={2.5} />
              </Link>
              <Link to="/admin/services" className="btn-secondary !py-2.5 !px-4 !text-[13px]">
                Manage programs
              </Link>
            </div>
          </div>
          <div className="md:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <MiniMetric label="This week" value={thisWeek.length} icon={CalendarRange} />
              <MiniMetric label="Pending" value={pending.length} icon={CircleDot} accent="ember" />
              <MiniMetric label="Completed" value={completed.length} icon={CheckCircle2} accent="volt" />
              <MiniMetric label="Active programs" value={activeServices.length} icon={Dumbbell} />
            </div>
          </div>
        </div>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Upcoming"
          value={upcoming.length}
          icon={CalendarDays}
          accent="volt"
          hint="Confirmed and pending sessions ahead"
        />
        <StatCard
          label="Pending review"
          value={pending.length}
          icon={CircleDot}
          accent="ember"
          hint="Need approval"
        />
        <StatCard
          label="Completed"
          value={completed.length}
          icon={CheckCircle2}
          hint="Lifetime sessions coached"
        />
        <StatCard
          label="Active services"
          value={activeServices.length}
          icon={Dumbbell}
          hint={`${services.length - activeServices.length} inactive`}
        />
      </div>

      {/* Two-up content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-bone-100/10 px-5 py-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                Up next
              </div>
              <div className="text-base font-bold text-bone-50">Upcoming sessions</div>
            </div>
            <Link
              to="/admin/appointments"
              className="text-[12px] font-medium text-bone-200 hover:text-bone-50"
            >
              View all →
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-bone-300/60">
              No upcoming sessions.
            </div>
          ) : (
            <ul className="divide-y divide-bone-100/5">
              {upcoming.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-volt-300/15 font-mono text-[11px] font-bold uppercase tracking-wider text-volt-200">
                    {initialsFrom(a.full_name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-semibold text-bone-50">
                      {a.full_name}
                    </div>
                    <div className="text-[12px] text-bone-300/70">
                      {a.services?.name ?? '—'} · {safeFormatTime(a.start_time)}
                    </div>
                  </div>
                  <div className="hidden text-right text-[12px] text-bone-300/70 sm:block">
                    {safeFormatDate(a.appointment_date)}
                  </div>
                  <StatusPill status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60">
          <div className="flex items-center justify-between border-b border-bone-100/10 px-5 py-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                Pending review
              </div>
              <div className="text-base font-bold text-bone-50">Confirm or release</div>
            </div>
            <Sparkles size={14} className="text-volt-300" />
          </div>
          {pending.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-bone-300/60">
              All caught up.
            </div>
          ) : (
            <ul className="divide-y divide-bone-100/5">
              {pending.slice(0, 5).map((a) => (
                <li key={a.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-bone-50">
                        {a.full_name}
                      </div>
                      <div className="text-[12px] text-bone-300/70">
                        {a.services?.name ?? '—'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[12px] font-semibold text-bone-100">
                        {safeFormatDate(a.appointment_date, 'MMM d')}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-bone-300/60">
                        {safeFormatTime(a.start_time)}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Active programs row */}
      <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
              On the floor
            </div>
            <div className="text-base font-bold text-bone-50">Active programs</div>
          </div>
          <Link
            to="/admin/services"
            className="text-[12px] font-medium text-bone-200 hover:text-bone-50"
          >
            Manage →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activeServices.length === 0 ? (
            <div className="rounded-xl border border-dashed border-bone-100/10 px-5 py-6 text-[13px] text-bone-300/60 sm:col-span-2 lg:col-span-3">
              No active programs yet.
            </div>
          ) : (
            activeServices.slice(0, 6).map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-bone-100/10 bg-white/[0.02] p-4 transition hover:border-bone-100/20 hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <div className="text-[14px] font-semibold text-bone-50">{s.name}</div>
                  <span className="font-mono text-[10px] text-volt-300">${s.price}</span>
                </div>
                <div className="mt-1 text-[12px] text-bone-300/70">
                  {s.duration_minutes} min · 1:1 coaching
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent clients */}
      <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60 p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.04] text-volt-300">
            <Users size={14} />
          </span>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
              Latest bookings
            </div>
            <div className="text-base font-bold text-bone-50">Recent clients</div>
          </div>
        </div>
        {appointments.length === 0 ? (
          <div className="text-[13px] text-bone-300/60">No bookings yet.</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {appointments.slice(0, 8).map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-2 rounded-full border border-bone-100/10 bg-white/[0.03] px-3 py-1.5"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-volt-300/20 font-mono text-[9px] font-bold text-volt-200">
                  {initialsFrom(a.full_name)}
                </span>
                <span className="text-[12px] text-bone-100">{a.full_name}</span>
                <span className="text-[10px] text-bone-300/60">
                  · {safeFormatDate(a.appointment_date, 'MMM d')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function MiniMetric({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string
  value: number | string
  icon: typeof Sparkles
  accent?: 'volt' | 'ember'
}) {
  const tint =
    accent === 'volt'
      ? 'text-volt-300 bg-volt-300/10'
      : accent === 'ember'
      ? 'text-ember-400 bg-ember-500/10'
      : 'text-bone-100 bg-white/[0.05]'
  return (
    <div className="rounded-2xl border border-bone-100/10 bg-ink-900/50 p-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
          {label}
        </span>
        <span className={`grid h-7 w-7 place-items-center rounded-lg ${tint}`}>
          <Icon size={12} />
        </span>
      </div>
      <div className="mt-2 font-display text-3xl tracking-tight text-bone-50">{value}</div>
    </div>
  )
}
