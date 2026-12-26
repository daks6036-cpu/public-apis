'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import { isSafeUrl } from '@/lib/security'
import { Badges } from './ApiCard'

/** Directory details with explicit separation between provider and app keys. */
export default function ApiModal({ entry, onClose }) {
  const closeRef = useRef(null)
  const [copied, setCopied] = useState(false)

  const safe = entry && isSafeUrl(entry.url)
  const safeDocumentation = entry?.documentationUrl && isSafeUrl(entry.documentationUrl)
  const safeKeyDashboard = entry?.keyDashboardUrl && isSafeUrl(entry.keyDashboardUrl)
  const safeScript = entry?.scriptUrl && isSafeUrl(entry.scriptUrl)
  const external = entry?.providerType === 'external'
  const keyFree = entry?.authType === 'none' && entry?.keyOwnership !== 'user'
  const ownKey = entry?.keyOwnership === 'user'
  const browserUserPays = entry?.keyOwnership === 'browser-user-pays'

  const handleKey = useCallback((event) => {
    if (event.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [handleKey])

  if (!entry) return null

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(entry.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // The official URL remains visible and selectable when clipboard access fails.
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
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

        <p className="modal-desc">{entry.description || 'No description provided.'}</p>
        <div className="modal-meta"><Badges entry={entry} /></div>

        {safe ? <code className="modal-url">{entry.url}</code> : <code className="modal-url">Link unavailable</code>}
        {safeScript && <code className="modal-url">Puter.js CDN script: {entry.scriptUrl}</code>}

        {entry.kind === 'mcp' && entry.install?.length > 0 && (
          <div className="install-links">
            {entry.install.map((install) => (
              <a
                key={install.url}
                className="btn btn-ghost btn-sm"
                href={install.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
              >
                Install on {install.label} ↗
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
              {external
                ? 'Open official provider link ↗'
                : entry.kind === 'mcp'
                  ? 'Open MCP server ↗'
                  : entry.authType === 'none'
                    ? entry.auth && entry.auth !== 'No'
                      ? 'Open official API — anonymous access ↗'
                      : 'Use this API — no key needed ↗'
                    : 'Open official API ↗'}
            </a>
          )}
          {safeDocumentation && safeDocumentation !== entry.url && (
            <a className="btn btn-ghost" href={entry.documentationUrl} target="_blank" rel="noopener noreferrer nofollow">
              Provider documentation ↗
            </a>
          )}
          {safeScript && (
            <a className="btn btn-ghost" href={entry.scriptUrl} target="_blank" rel="noopener noreferrer nofollow">
              Official Puter.js script ↗
            </a>
          )}
          {safeKeyDashboard && (ownKey || browserUserPays) && (
            <a className="btn btn-ghost" href={entry.keyDashboardUrl} target="_blank" rel="noopener noreferrer nofollow">
              {browserUserPays ? 'Puter account dashboard ↗' : `Get your ${entry.name.replace(/\s+API$/i, '')} key ↗`}
            </a>
          )}
          {!external && (
            <Link href="/providers" className="btn btn-ghost">
              {keyFree ? 'Manage your own smartoai.apis keys' : 'Get your own smartoai.apis key'}
            </Link>
          )}
          <button type="button" className="btn btn-ghost" onClick={copyLink}>
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>

        <div className="modal-note external-modal-note">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 2l7.5 3v6c0 5-3.2 9.4-7.5 11-4.3-1.6-7.5-6-7.5-11V5L12 2z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8.6 12.2l2.3 2.3 4.5-4.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>
            {external ? (
              <>
                <b>External provider.</b> {entry.externalNote || 'Use the official provider documentation for current access requirements and terms.'}
                {ownKey && ' This key is not created in your smartoai.apis account.'}
                {browserUserPays && ' In a browser, Puter.js handles authentication with your Puter account; no smartoai.apis key is created.'}
              </>
            ) : keyFree ? (
              <>
                <b>This listing is indexed as key-free.</b> Open the official provider link for its current requirements, terms and rate limits.
              </>
            ) : (
              <>
                <b>Only smartoai.apis keys are issued here.</b> Create a unique key in your dashboard. External directory links do not issue credentials; all connections are HTTPS-only.
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  )
}
