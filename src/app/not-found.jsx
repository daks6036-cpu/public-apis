import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container">
      <div className="page-head" style={{ paddingBottom: 70 }}>
        <h1>
          404 — <span className="grad-text">lost in the directory</span>
        </h1>
        <p>
          That page does not exist. Try searching the directory instead — there
          are a few thousand APIs in there.
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-primary">
            ← Back home
          </Link>
          <Link href="/search" className="btn btn-ghost">
            Search APIs
          </Link>
        </div>
      </div>
    </div>
  )
}
