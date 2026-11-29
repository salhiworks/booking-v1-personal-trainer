import { useEffect, useId, useState } from 'react'
import { Loader2, Save, Sparkles } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { BusinessHour } from '../../types/database'
import SectionHeader from '../../components/admin/SectionHeader'
import { useToast } from '../../context/ToastProvider'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function BusinessHoursPage() {
  const uid = useId()
  const [hours, setHours] = useState<BusinessHour[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    let mounted = true
    supabase
      .from('business_hours')
      .select('*')
      .order('weekday', { ascending: true })
      .then(({ data, error }) => {
        if (!mounted) return
        if (!error) {
          const list = (data ?? []) as BusinessHour[]
          // Ensure every weekday is present in UI
          const map = new Map(list.map((h) => [h.weekday, h]))
          const filled: BusinessHour[] = []
          for (let w = 0; w < 7; w++) {
            const existing = map.get(w)
            if (existing) {
              filled.push(existing)
            } else {
              filled.push({
                id: `__new_${w}`,
                weekday: w,
                is_open: w >= 1 && w <= 5,
                start_time: '06:00:00',
                end_time: '20:00:00',
              })
            }
          }
          setHours(filled)
        } else {
          toast('Could not load business hours', 'error')
        }
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [toast])

  const update = (weekday: number, patch: Partial<BusinessHour>) => {
    setHours((prev) => prev.map((h) => (h.weekday === weekday ? { ...h, ...patch } : h)))
  }

  const save = async () => {
    setSaving(true)
    try {
      for (const h of hours) {
        if (h.id.startsWith('__new_')) {
          const { error } = await supabase.from('business_hours').insert({
            weekday: h.weekday,
            is_open: h.is_open,
            start_time: normalizeTime(h.start_time),
            end_time: normalizeTime(h.end_time),
          })
          if (error) throw error
        } else {
          const { error } = await supabase
            .from('business_hours')
            .update({
              is_open: h.is_open,
              start_time: normalizeTime(h.start_time),
              end_time: normalizeTime(h.end_time),
            })
            .eq('id', h.id)
          if (error) throw error
        }
      }
      // refetch to update synthetic ids
      const { data } = await supabase
        .from('business_hours')
        .select('*')
        .order('weekday', { ascending: true })
      if (data) setHours(data as BusinessHour[])
      toast('Studio hours saved', 'success')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err)
      toast('Could not save hours', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="grid place-items-center py-24">
        <Loader2 className="animate-spin text-volt-300" size={26} />
      </div>
    )
  }

  return (
    <div>
      <SectionHeader
        title="Studio hours"
        description="The booking calendar uses these hours to generate available slots for each weekday."
        actions={
          <button onClick={save} disabled={saving} className="btn-primary !text-[13px] !py-2.5 !px-4">
            {saving ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Saving
              </>
            ) : (
              <>
                <Save size={13} /> Save changes
              </>
            )}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3">
        {hours.map((h) => (
          <div
            key={h.weekday}
            className={`grid grid-cols-1 items-center gap-4 rounded-2xl border bg-ink-900/60 px-5 py-4 transition md:grid-cols-12 ${
              h.is_open ? 'border-bone-100/10' : 'border-bone-100/5 opacity-80'
            }`}
          >
            <div className="md:col-span-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                Day
              </div>
              <div className="mt-0.5 text-base font-bold text-bone-50">
                {WEEKDAYS[h.weekday]}
              </div>
            </div>

            <div className="md:col-span-3">
              <Toggle
                value={h.is_open}
                onChange={(v) => update(h.weekday, { is_open: v })}
                label={h.is_open ? 'Open' : 'Closed'}
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor={`${uid}-${h.weekday}-opens`} className="field-label">Opens</label>
              <input
                id={`${uid}-${h.weekday}-opens`}
                type="time"
                disabled={!h.is_open}
                value={h.start_time.slice(0, 5)}
                onChange={(e) => update(h.weekday, { start_time: e.target.value + ':00' })}
                className="field disabled:opacity-50"
              />
            </div>
            <div className="md:col-span-3">
              <label htmlFor={`${uid}-${h.weekday}-closes`} className="field-label">Closes</label>
              <input
                id={`${uid}-${h.weekday}-closes`}
                type="time"
                disabled={!h.is_open}
                value={h.end_time.slice(0, 5)}
                onChange={(e) => update(h.weekday, { end_time: e.target.value + ':00' })}
                className="field disabled:opacity-50"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-bone-100/10 bg-white/[0.03] p-4 text-[12.5px] text-bone-300/80">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-volt-300/10 text-volt-300">
          <Sparkles size={13} />
        </span>
        Closed days are skipped automatically in the public booking calendar. Slot generation also
        respects your booking notice and slot interval in Trainer Settings.
      </div>
    </div>
  )
}

function normalizeTime(t: string) {
  if (!t) return '00:00:00'
  if (t.length === 5) return `${t}:00`
  return t
}

function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="inline-flex items-center gap-2.5 rounded-full border border-bone-100/10 bg-white/[0.03] px-3 py-2"
      type="button"
    >
      <span
        className={`relative h-5 w-9 rounded-full transition-colors ${
          value ? 'bg-volt-300' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 inline-block h-4 w-4 rounded-full bg-ink-950 transition-all ${
            value ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
      <span className="text-[13px] font-semibold text-bone-50">{label}</span>
    </button>
  )
}
