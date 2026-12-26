import Link from 'next/link'

export const metadata = {
  title: 'About',
  description: 'Why smartoai.apis exists: fast directory search, reviewed external providers, unique per-user app keys, security by design, and MIT open source.',
}

export default function AboutPage() {
  return (
    <>
      <div className="container">
        <div className="page-head" data-reveal>
          <span className="eyebrow">About</span>
          <h1>A directory built around <span className="grad-text">your own connection</span></h1>
          <p className="lead">
            smartoai.apis ports the entire public-apis project — every category, every listing —
            into a fast, searchable interface, with reviewed external provider links. Create a unique
            smartoai.apis key only for your account; external provider keys stay with their providers.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><h2>Why smartoai.apis</h2><p>A directory you can trust — open source, secure by default.</p></div>
          </div>
          <div className="feature-grid" data-reveal>
            <div className="feature"><div className="f-icon">01</div><h3>Instant search</h3><p>The whole directory loads once and filters live in your browser, with ranked name, phrase and capability matches plus auth, provider ownership, HTTPS, CORS and category filters.</p></div>
            <div className="feature"><div className="f-icon">02</div><h3>Secure by design</h3><p>Content-Security-Policy and hardened headers on every response, rate-limited APIs, sanitised input and HTTPS-only outbound links. Read the full breakdown on the <Link href="/security">security page</Link>.</p></div>
            <div className="feature"><div className="f-icon">03</div><h3>Your own key</h3><p>Sign in to generate a unique random key for your account. It is shown once, stored only as a hash, and can be revoked immediately.</p></div>
            <div className="feature"><div className="f-icon">04</div><h3>MIT &amp; open source</h3><p>Built on the foundation of the public-apis repository under the MIT license. See the <Link href="/attribution">attribution page</Link> for the full credits and license text.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><h2>How it works</h2><p>Three steps from question to your own key.</p></div>
            <Link href="/search" className="section-link">Start searching →</Link>
          </div>
          <div className="feature-grid" data-reveal>
            <div className="feature"><div className="f-icon">01</div><h3>Search</h3><p>Type what you want to build — “image generation”, “translate”, “agent” — and the matching APIs and MCP servers appear with the best matches first.</p></div>
            <div className="feature"><div className="f-icon">02</div><h3>Select</h3><p>Compare each option on the facts that matter: authentication type, provider ownership, HTTPS, CORS support, category and one-line description.</p></div>
            <div className="feature"><div className="f-icon">03</div><h3>Create your key</h3><p>Open <Link href="/providers">My API keys</Link>, sign in, and generate a unique smartoai.apis app key. Use it as a Bearer token or x-api-key header; external provider credentials are not issued here.</p></div>
          </div>
        </div>
      </section>
    </>
  )
}
