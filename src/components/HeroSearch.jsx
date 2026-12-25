'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/** Hero search bar — pushes the query into the explorer. */
export default function HeroSearch() {
  const router = useRouter()
  const [q, setQ] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const trimmed = q.trim().slice(0, 120)
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search')
  }

  return (
    <form className="hero-search" onSubmit={submit} role="search">
      <input
        type="search"
        value={q}
        maxLength={120}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Try “weather”, “currency”, “no key”, “MCP”…"
        aria-label="Search public APIs"
        autoComplete="off"
      />
      <button type="submit" className="btn btn-primary">
        Search APIs →
      </button>
    </form>
  )
}
