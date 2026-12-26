'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Header from './Header'
import Sidebar from './Sidebar'
import Spectrum from './Spectrum'
import PageScene from './PageScene'
import MotionController from './MotionController'

/**
 * App shell: slim top header + persistent left sidebar + content column.
 * Owns the mobile drawer state (hamburger in the header opens the sidebar
 * as an off-canvas panel below 900px; on desktop the sidebar is always on).
 */
export default function Shell({ children, footer, stats }) {
  const [navOpen, setNavOpen] = useState(false)
  const pathname = usePathname()

  // Close the drawer on navigation.
  useEffect(() => {
    setNavOpen(false)
  }, [pathname])

  // Escape closes it; lock background scroll while it is open.
  useEffect(() => {
    if (!navOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setNavOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.documentElement.classList.add('nav-locked')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('nav-locked')
    }
  }, [navOpen])

  return (
    <>
      <Spectrum />
      <div className="scroll-progress" aria-hidden="true" />
      <Header navOpen={navOpen} onToggleNav={() => setNavOpen((v) => !v)} />
      <Sidebar
        open={navOpen}
        stats={stats}
        onNavigate={() => setNavOpen(false)}
      />
      {navOpen && (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div
          className="nav-backdrop"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}
      <MotionController pathname={pathname} />
      <div className="shell-main">
        <PageScene key={pathname} pathname={pathname} />
        <main className="page-content" data-page={pathname}>{children}</main>
        {footer}
      </div>
    </>
  )
}
