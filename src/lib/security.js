/**
 * smartoai.apis — security helpers
 *
 * Shared by the API routes and server components: input sanitisation,
 * safe-URL validation and an in-memory sliding-window rate limiter.
 */

const MAX_QUERY_LENGTH = 120

/** Strip control characters and cap length on any user-supplied query string. */
export function sanitizeQuery(input) {
  return String(input ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, MAX_QUERY_LENGTH)
}

/** Only ever emit http(s) links — blocks javascript:, data:, vbscript: etc. */
export function isSafeUrl(value) {
  try {
    const url = new URL(String(value))
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

/** Clamp an integer query param into a safe range. */
export function clampInt(value, { min, max, fallback }) {
  const n = Number.parseInt(String(value ?? ''), 10)
  if (Number.isNaN(n)) return fallback
  return Math.min(Math.max(n, min), max)
}

/* ------------------------------------------------------------------------ */
/* In-memory sliding-window rate limiter (per client IP).                    */
/* No cookies, no stored identifiers — just request timestamps in memory.    */
/* ------------------------------------------------------------------------ */

const DEFAULT_WINDOW_MS = 60_000
const DEFAULT_LIMIT = 60
const MAX_TRACKED_KEYS = 5_000
const store = new Map()

export function rateLimit(key, { limit = DEFAULT_LIMIT, windowMs = DEFAULT_WINDOW_MS } = {}) {
  const now = Date.now()

  // Memory guard: periodically drop expired buckets, hard-cap the map so a
  // flood of unique keys cannot exhaust process memory.
  if (store.size > MAX_TRACKED_KEYS) {
    for (const [k, stamps] of store) {
      if (!stamps.length || stamps[stamps.length - 1] <= now - windowMs) store.delete(k)
    }
    if (store.size > MAX_TRACKED_KEYS) store.clear()
  }

  const stamps = (store.get(key) || []).filter((t) => t > now - windowMs)

  if (stamps.length >= limit) {
    store.set(key, stamps)
    return { ok: false, remaining: 0, retryAfterMs: windowMs - (now - stamps[0]) }
  }

  stamps.push(now)
  store.set(key, stamps)
  return { ok: true, remaining: limit - stamps.length, retryAfterMs: 0 }
}

/** Best-effort client identity for rate limiting (first X-Forwarded-For hop). */
export function clientKey(request) {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim().slice(0, 64)
  return 'local'
}
