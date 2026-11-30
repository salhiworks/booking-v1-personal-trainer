import { ArrowRight, Play, Activity, Dumbbell, HeartPulse } from 'lucide-react'
import { IMAGES } from '../../lib/images'

interface Props {
  onBookClick: () => void
  onLearnMore: () => void
  trainerName?: string
}

export default function Hero({ onBookClick, onLearnMore, trainerName }: Props) {
  return (
    <section className="relative overflow-hidden pt-[112px] pb-24 md:pt-[140px]">
      {/* background layers */}
      <div className="absolute inset-0 -z-10 bg-ink-950">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background:
              'radial-gradient(ellipse at 80% -20%, rgba(191,255,63,0.18), transparent 55%), radial-gradient(ellipse at 0% 100%, rgba(255,106,26,0.12), transparent 50%)',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-[560px] bg-grain opacity-[0.05]" />
      </div>

      <div className="container-x">
        {/* eyebrow row */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Now coaching · 1:1 & small groups
          </span>
          <div className="hidden items-center gap-3 md:flex">
            <div className="flex -space-x-2">
              {IMAGES.testimonialAvatars.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  className="h-7 w-7 rounded-full border-2 border-ink-900 object-cover"
                />
              ))}
            </div>
            <div className="text-[12px] leading-tight">
              <div className="flex items-center gap-1 text-volt-300">
                <Dumbbell size={10} />
                <span>Book online</span>
              </div>
              <div className="text-bone-300/70">Pick a session time</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* left: text */}
          <div className="lg:col-span-7">
            <h1 className="display text-balance text-[64px] leading-[0.92] tracking-mega text-bone-50 sm:text-[88px] lg:text-[112px]">
              Train with
              <span className="block">
                <span className="relative inline-block">
                  <span className="bg-gradient-to-br from-volt-200 via-volt-300 to-volt-500 bg-clip-text text-transparent">
                    intention.
                  </span>
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-volt-300/70"
                    viewBox="0 0 300 14"
                    fill="none"
                  >
                    <path
                      d="M2 9c40-6 84-6 124 0 38 5 78 5 116 0 22-3 44-3 56 0"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
              Build for life.
            </h1>

            <p className="mt-8 max-w-xl text-balance text-[17px] leading-relaxed text-bone-200/80">
              {trainerName ? `Coached by ${trainerName}.` : 'Premium 1:1 coaching.'} Strength, mobility,
              and conditioning programmed around the way <em className="not-italic text-bone-50">you</em>{' '}
              actually move. No gimmicks. No before/after pressure. Just sharper, stronger sessions
              every week.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button onClick={onBookClick} className="btn-primary group">
                Reserve your training session
                <ArrowRight
                  size={16}
                  strokeWidth={2.5}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </button>
              <button onClick={onLearnMore} className="btn-secondary group">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-volt-300 text-ink-950">
                  <Play size={10} fill="currentColor" />
                </span>
                See the approach
              </button>
            </div>

            {/* feature row */}
            <div className="mt-12 grid grid-cols-3 gap-3 max-w-2xl">
              {[
                { icon: Dumbbell, label: 'Strength', value: 'Programmed lifts' },
                { icon: Activity, label: 'Movement', value: 'Mobility & control' },
                { icon: HeartPulse, label: 'Conditioning', value: 'Capacity built right' },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-bone-100/10 bg-white/[0.03] p-4 backdrop-blur transition-colors hover:bg-white/[0.05]"
                >
                  <Icon size={18} className="text-volt-300" />
                  <div className="mt-3 text-[13px] font-semibold text-bone-50">{label}</div>
                  <div className="text-[11px] text-bone-300/70">{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* right: image stack */}
          <div className="lg:col-span-5">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-bone-100/10 shadow-lift">
                <img
                  src={IMAGES.hero.primary}
                  alt="Personal trainer coaching a client through a strength session"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/15 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-br from-volt-300/0 via-transparent to-ember-500/10 mix-blend-overlay" />

                {/* live badge */}
                <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-bone-100/15 bg-ink-900/70 px-3 py-1.5 backdrop-blur">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-volt-300 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-volt-300" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-bone-100">
                    Now booking
                  </span>
                </div>

                {/* floating stat card */}
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 rounded-2xl border border-bone-100/15 bg-ink-900/85 px-4 py-3 backdrop-blur-xl">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/70">
                      Sessions
                    </div>
                    <div className="mt-0.5 text-lg font-bold text-bone-50">
                      1:1 <span className="text-bone-300/60 font-normal">coaching</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/70">
                      Booking
                    </div>
                    <div className="mt-0.5 text-lg font-bold text-volt-300">Online</div>
                  </div>
                </div>
              </div>

              {/* secondary card */}
              <div className="absolute -left-6 -bottom-6 hidden w-44 rotate-[-3deg] overflow-hidden rounded-2xl border border-bone-100/10 shadow-lift sm:block">
                <img
                  src={IMAGES.hero.accent}
                  alt="Kettlebell training detail"
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>

              {/* decorative ring */}
              <div className="absolute -right-8 -top-8 hidden h-28 w-28 rounded-full border border-bone-100/15 bg-gradient-to-br from-volt-300/20 to-transparent backdrop-blur md:block" />
            </div>
          </div>
        </div>

        {/* marquee strip */}
        <div className="marquee-mask mt-20 overflow-hidden border-y border-bone-100/10 py-5">
          <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
            {[
              'Strength · Mobility · Conditioning',
              'Programmed for real life',
              'Movement first',
              'Built for sustainable progress',
              'Coaching led, evidence based',
              'Train smarter, not louder',
            ]
              .concat([
                'Strength · Mobility · Conditioning',
                'Programmed for real life',
                'Movement first',
                'Built for sustainable progress',
                'Coaching led, evidence based',
                'Train smarter, not louder',
              ])
              .map((t, i) => (
                <span
                  key={i}
                  className="font-display text-2xl uppercase tracking-[0.04em] text-bone-100/80"
                >
                  {t}
                  <span className="mx-6 inline-block text-volt-300">✦</span>
                </span>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
