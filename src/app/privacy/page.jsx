import Link from 'next/link'

export const metadata = {
  title: 'Privacy policy',
  description:
    'smartoai.apis privacy policy: optional accounts, hashed per-user API key metadata, no raw key storage and no analytics.',
}

export default function PrivacyPage() {
  return (
    <div className="container">
      <div className="page-head" data-reveal>
        <span className="eyebrow">Legal</span>
        <h1>
          Privacy <span className="grad-text">policy</span>
        </h1>
        <p className="lead">
          A static directory needs very little from you. This page states exactly what is and is
          not collected — nothing here is boilerplate.
        </p>
      </div>

      <section className="section">
        <div className="section-head" data-reveal>
          <div>
            <h2>What we collect</h2>
            <p>Almost nothing, on purpose.</p>
          </div>
        </div>
        <div className="feature-grid" data-reveal>
          <div className="feature">
            <div className="f-icon">01</div>
            <h3>Optional accounts</h3>
            <p>
              Browsing needs no account at all. If you sign up, we store your email, display
              name and API-key metadata. Database row-level security keeps every row private
              to its owner.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">02</div>
            <h3>No cookies, no analytics</h3>
            <p>
              The site sets no cookies and runs no analytics or tracking scripts. localStorage
              holds two harmless flags: your header-panel preference, and your own sign-in
              session if you choose to sign in — never shared for tracking.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">03</div>
            <h3>Server logs</h3>
            <p>
              The host may keep standard request logs (IP, path, time) for rate limiting and
              abuse prevention. They are operational, not sold or shared.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">04</div>
            <h3>Your API keys</h3>
            <p>
              Each key is unique to your account. The full key is shown once and never stored;
              Supabase keeps only its SHA-256 hash and non-sensitive metadata. Revoke it anytime.
              See the <Link href="/security">security page</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head" data-reveal>
          <div>
            <h2>Third parties</h2>
            <p>What happens when you leave.</p>
          </div>
        </div>
        <div className="feature-grid" data-reveal>
          <div className="feature">
            <div className="f-icon">01</div>
            <h3>Outbound links</h3>
            <p>
              Listings link to official provider websites. Those sites have their own privacy
              policies; this one has no visibility into what happens after you click.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">02</div>
            <h3>Hosting</h3>
            <p>
              The site runs on standard static hosting (Vercel, Netlify or any Node host). The
              operator of the deployment processes the request logs described above.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">03</div>
            <h3>Changes</h3>
            <p>
              If this policy ever changes, the updated version will be published on this page
              with a revised date.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">04</div>
            <h3>Contact</h3>
            <p>
              Questions? Open an issue on the{' '}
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
