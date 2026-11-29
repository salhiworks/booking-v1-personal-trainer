import { Instagram, Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../shared/Logo'
import type { TrainerSettings } from '../../types/database'

interface Props {
  settings: TrainerSettings | null
  onBookClick: () => void
}

// "Follow" links. Add a real profile or signup URL to show an entry; empty urls stay hidden
// (and the whole column is hidden while none is set).
const FOLLOW_LINKS: { label: string; url: string; icon?: typeof Instagram }[] = [
  { label: 'Instagram', url: '', icon: Instagram },
  { label: 'YouTube', url: '' },
  { label: 'Newsletter', url: '' },
]

export default function Footer({ settings, onBookClick }: Props) {
  const trainerName = settings?.trainer_name || 'FORGE'
  const email = settings?.trainer_email || 'hello@forgetraining.com'
  const phone = settings?.trainer_phone || '+1 (415) 555-0142'
  const address = settings?.trainer_address || 'San Francisco, CA'

  return (
    <footer id="footer" className="relative overflow-hidden bg-ink-950 pt-24">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bone-50 to-transparent opacity-[0.02]" />
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-volt-300/[0.04] blur-[140px]" />
      </div>

      <div className="container-x">
        {/* CTA panel */}
        <div className="mb-20 overflow-hidden rounded-[32px] border border-bone-100/10 bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950 p-10 md:p-14">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Train with us
              </span>
              <h3 className="display mt-4 text-[44px] leading-[0.95] tracking-tight text-bone-50 sm:text-[64px]">
                Strong work doesn&rsquo;t
                <br />
                wait. <span className="italic font-light text-volt-300">Neither should you.</span>
              </h3>
            </div>
            <div className="md:col-span-4 md:text-right">
              <button onClick={onBookClick} className="btn-primary !py-4 !px-7 !text-base">
                Reserve your training session
                <ArrowUpRight size={16} strokeWidth={2.5} />
              </button>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                · We confirm every request personally
              </p>
            </div>
          </div>
        </div>

        {/* main footer grid */}
        <div className="grid grid-cols-2 gap-10 border-t border-bone-100/10 py-14 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <div className="flex items-center gap-3">
              <Logo />
              <div className="leading-tight">
                <div className="text-base font-bold text-bone-50">{trainerName}</div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                  Personal Training & Coaching
                </div>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-bone-300/70">
              Strength, mobility, and conditioning programmed for sustainable results. Coaching is
              by appointment — every session is intentional.
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
              Studio
            </div>
            <ul className="mt-4 space-y-3 text-[14px] text-bone-200">
              <li className="flex items-start gap-2.5">
                <MapPin size={14} className="mt-1 shrink-0 text-volt-300" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={14} className="text-volt-300" />
                <a href={`mailto:${email}`} className="hover:text-bone-50">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={14} className="text-volt-300" />
                <a href={`tel:${phone}`} className="hover:text-bone-50">
                  {phone}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
              Explore
            </div>
            <ul className="mt-4 space-y-2.5 text-[14px] text-bone-200">
              <li>
                <a href="#services" className="hover:text-bone-50">
                  Programs
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-bone-50">
                  Approach
                </a>
              </li>
              <li>
                <a href="#booking" className="hover:text-bone-50">
                  Book
                </a>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-bone-50">
                  Trainer Login
                </Link>
              </li>
            </ul>
          </div>

          {FOLLOW_LINKS.some((l) => l.url) && (
            <div className="md:col-span-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
                Follow
              </div>
              <ul className="mt-4 space-y-2.5 text-[14px] text-bone-200">
                {FOLLOW_LINKS.filter((l) => l.url).map(({ label, url, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={url}
                      className={Icon ? 'inline-flex items-center gap-2 hover:text-bone-50' : 'hover:text-bone-50'}
                    >
                      {Icon && (
                        <>
                          <Icon size={14} className="text-volt-300" />{' '}
                        </>
                      )}
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-bone-100/10 py-8 text-[12px] text-bone-300/60 md:flex-row md:items-center">
          <div>© {new Date().getFullYear()} {trainerName}. Coached with intention.</div>
          <div className="font-mono uppercase tracking-[0.18em]">
            v 1.0 · built for movement
          </div>
        </div>
      </div>
    </footer>
  )
}
