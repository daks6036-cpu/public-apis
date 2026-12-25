'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'

function firstRow(data) {
  return Array.isArray(data) ? data[0] : data
}

/** Authenticated, per-user API key management. Raw keys are never persisted. */
export default function ApiKeys({ user = null }) {
  const [account, setAccount] = useState(user)
  const [ready, setReady] = useState(Boolean(user))
  const [keys, setKeys] = useState([])
  const [loading, setLoading] = useState(Boolean(user))
  const [name, setName] = useState('My API key')
  const [newKey, setNewKey] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (user) {
      setAccount(user)
      setReady(true)
      return
    }
    const sb = getSupabase()
    if (!sb) {
      setError('Supabase is not configured on this deployment.')
      setReady(true)
      return
    }
    let alive = true
    sb.auth.getSession().then(({ data }) => {
      if (!alive) return
      setAccount(data.session?.user ?? null)
      setReady(true)
    })
    const { data: { subscription } } = sb.auth.onAuthStateChange((_event, session) => {
      if (alive) setAccount(session?.user ?? null)
    })
    return () => {
      alive = false
      subscription.unsubscribe()
    }
  }, [user])

  const loadKeys = useCallback(async () => {
    if (!account?.id) {
      setKeys([])
      setLoading(false)
      return
    }
    const sb = getSupabase()
    if (!sb) {
      setError('Supabase is not configured on this deployment.')
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const { data, error: loadError } = await sb.rpc('list_user_api_keys')
      if (loadError) throw loadError
      setKeys((Array.isArray(data) ? data : []).map((row) => ({
        id: row.id,
        name: row.name,
        prefix: row.key_prefix,
        createdAt: row.created_at,
        lastUsedAt: row.last_used_at,
        revokedAt: row.revoked_at,
      })))
      setError('')
    } catch (loadError) {
      setError(loadError?.message || String(loadError))
    } finally {
      setLoading(false)
    }
  }, [account?.id])

  useEffect(() => {
    if (ready && account?.id) loadKeys()
    else if (ready) setLoading(false)
  }, [ready, account?.id, loadKeys])

  async function createKey(e) {
    e.preventDefault()
    if (!account?.id) return
    const sb = getSupabase()
    if (!sb) {
      setError('Supabase is not configured on this deployment.')
      return
    }
    setBusy(true)
    setError('')
    setMessage('')
    setCopied(false)
    try {
      const { data, error: createError } = await sb.rpc('issue_user_api_key', {
        p_name: name.trim().slice(0, 80) || 'My API key',
      })
      if (createError) throw createError
      const row = firstRow(data)
      if (!row?.api_key) throw new Error('The key service returned no key. Please try again.')
      setNewKey({ ...row, secret: row.api_key })
      setName('My API key')
      setMessage('Your unique key was created. Copy it now — it will not be shown again.')
      await loadKeys()
    } catch (createError) {
      setError(createError?.message || String(createError))
    } finally {
      setBusy(false)
    }
  }

  async function revokeKey(id) {
    const sb = getSupabase()
    if (!sb || !account?.id) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const { data, error: revokeError } = await sb.rpc('revoke_user_api_key', { p_id: id })
      if (revokeError) throw revokeError
      if (!data) setError('That key was not found or was already revoked.')
      else {
        setMessage('Key revoked. It can no longer be used.')
        if (newKey?.id === id) setNewKey(null)
        await loadKeys()
      }
    } catch (revokeError) {
      setError(revokeError?.message || String(revokeError))
    } finally {
      setBusy(false)
    }
  }

  async function copyKey() {
    if (!newKey?.secret) return
    try {
      await navigator.clipboard.writeText(newKey.secret)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setError('Clipboard access is unavailable. Select the key and copy it manually.')
    }
  }

  return (
    <section className="dash-card api-keys" id="api-keys" aria-labelledby="api-keys-title">
      <div className="api-keys-head">
        <div>
          <h2 id="api-keys-title">Your API keys</h2>
          <p className="hint">
            Every key is randomly generated for your account. Database uniqueness constraints
            prevent duplicate keys across accounts, and only a hash is stored — never the raw key.
          </p>
        </div>
        <span className="badge badge-none">Unique per user</span>
      </div>

      {!ready ? <p className="saved-empty">Checking your session…</p> : null}
      {ready && !account ? (
        <div className="api-keys-signin">
          <p>Sign in to create and manage your own key.</p>
          <Link href="/signin" className="btn btn-dark">Sign in</Link>
        </div>
      ) : null}

      {account ? (
        <>
          <form className="api-key-form" onSubmit={createKey}>
            <div className="form-field">
              <label htmlFor="api-key-name">Key name</label>
              <input
                id="api-key-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                placeholder="My API key"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Working…' : 'Create a new key'}
            </button>
          </form>

          {newKey ? (
            <div className="key-reveal" role="status">
              <b>Copy your new key now</b>
              <code className="key-secret">{newKey.secret}</code>
              <div className="key-reveal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={copyKey}>
                  {copied ? '✓ Copied' : 'Copy key'}
                </button>
                <span>This is the only time the full key is shown.</span>
              </div>
            </div>
          ) : null}

          {message ? <p className="auth-info" role="status">{message}</p> : null}
          {error ? <p className="auth-error" role="alert">{error}</p> : null}

          <div className="key-list-head">
            <h3>Keys on your account</h3>
            {loading ? <span className="hint">Loading…</span> : null}
          </div>
          {keys.length === 0 && !loading ? (
            <p className="saved-empty">No keys yet. Create one above.</p>
          ) : (
            <ul className="key-list">
              {keys.map((key) => (
                <li key={key.id} className={key.revokedAt ? 'key-revoked' : ''}>
                  <div>
                    <b>{key.name}</b>
                    <code>{key.prefix}••••••••••••</code>
                    <span>
                      Created {new Date(key.createdAt).toLocaleDateString()}
                      {key.lastUsedAt ? ` · Last used ${new Date(key.lastUsedAt).toLocaleDateString()}` : ''}
                      {key.revokedAt ? ' · Revoked' : ''}
                    </span>
                  </div>
                  {!key.revokedAt ? (
                    <button
                      type="button"
                      className="saved-del"
                      onClick={() => revokeKey(key.id)}
                      disabled={busy}
                      aria-label={`Revoke ${key.name}`}
                    >
                      Revoke
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          <p className="hint key-footnote">
            Use the key as <code>Authorization: Bearer YOUR_KEY</code> or <code>x-api-key</code>.
            Revoked keys stop working immediately. Generate a replacement if you lose the original.
          </p>
        </>
      ) : error ? <p className="auth-error" role="alert">{error}</p> : null}
    </section>
  )
}
