'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import Link from 'next/link'
import ApiCard from './ApiCard'
import ApiModal from './ApiModal'
import { tokenize, matchesEntryQuery, scoreSearchEntry } from '@/lib/match'
import { ACCESS_CATEGORIES, matchesAccess } from '@/lib/access'

const PAGE_SIZE = 48

/** Session-level cache so navigating back to /search refetches only once. */
let directoryCache = null

const AUTH_FILTERS = [
  { id: '', label: 'Any auth' },
  { id: 'none', label: 'No key' },
  { id: 'apiKey', label: 'API key' },
  { id: 'oauth', label: 'OAuth' },
  { id: 'other', label: 'Other' },
]

/**
 * The full directory explorer: live search + filters over the ported
 * README dataset. Data is fetched once from /data/directory.json and
 * cached for the session; filtering happens entirely client-side so
 * typing is instant and no query ever hits the server.
 */
export default function Explorer({ initial = {}, categories = [] }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const [q, setQ] = useState(initial.q || '')
  const [category, setCategory] = useState(initial.category || '')
  const [auth, setAuth] = useState(initial.auth || '')
  const [access, setAccess] = useState(initial.access || '')
  const [kind, setKind] = useState(initial.kind || '')
  const [httpsOnly, setHttpsOnly] = useState(initial.https === '1')
  const [corsOnly, setCorsOnly] = useState(initial.cors === '1')
  const [sort, setSort] = useState('relevance')
  const [shown, setShown] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState(null)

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
  }, [all, tokens, q, category, auth, access, kind, httpsOnly, corsOnly, sort])

  const resetPage = useCallback(() => setShown(PAGE_SIZE), [])

  const onFilter = (fn) => (v) => {
    fn(v)
    resetPage()
  }

  const hasFilters = Boolean(q || category || auth || access || kind || httpsOnly || corsOnly)

  const clearAll = () => {
    setQ('')
    setCategory('')
    setAuth('')
    setAccess('')
    setKind('')
    setHttpsOnly(false)
    setCorsOnly(false)
    resetPage()
  }

  const visible = results.slice(0, shown)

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
          <div className="api-grid" data-reveal>
            {visible.map((entry) => (
              <ApiCard key={entry.id} entry={entry} onSelect={setSelected} />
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

      {selected && <ApiModal entry={selected} onClose={() => setSelected(null)} />}

      <div className="results-bar" style={{ marginTop: 34 }}>
        <span className="count">
          Need a key-free option?{' '}
          <Link href="/search?auth=none">Browse the 1,300+ APIs with no key</Link>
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
