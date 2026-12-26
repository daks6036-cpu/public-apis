import { ACCESS_IDS } from './access'
import { PROVIDER_IDS } from './providers'

const AUTH_TYPES = new Set(['none', 'apiKey', 'oauth', 'other', 'userAgent'])
const KINDS = new Set(['api', 'mcp'])
const SORTS = new Set(['relevance', 'name', 'category'])

const stringValue = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '')

/** Parse Next.js searchParams objects and URLSearchParams instances alike. */
export function parseSearchState(sp = {}) {
  const source = sp || {}
  const get = (key) => typeof source.get === 'function' ? source.get(key) : source[key]
  const auth = get('auth')
  const access = get('access')
  const kind = get('kind')
  const provider = get('provider')
  const sort = get('sort')
  return {
    q: stringValue(get('q'), 120),
    category: stringValue(get('category'), 80),
    auth: AUTH_TYPES.has(auth) ? auth : '',
    access: ACCESS_IDS.has(access) ? access : '',
    kind: KINDS.has(kind) ? kind : '',
    provider: PROVIDER_IDS.has(provider) ? provider : '',
    https: get('https') === '1' ? '1' : '',
    cors: get('cors') === '1' ? '1' : '',
    sort: SORTS.has(sort) ? sort : 'relevance',
  }
}

/** Serialize the explorer state into a stable, shareable query string. */
export function serializeSearchState(state = {}) {
  const params = new URLSearchParams()
  const set = (key, value, max) => {
    const text = stringValue(value, max).trim()
    if (text) params.set(key, text)
  }
  set('q', state.q, 120)
  set('category', state.category, 80)
  set('auth', AUTH_TYPES.has(state.auth) ? state.auth : '', 20)
  set('access', ACCESS_IDS.has(state.access) ? state.access : '', 20)
  set('kind', KINDS.has(state.kind) ? state.kind : '', 10)
  set('provider', PROVIDER_IDS.has(state.provider) ? state.provider : '', 20)
  if (state.httpsOnly === true || state.https === '1' || state.https === true) params.set('https', '1')
  if (state.corsOnly === true || state.cors === '1' || state.cors === true) params.set('cors', '1')
  if (state.sort && state.sort !== 'relevance' && SORTS.has(state.sort)) params.set('sort', state.sort)
  return params
}
