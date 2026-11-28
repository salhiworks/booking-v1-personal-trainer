import { createClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const PLACEHOLDER_URL = 'PASTE_YOUR_SUPABASE_URL_HERE'
const PLACEHOLDER_KEY = 'PASTE_YOUR_PUBLISHABLE_KEY_HERE'

function isValidHttpUrl(value: string | undefined): boolean {
  if (!value) return false
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export const supabaseConfigured: boolean =
  isValidHttpUrl(rawUrl) &&
  Boolean(rawKey) &&
  rawUrl !== PLACEHOLDER_URL &&
  rawKey !== PLACEHOLDER_KEY

/** False when the URL or key is empty or still a placeholder from .env.example. */
export const isSupabaseConfigured = supabaseConfigured

const safeUrl = supabaseConfigured ? (rawUrl as string) : 'https://placeholder.supabase.co'
const safeKey = supabaseConfigured ? (rawKey as string) : 'placeholder-anon-key'

if (!supabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[FORGE] Supabase env vars are missing or still using the prompt placeholder values. ' +
      'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env, then restart the dev server.'
  )
}

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
