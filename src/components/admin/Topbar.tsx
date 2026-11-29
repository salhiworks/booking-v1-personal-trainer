import { Bell, ExternalLink, Menu, Search } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const TITLES: Record<string, { title: string; subtitle: string }> = {
  '/admin/overview': {
    title: 'Overview',
    subtitle: 'Today on the floor — bookings, programs, and signal at a glance.',
  },
  '/admin/appointments': {
    title: 'Appointments',
    subtitle: 'Sessions across pending, confirmed, completed, and cancelled.',
  },
  '/admin/services': {
    title: 'Services',
    subtitle: 'Programs, durations, pricing, and availability on the public site.',
  },
  '/admin/hours': {
    title: 'Business Hours',
    subtitle: 'Set studio open hours for each weekday.',
  },
  '/admin/blocked-dates': {
    title: 'Blocked Dates',
    subtitle: 'Hold dates off the booking calendar.',
  },
  '/admin/settings': {
    title: 'Trainer Settings',
    subtitle: 'Studio identity, booking notice, and slot interval.',
  },
}

export default function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const loc = useLocation()
  const meta = TITLES[loc.pathname] ?? { title: 'Dashboard', subtitle: '' }

  return (
    <div className="sticky top-0 z-30 border-b border-bone-100/10 bg-ink-950/80 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-5 py-4 sm:px-8 lg:px-10">
        <button
          className="grid h-10 w-10 place-items-center rounded-xl border border-bone-100/10 bg-white/[0.04] text-bone-200 hover:bg-white/[0.08] lg:hidden"
          onClick={onOpenMobile}
          aria-label="Open menu"
        >
          <Menu size={16} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/60">
            FORGE Studio · Admin
          </div>
          <h1 className="mt-0.5 truncate text-[20px] font-bold tracking-tight text-bone-50">
            {meta.title}
          </h1>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <div className="relative">
            <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bone-300/50" />
            <input
              placeholder="Search clients, sessions…"
              className="h-10 w-[260px] rounded-xl border border-bone-100/10 bg-white/[0.03] pl-9 pr-3 text-[13px] placeholder:text-bone-300/40 focus:border-bone-100/20 focus:outline-none"
            />
          </div>
          <button aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-bone-100/10 bg-white/[0.04] text-bone-200 hover:bg-white/[0.08]">
            <Bell size={14} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-volt-300" />
          </button>
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-bone-100/10 bg-white/[0.04] px-3 text-[12.5px] text-bone-200 transition hover:bg-white/[0.08]"
          >
            View site <ExternalLink size={12} />
          </Link>
        </div>
      </div>

      {meta.subtitle && (
        <div className="-mt-1 px-5 pb-4 text-[13px] text-bone-300/70 sm:px-8 lg:px-10">
          {meta.subtitle}
        </div>
      )}
    </div>
  )
}
