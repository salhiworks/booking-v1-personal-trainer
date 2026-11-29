import { useEffect, useId, useState } from 'react'
import { CalendarOff, Loader2, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { BlockedDate } from '../../types/database'
import SectionHeader from '../../components/admin/SectionHeader'
import EmptyState from '../../components/admin/EmptyState'
import { useToast } from '../../context/ToastProvider'
import { safeFormatDate } from '../../lib/format'
import { useBusinessToday } from '../../lib/useBusinessToday'
import ConfirmModal from '../../components/admin/ConfirmModal'

export default function BlockedDatesPage() {
  const uid = useId()
  const [items, setItems] = useState<BlockedDate[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState('')
  const [reason, setReason] = useState('')
  const [adding, setAdding] = useState(false)
  const [confirm, setConfirm] = useState<BlockedDate | null>(null)
  const [removing, setRemoving] = useState(false)
  const { toast } = useToast()

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true })
    if (!error) setItems((data ?? []) as BlockedDate[])
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const add = async () => {
    if (!date) {
      toast('Pick a date to block', 'error')
      return
    }
    setAdding(true)
    const { error } = await supabase
      .from('blocked_dates')
      .insert({ blocked_date: date, reason: reason.trim() || null })
    setAdding(false)
    if (error) {
      toast('Could not block date', 'error')
    } else {
      toast('Date added to blocklist', 'success')
      setDate('')
      setReason('')
      await load()
    }
  }

  const remove = async () => {
    if (!confirm) return
    setRemoving(true)
    const { error } = await supabase.from('blocked_dates').delete().eq('id', confirm.id)
    setRemoving(false)
    if (error) {
      toast('Could not remove date', 'error')
    } else {
      toast('Date removed', 'success')
      setItems((prev) => prev.filter((i) => i.id !== confirm.id))
    }
    setConfirm(null)
  }

  const today = useBusinessToday()
  const upcoming = items.filter((b) => b.blocked_date >= today)
  const past = items.filter((b) => b.blocked_date < today)

  return (
    <div>
      <SectionHeader
        title="Blocked dates"
        description="Hold dates off the public booking calendar — vacations, holidays, or anything else."
      />

      {/* Add form */}
      <div className="mb-6 grid grid-cols-1 items-end gap-3 rounded-2xl border border-bone-100/10 bg-ink-900/60 p-5 md:grid-cols-12">
        <div className="md:col-span-3">
          <label htmlFor={`${uid}-date`} className="field-label">Date</label>
          <input
            id={`${uid}-date`}
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field"
          />
        </div>
        <div className="md:col-span-7">
          <label htmlFor={`${uid}-reason`} className="field-label">Reason (optional)</label>
          <input
            id={`${uid}-reason`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Holiday, continuing education, recovery day…"
            className="field"
          />
        </div>
        <div className="md:col-span-2">
          <button onClick={add} disabled={adding} className="btn-primary w-full !py-3 !text-[13px]">
            {adding ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Adding
              </>
            ) : (
              <>
                <Plus size={13} /> Block date
              </>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="animate-spin text-volt-300" size={26} />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarOff}
          title="Nothing blocked yet"
          description="Add a date above to keep it off the public calendar."
        />
      ) : (
        <div className="space-y-8">
          <Section title="Upcoming" items={upcoming} onRemove={(b) => setConfirm(b)} />
          {past.length > 0 && <Section title="Past" items={past} dim onRemove={(b) => setConfirm(b)} />}
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={remove}
        title="Remove blocked date?"
        message={
          confirm ? (
            <>
              <strong className="text-bone-50">{safeFormatDate(confirm.blocked_date)}</strong> will
              become available for bookings again.
            </>
          ) : null
        }
        confirmLabel="Remove"
        destructive
        busy={removing}
      />
    </div>
  )
}

function Section({
  title,
  items,
  dim,
  onRemove,
}: {
  title: string
  items: BlockedDate[]
  dim?: boolean
  onRemove: (b: BlockedDate) => void
}) {
  if (items.length === 0) return null
  return (
    <div>
      <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
        {title} · {items.length}
      </div>
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {items.map((b) => (
          <div
            key={b.id}
            className={`group flex items-center gap-3 rounded-2xl border border-bone-100/10 bg-ink-900/60 p-4 ${
              dim ? 'opacity-70' : ''
            }`}
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ember-500/10 text-ember-400">
              <CalendarOff size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-bold text-bone-50">
                {safeFormatDate(b.blocked_date, 'EEE · MMM d, yyyy')}
              </div>
              {b.reason ? (
                <div className="truncate text-[12.5px] text-bone-300/70">{b.reason}</div>
              ) : (
                <div className="text-[12px] text-bone-300/50">No reason given</div>
              )}
            </div>
            <button
              onClick={() => onRemove(b)}
              className="rounded-full border border-bone-100/10 bg-white/[0.03] p-2 text-bone-300/70 transition hover:border-ember-400/30 hover:bg-ember-500/10 hover:text-ember-300"
              aria-label="Remove"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
