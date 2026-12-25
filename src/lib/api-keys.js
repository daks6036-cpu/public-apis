import { getSupabaseAdmin } from '@/lib/supabase'

/**
 * Read a smartoai.apis key from either standard authorization headers.
 * The key is never accepted from a query string or logged by this module.
 */
export function readApiKey(request) {
  const authorization = request.headers.get('authorization') || ''
  const bearer = authorization.match(/^Bearer\s+(sai_[0-9a-f]{64})$/i)
  if (bearer) return bearer[1].toLowerCase()
  const direct = request.headers.get('x-api-key') || ''
  return /^sai_[0-9a-f]{64}$/i.test(direct) ? direct.toLowerCase() : null
}

/**
 * Verify a key through the server-only Supabase function.
 * Missing keys are allowed for the public directory; callers that require a
 * key can use the returned status to produce their own 401 response.
 */
export async function verifyApiKey(request) {
  const secret = readApiKey(request)
  if (!secret) return { status: 'missing' }

  const admin = getSupabaseAdmin()
  if (!admin) return { status: 'unconfigured' }

  try {
    const { data, error } = await admin.rpc('authenticate_user_api_key', {
      p_secret: secret,
    })
    if (error) return { status: 'error', error: error.message }
    if (!data?.length) return { status: 'invalid' }
    return { status: 'valid', key: data[0] }
  } catch (error) {
    return { status: 'error', error: error?.message || String(error) }
  }
}

export function apiKeyError(status) {
  if (status === 'unconfigured') {
    return { error: 'API key verification is not configured on this deployment.' }
  }
  if (status === 'error') return { error: 'API key verification is temporarily unavailable.' }
  return { error: 'Invalid or revoked API key.' }
}
