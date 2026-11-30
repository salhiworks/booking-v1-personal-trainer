import { Award, BookOpenCheck, ShieldCheck, Compass, ArrowRight } from 'lucide-react'
import { IMAGES } from '../../lib/images'

interface Props {
  trainerName?: string
  onCta: () => void
}

export default function About({ trainerName, onCta }: Props) {
  const pillars = [
    {
      icon: Compass,
      title: 'Assess first',
      copy:
        'Movement screen, strength baseline, and lifestyle mapping before we touch a single program block.',
    },
    {
      icon: BookOpenCheck,
      title: 'Programmed, not winged',
      copy:
        'Every session lives inside a 4–8 week block with intent — capacity, strength, or technical refinement.',
    },
    {
      icon: ShieldCheck,
      title: 'Safe progression',
      copy:
        'We chase load that you own. Form is non-negotiable; the weight follows the technique.',
    },
    {
      icon: Award,
      title: 'Coached, every rep',
      copy:
        'You get cues, real-time adjustments, and check-ins between sessions to keep momentum.',
    },
  ]

  return (
    <section id="about" className="relative py-24 md:py-32">
      <div className="absolute inset-0 -z-10 bg-bone-50">
        <div className="absolute inset-0 bg-grain opacity-[0.03]" />
      </div>

      <div className="container-x">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* image column */}
          <div className="lg:col-span-5">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] shadow-2xl">
                <img
                  src={IMAGES.about.coach}
                  alt="Coach reviewing movement with a client"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 via-transparent to-transparent" />
              </div>

              <div className="absolute -bottom-8 -right-6 hidden w-52 rotate-3 overflow-hidden rounded-2xl shadow-2xl sm:block">
                <img
                  src={IMAGES.about.detail}
                  alt="Strength training detail"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <div className="absolute -left-4 -top-4 hidden rounded-2xl border border-ink-900/10 bg-ink-950 px-4 py-3 text-bone-50 shadow-2xl md:block">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/70">
                  Format
                </div>
                <div className="mt-0.5 text-sm font-bold leading-tight">
                  1:1 · Small groups
                </div>
              </div>
            </div>
          </div>

          {/* text column */}
          <div className="lg:col-span-7">
            <span className="eyebrow !text-ink-700/80">
              <span className="eyebrow-dot" />
              The approach · 02
            </span>
            <h2 className="display mt-5 text-[56px] leading-[0.94] tracking-tight text-ink-950 sm:text-[72px] md:text-[88px]">
              Coaching that
              <br />
              <span className="italic font-light">respects how</span>
              <br />
              you actually train.
            </h2>
            <p className="mt-7 max-w-2xl text-[16px] leading-relaxed text-ink-700">
              {trainerName ? `${trainerName} coaches` : 'We coach'} adults rebuilding strength, athletes
              dialing in capacity, and beginners learning to move with confidence. The work is
              specific, the progression is honest, and the standards stay high — for every single
              session.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pillars.map((p) => (
                <div
                  key={p.title}
                  className="rounded-2xl border border-ink-900/10 bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.02),0_8px_24px_-12px_rgba(0,0,0,0.1)] transition-all hover:border-ink-900/20"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-950 text-volt-300">
                    <p.icon size={16} />
                  </span>
                  <div className="mt-3 text-sm font-bold text-ink-950">{p.title}</div>
                  <div className="mt-1 text-[13px] leading-relaxed text-ink-700">{p.copy}</div>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <button
                onClick={onCta}
                className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-6 py-3.5 text-sm font-semibold text-bone-50 transition-all hover:bg-ink-800"
              >
                Start with an assessment
                <ArrowRight size={15} />
              </button>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-700/70">
                · 60-minute intro · No commitment
              </div>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-8 border-t border-ink-900/10 pt-8">
              <Stat value="1:1" label="Coaching format" />
              <Stat value="4–8" label="Week program blocks" />
              <Stat value="60" label="Minute intro session" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-5xl tracking-tight text-ink-950">{value}</div>
      <div className="mt-1 text-[12px] text-ink-700">{label}</div>
    </div>
  )
}
