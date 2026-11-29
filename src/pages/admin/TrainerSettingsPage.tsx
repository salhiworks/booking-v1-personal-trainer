import { useEffect, useId, useState } from 'react'
import {
  Building2,
  Clock4,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  TimerReset,
  User as UserIcon,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../lib/businessTime'
import type { TrainerSettings } from '../../types/database'
import SectionHeader from '../../components/admin/SectionHeader'
import { useToast } from '../../context/ToastProvider'

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed'

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === '1'
  } catch {
    return false
  }
}

export default function TrainerSettingsPage() {
  const uid = useId()
  const [settings, setSettings] = useState<TrainerSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    trainer_name: '',
    trainer_email: '',
    trainer_phone: '',
    trainer_address: '',
    slot_interval_minutes: '30',
    booking_notice_hours: '4',
    time_zone: DEFAULT_TIME_ZONE,
  })
  const { toast } = useToast()
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed)
  // The reminder follows the saved value (no row yet means the sample default applies).
  const savedTimeZone = settings ? settings.time_zone : DEFAULT_TIME_ZONE
  const showTzReminder = !tzReminderDismissed && savedTimeZone === DEFAULT_TIME_ZONE

  const dismissTzReminder = () => {
    setTzReminderDismissed(true)
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1')
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  }

  useEffect(() => {
    let mounted = true
    supabase
      .from('trainer_settings')
      .select('*')
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!mounted) return
        if (!error && data) {
          const s = data as TrainerSettings
          setSettings(s)
          setForm({
            trainer_name: s.trainer_name ?? '',
            trainer_email: s.trainer_email ?? '',
            trainer_phone: s.trainer_phone ?? '',
            trainer_address: s.trainer_address ?? '',
            slot_interval_minutes: String(s.slot_interval_minutes ?? 30),
            booking_notice_hours: String(s.booking_notice_hours ?? 4),
            time_zone: s.time_zone || DEFAULT_TIME_ZONE,
          })
        }
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const save = async () => {
    setSaving(true)
    const interval = parseInt(form.slot_interval_minutes, 10)
    const notice = parseInt(form.booking_notice_hours, 10)
    if (Number.isNaN(interval) || interval <= 0 || Number.isNaN(notice) || notice < 0) {
      toast('Interval must be > 0 and notice must be ≥ 0', 'error')
      setSaving(false)
      return
    }
    const payload = {
      trainer_name: form.trainer_name.trim(),
      trainer_email: form.trainer_email.trim().toLowerCase(),
      trainer_phone: form.trainer_phone.trim(),
      trainer_address: form.trainer_address.trim(),
      slot_interval_minutes: interval,
      booking_notice_hours: notice,
      time_zone: form.time_zone.trim() || 'America/New_York',
    }
    let error
    if (settings) {
      ;({ error } = await supabase
        .from('trainer_settings')
        .update(payload)
        .eq('id', settings.id))
    } else {
      const ins = await supabase.from('trainer_settings').insert(payload).select().single()
      error = ins.error
      if (!error && ins.data) setSettings(ins.data as TrainerSettings)
    }
    setSaving(false)
    if (error) {
      // Shows the database's reason, e.g. an unknown time zone.
      toast(error.message || 'Could not save settings', 'error')
    } else {
      // Keep the saved copy in step (the time-zone reminder reads it).
      setSettings((s) => (s ? { ...s, ...payload } : s))
      toast('Settings saved', 'success')
    }
  }

  if (loading) {
    return (
      <div className="grid place-items-center py-24">
        <Loader2 className="animate-spin text-volt-300" size={26} />
      </div>
    )
  }

  const update = <K extends keyof typeof form>(k: K, v: string) => setForm({ ...form, [k]: v })

  return (
    <div>
      <SectionHeader
        title="Trainer settings"
        description="Studio identity that shows on the public site, plus slot rules used by the booking calendar."
        actions={
          <button onClick={save} disabled={saving} className="btn-primary !text-[13px] !py-2.5 !px-4">
            {saving ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Saving
              </>
            ) : (
              <>
                <Save size={13} /> Save settings
              </>
            )}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60 p-6">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
            Identity
          </div>
          <h3 className="mt-1 text-base font-bold text-bone-50">How clients see your studio</h3>

          <div className="mt-5 space-y-4">
            <Field label="Trainer / Studio name" icon={UserIcon} htmlFor={`${uid}-name`}>
              <input
                id={`${uid}-name`}
                value={form.trainer_name}
                onChange={(e) => update('trainer_name', e.target.value)}
                placeholder="FORGE — Personal Training"
                className="field !pl-10"
              />
            </Field>
            <Field label="Email" icon={Mail} htmlFor={`${uid}-email`}>
              <input
                id={`${uid}-email`}
                type="email"
                value={form.trainer_email}
                onChange={(e) => update('trainer_email', e.target.value)}
                placeholder="hello@forgetraining.com"
                className="field !pl-10"
              />
            </Field>
            <Field label="Phone" icon={Phone} htmlFor={`${uid}-phone`}>
              <input
                id={`${uid}-phone`}
                type="tel"
                value={form.trainer_phone}
                onChange={(e) => update('trainer_phone', e.target.value)}
                placeholder="+1 (415) 555-0142"
                className="field !pl-10"
              />
            </Field>
            <Field label="Studio address" icon={MapPin} htmlFor={`${uid}-address`}>
              <input
                id={`${uid}-address`}
                value={form.trainer_address}
                onChange={(e) => update('trainer_address', e.target.value)}
                placeholder="441 Bryant St, San Francisco, CA"
                className="field !pl-10"
              />
            </Field>
          </div>
        </div>

        <div className="rounded-2xl border border-bone-100/10 bg-ink-900/60 p-6">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
            Booking rules
          </div>
          <h3 className="mt-1 text-base font-bold text-bone-50">How the calendar generates slots</h3>

          <div className="mt-5 space-y-4">
            <Field label="Slot interval (minutes)" icon={TimerReset} htmlFor={`${uid}-slot`}>
              <input
                id={`${uid}-slot`}
                type="number"
                min={5}
                step={5}
                value={form.slot_interval_minutes}
                onChange={(e) => update('slot_interval_minutes', e.target.value)}
                className="field !pl-10"
              />
            </Field>
            <Field label="Booking notice (hours)" icon={Clock4} htmlFor={`${uid}-notice`}>
              <input
                id={`${uid}-notice`}
                type="number"
                min={0}
                value={form.booking_notice_hours}
                onChange={(e) => update('booking_notice_hours', e.target.value)}
                className="field !pl-10"
              />
            </Field>
            <Field label="Time Zone" icon={Clock4} htmlFor={`${uid}-tz`}>
              <select
                id={`${uid}-tz`}
                value={form.time_zone}
                onChange={(e) => update('time_zone', e.target.value)}
                className="field !pl-10"
              >
                {timeZoneOptions(form.time_zone).map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </Field>
            <p className="-mt-2 text-[12px] text-bone-300/60">Bookings, availability and booking notice use this time zone.</p>
            {showTzReminder && (
              <p className="rounded-xl border border-bone-100/10 bg-white/[0.03] px-4 py-3 text-[12.5px] leading-relaxed text-bone-300/80">
                Is this your business&rsquo;s time zone? The sample setup uses {DEFAULT_TIME_ZONE}. Choose
                yours so available times and booking notice are right.{' '}
                <button
                  type="button"
                  onClick={dismissTzReminder}
                  className="font-semibold text-volt-300 underline-offset-2 hover:underline"
                >
                  It&rsquo;s correct
                </button>
              </p>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-bone-100/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/70">
              <Building2 size={12} className="text-volt-300" /> Tip
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-bone-300/80">
              Slot interval is how often a new start time is offered (e.g. 30 = every half hour).
              Booking notice is the minimum lead time before the next bookable slot.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  icon: Icon,
  htmlFor,
  children,
}: {
  label: string
  icon: typeof UserIcon
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="field-label">{label}</label>
      <div className="relative">
        <Icon
          size={14}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-bone-300/50"
        />
        {children}
      </div>
    </div>
  )
}
