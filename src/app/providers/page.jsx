import Link from 'next/link'
import ApiKeys from '@/components/ApiKeys'

export const metadata = {
  title: 'My API keys',
  description: 'Create a unique smartoai.apis API key for your account, copy it once, and revoke it whenever you need.',
}

export default function ProvidersPage() {
  return (
    <div className="container">
      <div className="page-head" data-reveal>
        <span className="eyebrow">Your account</span>
        <h1>My <span className="grad-text">API keys</span></h1>
        <p>
          These are smartoai.apis keys, generated for your signed-in account — not keys borrowed
          from another provider. External provider keys are not hosted or issued here; use the official provider dashboard for those. Sign in to create a smartoai.apis app key; the full key is shown only once.
        </p>
        <div className="pill-row">
          <span className="pill-stat"><b>Unique</b> per user</span>
          <span className="pill-stat"><b>Hashed</b> at rest</span>
          <span className="pill-stat"><b>Revocable</b> anytime</span>
        </div>
        <p><Link href="/search" className="section-link">Browse the public API directory →</Link></p>
        <p><Link href="/search?provider=external" className="section-link">Browse external providers →</Link></p>
      </div>
      <ApiKeys />
    </div>
  )
}
