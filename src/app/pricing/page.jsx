import Link from 'next/link'
import { getDirectory } from '@/lib/data'
import { ACCESS_CATEGORIES, getAccessCounts, matchesAccess } from '@/lib/access'
import { AuthBadge } from '@/components/ApiCard'

export const metadata = {
  title: 'Access & pricing',
  description: 'Browse key-free, credential-required, OAuth and billing-related APIs without signing in. Counts come from indexed data; prices are never invented.',
}

export default function PricingPage() {
  const { apis, stats } = getDirectory()
  const counts = getAccessCounts(apis)
  const categories = ACCESS_CATEGORIES
  const billingEntries = apis.filter((entry) => matchesAccess(entry, 'billing'))
  const credentialEntries = apis.filter((entry) => matchesAccess(entry, 'credential'))
  const samples = [...new Map([...billingEntries, ...credentialEntries].map((entry) => [entry.id, entry])).values()].slice(0, 8)

  return (
    <div className="container">
      <div className="page-head" data-reveal>
        <span className="eyebrow">Access catalog</span>
        <h1>More ways to connect. <span className="grad-text">No shared keys.</span></h1>
        <p className="lead">
          Browse key-free, paid and credential-required services without signing in. The counts
          below are computed from indexed data. Billing and free labels are text signals, not
          verified prices or plans; your own smartoai.apis keys still require an account.
        </p>
        <div className="hero-actions">
          <Link href="/search?access=credential" className="btn btn-primary">Browse key-required services →</Link>
          <Link href="/providers" className="btn btn-ghost">Create my API key</Link>
        </div>
      </div>

      <div className="tier-grid" data-reveal>
        {categories.map((category) => {
          const count = counts[category.id]
          const href = category.id === 'none' ? '/search?auth=none' : `/search?access=${category.id}`
          return (
            <div key={category.id} className={`tier-card ${category.tone}`.trim()}>
              <span className="tier-count"><b>{count.toLocaleString()}</b> APIs</span>
              <span className="tier-title">{category.label}</span>
              <p>{category.description}</p>
              <Link href={href} className="btn btn-ghost tier-cta">Browse entries →</Link>
            </div>
          )
        })}
      </div>
      <p className="catalog-note">No sign-in is needed to browse these catalogs. No provider credential is issued here.</p>

      <section className="section">
        <div className="section-head" data-reveal>
          <div><h2>Catalog previews</h2><p>Real entries from the billing and credential-required indexes.</p></div>
          <Link href="/search?access=billing" className="section-link">Billing mentions →</Link>
        </div>
        <div className="access-sample-grid" data-reveal>
          {samples.map((entry) => (
            <Link key={entry.id} href={`/search?q=${encodeURIComponent(entry.name)}`} className="access-sample-card">
              <div className="access-sample-top"><AuthBadge authType={entry.authType} auth={entry.auth} /><span className="api-cat">{entry.category}</span></div>
              <h3>{entry.name}</h3>
              <p>{entry.description}</p>
              <span className="access-card-link">Find this entry <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head" data-reveal>
          <div><h2>What we never do</h2><p>The rules this platform follows around money and credentials.</p></div>
          <Link href="/security" className="section-link">Security details →</Link>
        </div>
        <div className="feature-grid" data-reveal>
          <div className="feature"><div className="f-icon">01</div><h3>No invented pricing</h3><p>If a price, rate limit or quota is not in the indexed data, it is not shown here.</p></div>
          <div className="feature"><div className="f-icon">02</div><h3>No shared keys</h3><p>Every smartoai.apis key is generated for one signed-in user and can be revoked independently.</p></div>
          <div className="feature"><div className="f-icon">03</div><h3>No key theatre</h3><p>Directory auth labels describe the indexed entry; they are not presented as credentials issued by this site.</p></div>
          <div className="feature"><div className="f-icon">04</div><h3>Counted, not estimated</h3><p>Numbers are computed from the {stats.apis.toLocaleString()} indexed API records at render time.</p></div>
        </div>
      </section>
    </div>
  )
}
