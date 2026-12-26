/**
 * Access categories derived only from indexed directory facts.
 *
 * "credential" describes authentication, not price. "free" and "billing"
 * are explicit text mentions, not claims about a provider's current plan.
 */

export const ACCESS_CATEGORIES = [
  {
    id: 'none',
    label: 'Key-free listings',
    shortLabel: 'Key-free',
    tone: 'tier-free',
    description: 'Entries with anonymous or key-free access; check each listing for tier-specific limits.',
  },
  {
    id: 'credential',
    label: 'Key / auth required',
    shortLabel: 'Credential required',
    tone: 'tier-key',
    description: 'APIs and MCP servers whose indexed authentication is not “no key”.',
  },
  {
    id: 'apiKey',
    label: 'API key',
    shortLabel: 'API key',
    tone: 'tier-key',
    description: 'Entries labelled with an API-key authentication requirement.',
  },
  {
    id: 'oauth',
    label: 'OAuth',
    shortLabel: 'OAuth',
    tone: 'tier-oauth',
    description: 'Entries labelled with OAuth authorization.',
  },
  {
    id: 'other',
    label: 'Other authentication',
    shortLabel: 'Other auth',
    tone: 'tier-other',
    description: 'Entries with custom headers or other indexed authentication schemes.',
  },
  {
    id: 'userAgent',
    label: 'User-agent authentication',
    shortLabel: 'User-agent auth',
    tone: 'tier-other',
    description: 'Entries whose indexed authentication uses a user-agent check.',
  },
  {
    id: 'free',
    label: 'Free / freemium mentions',
    shortLabel: 'Free mentions',
    tone: 'tier-mentions',
    description: 'Entries whose indexed text explicitly mentions a free option.',
  },
  {
    id: 'billing',
    label: 'Paid / billing mentions',
    shortLabel: 'Billing mentions',
    tone: 'tier-key',
    description: 'Entries with explicit paid, subscription, billing, trial or usage-pricing language.',
  },
]

export const ACCESS_IDS = new Set(ACCESS_CATEGORIES.map((category) => category.id))

const FREE_RE = /\b(free|freemium|no cost|free tier|free plan|free credits|free models|free endpoints)\b/i
const BILLING_RE = /\b(paid|subscription|pay-as-you-go|payg|usage-based|billing|credit card|free trial|pricing plan|pricing tier|usage pricing)\b/i

export function getAccessInfo(entry) {
  const text = `${entry?.name || ''} ${entry?.description || ''}`
  return {
    credential: entry?.authType !== 'none',
    free: FREE_RE.test(text),
    billing: BILLING_RE.test(text),
  }
}

export function matchesAccess(entry, access) {
  if (!access) return true
  const info = getAccessInfo(entry)
  switch (access) {
    case 'none':
      return entry?.authType === 'none'
    case 'credential':
      return info.credential
    case 'apiKey':
      return entry?.authType === 'apiKey'
    case 'oauth':
      return entry?.authType === 'oauth'
    case 'other':
      return entry?.authType === 'other'
    case 'userAgent':
      return entry?.authType === 'userAgent'
    case 'free':
      return info.free
    case 'billing':
      return info.billing
    default:
      return true
  }
}

export function getAccessCounts(entries) {
  const counts = Object.fromEntries(ACCESS_CATEGORIES.map((category) => [category.id, 0]))
  for (const entry of entries) {
    for (const category of ACCESS_CATEGORIES) {
      if (matchesAccess(entry, category.id)) counts[category.id]++
    }
  }
  return counts
}

export function getAccessCategory(id) {
  return ACCESS_CATEGORIES.find((category) => category.id === id) || null
}
