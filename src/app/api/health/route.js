import { NextResponse } from 'next/server'
import { rateLimit, clientKey } from '@/lib/security'
import { getSupabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/**
 * GET /api/health — liveness probe (rate-limited, no sensitive data).
 * `backend` reports the Supabase connection: configured = env present,
 * healthy = a real query answered. A backend outage never fails the
 * probe itself (the platform works with or without the backend).
 */
export async function GET(request) {
  const rl = rateLimit(clientKey(request), { limit: 120, windowMs: 60_000 })
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil(rl.retryAfterMs / 1000))),
        },
      }
    )
  }

  const backend = { configured: false, healthy: false }
  const admin = getSupabaseAdmin()
  if (admin) {
    backend.configured = true
    try {
      const probe = admin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
      const result = await Promise.race([
        probe,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('backend timeout')), 4000)
        ),
      ])
      if (result.error) {
        backend.error = String(result.error.message).slice(0, 120)
      } else {
        backend.healthy = true
      }
    } catch (e) {
      backend.error = String(e?.message || e).slice(0, 120)
    }
  }

  return NextResponse.json({
    status: 'ok',
    service: 'smartoai.apis',
    time: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    backend,
  })
}
