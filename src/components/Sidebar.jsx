'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'

const GROUPS = [
  {
    label: 'Directory',
    links: [
      { href: '/search', label: 'Browse APIs' },
      { href: '/search?provider=external', label: 'External providers' },
      { href: '/providers', label: 'My API keys' },
      { href: '/categories', label: 'Categories' },
      { href: '/mcp', label: 'MCP servers' },
    ],
  },
  {
    label: 'Resources',
    links: [
      { href: '/pricing', label: 'Access & pricing' },
      { href: '/docs', label: 'Documentation' },
    ],
  },
  {
    label: 'Project',
    links: [
      { href: '/about', label: 'About' },
      { href: '/security', label: 'Security' },
      { href: '/attribution', label: 'Attribution' },
    ],
  },
]

/**
 * Persistent left sidebar. On desktop (≥901px) it is a fixed navigation
 * rail; below that it slides in as a drawer opened from the header
 * hamburger. Active route gets the orange instrument edge.
 */
export default function Sidebar({ open = false, stats, onNavigate }) {
  const pathname = usePathname()
  const [authUser, setAuthUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    const sb = getSupabase()
    if (!sb) {
      setAuthReady(true)
      return
    }
    let alive = true
    sb.auth.getSession().then(({ data }) => {
      if (!alive) return
      setAuthUser(data.session?.user ?? null)
      setAuthReady(true)
    })
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((_event, session) => {
      if (alive) setAuthUser(session?.user ?? null)
    })
    return () => {
      alive = false
      subscription.unsubscribe()
    }
  }, [])

  async function signOut() {
    const sb = getSupabase()
    if (sb) await sb.auth.signOut()
  }

  const isActive = (href) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <aside
      className={open ? 'sidebar open' : 'sidebar'}
      id="site-sidebar"
      aria-label="Sidebar navigation"
    >
      <Link
        href="/providers"
        className="btn btn-primary sidebar-cta"
        onClick={onNavigate}
      >
        Get my key
      </Link>

      <nav className="sidebar-nav">
        <Link
          href="/"
          className={`sidebar-link${isActive('/') ? ' active' : ''}`}
          onClick={onNavigate}
        >
          Overview
        </Link>

        {GROUPS.map((g) => (
          <div key={g.label} className="sidebar-group">
            <span className="sidebar-label">{g.label}</span>
            {g.links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`sidebar-link${isActive(l.href) ? ' active' : ''}`}
                onClick={onNavigate}
              >
                {l.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-account">
        {!authReady ? null : authUser ? (
          <>
            <Link
              href="/dashboard"
              className={`sidebar-link${isActive('/dashboard') ? ' active' : ''}`}
              onClick={onNavigate}
            >
              Dashboard
            </Link>
            <span className="sidebar-user" title={authUser.email}>
              {authUser.email}
            </span>
            <button type="button" className="sidebar-signout" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : (
          <Link
            href="/signin"
            className={`sidebar-link${isActive('/signin') ? ' active' : ''}`}
            onClick={onNavigate}
          >
            Sign in
          </Link>
        )}
      </div>

      {stats ? (
        <div className="sidebar-foot">
          <span>{stats.total.toLocaleString()} entries</span>
          <span>
            {stats.apis.toLocaleString()} APIs · MIT
          </span>
        </div>
      ) : null}
    </aside>
  )
}
