'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'

export default function SignInPage() {
  const router = useRouter()
  const [mode, setMode] = useState('in') // 'in' | 'up'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  // Already signed in? Go straight to the dashboard.
  useEffect(() => {
    const sb = getSupabase()
    if (!sb) return
    let alive = true
    sb.auth.getSession().then(({ data }) => {
      if (alive && data.session) router.replace('/dashboard')
    })
    return () => {
      alive = false
    }
  }, [router])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    const sb = getSupabase()
    if (!sb) {
      setError('Supabase is not configured on this deployment.')
      return
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'in') {
        const { data, error: err } = await sb.auth.signInWithPassword({
          email,
          password,
        })
        if (err) setError(err.message)
        else if (data.session) router.push('/dashboard')
      } else {
        const { data, error: err } = await sb.auth.signUp({ email, password })
        if (err) setError(err.message)
        else if (data.session) router.push('/dashboard')
        else
          setInfo(
            'Account created. Confirm your email from the link we sent, then sign in.'
          )
      }
    } catch (e) {
      setError(String(e?.message || e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>{mode === 'in' ? 'Sign in' : 'Create your account'}</h1>
        <p className="auth-sub">
          {mode === 'in'
            ? 'Access your saved listings, profile and unique smartoai.apis API keys.'
            : 'One account for your saved entries and your own unique API keys.'}
        </p>

        <form onSubmit={onSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={
                mode === 'in' ? 'current-password' : 'new-password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </div>

          <div className="auth-actions">
            <button
              type="submit"
              className="btn btn-dark"
              disabled={busy}
              style={busy ? { opacity: 0.6, pointerEvents: 'none' } : undefined}
            >
              {busy
                ? 'Working…'
                : mode === 'in'
                  ? 'Sign in'
                  : 'Create account'}
            </button>
          </div>
        </form>

        {error ? <div className="auth-error" role="alert">{error}</div> : null}
        {info ? <div className="auth-info" role="status">{info}</div> : null}

        <p className="auth-switch">
          {mode === 'in' ? (
            <>
              New here?{' '}
              <button type="button" onClick={() => { setMode('up'); setError(''); setInfo('') }}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already registered?{' '}
              <button type="button" onClick={() => { setMode('in'); setError(''); setInfo('') }}>
                Sign in
              </button>
            </>
          )}
        </p>

        <p className="auth-note">
          Your account and key metadata are private to you by database row-level
          security. Raw API keys are shown once and never stored — see the{' '}
          <Link href="/privacy">privacy policy</Link>.
        </p>
      </div>
    </div>
  )
}
