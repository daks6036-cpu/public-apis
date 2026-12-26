'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import { isSafeUrl } from '@/lib/security'
import { AuthBadge, Badges } from './ApiCard'

/**
 * Detail modal for a directory entry. External links are informational;
 * smartoai.apis credentials are created separately for the signed-in user.
 */
export default function ApiModal({ entry, onClose }) {
  const closeRef = useRef(null)
  const [copied, setCopied] = useState(false)

  const safe = entry && isSafeUrl(entry.url)
  const keyFree = entry?.authType === 'none'

  const handleKey = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose()
    },
    [onClose]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = prevOverflow
    }
  }, [handleKey])

  if (!entry) return null

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(entry.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable — link is visible and selectable below */
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-head">
          <div>
            <span className="api-cat">
              {entry.kind === 'mcp' ? 'MCP Server' : entry.category}
            </span>
            <h2 id="modal-title">{entry.name}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close details"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6L6 18" />
              <path d="M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="modal-desc">
          {entry.description || 'No description provided.'}
        </p>

        <div className="modal-meta">
          <AuthBadge authType={entry.authType} auth={entry.auth} />
          <Badges entry={entry} />
        </div>

        {safe ? (
          <code className="modal-url">{entry.url}</code>
        ) : (
          <code className="modal-url">Link unavailable</code>
        )}

        {entry.kind === 'mcp' && entry.install?.length > 0 && (
          <div className="install-links">
            {entry.install.map((i) => (
              <a
                key={i.url}
                className="btn btn-ghost btn-sm"
                href={i.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
              >
                Install on {i.label} ↗
              </a>
            ))}
          </div>
        )}

        <div className="modal-actions">
          {safe && (
            <a
              className="btn btn-primary"
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              {entry.kind === 'mcp'
                ? 'Open MCP server ↗'
                : entry.authType === 'none'
                  ? entry.auth && entry.auth !== 'No'
                    ? 'Open official API — anonymous access ↗'
                    : 'Use this API — no key needed ↗'
                  : 'Open official API ↗'}
            </a>
          )}
          <Link href="/providers" className="btn btn-ghost">
            {keyFree ? 'Manage your own keys' : 'Get your own key'}
          </Link>
          <button type="button" className="btn btn-ghost" onClick={copyLink}>
            {copied ? '✓ Copied' : 'Copy link'}
          </button>
        </div>

        <div className="modal-note">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2l7.5 3v6c0 5-3.2 9.4-7.5 11-4.3-1.6-7.5-6-7.5-11V5L12 2z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M8.6 12.2l2.3 2.3 4.5-4.7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            {keyFree ? (
              <>
                <b>This listing is indexed as key-free.</b> Open the official
                provider link for its current requirements, terms and rate limits.
              </>
            ) : (
              <>
                <b>Only smartoai.apis keys are issued here.</b> Create a unique key
                in your dashboard. External directory links do not issue credentials;
                all connections are HTTPS-only.
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  )
}
