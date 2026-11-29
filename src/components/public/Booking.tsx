import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Phone,
  Sparkles,
  User as UserIcon,
} from 'lucide-react'
import { useEffect, useId, useMemo, useState } from 'react'
import type {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  Service,
  TrainerSettings,
} from '../../types/database'
import { supabase, supabaseConfigured } from '../../lib/supabase'
import { businessNow, resolveTimeZone } from '../../lib/businessTime'
import { buildAvailableSlots, buildBookingPayload, type TimeSlot } from '../../lib/availability'
import { useToast } from '../../context/ToastProvider'
import { formatDuration, formatPrice, safeFormatDate, toDateString } from '../../lib/format'
import { imageForService } from '../../lib/images'
import Calendar from './Calendar'

interface Props {
  services: Service[]
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  settings: TrainerSettings | null
  /** True while the services, hours and settings are still loading. */
  catalogLoading: boolean
  /** The services, hours, blocked dates or settings could not be loaded. */
  loadError: boolean
  /** The load failed because the tables do not exist yet (fresh database). */
  setupMissing: boolean
  onRetryLoad: () => void
  preselectedService: Service | null
  onClearPreselect: () => void
}

type Step = 1 | 2 | 3 | 4

/** How loading the chosen day's busy times went. */
type BusyStatus = 'loading' | 'ready' | 'missing' | 'error'

export default function Booking({
  services,
  businessHours,
  blockedDates,
  settings,
  catalogLoading,
  loadError,
  setupMissing,
  onRetryLoad,
  preselectedService,
  onClearPreselect,
}: Props) {
  const [step, setStep] = useState<Step>(1)
  const [service, setService] = useState<Service | null>(null)
  const [date, setDate] = useState<Date | null>(null)
  const [slot, setSlot] = useState<TimeSlot | null>(null)
  const [appointments, setAppointments] = useState<BookedSlot[]>([])
  const [busyRefresh, setBusyRefresh] = useState(0)
  const [busyStatus, setBusyStatus] = useState<BusyStatus>('loading')
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState<{
    name: string
    service: Service
    slot: TimeSlot
  } | null>(null)
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', notes: '' })
  const { toast } = useToast()
  // undefined while settings load; null when the time zone setting is missing or invalid.
  const timeZone = catalogLoading ? undefined : resolveTimeZone(settings)

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService)
      setStep(2)
      onClearPreselect()
    }
  }, [preselectedService, onClearPreselect])

  // load appointments for selected date
  useEffect(() => {
    setAppointments([])
    if (!date || !service || !supabaseConfigured) {
      setBusyStatus('ready')
      return
    }
    let cancel = false
    setBusyStatus('loading')
    const dateStr = toDateString(date)
    // Busy times only (no customer details), from get_booked_slots() in
    // supabase/schema.sql. Visitors cannot read bookings.
    supabase
      .rpc('get_booked_slots', { p_from: dateStr, p_to: dateStr })
      .then(({ data, error }) => {
        if (cancel) return
        if (error) {
          // Never treat a failed load as "every time is free".
          setBusyStatus(error.code === 'PGRST202' || error.code === '42883' ? 'missing' : 'error')
        } else {
          setAppointments((data ?? []) as BookedSlot[])
          setBusyStatus('ready')
        }
      }, () => {
        if (!cancel) setBusyStatus('error')
      })
    return () => {
      cancel = true
    }
  }, [date, service, busyRefresh])

  const slots = useMemo(() => {
    if (!date || !service || !timeZone || busyStatus !== 'ready') return []
    return buildAvailableSlots({
      date,
      service,
      businessHours,
      blockedDates,
      appointments,
      settings,
      now: businessNow(timeZone),
    })
  }, [date, service, businessHours, blockedDates, appointments, settings, timeZone, busyStatus])

  const reset = () => {
    setStep(1)
    setService(null)
    setDate(null)
    setSlot(null)
    setForm({ full_name: '', email: '', phone: '', notes: '' })
    setConfirmation(null)
  }

  const submit = async () => {
    if (!service || !slot) return
    if (!form.full_name.trim() || !form.email.trim() || !form.phone.trim()) {
      toast('Please fill in your name, email, and phone.', 'error')
      return
    }
    setSubmitting(true)
    try {
      const payload = buildBookingPayload({
        fullName: form.full_name,
        email: form.email,
        phone: form.phone,
        notes: form.notes,
        service,
        slot,
      })
      const { error } = await supabase.from('appointments').insert(payload)
      if (error) {
        if (error.code === '23P01') {
          // Someone took this time a moment ago: refresh busy times and go
          // back to time selection. The details stay filled in.
          toast(error.message || 'That time was just booked. Please choose another time.', 'error')
          setSlot(null)
          setBusyRefresh((n) => n + 1)
          setStep(2)
          return
        }
        toast(error.message || 'Could not submit booking. Please try again.', 'error')
        return
      }
      setConfirmation({ name: form.full_name.trim(), service, slot })
      setStep(4)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err)
      toast('Could not submit booking. Please try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="booking" className="relative overflow-hidden py-24 md:py-32">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-ink-950" />
        <div className="absolute right-0 top-20 h-[400px] w-[600px] rounded-full bg-ember-500/[0.06] blur-[120px]" />
        <div className="absolute -left-20 bottom-0 h-[420px] w-[680px] rounded-full bg-volt-300/[0.07] blur-[120px]" />
      </div>

      <div className="container-x">
        <div className="mb-12 grid grid-cols-1 items-end gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Book a session · 03
            </span>
            <h2 className="display mt-5 text-[56px] leading-none tracking-tight text-bone-50 sm:text-[72px] md:text-[88px]">
              Lock it in.
            </h2>
          </div>
          <p className="text-[15px] leading-relaxed text-bone-300/80 md:col-span-5">
            Pick a program, choose a time that works, and we&rsquo;ll confirm within two hours. New
            clients start with a brief assessment so the first session lands right.
          </p>
        </div>

        {step !== 4 && <Stepper step={step} />}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="card-surface relative overflow-hidden p-6 md:p-9">
              {loadError ? (
                setupMissing ? (
                  <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_SQL_DETAIL} />
                ) : (
                  <LoadErrorNotice onRetry={onRetryLoad} />
                )
              ) : (
              <>
              {step === 1 && (
                <StepServices services={services} selected={service} onPick={(s) => {
                  setService(s)
                  setStep(2)
                }} />
              )}

              {step === 2 && service && (
                <StepDateTime
                  service={service}
                  date={date}
                  onDate={(d) => {
                    setDate(d)
                    setSlot(null)
                  }}
                  slot={slot}
                  onSlot={(s) => setSlot(s)}
                  slots={slots}
                  busyStatus={busyStatus}
                  onRetryBusy={() => setBusyRefresh((n) => n + 1)}
                  timeZone={timeZone}
                  businessHours={businessHours}
                  blockedDates={blockedDates}
                  settings={settings}
                  onBack={() => setStep(1)}
                  onNext={() => slot && setStep(3)}
                />
              )}

              {step === 3 && service && slot && (
                <StepDetails
                  form={form}
                  setForm={setForm}
                  submitting={submitting}
                  onBack={() => setStep(2)}
                  onSubmit={submit}
                />
              )}

              {step === 4 && confirmation && (
                <StepSuccess
                  name={confirmation.name}
                  service={confirmation.service}
                  slot={confirmation.slot}
                  onReset={reset}
                />
              )}
              </>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <Summary service={service} date={date} slot={slot} settings={settings} step={step} />
          </aside>
        </div>
      </div>
    </section>
  )
}

function Stepper({ step }: { step: Step }) {
  const items = [
    { n: 1, label: 'Program' },
    { n: 2, label: 'Date & time' },
    { n: 3, label: 'Your details' },
  ]
  return (
    <div className="mb-8 flex flex-wrap items-center gap-3">
      {items.map((it, idx) => {
        const isActive = step === it.n
        const isDone = step > it.n
        return (
          <div key={it.n} className="flex items-center gap-3">
            <div
              className={[
                'inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-[12px] font-semibold transition-all',
                isActive
                  ? 'border-volt-300/50 bg-volt-300/15 text-volt-200'
                  : isDone
                  ? 'border-bone-100/15 bg-white/[0.04] text-bone-100'
                  : 'border-bone-100/10 bg-transparent text-bone-300/60',
              ].join(' ')}
            >
              <span
                className={[
                  'grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold',
                  isActive
                    ? 'bg-volt-300 text-ink-950'
                    : isDone
                    ? 'bg-bone-100/20 text-bone-50'
                    : 'bg-white/5 text-bone-300/60',
                ].join(' ')}
              >
                {isDone ? <Check size={10} strokeWidth={3} /> : it.n}
              </span>
              {it.label}
            </div>
            {idx < items.length - 1 && (
              <div
                className={`h-px w-6 ${
                  step > it.n ? 'bg-volt-300/40' : 'bg-bone-100/10'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

function StepServices({
  services,
  selected,
  onPick,
}: {
  services: Service[]
  selected: Service | null
  onPick: (s: Service) => void
}) {
  return (
    <div>
      <h3 className="mb-1 text-2xl font-bold text-bone-50">Choose your training</h3>
      <p className="mb-6 text-[13px] text-bone-300/70">
        Select the program you&rsquo;d like to book. New here? Start with an assessment.
      </p>
      {services.length === 0 ? (
        <div className="rounded-2xl border border-bone-100/10 bg-white/[0.03] p-8 text-center text-bone-300/70">
          No active programs yet. Please check back soon.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((s) => {
            const isActive = selected?.id === s.id
            return (
              <button
                key={s.id}
                onClick={() => onPick(s)}
                className={[
                  'group relative overflow-hidden rounded-2xl border bg-ink-900/60 p-4 text-left transition-all',
                  isActive
                    ? 'border-volt-300/60 ring-2 ring-volt-300/20'
                    : 'border-bone-100/10 hover:border-bone-100/25 hover:bg-ink-800/60',
                ].join(' ')}
              >
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={imageForService(s.name)}
                      alt={s.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold text-bone-50">{s.name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[12px] text-bone-300/70">
                      <Clock size={11} /> {formatDuration(s.duration_minutes)}
                      <span className="text-bone-300/30">·</span>
                      <span className="text-bone-100">{formatPrice(s.price)}</span>
                    </div>
                  </div>
                  {isActive && (
                    <div className="grid h-7 w-7 place-items-center rounded-full bg-volt-300 text-ink-950">
                      <Check size={14} strokeWidth={3} />
                    </div>
                  )}
                </div>
                {s.description && (
                  <p className="mt-3 line-clamp-2 text-[12.5px] leading-relaxed text-bone-300/70">
                    {s.description}
                  </p>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function StepDateTime({
  service,
  date,
  onDate,
  slot,
  onSlot,
  slots,
  busyStatus,
  onRetryBusy,
  timeZone,
  businessHours,
  blockedDates,
  settings,
  onBack,
  onNext,
}: {
  service: Service
  date: Date | null
  onDate: (d: Date) => void
  slot: TimeSlot | null
  onSlot: (s: TimeSlot) => void
  slots: TimeSlot[]
  busyStatus: BusyStatus
  onRetryBusy: () => void
  timeZone: string | null | undefined
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  settings: TrainerSettings | null
  onBack: () => void
  onNext: () => void
}) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-2xl font-bold text-bone-50">Pick a date & time</h3>
          <p className="mt-1 text-[13px] text-bone-300/70">
            Slots are calculated against the studio schedule and your selected program duration.
          </p>
        </div>
        <button onClick={onBack} className="btn-ghost !py-2">
          <ArrowLeft size={14} /> Change program
        </button>
      </div>

      {timeZone === null &&
        (settings && settings.time_zone === undefined ? (
          <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
        ) : (
          <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_TIME_ZONE_DETAIL} />
        ))}

      {timeZone === undefined && (
        <div className="grid place-items-center py-12">
          <Loader2 className="animate-spin text-volt-300" size={20} />
        </div>
      )}

      {timeZone && (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Calendar
          selected={date}
          onSelect={onDate}
          businessHours={businessHours}
          blockedDates={blockedDates}
          noticeHours={settings?.booking_notice_hours ?? 4}
          timeZone={timeZone}
        />

        <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                Available slots
              </div>
              <div className="text-sm font-semibold text-bone-50">
                {date ? safeFormatDate(date) : 'Select a date first'}
              </div>
            </div>
            <span className="chip">{formatDuration(service.duration_minutes)}</span>
          </div>

          <div className="scrollbar-thin max-h-[360px] overflow-y-auto pr-1">
            {!date ? (
              <Hint text="Pick a date on the calendar to view open times." />
            ) : busyStatus === 'missing' ? (
              <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
            ) : busyStatus === 'error' ? (
              <LoadErrorNotice onRetry={onRetryBusy} />
            ) : busyStatus === 'loading' ? (
              <div className="grid place-items-center py-12">
                <Loader2 className="animate-spin text-volt-300" size={20} />
              </div>
            ) : slots.length === 0 ? (
              <Hint text="No openings on this date. Try another day — the studio is busy this one." />
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((s) => {
                  const active = slot && s.start.getTime() === slot.start.getTime()
                  return (
                    <button
                      key={s.start.toISOString()}
                      onClick={() => onSlot(s)}
                      className={[
                        'rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all',
                        active
                          ? 'border-volt-300/60 bg-volt-300/15 text-volt-200 shadow-[0_8px_24px_-8px_rgba(191,255,63,0.45)]'
                          : 'border-bone-100/10 bg-white/[0.03] text-bone-100 hover:border-bone-100/25 hover:bg-white/[0.06]',
                      ].join(' ')}
                    >
                      {s.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <button onClick={onBack} className="btn-ghost">
          <ArrowLeft size={14} /> Back
        </button>
        <button onClick={onNext} disabled={!slot} className="btn-primary disabled:opacity-50">
          Continue <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}

const SETUP_FRESH_TITLE = "Online booking isn't set up yet."
const SETUP_UPDATE_TITLE = 'Online booking needs a database update.'
const SETUP_SQL_DETAIL = 'Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.'
const SETUP_UPDATE_DETAIL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.'
const SETUP_TIME_ZONE_DETAIL = 'Site owner: choose your business time zone in the dashboard Settings.'

function SetupNotice({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-xl border border-dashed border-ember-400/30 bg-ember-500/10 p-6 text-center">
      <div className="text-[14px] font-semibold text-bone-50">{title}</div>
      <div className="mt-1 text-[12px] text-bone-300/70">{detail}</div>
    </div>
  )
}

function LoadErrorNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-bone-100/10 bg-white/[0.02] p-6 text-center">
      <div className="text-[13px] text-bone-300/80">{"We couldn't load the available times. Please try again."}</div>
      <button onClick={onRetry} className="btn-secondary mt-4 !py-2 !px-4 !text-[13px]">
        Try again
      </button>
    </div>
  )
}

function Hint({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-bone-100/10 bg-white/[0.02] p-6 text-center text-[13px] text-bone-300/70">
      {text}
    </div>
  )
}

function StepDetails({
  form,
  setForm,
  submitting,
  onBack,
  onSubmit,
}: {
  form: { full_name: string; email: string; phone: string; notes: string }
  setForm: (f: typeof form) => void
  submitting: boolean
  onBack: () => void
  onSubmit: () => void
}) {
  const update = <K extends keyof typeof form>(k: K, v: string) => setForm({ ...form, [k]: v })

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-bone-50">Your details</h3>
        <p className="mt-1 text-[13px] text-bone-300/70">
          We use these to confirm your session and send a reminder.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          icon={UserIcon}
          value={form.full_name}
          onChange={(v) => update('full_name', v)}
          placeholder="Alex Rivera"
        />
        <Field
          label="Email"
          icon={Mail}
          type="email"
          value={form.email}
          onChange={(v) => update('email', v)}
          placeholder="alex@email.com"
        />
        <Field
          label="Phone"
          icon={Phone}
          type="tel"
          value={form.phone}
          onChange={(v) => update('phone', v)}
          placeholder="(415) 555-0142"
        />
        <div>
          <label htmlFor="booking-notes" className="field-label">Goal or notes <span className="opacity-60">(optional)</span></label>
          <input
            id="booking-notes"
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            placeholder="Returning from a knee tweak, want to rebuild squat patterns…"
            className="field"
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button onClick={onBack} className="btn-ghost">
          <ArrowLeft size={14} /> Back
        </button>
        <button onClick={onSubmit} disabled={submitting} className="btn-primary disabled:opacity-60">
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              Request booking <ArrowRight size={14} />
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function Field({
  label,
  icon: Icon,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string
  icon: typeof UserIcon
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <Icon
          size={14}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-bone-300/50"
        />
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="field !pl-10"
        />
      </div>
    </div>
  )
}

function StepSuccess({
  name,
  service,
  slot,
  onReset,
}: {
  name: string
  service: Service
  slot: TimeSlot
  onReset: () => void
}) {
  return (
    <div role="status" className="relative">
      <div className="pointer-events-none absolute -top-10 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full bg-volt-300/30 blur-2xl" />
      <div className="relative">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-volt-200 to-volt-500 text-ink-950 shadow-glow-volt">
          <CheckCircle2 size={28} strokeWidth={2.4} />
        </div>
        <h3 className="mt-6 text-center text-3xl font-bold tracking-tight text-bone-50">
          Request received, {name.split(' ')[0]}.
        </h3>
        <p className="mx-auto mt-2 max-w-md text-center text-[14px] leading-relaxed text-bone-300/70">
          Your session is pending until we confirm it by email, usually within two hours. Need to
          reschedule? Just reply to that email and we&rsquo;ll get you sorted.
        </p>

        <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-bone-100/10 bg-ink-900/70 p-5">
          <div className="grid grid-cols-2 gap-4">
            <Detail label="Program" value={service.name} />
            <Detail label="Duration" value={formatDuration(service.duration_minutes)} />
            <Detail label="Date" value={safeFormatDate(slot.start)} />
            <Detail label="Time" value={slot.label} />
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-bone-100/10 bg-white/[0.03] px-3 py-2 text-[12px] text-bone-300/80">
            <Sparkles size={13} className="text-volt-300" />
            Bring water, comfortable training gear, and a 5-minute buffer for warm-up.
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button onClick={onReset} className="btn-secondary">
            Book another session
          </button>
        </div>
      </div>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-bone-50">{value}</div>
    </div>
  )
}

function Summary({
  service,
  date,
  slot,
  settings,
  step,
}: {
  service: Service | null
  date: Date | null
  slot: TimeSlot | null
  settings: TrainerSettings | null
  step: Step
}) {
  if (step === 4) {
    return (
      <div className="card-surface p-6 md:p-7">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
          Pending confirmation
        </div>
        <div className="mt-2 font-display text-3xl tracking-tight text-bone-50">
          See you on the floor.
        </div>
        <p className="mt-3 text-[13px] text-bone-300/70">
          A confirmation will arrive in your inbox shortly. We&rsquo;re looking forward to the session.
        </p>
      </div>
    )
  }
  return (
    <div className="card-surface relative overflow-hidden">
      {service && (
        <div className="relative h-36 overflow-hidden">
          <img
            src={imageForService(service.name)}
            alt={service.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/30 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/70">
              Booking summary
            </div>
            <span className="chip border-volt-300/30 bg-volt-300/10 text-volt-200">
              {formatDuration(service.duration_minutes)}
            </span>
          </div>
        </div>
      )}
      <div className="p-6">
        {!service ? (
          <Empty title="Pick a program" hint="Your session will appear here as you build it." />
        ) : (
          <>
            <div className="text-[13px] font-mono uppercase tracking-[0.16em] text-bone-300/60">
              Program
            </div>
            <div className="mt-1 text-lg font-bold text-bone-50">{service.name}</div>
            <div className="mt-1 text-sm text-bone-200">{formatPrice(service.price)}</div>

            <div className="my-5 h-px bg-bone-100/10" />

            <Row
              icon={CalendarDays}
              label="Date"
              value={date ? safeFormatDate(date) : 'Not selected yet'}
              dim={!date}
            />
            <Row
              icon={Clock}
              label="Start"
              value={slot ? slot.label : 'Not selected yet'}
              dim={!slot}
            />

            {settings?.trainer_address && (
              <>
                <div className="my-5 h-px bg-bone-100/10" />
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                  Studio
                </div>
                <div className="mt-1 text-[13px] text-bone-200">{settings.trainer_address}</div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Row({
  icon: Icon,
  label,
  value,
  dim,
}: {
  icon: typeof CalendarDays
  label: string
  value: string
  dim?: boolean
}) {
  return (
    <div className="mt-3 flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-xl border border-bone-100/10 bg-white/[0.04] text-volt-300">
        <Icon size={14} />
      </span>
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
          {label}
        </div>
        <div className={`text-[13.5px] ${dim ? 'text-bone-300/50' : 'text-bone-50'}`}>{value}</div>
      </div>
    </div>
  )
}

function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="rounded-xl border border-dashed border-bone-100/10 px-4 py-8 text-center">
      <div className="text-sm font-semibold text-bone-100">{title}</div>
      <div className="mt-1 text-[12px] text-bone-300/60">{hint}</div>
    </div>
  )
}
