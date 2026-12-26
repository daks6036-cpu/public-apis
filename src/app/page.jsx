import Link from 'next/link'
import { getDirectory } from '@/lib/data'
import { ACCESS_CATEGORIES, getAccessCounts } from '@/lib/access'
import { providerOwnershipLabel } from '@/lib/providers'
import HeroSearch from '@/components/HeroSearch'
import HeroVisual from '@/components/HeroVisual'
import LandingScenes from '@/components/LandingScenes'

export const dynamic = 'force-static'

const HOW = [
  {
    n: '01',
    title: 'Discover',
    body: 'Search by name, capability or category. Every card shows authentication and provider ownership before you click.',
    href: '/search',
    cta: 'Open the directory',
  },
  {
    n: '02',
    title: 'Compare access',
    body: 'Key-free endpoints, credential-required services and explicit free or billing mentions are labelled up front.',
    href: '/pricing',
    cta: 'Explore access categories',
  },
  {
    n: '03',
    title: 'Create your app key',
    body: 'Sign in and generate a unique smartoai.apis key for your account. External provider keys remain with their providers.',
    href: '/providers',
    cta: 'My smartoai.apis keys',
  },
  {
    n: '04',
    title: 'Connect',
    body: 'Use your app key as a Bearer token or x-api-key header. Revoke it whenever you need to.',
    href: '/docs',
    cta: 'Read the docs',
  },
]

const WHY = [
  {
    title: 'One index',
    body: 'Every category and MCP server from the ported directory, with fast ranked search.',
  },
  {
    title: 'Clear ownership',
    body: 'External provider keys are never collected or redistributed by smartoai.apis.',
  },
  {
    title: 'Honest labels',
    body: 'Auth, HTTPS, CORS and provider ownership are shown without guessing at specifications.',
  },
  {
    title: 'Open source',
    body: 'MIT-licensed and built on the public-apis repository. Inspect every line of it.',
  },
]

export default function HomePage() {
  const { stats, categories, apis } = getDirectory()
  const accessCounts = getAccessCounts(apis)
  const topCategories = [...categories].sort((a, b) => b.count - a.count).slice(0, 12)
  const featuredExternal = ['Puter.js', 'Bytez', 'Fireworks AI']
    .map((name) => apis.find((entry) => entry.name === name))
    .filter(Boolean)

  return (
    <>
      <section className="hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <span className="hero-badge">
              <span className="pulse" />
              {stats.apis.toLocaleString()} APIs · {stats.mcp} MCP servers · {stats.external} external providers
            </span>
            <h1>
              Find your API.
              <br />
              <span className="grad-text">Make it yours.</span>
            </h1>
            <p className="lead">
              Search the complete public API and MCP directory, discover reviewed external providers,
              and create a unique smartoai.apis key only for your own account. External provider keys stay with their providers.
            </p>

            <HeroSearch />

            <div className="hero-legend" aria-label="How every listing is labelled">
              <span className="legend-label">Every listing labelled:</span>
              <span className="badge badge-none">No key needed</span>
              <span className="badge badge-apiKey">API key</span>
              <span className="badge badge-external">External provider</span>
            </div>

            <div className="hero-actions">
              <Link href="/search" className="btn btn-primary">Browse the directory →</Link>
              <Link href="/search?provider=external" className="btn btn-ghost">External providers</Link>
              <Link href="/providers" className="btn btn-ghost">My API keys</Link>
            </div>

            <div className="hero-stats">
              <div className="stat"><b>{stats.apis.toLocaleString()}</b><span>Public APIs</span></div>
              <div className="stat"><b>{accessCounts.none.toLocaleString()}</b><span>Key-free</span></div>
              <div className="stat"><b>{stats.external.toLocaleString()}</b><span>External providers</span></div>
              <div className="stat"><b>{stats.categories}</b><span>Categories</span></div>
            </div>
          </div>
          <HeroVisual count={stats.apis} />
        </div>
      </section>

      <section className="section external-section" aria-labelledby="external-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <span className="eyebrow">External providers</span>
              <h2 id="external-title">Your connection. Your credentials.</h2>
              <p>Official documentation and provider dashboards, with a clear line between external keys and smartoai.apis account keys.</p>
            </div>
            <Link href="/search?provider=external" className="section-link">Browse all {stats.external} providers →</Link>
          </div>
          <div className="external-provider-grid" data-reveal>
            {featuredExternal.map((entry) => (
              <Link
                key={entry.id}
                href={`/search?provider=external&q=${encodeURIComponent(entry.name)}`}
                className="external-provider-card"
              >
                <span className="external-provider-top"><span className="badge badge-external">External provider</span><span className="external-provider-arrow" aria-hidden="true">↗</span></span>
                <h3>{entry.name}</h3>
                <p>{entry.description}</p>
                <span className={`external-ownership ${entry.keyOwnership === 'user' ? 'is-own-key' : ''}`}>{providerOwnershipLabel(entry)}</span>
              </Link>
            ))}
          </div>
          <p className="catalog-note">For Bytez and other own-key providers, smartoai.apis does not host the API key; you must obtain your own key from the provider. Provider names, documentation and terms remain with their owners.</p>
        </div>
      </section>

      <section className="section tint-blue access-section">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <span className="eyebrow">Access catalog</span>
              <h2>More ways to connect</h2>
              <p>Browse key-free, credential-required, OAuth and explicitly billing-related entries without an account.</p>
            </div>
            <Link href="/pricing" className="section-link">All access categories →</Link>
          </div>
          <div className="access-grid" data-reveal>
            {ACCESS_CATEGORIES.map((category, index) => (
              <Link
                key={category.id}
                href={`/search?access=${category.id}`}
                className={`access-card ${category.tone}`}
                style={{ '--access-i': index }}
              >
                <span className="access-card-top"><span>{category.shortLabel}</span><span className="access-count">{accessCounts[category.id].toLocaleString()}</span></span>
                <span className="access-card-description">{category.description}</span>
                <span className="access-card-link">Browse entries <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
          <p className="catalog-note">Billing and free labels are text signals from indexed descriptions, not verified prices or plans.</p>
        </div>
      </section>

      <LandingScenes />

      <section className="section tint-violet">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <span className="eyebrow">Your account</span>
              <h2>Keys that belong to you</h2>
              <p>Create, copy and revoke your own smartoai.apis credentials from one private dashboard. External provider keys are not issued here.</p>
            </div>
            <Link href="/providers" className="section-link">Manage my keys →</Link>
          </div>
          <div className="feature-grid" data-reveal>
            <div className="feature"><div className="f-icon">01</div><h3>Unique by design</h3><p>Every generated key uses 256 bits of randomness and a global uniqueness constraint.</p></div>
            <div className="feature"><div className="f-icon">02</div><h3>Shown once</h3><p>The full key appears only after creation. Your account keeps metadata and a hash, never the raw key.</p></div>
            <div className="feature"><div className="f-icon">03</div><h3>Revoke anytime</h3><p>Turn off a key immediately when it is no longer needed; generate a replacement in one click.</p></div>
          </div>
        </div>
      </section>

      <section className="section tint-blue">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <span className="eyebrow">Categories</span>
              <h2>Explore by category</h2>
              <p>The {stats.categories} categories ported from the source directory — the twelve largest shown here.</p>
            </div>
            <Link href="/categories" className="section-link">All categories →</Link>
          </div>
          <div className="cat-grid" data-reveal>
            {topCategories.map((category, index) => (
              <Link key={category.slug} href={`/categories/${category.slug}`} className="cat-card" style={{ '--cat-c': `var(--c${(index % 8) + 1})` }}>
                <span>{category.name}</span><span className="count">{category.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section tint-violet">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><span className="eyebrow">Workflow</span><h2>How it works</h2><p>From question to your own app key in four steps.</p></div>
            <Link href="/docs" className="section-link">Documentation →</Link>
          </div>
          <div className="feature-grid" data-reveal>
            {HOW.map((step) => (
              <div key={step.n} className="feature">
                <div className="f-icon">{step.n}</div><h3>{step.title}</h3><p>{step.body}</p>
                <Link href={step.href} className="feature-link">{step.cta} →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section tint-cyan">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><span className="eyebrow">Why</span><h2>Why smartoai.apis</h2></div>
            <Link href="/about" className="section-link">Full about page →</Link>
          </div>
          <div className="why-row" data-reveal>
            {WHY.map((item) => <div key={item.title} className="why-cell"><b>{item.title}</b><p>{item.body}</p></div>)}
          </div>
        </div>
      </section>
    </>
  )
}
