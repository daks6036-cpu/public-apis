'use client'

import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ApiCard from './ApiCard'
import ApiModal from './ApiModal'
import QuickFind from './QuickFind'
import ComparisonView from './ComparisonView'
import { tokenize, matchesEntryQuery, scoreSearchEntry } from '@/lib/match'
import { ACCESS_CATEGORIES, matchesAccess } from '@/lib/access'
import { parseSearchState, serializeSearchState } from '@/lib/search-state'
import { PROVIDER_FILTERS, matchesProvider } from '@/lib/providers'

const PAGE_SIZE = 48

/** Session-level cache so navigating back to /search refetches only once. */
let directoryCache = null

const AUTH_FILTERS = [
  { id: '', label: 'Any auth' },
  { id: 'none', label: 'No key' },
  { id: 'apiKey', label: 'API key' },
  { id: 'oauth', label: 'OAuth' },
  { id: 'other', label: 'Other' },
  { id: 'userAgent', label: 'User-agent' },
]

async function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const copied = document.execCommand?.('copy')
  area.remove()
  if (!copied) throw new Error('Clipboard unavailable')
}

/**
 * The full directory explorer: live search + filters over the ported
 * README dataset. Data is fetched once from /data/directory.json and
 * cached for the session; filtering happens entirely client-side so
 * typing is instant and no query ever hits the server.
 */
export default function Explorer({ initial = {}, categories = [] }) {
  const pathname = usePathname()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const [q, setQ] = useState(initial.q || '')
  const [category, setCategory] = useState(initial.category || '')
  const [auth, setAuth] = useState(initial.auth || '')
  const [access, setAccess] = useState(initial.access || '')
  const [kind, setKind] = useState(initial.kind || '')
  const [provider, setProvider] = useState(initial.provider || '')
  const [httpsOnly, setHttpsOnly] = useState(initial.https === '1')
  const [corsOnly, setCorsOnly] = useState(initial.cors === '1')
  const [sort, setSort] = useState(initial.sort || 'relevance')
  const [shown, setShown] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState(null)
  const [copied, setCopied] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')
  const [quickFindOpen, setQuickFindOpen] = useState(false)
  const [compareEntries, setCompareEntries] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareMessage, setCompareMessage] = useState('')
  const historySnapshot = useRef(null)

  useEffect(() => {
    let alive = true
    if (directoryCache) {
      setData(directoryCache)
      return
    }
    fetch('/data/directory.json', { credentials: 'same-origin' })
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load directory (${r.status})`)
        return r.json()
      })
      .then((json) => {
        directoryCache = json
        if (alive) setData(json)
      })
      .catch((err) => alive && setError(err.message))
    return () => {
      alive = false
    }
  }, [])

  // Keep the address bar shareable without triggering a server render on every keystroke.
  // Typing replaces the current entry; discrete filter changes create a Back entry.
  useEffect(() => {
    const query = serializeSearchState({ q, category, auth, access, kind, provider, httpsOnly, corsOnly, sort }).toString()
    const next = `${pathname}${query ? `?${query}` : ''}`
    const current = `${window.location.pathname}${window.location.search}`
    const snapshot = { q, category, auth, access, kind, provider, httpsOnly, corsOnly, sort, pathname }
    const previous = historySnapshot.current
    historySnapshot.current = snapshot
    if (next === current) return

    const onlyQueryChanged = previous && previous.q !== q &&
      previous.category === category && previous.auth === auth && previous.access === access &&
      previous.kind === kind && previous.provider === provider && previous.httpsOnly === httpsOnly && previous.corsOnly === corsOnly &&
      previous.sort === sort && previous.pathname === pathname
    const method = onlyQueryChanged || !previous || previous.pathname !== pathname ? 'replaceState' : 'pushState'
    window.history[method](window.history.state, '', next)
  }, [q, category, auth, access, kind, provider, httpsOnly, corsOnly, sort, pathname])

  // Browser back/forward restores the same filters instead of resetting them.
  useEffect(() => {
    const syncFromLocation = () => {
      const next = parseSearchState(Object.fromEntries(new URLSearchParams(window.location.search).entries()))
      setQ(next.q)
      setCategory(next.category)
      setAuth(next.auth)
      setAccess(next.access)
      setKind(next.kind)
      setProvider(next.provider)
      setHttpsOnly(next.https === '1')
      setCorsOnly(next.cors === '1')
      setSort(next.sort)
      setShown(PAGE_SIZE)
    }
    window.addEventListener('popstate', syncFromLocation)
    return () => window.removeEventListener('popstate', syncFromLocation)
  }, [])

  // Keyboard shortcuts are deliberately ignored while a person is typing.
  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target
      const editing = target instanceof HTMLElement && (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
      )
      const commandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
      const slash = event.key === '/' && !editing && !event.metaKey && !event.ctrlKey && !event.altKey
      if (!commandK && !slash) return
      if (document.querySelector('.modal-backdrop, .compare-backdrop, .quick-find-backdrop')) return
      event.preventDefault()
      setSelected(null)
      setCompareOpen(false)
      setQuickFindOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const all = useMemo(() => {
    if (!data) return []
    return [...data.apis, ...data.mcp]
  }, [data])

  const tokens = useMemo(() => tokenize(q), [q])

  const results = useMemo(() => {
    const matched = all.filter((e) => {
      if (category && e.category !== category) return false
      if (kind && e.kind !== kind) return false
      if (auth && e.authType !== auth) return false
      if (!matchesProvider(e, provider)) return false
      if (!matchesAccess(e, access)) return false
      if (httpsOnly && !e.https) return false
      if (corsOnly && e.cors !== 'yes') return false
      if (!matchesEntryQuery(e, tokens)) return false
      return true
    })

    if (sort === 'name') {
      return [...matched].sort((a, b) => a.name.localeCompare(b.name))
    }
    if (sort === 'category') {
      return [...matched].sort(
        (a, b) =>
          (a.category || '').localeCompare(b.category || '') ||
          a.name.localeCompare(b.name)
      )
    }
    if (sort === 'relevance' && tokens.length) {
      // Use the same phrase/name/category/typo ranking as the JSON API.
      return [...matched].sort(
        (a, b) =>
          scoreSearchEntry(b, tokens, q) - scoreSearchEntry(a, tokens, q) ||
          a.name.localeCompare(b.name)
      )
    }
    return matched
  }, [all, tokens, q, category, auth, access, kind, provider, httpsOnly, corsOnly, sort])

  const resetPage = useCallback(() => setShown(PAGE_SIZE), [])

  const onFilter = (fn) => (v) => {
    fn(v)
    resetPage()
  }

  const hasFilters = Boolean(q || category || auth || access || kind || provider || httpsOnly || corsOnly || sort !== 'relevance')

  const clearAll = () => {
    setQ('')
    setCategory('')
    setAuth('')
    setAccess('')
    setKind('')
    setProvider('')
    setHttpsOnly(false)
    setCorsOnly(false)
    setSort('relevance')
    resetPage()
  }

  const visible = results.slice(0, shown)

  const copySearchLink = async () => {
    const query = serializeSearchState({ q, category, auth, access, kind, provider, httpsOnly, corsOnly, sort }).toString()
    const url = `${window.location.origin}${pathname}${query ? `?${query}` : ''}`
    try {
      await copyText(url)
      setCopied(true)
      setCopyMessage('Search link copied.')
      window.setTimeout(() => {
        setCopied(false)
        setCopyMessage('')
      }, 1800)
    } catch {
      setCopied(false)
      setCopyMessage('Clipboard unavailable — copy the address bar URL.')
    }
  }

  const randomPick = () => {
    if (!results.length) return
    setCompareOpen(false)
    setQuickFindOpen(false)
    setSelected(results[Math.floor(Math.random() * results.length)])
  }

  const openDetails = (entry) => {
    setQuickFindOpen(false)
    setCompareOpen(false)
    setSelected(entry)
  }

  const toggleCompare = (entry) => {
    const exists = compareEntries.some((item) => item.id === entry.id)
    if (exists) {
      setCompareEntries((current) => current.filter((item) => item.id !== entry.id))
      setCompareMessage(`${entry.name} removed from compare.`)
      return
    }
    if (compareEntries.length >= 3) {
      setCompareMessage('Compare is full. Remove an entry before adding another.')
      return
    }
    setCompareEntries((current) => [...current, entry])
    setCompareMessage(`${entry.name} added to compare (${compareEntries.length + 1}/3).`)
  }

  const removeCompare = (entry) => {
    const next = compareEntries.filter((item) => item.id !== entry.id)
    setCompareEntries(next)
    if (!next.length) setCompareOpen(false)
    setCompareMessage(`${entry.name} removed from compare.`)
  }

  const clearCompare = () => {
    setCompareEntries([])
    setCompareOpen(false)
    setCompareMessage('Compare tray cleared.')
  }

  const closeComparison = useCallback(() => setCompareOpen(false), [])
  const closeQuickFind = useCallback(() => setQuickFindOpen(false), [])

  return (
    <div className="container explorer">
      <div className="explorer-top">
        <h1>
          Browse the <span className="grad-text">directory</span>
        </h1>
        <p className="sub">
          {data
            ? `${data.stats.apis.toLocaleString()} APIs · ${data.stats.mcp} MCP servers · ${data.stats.categories} categories — browse the full index without an account.`
            : 'Loading the full public-apis dataset…'}
        </p>
      </div>

      <div className="filters" role="search">
        <div className="filters-row">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={q}
              maxLength={120}
              onChange={(e) => onFilter(setQ)(e.target.value)}
              placeholder="Search by name, description or category…"
              aria-label="Search APIs"
              autoComplete="off"
            />
          </div>
          <select
            className="select"
            value={category}
            onChange={(e) => onFilter(setCategory)(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
          <select
            className="select select-sort"
            value={sort}
            onChange={(e) => onFilter(setSort)(e.target.value)}
            aria-label="Sort results"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="category">Sort: Category</option>
          </select>
        </div>

        <div className="filters-row access-filter-row" aria-label="Access categories">
          <span className="filter-label">Access</span>
          {ACCESS_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`chip chip-access-${category.id}${access === category.id ? ' active' : ''}`}
              onClick={() => onFilter(setAccess)(access === category.id ? '' : category.id)}
              aria-pressed={access === category.id}
              title={category.description}
            >
              {category.shortLabel}
            </button>
          ))}
        </div>

        <div className="filters-row provider-filter-row" aria-label="Provider filters">
          <span className="filter-label">Provider</span>
          {PROVIDER_FILTERS.map((filter) => (
            <button
              key={filter.id || 'any'}
              type="button"
              className={`chip${provider === filter.id ? ' active chip-provider' : ''}`}
              onClick={() => onFilter(setProvider)(provider === filter.id ? '' : filter.id)}
              aria-pressed={provider === filter.id}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="filters-row">
          {AUTH_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip${auth === f.id ? ' active' : ''}${f.id ? ` chip-at-${f.id}` : ''}`}
              onClick={() => onFilter(setAuth)(f.id)}
              aria-pressed={auth === f.id}
            >
              {f.label}
            </button>
          ))}
          <span style={{ width: 8 }} />
          <button
            type="button"
            className={`chip${kind === 'api' ? ' active chip-kind-api' : ''}`}
            onClick={() => onFilter(setKind)(kind === 'api' ? '' : 'api')}
            aria-pressed={kind === 'api'}
          >
            APIs
          </button>
          <button
            type="button"
            className={`chip${kind === 'mcp' ? ' active chip-kind-mcp' : ''}`}
            onClick={() => onFilter(setKind)(kind === 'mcp' ? '' : 'mcp')}
            aria-pressed={kind === 'mcp'}
          >
            MCP servers
          </button>
          <span style={{ width: 8 }} />
          <button
            type="button"
            className={`chip${httpsOnly ? ' active chip-https' : ''}`}
            onClick={() => onFilter(setHttpsOnly)(!httpsOnly)}
            aria-pressed={httpsOnly}
          >
            HTTPS only
          </button>
          <button
            type="button"
            className={`chip${corsOnly ? ' active chip-cors' : ''}`}
            onClick={() => onFilter(setCorsOnly)(!corsOnly)}
            aria-pressed={corsOnly}
          >
            CORS enabled
          </button>
          {hasFilters && (
            <button type="button" className="chip" onClick={clearAll}>
              × Clear
            </button>
          )}
        </div>
      </div>

      <div className="results-bar">
        <span className="count">
          {data ? (
            <>
              <b>{results.length.toLocaleString()}</b> result
              {results.length === 1 ? '' : 's'}
              {q && (
                <>
                  {' '}
                  for <b>“{q.slice(0, 40)}”</b>
                </>
              )}
            </>
          ) : (
            '…'
          )}
        </span>
        <span className="count">
          Select a card to view details &amp; take the API →
        </span>
      </div>

      <div className="results-tools">
        <button type="button" className="chip" onClick={() => setQuickFindOpen(true)}>
          Quick find <kbd>/</kbd>
        </button>
        <button type="button" className="chip" onClick={copySearchLink}>
          {copied ? 'Link copied' : 'Copy search link'}
        </button>
        {data && results.length > 0 && (
          <button type="button" className="chip" onClick={randomPick}>
            Random pick
          </button>
        )}
        <span className="copy-status" role="status" aria-live="polite">{copyMessage}</span>
      </div>

      <details className="shortcut-help">
        <summary>Keyboard shortcuts</summary>
        <span><kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> or <kbd>/</kbd> opens quick find</span>
        <span><kbd>↑</kbd> <kbd>↓</kbd> move through quick-find results</span>
        <span><kbd>Enter</kbd> opens details · <kbd>Esc</kbd> closes a dialog</span>
      </details>

      {error && (
        <div className="empty">
          <b>Could not load the directory</b>
          {error} — please refresh the page.
        </div>
      )}

      {!data && !error && (
        <div className="skeleton-grid" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="skeleton" />
          ))}
        </div>
      )}

      {data && results.length === 0 && (
        <div className="empty">
          <b>No APIs match those filters</b>
          Try a shorter search term, or{' '}
          <button
            type="button"
            className="chip"
            onClick={clearAll}
            style={{ verticalAlign: 'middle' }}
          >
            clear all filters
          </button>
        </div>
      )}

      {data && results.length > 0 && (
        <>
          <div className={`api-grid${compareEntries.length ? ' with-compare-tray' : ''}`} data-reveal>
            {visible.map((entry) => (
              <ApiCard
                key={entry.id}
                entry={entry}
                onSelect={openDetails}
                onCompare={toggleCompare}
                comparing={compareEntries.some((item) => item.id === entry.id)}
              />
            ))}
          </div>
          {shown < results.length && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShown((s) => s + PAGE_SIZE)}
              >
                Show more ({Math.min(PAGE_SIZE, results.length - shown)} of{' '}
                {(results.length - shown).toLocaleString()} left)
              </button>
            </div>
          )}
        </>
      )}

      {compareEntries.length > 0 && (
        <aside className="compare-tray" aria-label="Compare tray">
          <div className="compare-tray-top">
            <strong>Compare <span>{compareEntries.length}/3</span></strong>
            <span className="compare-tray-status" role="status" aria-live="polite">{compareMessage}</span>
            <button type="button" className="compare-tray-clear" onClick={clearCompare}>Clear</button>
          </div>
          <div className="compare-tray-bottom">
            <div className="compare-tray-items">
              {compareEntries.map((entry) => (
                <span className="compare-tray-item" key={entry.id}>
                  {entry.name}
                  <button type="button" onClick={() => removeCompare(entry)} aria-label={`Remove ${entry.name} from compare`}>×</button>
                </span>
              ))}
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => { setSelected(null); setQuickFindOpen(false); setCompareOpen(true) }}>
              View comparison
            </button>
          </div>
        </aside>
      )}

      {quickFindOpen && data && (
        <QuickFind entries={results} onClose={closeQuickFind} onSelect={openDetails} />
      )}
      {compareOpen && compareEntries.length > 0 && (
        <ComparisonView entries={compareEntries} onClose={closeComparison} onRemove={removeCompare} />
      )}
      {selected && <ApiModal entry={selected} onClose={() => setSelected(null)} />}

      <div className="results-bar" style={{ marginTop: 34 }}>
        <span className="count">
          Need a key-free option?{' '}
          <Link href="/search?auth=none">Browse the key-free APIs</Link>
        </span>
        <span className="count">
          Looking for a provider? <Link href="/search?provider=external">Browse external providers</Link>
        </span>
        <span className="count">
          Paid / billing mentions? <Link href="/search?access=billing">Browse the billing catalog</Link>
        </span>
        <span className="count">
          Data ported from{' '}
          <a
            href="https://github.com/daks6036-cpu/public-apis"
            target="_blank"
            rel="noopener noreferrer"
          >
            public-apis
          </a>{' '}
          (MIT)
        </span>
      </div>
    </div>
  )
}
