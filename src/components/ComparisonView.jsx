'use client'

import { useEffect, useRef } from 'react'
import { isSafeUrl } from '@/lib/security'
import { providerOwnershipLabel } from '@/lib/providers'

const authLabel = (entry) => {
  if (entry.authType === 'none') return entry.auth && entry.auth !== 'No' ? entry.auth : 'No key needed'
  if (entry.authType === 'apiKey') return 'API key'
  if (entry.authType === 'oauth') return 'OAuth'
  return entry.auth || 'Other authentication'
}

const display = (value) => value === true ? 'Yes' : value === false ? 'No' : value || 'Not specified'

/** A factual, side-by-side view; unknown values remain explicitly unspecified. */
export default function ComparisonView({ entries, onClose, onRemove }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="compare-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="compare-dialog" role="dialog" aria-modal="true" aria-labelledby="compare-title">
        <div className="compare-head">
          <div>
            <span className="api-cat">Directory comparison</span>
            <h2 id="compare-title">Compare {entries.length} {entries.length === 1 ? 'entry' : 'entries'}</h2>
          </div>
          <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Close comparison">×</button>
        </div>
        <p className="compare-note">Only facts indexed in the public directory are shown. “Not specified” does not mean a capability is unavailable.</p>
        <div className="compare-columns" style={{ '--compare-count': entries.length }}>
          {entries.map((entry) => {
            const safe = isSafeUrl(entry.url)
            const facts = [
              ['Category', entry.category || 'Not specified'],
              ['Type', entry.kind === 'mcp' ? 'MCP server' : 'API'],
              ['Provider', entry.providerType === 'external' ? 'External provider' : 'Directory entry'],
              ['Key ownership', providerOwnershipLabel(entry)],
              ['Authentication', authLabel(entry)],
              ['HTTPS', display(entry.https)],
              ['CORS', entry.cors === 'yes' ? 'Enabled' : entry.cors === 'no' ? 'Not enabled' : 'Not specified'],
              ['Transport', entry.transport || 'Not specified'],
              ['Description', entry.description || 'Not specified'],
            ]
            return (
              <section className="compare-column" key={entry.id}>
                <div className="compare-column-head">
                  <h3>{entry.name}</h3>
                  <button type="button" className="chip" onClick={() => onRemove(entry)} aria-label={`Remove ${entry.name} from comparison`}>Remove</button>
                </div>
                <dl>
                  {facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                {safe ? (
                  <a className="btn btn-ghost btn-sm" href={entry.url} target="_blank" rel="noopener noreferrer nofollow">Open official link ↗</a>
                ) : <span className="compare-unavailable">Official link unavailable</span>}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}
