import Link from 'next/link'
import Logo from './Logo'
import Spectrum from './Spectrum'

export default function Footer() {
  return (
    <footer className="site-footer">
      <Spectrum />
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand">
              <Logo />
              <span>
                smartoai<span className="dot">.apis</span>
              </span>
            </Link>
            <p>
              The searchable port of the public-apis directory, plus reviewed external providers.
              Create a unique smartoai.apis key only for your own account; external keys stay with providers.
            </p>
          </div>
          <div className="footer-col">
            <h4>Directory</h4>
            <Link href="/search">Search all APIs</Link>
            <Link href="/search?provider=external">External providers</Link>
            <Link href="/providers">My API keys</Link>
            <Link href="/categories">Browse categories</Link>
            <Link href="/mcp">MCP servers</Link>
            <Link href="/search?access=none">Key-free APIs</Link>
            <Link href="/pricing">Access &amp; pricing</Link>
          </div>
          <div className="footer-col">
            <h4>Project</h4>
            <Link href="/about">About</Link>
            <Link href="/docs">Documentation</Link>
            <Link href="/security">Security</Link>
            <Link href="/attribution">Attribution &amp; license</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a
              href="https://github.com/daks6036-cpu/public-apis/issues"
              target="_blank"
              rel="noopener noreferrer"
            >
              Contact
            </a>
            <a
              href="https://github.com/daks6036-cpu/public-apis"
              target="_blank"
              rel="noopener noreferrer"
            >
              Source repository
            </a>
            <a href="https://github.com/daks6036-cpu/public-apis/blob/master/LICENSE" target="_blank" rel="noopener noreferrer">
              MIT license
            </a>
          </div>
          <div className="footer-col">
            <h4>API status</h4>
            <a href="/api/health" target="_blank" rel="noopener noreferrer">
              Health check
            </a>
            <a href="/api/search?q=weather" target="_blank" rel="noopener noreferrer">
              Search API (JSON)
            </a>
            <Link href="/security">Rate limits</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © 2026 smartoai.apis · Foundation data from the{' '}
            <a
              href="https://github.com/daks6036-cpu/public-apis"
              target="_blank"
              rel="noopener noreferrer"
            >
              public-apis
            </a>{' '}
            repository (MIT); provider data remains subject to its terms.
          </span>
          <span>Built with Next.js · Deployable on Vercel &amp; Netlify</span>
        </div>
      </div>
    </footer>
  )
}
