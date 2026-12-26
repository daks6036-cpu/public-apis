import { NextResponse } from 'next/server'
import { getDirectory } from '@/lib/data'
import { sanitizeQuery, clampInt, rateLimit, clientKey } from '@/lib/security'
import { tokenize, matchesEntryQuery, rankSearchResults } from '@/lib/match'
import { verifyApiKey, apiKeyError } from '@/lib/api-keys'
import { ACCESS_IDS, matchesAccess } from '@/lib/access'
import { PROVIDER_IDS, matchesProvider } from '@/lib/providers'

export const dynamic = 'force-dynamic'

const ALLOWED_AUTH = new Set(['none', 'apiKey', 'oauth', 'other', 'userAgent'])
const ALLOWED_KIND = new Set(['api', 'mcp'])

/**
 * GET /api/search?q=&category=&auth=&access=&kind=&provider=&https=&cors=&limit=
 *
 * Public directory search remains available without an account. If a
 * smartoai.apis key is supplied, it is verified and its non-sensitive metadata
 * is returned; an invalid or revoked key receives 401.
 */
export async function GET(request) {
  const rl = rateLimit(clientKey(request), { limit: 60, windowMs: 60_000 })
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Slow down and retry shortly.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil(rl.retryAfterMs / 1000))),
          'X-RateLimit-Limit': '60',
          'X-RateLimit-Remaining': '0',
        },
      }
    )
  }

  const hasCredential = Boolean(
    request.headers.get('authorization') || request.headers.get('x-api-key')
  )
  let apiKey = null
  if (hasCredential) {
    const verification = await verifyApiKey(request)
    if (verification.status !== 'valid') {
      const status = verification.status === 'error' || verification.status === 'unconfigured' ? 503 : 401
      return NextResponse.json(apiKeyError(verification.status), {
        status,
        headers: { 'Cache-Control': 'no-store', 'WWW-Authenticate': 'Bearer' },
      })
    }
    apiKey = verification.key
  }

  const { searchParams } = new URL(request.url)
  const q = sanitizeQuery(searchParams.get('q')).toLowerCase()
  const category = sanitizeQuery(searchParams.get('category')).slice(0, 80)
  const auth = sanitizeQuery(searchParams.get('auth'))
  const access = sanitizeQuery(searchParams.get('access'))
  const kind = sanitizeQuery(searchParams.get('kind'))
  const provider = sanitizeQuery(searchParams.get('provider'))
  const httpsOnly = searchParams.get('https') === '1'
  const corsOnly = searchParams.get('cors') === '1'
  const limit = clampInt(searchParams.get('limit'), { min: 1, max: 100, fallback: 25 })

  if (auth && !ALLOWED_AUTH.has(auth)) {
    return NextResponse.json(
      { error: 'Invalid "auth" filter. Use: none, apiKey, oauth, other, userAgent.' },
      { status: 400 }
    )
  }
  if (access && !ACCESS_IDS.has(access)) {
    return NextResponse.json(
      { error: 'Invalid "access" filter. Use: none, credential, apiKey, oauth, other, userAgent, free or billing.' },
      { status: 400 }
    )
  }
  if (kind && !ALLOWED_KIND.has(kind)) {
    return NextResponse.json(
      { error: 'Invalid "kind" filter. Use: api or mcp.' },
      { status: 400 }
    )
  }
  if (provider && !PROVIDER_IDS.has(provider)) {
    return NextResponse.json(
      { error: 'Invalid "provider" filter. Use: external or own-key.' },
      { status: 400 }
    )
  }

  const { apis, mcp, categories, stats } = getDirectory()
  const pool = kind === 'mcp' ? mcp : kind === 'api' ? apis : [...apis, ...mcp]
  const tokens = q ? tokenize(q) : []
  const filtered = pool.filter((entry) => {
    if (category && entry.category !== category) return false
    if (auth && entry.authType !== auth) return false
    if (!matchesProvider(entry, provider)) return false
    if (!matchesAccess(entry, access)) return false
    if (httpsOnly && !entry.https) return false
    if (corsOnly && entry.cors !== 'yes') return false
    return matchesEntryQuery(entry, tokens)
  })
  const ranked = tokens.length ? rankSearchResults(filtered, tokens, q) : filtered
  const results = ranked.slice(0, limit).map((entry) => ({
    id: entry.id,
    name: entry.name,
    description: entry.description,
    url: entry.url,
    category: entry.category,
    auth: entry.auth,
    authType: entry.authType,
    https: entry.https ?? null,
    cors: entry.cors ?? null,
    kind: entry.kind,
    providerType: entry.providerType || 'directory',
    keyOwnership: entry.keyOwnership || null,
    documentationUrl: entry.documentationUrl || entry.url,
    keyDashboardUrl: entry.keyDashboardUrl || null,
    externalNote: entry.externalNote || null,
    ...(entry.scriptUrl ? { scriptUrl: entry.scriptUrl } : {}),
    ...(entry.kind === 'mcp' ? { transport: entry.transport } : {}),
  }))

  return NextResponse.json(
    {
      query: q,
      access: access || null,
      provider: provider || null,
      count: results.length,
      matched: ranked.length,
      truncated: ranked.length > limit,
      total: pool.length,
      results,
      ...(apiKey
        ? { apiKey: { id: apiKey.id, prefix: apiKey.key_prefix } }
        : {}),
      meta: { stats, categories: categories.length },
    },
    {
      headers: {
        'Cache-Control': 'no-store',
        'X-RateLimit-Limit': '60',
        'X-RateLimit-Remaining': String(rl.remaining),
      },
    }
  )
}
