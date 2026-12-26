'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { matchesEntryQuery, scoreSearchEntry, tokenize } from '@/lib/match'

/** Keyboard-first search over the results already selected by the explorer filters. */
export default function QuickFind({ entries, onClose, onSelect }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const matches = useMemo(() => {
    const tokens = tokenize(query)
    const matched = tokens.length
      ? entries.filter((entry) => matchesEntryQuery(entry, tokens))
      : [...entries]
    if (!tokens.length) return matched.slice(0, 7)
    return [...matched]
      .sort((a, b) => scoreSearchEntry(b, tokens, query) - scoreSearchEntry(a, tokens, query) || a.name.localeCompare(b.name))
      .slice(0, 7)
  }, [entries, query])

  useEffect(() => setActive(0), [query])

  const choose = (entry) => {
    if (!entry) return
    onSelect(entry)
    onClose()
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => matches.length ? Math.min(index + 1, matches.length - 1) : 0)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(matches[active] || matches[0])
    }
  }

  return (
    <div className="quick-find-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="quick-find" role="dialog" aria-modal="true" aria-label="Quick find APIs">
        <div className="quick-find-input-row">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Quick find in these results…"
            aria-label="Quick find APIs"
            autoComplete="off"
          />
          <button type="button" className="quick-find-close" onClick={onClose} aria-label="Close quick find">Esc</button>
        </div>
        <div className="quick-find-results" role="listbox" aria-label="Quick find results">
          {matches.length ? matches.map((entry, index) => (
            <button
              type="button"
              role="option"
              aria-selected={index === active}
              className={`quick-find-result${index === active ? ' active' : ''}`}
              key={entry.id}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(entry)}
            >
              <span>
                <b>{entry.name}</b>
                <small>
                  {entry.providerType === 'external' ? 'External provider · ' : ''}
                  {entry.category || (entry.kind === 'mcp' ? 'MCP Servers' : 'API')}
                </small>
              </span>
              <span className="quick-find-result-type">{entry.kind === 'mcp' ? 'MCP' : 'API'}</span>
            </button>
          )) : (
            <p className="quick-find-empty">No entries match “{query}”. Try a different term.</p>
          )}
        </div>
        <div className="quick-find-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>Enter</kbd> open details</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
      </div>
    </div>
  )
}
