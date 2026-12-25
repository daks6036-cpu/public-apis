import { createClient } from '@supabase/supabase-js'

/**
 * Supabase access for smartoai.apis.
 *
 * - getSupabase()      → browser client (publishable key, user sessions,
 *                        all queries guarded by Postgres RLS).
 * - getSupabaseAdmin() → server-only client (secret key). Must never be
 *                        imported by client components or exposed via
 *                        NEXT_PUBLIC_ vars; RLS does not apply to it, so
 *                        use it only for system tasks (health checks).
 */

let browserClient = null

export function getSupabase() {
  if (typeof window === 'undefined') return null
  if (browserClient) return browserClient
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  browserClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'smartoai-auth',
    },
  })
  return browserClient
}

let adminClient = null

export function getSupabaseAdmin() {
  if (typeof window !== 'undefined') return null // hard stop in the browser
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !secret) return null
  if (adminClient) return adminClient
  adminClient = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return adminClient
}
