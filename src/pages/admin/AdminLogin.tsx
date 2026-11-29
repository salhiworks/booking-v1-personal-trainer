import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider'
import Logo from '../../components/shared/Logo'

export default function AdminLogin() {
  const { signIn, session, isAdmin, loading, adminCheckLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (loading || adminCheckLoading) return
    if (session && isAdmin) {
      navigate('/admin/overview', { replace: true })
    } else if (session && !isAdmin) {
      setInfo('You are signed in, but you are not authorized as an admin.')
    }
  }, [session, isAdmin, loading, adminCheckLoading, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    if (!email.trim() || !password) {
      setError('Please enter email and password.')
      return
    }
    setSubmitting(true)
    const { error: err } = await signIn(email.trim(), password)
    setSubmitting(false)
    if (err) {
      setError(err)
    }
  }

  return (
    <div className="relative grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* left visual */}
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <img
          src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=80"
          alt="Coaching environment"
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/60 via-ink-950/70 to-ink-950" />
        <div className="absolute inset-0 bg-grain opacity-[0.04]" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <Logo />
            <span className="text-sm font-bold tracking-tight text-bone-50">FORGE</span>
          </Link>

          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Trainer dashboard
            </span>
            <h1 className="display mt-5 text-[64px] leading-[0.94] tracking-tight text-bone-50">
              The floor view.
              <br />
              <span className="italic font-light text-volt-300">In one place.</span>
            </h1>
            <p className="mt-5 max-w-md text-[14px] leading-relaxed text-bone-300/80">
              Manage sessions, services, and your studio schedule. Designed for fast, clear
              decisions between clients on the floor.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-3 max-w-md">
              {['Schedule', 'Programs', 'Clients'].map((l) => (
                <div
                  key={l}
                  className="rounded-xl border border-bone-100/10 bg-white/[0.04] px-3 py-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-bone-200 backdrop-blur"
                >
                  {l}
                </div>
              ))}
            </div>
          </div>

          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone-300/50">
            · Secure access · Supabase auth · admin-only
          </div>
        </div>
      </div>

      {/* right form */}
      <div className="relative flex items-center justify-center bg-ink-950 px-6 py-14 lg:px-10">
        <Link
          to="/"
          className="absolute left-6 top-6 inline-flex items-center gap-2 rounded-full border border-bone-100/10 bg-white/[0.04] px-3 py-1.5 text-[12px] text-bone-200 transition hover:bg-white/[0.07]"
        >
          <ArrowLeft size={12} /> Back to site
        </Link>

        <div className="w-full max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-volt-300/30 bg-volt-300/10 px-3 py-1 text-[11px] font-semibold text-volt-200">
            <ShieldCheck size={12} /> Trainer login
          </span>
          <h2 className="display mt-5 text-[44px] leading-none tracking-tight text-bone-50 sm:text-[56px]">
            Welcome back.
          </h2>
          <p className="mt-3 text-[14px] text-bone-300/70">
            Sign in to manage appointments, services, and the studio schedule.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="admin-email" className="field-label">Email</label>
              <div className="relative">
                <Mail
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-bone-300/50"
                />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trainer@studio.com"
                  className="field !pl-10"
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-password" className="field-label">Password</label>
              <div className="relative">
                <Lock
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-bone-300/50"
                />
                <input
                  id="admin-password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="field !pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-bone-300/60 transition hover:bg-white/5 hover:text-bone-50"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-ember-400/30 bg-ember-500/10 px-4 py-3 text-[13px] text-ember-400">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-xl border border-bone-100/15 bg-white/[0.04] px-4 py-3 text-[13px] text-bone-200">
                {info}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5">
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Signing in
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-[12px] text-bone-300/50">
            Access is restricted to authorized trainer accounts. If you&rsquo;re looking to book a
            session, head back to the{' '}
            <Link to="/" className="text-bone-100 underline-offset-2 hover:underline">
              public site
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
