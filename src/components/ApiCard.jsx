import { isSafeUrl } from '@/lib/security'

export function AuthBadge({ authType, auth }) {
  if (authType === 'none') {
    const label = auth && auth !== 'No' ? auth : 'No key needed'
    return <span className="badge badge-none">✓ {label}</span>
  }
  if (authType === 'apiKey') return <span className="badge badge-apiKey">API key</span>
  if (authType === 'oauth') return <span className="badge badge-oauth">OAuth</span>
  return <span className="badge badge-other">{auth || 'Other'}</span>
}

export function Badges({ entry }) {
  return (
    <div className="api-meta">
      <AuthBadge
        authType={entry.authType}
        auth={entry.keyOwnership === 'browser-user-pays' ? 'Browser sign-in' : entry.auth}
      />
      {entry.providerType === 'external' && (
        <span className="badge badge-external">External provider</span>
      )}
      {entry.keyOwnership === 'user' && (
        <span className="badge badge-own-key">Own key</span>
      )}
      {entry.keyOwnership === 'browser-user-pays' && (
        <span className="badge badge-browser-key">Browser user-pays</span>
      )}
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

/** Directory card. Explorer cards have separate details and compare actions. */
export default function ApiCard({ entry, onSelect, onCompare, comparing = false }) {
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
      <article className={`api-card api-card-selectable${onCompare ? ' has-compare-action' : ''}${comparing ? ' is-comparing' : ''}`}>
        <button
          type="button"
          className="api-card-open"
          onClick={() => onSelect(entry)}
          aria-label={`View details for ${entry.name}`}
        >
          {inner}
        </button>
        {onCompare && (
          <button
            type="button"
            className={`compare-toggle${comparing ? ' active' : ''}`}
            onClick={() => onCompare(entry)}
            aria-pressed={comparing}
            aria-label={`${comparing ? 'Remove' : 'Add'} ${entry.name} ${comparing ? 'from' : 'to'} compare`}
          >
            {comparing ? 'Added to compare' : 'Compare'}
          </button>
        )}
      </article>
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
