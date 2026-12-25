import Link from 'next/link'
import { getDirectory } from '@/lib/data'

export const metadata = {
  title: 'Free & pricing',
  description: 'Directory access counts and your unique smartoai.apis API keys — with real counts and no invented prices.',
}

export default function PricingPage() {
  const { apis, stats } = getDirectory()
  const byType = apis.reduce((m, a) => {
    const k = a.authType || 'other'
    m[k] = (m[k] || 0) + 1
    return m
  }, {})
  const freeMentions = apis.filter((a) => `${a.name} ${a.description}`.toLowerCase().includes('free')).length

  const tiers = [
    { title: 'Key-free listings', count: (byType.none || 0).toLocaleString(), unit: 'APIs', body: 'Directory entries whose indexed authentication requirement is “no key”.', href: '/search?auth=none', cta: 'Browse key-free APIs', tone: 'tier-free' },
    { title: 'Free-tier mentions', count: freeMentions.toLocaleString(), unit: 'APIs', body: 'Listings whose indexed description mentions a free option. Limits and terms are not invented.', href: '/search?q=free', cta: 'Search “free”', tone: 'tier-mentions' },
    { title: 'API-key listings', count: (byType.apiKey || 0).toLocaleString(), unit: 'APIs', body: 'External directory entries labelled with an API-key requirement. These labels are informational, not credentials issued by us.', href: '/search?auth=apiKey', cta: 'Browse API-key listings', tone: 'tier-key' },
    { title: 'OAuth listings', count: (byType.oauth || 0).toLocaleString(), unit: 'APIs', body: 'Directory entries labelled with OAuth authentication.', href: '/search?auth=oauth', cta: 'Browse OAuth listings', tone: 'tier-oauth' },
    { title: 'Other schemes', count: ((byType.other || 0) + (byType.userAgent || 0)).toLocaleString(), unit: 'APIs', body: 'Custom header, user-agent and other authentication labels visible in the directory.', href: '/search', cta: 'Browse everything', tone: 'tier-other' },
  ]

  return (
    <div className="container">
      <div className="page-head" data-reveal>
        <span className="eyebrow">Access</span>
        <h1>Free directory. <span className="grad-text">Your own key.</span></h1>
        <p className="lead">
          The directory counts below are computed from indexed data. smartoai.apis does not publish
          invented prices or shared credentials: create a unique key for your own account when you
          need authenticated access to our API.
        </p>
        <p><Link href="/providers" className="btn btn-primary">Create my API key →</Link></p>
      </div>

      <div className="tier-grid" data-reveal>
        {tiers.map((t) => (
          <div key={t.title} className={`tier-card ${t.tone}`.trim()}>
            <span className="tier-count"><b>{t.count}</b> {t.unit}</span>
            <span className="tier-title">{t.title}</span>
            <p>{t.body}</p>
            <Link href={t.href} className="btn btn-ghost tier-cta">{t.cta} →</Link>
          </div>
        ))}
      </div>

      <section className="section">
        <div className="section-head" data-reveal>
          <div><h2>What we never do</h2><p>The rules this platform follows around money and credentials.</p></div>
          <Link href="/security" className="section-link">Security details →</Link>
        </div>
        <div className="feature-grid" data-reveal>
          <div className="feature"><div className="f-icon">01</div><h3>No invented pricing</h3><p>If a price, rate limit or quota is not known, it is not shown here.</p></div>
          <div className="feature"><div className="f-icon">02</div><h3>No shared keys</h3><p>Every smartoai.apis key is generated for one signed-in user and can be revoked independently.</p></div>
          <div className="feature"><div className="f-icon">03</div><h3>No key theatre</h3><p>Directory auth labels describe the indexed entry; they are not presented as credentials issued by this site.</p></div>
          <div className="feature"><div className="f-icon">04</div><h3>Counted, not estimated</h3><p>Numbers are computed from the {stats.apis.toLocaleString()} indexed API records at render time.</p></div>
        </div>
      </section>
    </div>
  )
}
