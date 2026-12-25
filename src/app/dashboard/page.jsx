'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import ApiKeys from '@/components/ApiKeys'

export default function DashboardPage() {
  const router = useRouter()
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)

  const [displayName, setDisplayName] = useState('')
  const [profileMsg, setProfileMsg] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [saved, setSaved] = useState([])
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const [savedMsg, setSavedMsg] = useState('')
  const [adding, setAdding] = useState(false)

  const loadSaved = useCallback(async (sb, userId) => {
    const { data } = await sb
      .from('saved_entries')
      .select('id, title, url, note, created_at')
      .order('created_at', { ascending: false })
      .limit(50)
    if (data) setSaved(data)
    else setSaved([])
    void userId
  }, [])

  useEffect(() => {
    const sb = getSupabase()
    if (!sb) {
      setChecking(false)
      return
    }
    let alive = true
    sb.auth.getSession().then(async ({ data }) => {
      if (!alive) return
      const s = data.session
      setSession(s)
      setChecking(false)
      if (s) {
        const { data: prof } = await sb
          .from('profiles')
          .select('display_name')
          .eq('id', s.user.id)
          .maybeSingle()
        if (alive && prof) setDisplayName(prof.display_name || '')
        if (alive) await loadSaved(sb, s.user.id)
      }
    })
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((_event, s) => {
      if (!alive) return
      setSession(s)
      if (!s) {
        setSaved([])
        setDisplayName('')
      }
    })
    return () => {
      alive = false
      subscription.unsubscribe()
    }
  }, [loadSaved])

  async function saveProfile(e) {
    e.preventDefault()
    const sb = getSupabase()
    if (!sb || !session) return
    setSavingProfile(true)
    setProfileMsg('')
    try {
      const { error } = await sb.from('profiles').upsert({
        id: session.user.id,
        display_name: displayName.trim().slice(0, 60) || null,
        updated_at: new Date().toISOString(),
      })
      setProfileMsg(error ? error.message : 'Profile saved.')
    } catch (e) {
      setProfileMsg(String(e?.message || e))
    } finally {
      setSavingProfile(false)
    }
  }

  async function addSaved(e) {
    e.preventDefault()
    const sb = getSupabase()
    if (!sb || !session) return
    const t = title.trim()
    const u = url.trim()
    if (!t || !u) {
      setSavedMsg('Title and URL are required.')
      return
    }
    if (!/^https?:\/\//i.test(u)) {
      setSavedMsg('URL must start with http:// or https://')
      return
    }
    setAdding(true)
    setSavedMsg('')
    try {
      const { error } = await sb.from('saved_entries').insert({
        user_id: session.user.id,
        title: t.slice(0, 200),
        url: u.slice(0, 2000),
        note: note.trim().slice(0, 1000) || null,
      })
      if (error) setSavedMsg(error.message)
      else {
        setTitle('')
        setUrl('')
        setNote('')
        await loadSaved(sb, session.user.id)
      }
    } catch (e) {
      setSavedMsg(String(e?.message || e))
    } finally {
      setAdding(false)
    }
  }

  async function removeSaved(id) {
    const sb = getSupabase()
    if (!sb || !session) return
    const { error } = await sb.from('saved_entries').delete().eq('id', id)
    if (!error) setSaved((list) => list.filter((r) => r.id !== id))
    else setSavedMsg(error.message)
  }

  async function signOut() {
    const sb = getSupabase()
    if (sb) await sb.auth.signOut()
    router.push('/')
  }

  if (checking) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <p className="auth-sub">Checking your session…</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <h1>Your dashboard</h1>
          <p className="auth-sub">
            Sign in to keep a private list of saved directory entries and manage
            your profile.
          </p>
          <div className="auth-actions">
            <Link href="/signin" className="btn btn-dark">
              Sign in
            </Link>
            <Link href="/providers" className="btn btn-ghost">
              My API keys
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dash">
      <div className="dash-head">
        <div>
          <h1>Dashboard</h1>
          <span className="dash-email">{session.user.email}</span>
        </div>
        <button type="button" className="btn btn-plain" onClick={signOut}>
          Sign out
        </button>
      </div>

      <div className="dash-grid">
        <section className="dash-card">
          <h2>Profile</h2>
          <p className="hint">How your name appears in your own workspace.</p>
          <form onSubmit={saveProfile}>
            <div className="form-field">
              <label htmlFor="dash-name">Display name</label>
              <input
                id="dash-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ada"
                maxLength={60}
              />
            </div>
            <button
              type="submit"
              className="btn btn-dark"
              disabled={savingProfile}
            >
              {savingProfile ? 'Saving…' : 'Save profile'}
            </button>
          </form>
          {profileMsg ? (
            <p className="hint" style={{ marginTop: 10 }}>
              {profileMsg}
            </p>
          ) : null}
        </section>

        <section className="dash-card">
          <h2>Saved entries</h2>
          <p className="hint">
            Your private bookmark list, enforced by row-level security — only
            your account can read it. <strong>Never paste API keys</strong> into notes; use
            the key manager below instead.
          </p>

          <form onSubmit={addSaved}>
            <div className="form-field">
              <label htmlFor="dash-title">Title</label>
              <input
                id="dash-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My production API"
                maxLength={200}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="dash-url">URL</label>
              <input
                id="dash-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://openrouter.ai/models"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="dash-note">Note (optional)</label>
              <textarea
                id="dash-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Why you saved it — no secrets, ever."
                maxLength={1000}
              />
            </div>
            <button type="submit" className="btn btn-dark" disabled={adding}>
              {adding ? 'Saving…' : 'Save entry'}
            </button>
          </form>
          {savedMsg ? (
            <p className="hint" style={{ marginTop: 10 }}>
              {savedMsg}
            </p>
          ) : null}

          {saved.length === 0 ? (
            <p className="saved-empty">Nothing saved yet.</p>
          ) : (
            <ul className="saved-list">
              {saved.map((row) => (
                <li key={row.id} className="saved-item">
                  <div>
                    <a href={row.url} target="_blank" rel="noopener noreferrer">
                      {row.title}
                    </a>
                    {row.note ? <div className="saved-note">{row.note}</div> : null}
                  </div>
                  <button
                    type="button"
                    className="saved-del"
                    onClick={() => removeSaved(row.id)}
                    aria-label={`Remove ${row.title}`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ApiKeys user={session.user} />
    </div>
  )
}
