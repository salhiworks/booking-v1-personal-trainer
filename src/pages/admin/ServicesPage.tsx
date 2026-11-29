import { useEffect, useId, useState } from 'react'
import {
  ClipboardList,
  Clock,
  DollarSign,
  Edit3,
  Loader2,
  Pause,
  Play,
  Plus,
  Sparkles,
  Tag,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Service } from '../../types/database'
import SectionHeader from '../../components/admin/SectionHeader'
import EmptyState from '../../components/admin/EmptyState'
import Drawer from '../../components/admin/Drawer'
import { useToast } from '../../context/ToastProvider'
import { formatDuration, formatPrice } from '../../lib/format'
import { imageForService } from '../../lib/images'

interface FormState {
  name: string
  description: string
  duration_minutes: string
  price: string
  is_active: boolean
}

const EMPTY: FormState = {
  name: '',
  description: '',
  duration_minutes: '60',
  price: '120',
  is_active: true,
}

export default function ServicesPage() {
  const [items, setItems] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [toggling, setToggling] = useState<string | null>(null)
  const { toast } = useToast()

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('is_active', { ascending: false })
      .order('price', { ascending: true })
    if (!error) setItems((data ?? []) as Service[])
    else toast('Could not load services', 'error')
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY)
    setDrawerOpen(true)
  }

  const openEdit = (s: Service) => {
    setEditing(s)
    setForm({
      name: s.name,
      description: s.description ?? '',
      duration_minutes: String(s.duration_minutes),
      price: String(s.price),
      is_active: s.is_active,
    })
    setDrawerOpen(true)
  }

  const save = async () => {
    if (!form.name.trim()) {
      toast('Please add a service name', 'error')
      return
    }
    const dur = parseInt(form.duration_minutes, 10)
    const price = parseFloat(form.price)
    if (Number.isNaN(dur) || dur <= 0) {
      toast('Duration must be a positive number', 'error')
      return
    }
    if (Number.isNaN(price) || price < 0) {
      toast('Price must be a number', 'error')
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      duration_minutes: dur,
      price,
      is_active: form.is_active,
    }
    let error
    if (editing) {
      ;({ error } = await supabase.from('services').update(payload).eq('id', editing.id))
    } else {
      ;({ error } = await supabase.from('services').insert(payload))
    }
    setSaving(false)
    if (error) {
      toast('Failed to save service', 'error')
    } else {
      toast(editing ? 'Service updated' : 'Service created', 'success')
      setDrawerOpen(false)
      await load()
    }
  }

  const toggleActive = async (s: Service) => {
    setToggling(s.id)
    const { error } = await supabase
      .from('services')
      .update({ is_active: !s.is_active })
      .eq('id', s.id)
    setToggling(null)
    if (error) {
      toast('Could not update visibility', 'error')
    } else {
      toast(s.is_active ? 'Service deactivated' : 'Service activated', 'success')
      setItems((prev) => prev.map((it) => (it.id === s.id ? { ...it, is_active: !s.is_active } : it)))
    }
  }

  return (
    <div>
      <SectionHeader
        title="Services"
        description="Programs that appear on the public site. Deactivate to hide without losing history."
        actions={
          <button onClick={openCreate} className="btn-primary !py-2.5 !px-4 !text-[13px]">
            <Plus size={14} strokeWidth={2.5} /> New service
          </button>
        }
      />

      {loading ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="animate-spin text-volt-300" size={26} />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No services yet"
          description="Create your first program to make it bookable on the public site."
          action={
            <button onClick={openCreate} className="btn-primary !text-[13px]">
              <Plus size={14} /> Create service
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((s) => (
            <article
              key={s.id}
              className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-b from-ink-800/70 to-ink-900/95 transition ${
                s.is_active ? 'border-bone-100/10' : 'border-bone-100/5 opacity-75'
              }`}
            >
              <div className="relative h-32 overflow-hidden">
                <img
                  src={imageForService(s.name)}
                  alt={s.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/30 to-transparent" />
                <div className="absolute inset-x-3 bottom-2 flex items-center justify-between">
                  <span
                    className={`pill border ${
                      s.is_active
                        ? 'border-volt-300/30 bg-volt-300/10 text-volt-200'
                        : 'border-bone-100/15 bg-ink-900/70 text-bone-300'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        s.is_active ? 'bg-volt-300' : 'bg-bone-300/60'
                      }`}
                    />
                    {s.is_active ? 'Active on site' : 'Hidden'}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold leading-tight tracking-tight text-bone-50">
                    {s.name}
                  </h3>
                </div>
                {s.description && (
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-bone-300/75">
                    {s.description}
                  </p>
                )}

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Stat icon={Clock} label="Duration" value={formatDuration(s.duration_minutes)} />
                  <Stat icon={DollarSign} label="Price" value={formatPrice(s.price)} />
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-bone-100/10 pt-4">
                  <button
                    onClick={() => openEdit(s)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-bone-100/10 bg-white/[0.03] px-3 py-1.5 text-[12px] font-medium text-bone-100 transition hover:border-bone-100/25 hover:bg-white/[0.07]"
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button
                    onClick={() => toggleActive(s)}
                    disabled={toggling === s.id}
                    className={[
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition disabled:opacity-50',
                      s.is_active
                        ? 'border border-bone-100/15 bg-white/[0.04] text-bone-200 hover:bg-white/[0.08]'
                        : 'bg-volt-300 text-ink-950 hover:bg-volt-200',
                    ].join(' ')}
                  >
                    {toggling === s.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : s.is_active ? (
                      <Pause size={12} />
                    ) : (
                      <Play size={12} />
                    )}
                    {s.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit service' : 'New service'}
        subtitle={
          editing
            ? 'Update what clients see and how slots are calculated.'
            : 'Add a program to the booking flow on your public site.'
        }
        footer={
          <div className="flex items-center justify-between gap-3">
            <button onClick={() => setDrawerOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button onClick={save} disabled={saving} className="btn-primary !text-[13px]">
              {saving ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Saving
                </>
              ) : editing ? (
                'Save changes'
              ) : (
                'Create service'
              )}
            </button>
          </div>
        }
      >
        <ServiceForm form={form} setForm={setForm} />
      </Drawer>
    </div>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-bone-100/10 bg-white/[0.02] px-3 py-2.5">
      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-bone-300/60">
        <Icon size={11} /> {label}
      </div>
      <div className="mt-1 text-[14px] font-semibold text-bone-50">{value}</div>
    </div>
  )
}

function ServiceForm({ form, setForm }: { form: FormState; setForm: (f: FormState) => void }) {
  const uid = useId()
  const update = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm({ ...form, [k]: v })

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor={`${uid}-name`} className="field-label">Service name</label>
        <div className="relative">
          <Tag
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-bone-300/50"
          />
          <input
            id={`${uid}-name`}
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className="field !pl-10"
            placeholder="Personal Training Session"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-description`} className="field-label">Description</label>
        <textarea
          id={`${uid}-description`}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          rows={4}
          className="field min-h-[120px] resize-y leading-relaxed"
          placeholder="A focused 1:1 coaching block — strength, movement, and conditioning programmed for the week."
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-duration`} className="field-label">Duration (minutes)</label>
          <div className="relative">
            <Clock
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-bone-300/50"
            />
            <input
              id={`${uid}-duration`}
              type="number"
              min={5}
              step={5}
              value={form.duration_minutes}
              onChange={(e) => update('duration_minutes', e.target.value)}
              className="field !pl-10"
            />
          </div>
        </div>
        <div>
          <label htmlFor={`${uid}-price`} className="field-label">Price (USD)</label>
          <div className="relative">
            <DollarSign
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-bone-300/50"
            />
            <input
              id={`${uid}-price`}
              type="number"
              min={0}
              step={1}
              value={form.price}
              onChange={(e) => update('price', e.target.value)}
              className="field !pl-10"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-bone-100/10 bg-white/[0.03] px-4 py-3">
        <div>
          <div className="flex items-center gap-2 text-[13.5px] font-semibold text-bone-50">
            <Sparkles size={14} className="text-volt-300" />
            Active on public site
          </div>
          <div className="mt-1 text-[12px] text-bone-300/60">
            When off, clients can&rsquo;t book this — it stays in the dashboard for history.
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={form.is_active}
          aria-label="Active on public site"
          onClick={() => update('is_active', !form.is_active)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            form.is_active ? 'bg-volt-300' : 'bg-white/10'
          }`}
        >
          <span
            className={`absolute top-0.5 inline-block h-5 w-5 rounded-full bg-ink-950 shadow transition-all ${
              form.is_active ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>
    </div>
  )
}
