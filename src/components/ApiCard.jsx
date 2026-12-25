import { isSafeUrl } from '@/lib/security'

export function AuthBadge({ authType, auth }) {
  if (authType === 'none') return <span className="badge badge-none">✓ No key needed</span>
  if (authType === 'apiKey') return <span className="badge badge-apiKey">API key</span>
  if (authType === 'oauth') return <span className="badge badge-oauth">OAuth</span>
  return <span className="badge badge-other">{auth || 'Other'}</span>
}

export function Badges({ entry }) {
  return (
    <div className="api-meta">
      <AuthBadge authType={entry.authType} auth={entry.auth} />
      {entry.kind === 'mcp' ? (
        <span className="badge badge-kind">MCP · {entry.transport}</span>
      ) : (
        <>
          {entry.https && <span className="badge badge-https">HTTPS</span>}
          {entry.cors === 'yes' && <span className="badge badge-cors">CORS ✓</span>}
        </>
      )}
    </div>
  )
}

/**
 * Directory card. Renders as a <button> when `onSelect` is provided
 * (interactive explorer), otherwise as a plain external <a> (SSR pages).
 */
export default function ApiCard({ entry, onSelect }) {
  const safe = isSafeUrl(entry.url)

  const inner = (
    <>
      <div className="api-card-head">
        <span className="api-name">{entry.name}</span>
        <span className="api-cat">{entry.kind === 'mcp' ? 'MCP' : entry.category}</span>
      </div>
      <p className="api-desc">{entry.description || 'No description provided.'}</p>
      <Badges entry={entry} />
    </>
  )

  if (onSelect) {
    return (
      <button
        type="button"
        className="api-card"
        onClick={() => onSelect(entry)}
        aria-label={`View details for ${entry.name}`}
      >
        {inner}
      </button>
    )
  }

  if (!safe) return <article className="api-card">{inner}</article>

  return (
    <a
      className="api-card"
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      aria-label={`Open ${entry.name} (opens in a new tab)`}
    >
      {inner}
    </a>
  )
}
