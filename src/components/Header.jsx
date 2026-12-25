'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Logo from './Logo'

const STORAGE_KEY = 'smartoai-hide-header'

/**
 * Slim utility header: brand on the left, drawer toggle + hide-panel
 * toggle on the right. Section navigation lives in the sidebar.
 * Renders only the restore pill while the panel is hidden.
 */
export default function Header({ navOpen = false, onToggleNav = () => {} }) {
  const router = useRouter()
  const [hidden, setHidden] = useState(false)
  const [searchQ, setSearchQ] = useState('')

  const submitSearch = (e) => {
    e.preventDefault()
    const v = searchQ.trim().slice(0, 120)
    router.push(v ? `/search?q=${encodeURIComponent(v)}` : '/search')
  }

  // Sync with the pre-paint state set by /hide-header.js (no hydration
  // mismatch: server always renders the visible header; CSS hides it).
  useEffect(() => {
    setHidden(document.documentElement.classList.contains('hide-header'))
  }, [])

  const toggle = () => {
    setHidden((prev) => {
      const next = !prev
      document.documentElement.classList.toggle('hide-header', next)
      try {
        localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
      } catch {
        /* storage unavailable — hiding still works for this page view */
      }
      return next
    })
  }

  if (hidden) {
    return (
      <button
        type="button"
        className="header-restore"
        onClick={toggle}
        aria-label="Show the menu panel"
        title="Show menu"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
        Show menu
      </button>
    )
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="smartoai.apis home">
          <Logo />
          <span>
            smartoai<span className="dot">.apis</span>
          </span>
        </Link>

        <div className="header-tools">
          <form className="header-search" onSubmit={submitSearch} role="search">
            <input
              type="search"
              value={searchQ}
              maxLength={120}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search APIs…"
              aria-label="Search the directory"
              autoComplete="off"
            />
          </form>
          <button
            type="button"
            className="menu-btn"
            onClick={onToggleNav}
            aria-expanded={navOpen}
            aria-controls="site-sidebar"
            aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {navOpen ? (
                <>
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
          <button
            type="button"
            className="header-toggle"
            onClick={toggle}
            aria-label="Hide the menu panel"
            title="Hide menu"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 15l6-6 6 6" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
