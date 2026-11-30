import { ArrowUpRight, Clock, Loader2, Sparkles } from 'lucide-react'
import type { Service } from '../../types/database'
import { formatDuration, formatPrice } from '../../lib/format'
import { imageForService } from '../../lib/images'

interface Props {
  services: Service[]
  loading: boolean
  onSelect: (service: Service) => void
}

export default function Services({ services, loading, onSelect }: Props) {
  return (
    <section id="services" className="relative overflow-hidden py-24 md:py-32">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-900 to-ink-950" />
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-volt-300/[0.06] blur-[120px]" />
      </div>

      <div className="container-x">
        <div className="mb-16 grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Coaching menu · 01
            </span>
            <h2 className="display mt-5 text-[56px] leading-none tracking-tight text-bone-50 sm:text-[72px] md:text-[88px]">
              Programs built
              <br />
              for <span className="italic font-light text-volt-300">progression.</span>
            </h2>
          </div>
          <p className="text-[15px] leading-relaxed text-bone-300/80 md:col-span-5">
            Every session is programmed around your assessment, training history, and the
            adaptation we&rsquo;re chasing. Pick the entry that fits — your coach will dial in the
            details.
          </p>
        </div>

        {loading ? (
          <div className="grid place-items-center rounded-3xl border border-bone-100/10 bg-ink-900/40 py-24">
            <Loader2 className="animate-spin text-volt-300" size={28} />
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-bone-300/70">
              Loading programs
            </p>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-3xl border border-bone-100/10 bg-ink-900/40 px-8 py-16 text-center">
            <Sparkles className="mx-auto text-volt-300" size={28} />
            <p className="mt-4 text-bone-100">New programs are being prepared.</p>
            <p className="text-sm text-bone-300/70">
              Check back shortly or contact the studio for current availability.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} onSelect={() => onSelect(s)} />
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-bone-100/10 bg-gradient-to-r from-ink-800/60 to-ink-900/60 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-volt-300/15 text-volt-300">
              <Sparkles size={16} />
            </span>
            <div>
              <div className="text-sm font-semibold text-bone-50">
                Not sure which program fits?
              </div>
              <div className="text-[13px] text-bone-300/70">
                Start with a Fitness Assessment — we&rsquo;ll map the right path together.
              </div>
            </div>
          </div>
          <a href="#booking" className="btn-ghost">
            Book an assessment
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  )
}

function ServiceCard({
  service,
  index,
  onSelect,
}: {
  service: Service
  index: number
  onSelect: () => void
}) {
  const img = imageForService(service.name)
  const featured = index === 0
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-bone-100/10 bg-gradient-to-b from-ink-800/80 to-ink-900/95 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-bone-100/20 hover:shadow-lift ${
        featured ? 'ring-1 ring-volt-300/20' : ''
      }`}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={img}
          alt={service.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = 'none'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-transparent" />
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between">
          <span className="chip border-volt-300/30 bg-volt-300/10 text-volt-300">
            <Clock size={11} />
            {formatDuration(service.duration_minutes)}
          </span>
          {featured && (
            <span className="chip border-bone-50/20 bg-ink-950/70 text-bone-100">★ Featured</span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-balance text-2xl font-bold leading-tight tracking-tight text-bone-50">
          {service.name}
        </h3>
        {service.description && (
          <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-bone-300/80">
            {service.description}
          </p>
        )}

        <div className="mt-6 flex items-end justify-between border-t border-bone-100/10 pt-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
              Per session
            </div>
            <div className="mt-1 font-display text-3xl tracking-tight text-bone-50">
              {formatPrice(service.price)}
            </div>
          </div>
          <button
            onClick={onSelect}
            className="inline-flex items-center gap-1.5 rounded-full bg-volt-300 px-4 py-2.5 text-[13px] font-semibold text-ink-950 transition-all hover:bg-volt-200 hover:shadow-glow-volt"
          >
            Book
            <ArrowUpRight size={13} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </article>
  )
}
