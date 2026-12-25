import Link from 'next/link'

export const metadata = {
  title: 'Terms of service',
  description:
    'smartoai.apis terms: MIT-licensed open-source directory, public data, no warranty, provider trademarks remain theirs.',
}

export default function TermsPage() {
  return (
    <div className="container">
      <div className="page-head" data-reveal>
        <span className="eyebrow">Legal</span>
        <h1>
          Terms of <span className="grad-text">service</span>
        </h1>
        <p className="lead">
          Plain terms for a plain directory. By using this site you agree to the following.
          Accounts are optional — when you sign in, the same plain terms apply, with nothing
          hidden behind a registration wall.
        </p>
      </div>

      <section className="section">
        <div className="section-head" data-reveal>
          <div>
            <h2>The essentials</h2>
            <p>Four things worth reading.</p>
          </div>
          <Link href="/attribution" className="section-link">
            Full attribution →
          </Link>
        </div>
        <div className="feature-grid" data-reveal>
          <div className="feature">
            <div className="f-icon">01</div>
            <h3>Open source, MIT</h3>
            <p>
              The site and its ported directory data are provided under the MIT license, built
              on the foundation of the public-apis repository. See{' '}
              <Link href="/attribution">attribution</Link> for credits and license text.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">02</div>
            <h3>No warranty</h3>
            <p>
              Listings are indexed from public sources and can go stale. Endpoints change,
              providers change terms, links break. Everything is provided “as is”, without
              warranty of any kind — verify against the official documentation before relying
              on any entry.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">03</div>
            <h3>Your agreements are with providers</h3>
            <p>
              Using an API means accepting that provider’s own terms, pricing and rate limits.
              This site is a discovery layer — it is not a party to any API contract and takes
              no responsibility for provider behaviour.
            </p>
          </div>
          <div className="feature">
            <div className="f-icon">04</div>
            <h3>Trademarks &amp; fairness</h3>
            <p>
              Provider names and logos belong to their owners and are used for identification
              and referral only. Don’t misrepresent this directory as affiliated with, or
              endorsed by, any provider.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
