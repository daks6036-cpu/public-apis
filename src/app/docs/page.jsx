import Link from 'next/link'
import { getDirectory } from '@/lib/data'

export const metadata = {
  title: 'Documentation',
  description:
    'How to use smartoai.apis: ranked search and filters, the public JSON API, rate limits, data sources and your unique per-user API keys.',
}

const PARAMS = [
  ['q', 'text ≤120 chars', 'Free-text query. Matched per token with substring, stem and typo tolerance.'],
  ['category', 'category name', 'Exact category filter, e.g. category=Weather.'],
  ['auth', 'none · apiKey · oauth · other · userAgent', 'Authentication requirement filter.'],
  ['access', 'none · credential · apiKey · oauth · other · userAgent · free · billing', 'Access catalog filter. Billing/free labels are indexed text signals, not verified prices.'],
  ['kind', 'api · mcp', 'Restrict to regular APIs or MCP servers.'],
  ['provider', 'external · own-key', 'Filter reviewed external providers or entries whose users supply their own provider key.'],
  ['https', '1', 'Only entries verified as HTTPS.'],
  ['cors', '1', 'Only entries with confirmed CORS support (“yes”).'],
  ['limit', '1–100 (default 25)', 'Maximum results returned; `truncated` flags a cut.'],
]

export default function DocsPage() {
  const { stats } = getDirectory()

  return (
    <div className="container">
      <div className="page-head" data-reveal>
        <span className="eyebrow">Docs</span>
        <h1>
          Using <span className="grad-text">smartoai.apis</span>
        </h1>
        <p className="lead">
          The site is a directory — search runs in your browser over the full index, and the
          same data is available as a JSON API. Browse public access catalogs without signing
          in, or create a unique smartoai.apis key for your account when you need authenticated
          API access.
        </p>
      </div>

      <section className="section">
        <div className="section-head" data-reveal>
          <div>
            <h2>The directory</h2>
            <p>Search, filter and sort without an account.</p>
          </div>
          <Link href="/search" className="section-link">
            Open /search →
          </Link>
        </div>
        <div className="feature-grid" data-reveal>
          <div className="feature">
            <div className="f-icon">01</div>
            <h3>Search</h3>
            <p>
              Type anything — names, capabilities, categories. Matching is per-token and
              typo-tolerant (“wether” finds weather APIs), and every match is shown through
              incremental “Show more” paging; nothing relevant is hidden behind a cap.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">02</div>
            <h3>Filters</h3>
            <p>
              Category, auth type (key-free / API key / OAuth), API vs MCP, external provider,
              own-key ownership, HTTPS-only and CORS-only. Filters combine — clearing one never resets the others.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">03</div>
            <h3>Sorting</h3>
            <p>
              Relevance ranks name matches above category matches above description matches.
              Name A–Z and category sorts are one select away.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">04</div>
            <h3>Your own key</h3>
            <p>
              Sign in and open <Link href="/providers">My API keys</Link>. Each key is randomly
              generated for your account, shown once, stored only as a hash and revocable.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head" data-reveal>
          <div>
            <h2>JSON API</h2>
            <p>
              <code>GET /api/search</code> — the same directory, machine-readable. Public read
              access needs no key. Use <code>GET /api/account</code> with
              <code> Authorization: Bearer YOUR_KEY</code> to verify your own key.
            </p>
          </div>
        </div>

        <div className="spec-table-wrap" data-reveal>
          <table className="spec-table">
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Values</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {PARAMS.map(([name, values, desc]) => (
                <tr key={name}>
                  <td>
                    <code>{name}</code>
                  </td>
                  <td>{values}</td>
                  <td>{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="doc-example" data-reveal>
          <span className="doc-example-label">Example</span>
          <code>GET /api/search?q=weather&amp;auth=none&amp;limit=5</code>
          <pre>{`{
  "query": "weather",
  "count": 5,
  "truncated": true,
  "total": ${stats.apis + stats.mcp},
  "results": [ { "name": "…", "authType": "none", "https": true, … } ],
  "meta": { "stats": { … }, "categories": 51 }
}`}</pre>
        </div>

        <div className="feature-grid" data-reveal>
          <div className="feature">
            <div className="f-icon">05</div>
            <h3>Rate limits</h3>
            <p>
              60 requests per minute per IP. Over the limit returns HTTP 429 with a
              <code> Retry-After</code> header — back off and retry.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">06</div>
            <h3>Health check</h3>
            <p>
              <code>GET /api/health</code> returns service status as JSON — useful for uptime
              monitors.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">07</div>
            <h3>Caching</h3>
            <p>
              API responses are <code>no-store</code>; the static data files carry a short
              cache window with stale-while-revalidate.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">08</div>
            <h3>Scope</h3>
            <p>
              The API covers the ported README directory and reviewed supplements: {stats.apis.toLocaleString()} APIs and{' '}
              {stats.mcp} MCP servers. Your private key management lives on
              <Link href="/providers"> My API keys</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head" data-reveal>
          <div>
            <h2>Data &amp; sources</h2>
            <p>Where the index comes from and how to rebuild it.</p>
          </div>
          <Link href="/attribution" className="section-link">
            Attribution →
          </Link>
        </div>
        <div className="feature-grid" data-reveal>
          <div className="feature">
            <div className="f-icon">01</div>
            <h3>Sources</h3>
            <p>
              The public-apis repository (MIT), plus reviewed key-free and external-provider supplements.
              The former external provider/tool gallery remains removed; these are official documentation links, not a key gallery or web search.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">02</div>
            <h3>Rebuild</h3>
            <p>
              <code>npm run data</code> regenerates the directory JSON from the README with URL
              validation, then <code>npm run build</code>.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">03</div>
            <h3>Classification</h3>
            <p>
              Categories are validated at build time: protocol and format terms never become
              categories, and duplicate labels across sources are merged into one canonical
              name.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">04</div>
            <h3>Corrections</h3>
            <p>
              Bad entry or wrong label? Open an issue on the{' '}
              <a
                href="https://github.com/daks6036-cpu/public-apis/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub repository
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
