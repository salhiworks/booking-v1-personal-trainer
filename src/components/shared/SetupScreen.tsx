// Shown instead of the site in a production build that has no Supabase settings,
// so a live website never runs without its database.
export default function SetupScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-950 px-6 text-bone-100">
      <div className="card-surface max-w-lg p-8 text-center md:p-10">
        <h1 className="display text-[40px] leading-tight tracking-tight text-bone-50">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-bone-300/70">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  )
}
