import { NextResponse } from 'next/server'
import { rateLimit, clientKey } from '@/lib/security'
import { verifyApiKey, apiKeyError } from '@/lib/api-keys'

export const dynamic = 'force-dynamic'

/** GET /api/account — proves which per-user key authenticated the request. */
export async function GET(request) {
  const rl = rateLimit(clientKey(request), { limit: 60, windowMs: 60_000 })
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Slow down and retry shortly.' },
      { status: 429, headers: { 'Retry-After': String(Math.max(1, Math.ceil(rl.retryAfterMs / 1000))) } }
    )
  }

  const verification = await verifyApiKey(request)
  if (verification.status !== 'valid') {
    const status = verification.status === 'missing' || verification.status === 'invalid' ? 401 : 503
    return NextResponse.json(apiKeyError(verification.status), {
      status,
      headers: { 'Cache-Control': 'no-store', 'WWW-Authenticate': 'Bearer' },
    })
  }

  const key = verification.key
  return NextResponse.json(
    {
      authenticated: true,
      user: { id: key.user_id },
      key: {
        id: key.id,
        prefix: key.key_prefix,
        createdAt: key.created_at,
        lastUsedAt: key.last_used_at,
      },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
