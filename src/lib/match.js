/**
 * Shared capability search for the browser explorer and the JSON API.
 *
 * Phrases such as “no key”, “api key” and “mcp server” are matched as units.
 * Other tokens use exact text, prefixes/stems, then bounded typo tolerance.
 * Ranking is separate from matching so fuzzy matches remain visible without
 * drowning exact name, category and description matches.
 */

const PHRASES = [
  { tokens: ['no', 'key'], variants: ['no key', 'key free'] },
  { tokens: ['api', 'key'], tokensLabel: 'api key', variants: ['api key', 'apikey'] },
  { tokens: ['mcp', 'server'], variants: ['mcp server', 'mcp servers'] },
  { tokens: ['own', 'key'], variants: ['own key', 'own-key', 'bring your own key', 'byok'] },
  { tokens: ['external', 'provider'], variants: ['external provider', 'external-provider'] },
]

export function normalizeSearchText(value) {
  return normalize(value)
}

// Keep punctuation separators as spaces after the first normalization pass.
// This separate helper avoids treating hyphenated capability names as one word.
function normalize(value) {
  return String(value || '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function tokenize(q) {
  return normalize(q).split(' ').filter((token) => token.length >= 2).slice(0, 12)
}

function commonPrefix(a, b) {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return i
}

/** Bounded Damerau-Levenshtein distance; Infinity means outside the budget. */
function editDistance(a, b, max) {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return Infinity
  let prev2 = null
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cur[j] = Math.min(cur[j], prev2[j - 2] + 1)
      }
    }
    prev2 = prev
    prev = cur
  }
  return prev[b.length] <= max ? prev[b.length] : Infinity
}

/** Higher is better; zero means this word cannot satisfy the token. */
function wordMatchQuality(token, word) {
  if (!word) return 0
  if (word === token) return 100
  if (token.length >= 4 && word.includes(token)) return 80
  const shortest = Math.min(token.length, word.length)
  if (shortest >= 4 && (token.startsWith(word) || word.startsWith(token))) return 70
  if (token.length >= 6 && word.includes(token.slice(0, 6))) return 65
  if (token.length < 4) return 0
  const maxD = token.length >= 10 ? 2 : 1
  let best = 0
  const candidates = [word]
  // Compound names should still match a typo in their first word, without
  // fuzzy-matching arbitrary tails.
  if (word.length > token.length && word.length - token.length <= 6) {
    candidates.push(word.slice(0, token.length))
  }
  for (const candidate of candidates) {
    const distance = editDistance(token, candidate, maxD)
    if (!Number.isFinite(distance)) continue
    // Prefer the candidate sharing the most of the query's beginning
    // (wether → weather over tether/aether).
    best = Math.max(best, Math.max(1, 45 + commonPrefix(token, candidate) * 10 - distance * 12))
  }
  return best
}

function splitPhrases(tokens) {
  const remaining = [...tokens]
  const phrases = []
  for (const phrase of PHRASES) {
    for (let i = 0; i <= remaining.length - phrase.tokens.length; i++) {
      if (phrase.tokens.every((token, j) => remaining[i + j] === token)) {
        phrases.push(phrase)
        remaining.splice(i, phrase.tokens.length)
        i--
      }
    }
  }
  return { remaining, phrases }
}

function hasPhrase(haystack, phrase) {
  return phrase.variants.some((variant) => haystack.includes(variant))
}

export function matchesQuery(haystack, tokens) {
  const normalized = normalize(haystack)
  if (!tokens.length) return true
  const { remaining, phrases } = splitPhrases(tokens)
  if (phrases.some((phrase) => !hasPhrase(normalized, phrase))) return false
  const words = normalized.split(' ').filter(Boolean)
  return remaining.every((token) => {
    // Short tokens must be whole words; otherwise “no” matches “notification”.
    if (token.length < 4) return words.includes(token)
    if (normalized.includes(token)) return true
    return words.some((word) => wordMatchQuality(token, word) > 0)
  })
}

/** Include auth and kind in search, not just the visible prose. */
export function searchHaystack(entry) {
  const authLabels = {
    none: 'no key key-free free none',
    apiKey: 'api key api-key key',
    oauth: 'oauth authorization',
    other: 'other authentication',
    userAgent: 'user agent user-agent',
  }
  return normalize([
    entry.name,
    entry.description,
    entry.category,
    entry.auth,
    authLabels[entry.authType],
    entry.kind === 'mcp' ? 'mcp server' : 'api',
    entry.providerType === 'external' ? 'external provider third-party provider' : '',
    entry.keyOwnership === 'user' ? 'own key bring your own key byok user key' : '',
    entry.keyOwnership === 'browser-user-pays' ? 'browser user-pays own server token' : '',
    entry.keyOwnership === 'none' ? 'no provider key anonymous' : '',
    ...(entry.tags || []),
  ].filter(Boolean).join(' '))
}

/** Apply auth/kind semantics to the special phrases as well as text matching. */
export function matchesEntryQuery(entry, tokens) {
  const { phrases } = splitPhrases(tokens)
  for (const phrase of phrases) {
    if (phrase.tokens[0] === 'no' && entry.authType !== 'none') return false
    if (phrase.tokens[0] === 'api' && entry.authType !== 'apiKey') return false
    if (phrase.tokens[0] === 'mcp' && entry.kind !== 'mcp') return false
    if (phrase.tokens[0] === 'own' && entry.keyOwnership !== 'user') return false
    if (phrase.tokens[0] === 'external' && entry.providerType !== 'external') return false
  }
  return matchesQuery(searchHaystack(entry), tokens)
}

function bestFieldScore(token, text, weight) {
  let best = 0
  for (const word of normalize(text).split(' ').filter(Boolean)) {
    const quality = wordMatchQuality(token, word)
    if (quality) best = Math.max(best, weight + quality / 10)
  }
  return best
}

/** Score an entry for a query; non-matches return -Infinity. */
export function scoreSearchEntry(entry, tokens, query = '') {
  if (!matchesEntryQuery(entry, tokens)) return -Infinity
  if (!tokens.length) return 0

  const name = normalize(entry.name)
  const category = normalize(entry.category)
  const description = normalize(entry.description)
  const phrase = normalize(query)
  const { remaining, phrases } = splitPhrases(tokens)
  let score = 0

  if (phrase) {
    if (name === phrase) score += 140
    else if (name.startsWith(phrase)) score += 90
    else if (name.includes(phrase)) score += 60
    if (description.includes(phrase)) score += 18
    if (category.includes(phrase)) score += 12
  }

  for (const item of phrases) {
    if (item.tokens[0] === 'no') score += entry.authType === 'none' ? 100 : 45
    if (item.tokens[0] === 'api') score += entry.authType === 'apiKey' ? 90 : 35
    if (item.tokens[0] === 'mcp') score += entry.kind === 'mcp' ? 90 : 30
    if (item.tokens[0] === 'own') score += entry.keyOwnership === 'user' ? 100 : 0
    if (item.tokens[0] === 'external') score += entry.providerType === 'external' ? 100 : 0
  }

  for (const token of remaining) {
    score +=
      bestFieldScore(token, name, 50) +
      bestFieldScore(token, category, 25) +
      bestFieldScore(token, description, 12) +
      bestFieldScore(token, `${entry.auth || ''} ${entry.authType || ''} ${entry.kind || ''}`, 8)
  }
  return score
}

/** Rank without dropping fuzzy matches; ties retain a stable, readable order. */
export function rankSearchResults(entries, tokens, query = '') {
  return entries
    .map((entry, index) => ({ entry, index, score: scoreSearchEntry(entry, tokens, query) }))
    .filter((item) => Number.isFinite(item.score))
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name) || a.index - b.index)
    .map((item) => item.entry)
}
