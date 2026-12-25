'use client'

/**
 * Route error boundary — a failed page render must never take the whole
 * app down with it.
 */
export default function Error({ error, reset }) {
  return (
    <div className="container">
      <div className="empty error-boundary" role="alert">
        <b>Something went wrong on this page</b>
        <p>
          {error?.message
            ? String(error.message).slice(0, 300)
            : 'An unexpected error interrupted rendering.'}
        </p>
        <div className="error-actions">
          <button type="button" className="btn btn-primary" onClick={() => reset()}>
            Try again
          </button>
          <a href="/" className="btn btn-ghost">
            Back to home
          </a>
        </div>
      </div>
    </div>
  )
}
