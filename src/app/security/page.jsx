import Link from 'next/link'

export const metadata = {
  title: 'Security',
  description:
    'How smartoai.apis is hardened: CSP and security headers, rate limiting, input sanitisation, HTTPS-only links, and hashed per-user API keys with owner-only management.',
}

export default function SecurityPage() {
  return (
    <div className="container">
      <div className="page-head">
        <h1>
          Security at <span className="grad-text">smartoai.apis</span>
        </h1>
        <p>
          Browse the directory without an account, or create a unique key for
          your own account. Here is exactly how the site and its credentials
          are defended.
        </p>
      </div>

      <div className="prose">
        <div className="callout" data-reveal>
          <span className="icon">§</span>
          <p>
            <b>The core rule: your raw API key is shown once and never stored.</b>{' '}
            Supabase generates a unique 256-bit key for the signed-in user and
            stores only its SHA-256 hash. Owner-only functions manage keys, the
            application code does not log the raw key, and revocation takes effect
            immediately. The verification function is available to the server&apos;s
            service role only.
          </p>
        </div>

        <h2>1. Transport &amp; browser hardening</h2>
        <ul>
          <li>
            <b>Content-Security-Policy</b> on every response:{' '}
            <code>default-src 'self'</code>, <code>object-src 'none'</code>,{' '}
            <code>base-uri 'self'</code>, <code>form-action 'self'</code>,{' '}
            <code>frame-ancestors 'none'</code> and{' '}
            <code>upgrade-insecure-requests</code> — limiting any injected
            script to same-origin resources.
          </li>
          <li>
            <b>X-Frame-Options: DENY</b> + <code>frame-ancestors 'none'</code> —
            the site cannot be framed, killing clickjacking.
          </li>
          <li>
            <b>X-Content-Type-Options: nosniff</b> — browsers will not
            misinterpret served files as executable.
          </li>
          <li>
            <b>Strict-Transport-Security</b> (2 years, includeSubDomains,
            preload) — HTTPS is enforced for returning visitors.
          </li>
          <li>
            <b>Cross-Origin-Opener-Policy / Embedder-Policy / Resource-Policy</b>{' '}
            all set to isolate this site — no other origin can open, embed or
            re-serve these responses, closing cross-site read channels.
          </li>
          <li>
            <b>Published security contact</b> at{' '}
            <code>/.well-known/security.txt</code> (RFC 9116) pointing at this
            policy page, and a full <b>Permissions-Policy</b> that denies
            camera, microphone, geolocation, sensors, USB and every other
            powerful browser feature by default.
          </li>
          <li>
            <b>Referrer-Policy: strict-origin-when-cross-origin</b> — full URLs
            (which may contain your search terms) never leak cross-origin.
          </li>
          <li>
            <b>Permissions-Policy</b> disables camera, microphone, geolocation,
            payment and USB access for this origin — none of it is needed.
          </li>
          <li>
            <b>poweredByHeader: false</b> — the framework fingerprint is not
            disclosed.
          </li>
        </ul>

        <h2>2. Rate limiting</h2>
        <ul>
          <li>
            All JSON endpoints (<code>/api/search</code>, <code>/api/account</code>, <code>/api/health</code>)
            sit behind an <b>in-memory sliding-window rate limiter</b>: 60
            requests per minute per client IP, answered with <code>429</code>{' '}
            and a <code>Retry-After</code> header when exceeded.
          </li>
          <li>
            The limiter has a hard cap on tracked keys with automatic eviction,
            so a flood of unique IPs cannot exhaust server memory (a common
            DoS mistake).
          </li>
          <li>
            API responses are served with <code>Cache-Control: no-store</code>.
          </li>
        </ul>

        <h2>3. Input handling</h2>
        <ul>
          <li>
            <b>Sanitised queries:</b> search input is stripped of control
            characters and angle brackets, and hard-capped at 120 characters
            before it is ever used.
          </li>
          <li>
            <b>Typed parameters:</b> booleans and limits are whitelisted
            (<code>auth ∈ &#123;none, apiKey, oauth&#125;</code>, limit clamped
            to 1–100); unknown values fall back to safe defaults.
          </li>
          <li>
            <b>No HTML injection:</b> the UI is rendered entirely by React with
            automatic escaping — the codebase uses no{' '}
            <code>dangerouslySetInnerHTML</code> and never renders user-supplied
            markup.
          </li>
          <li>
            <b>Safe outbound URLs:</b> every link in the directory is validated
            at build time; only <code>http(s)://</code> URLs survive parsing, so{' '}
            <code>javascript:</code>, <code>data:</code> or{' '}
            <code>vbscript:</code> payloads can never become a clickable link.
          </li>
        </ul>

        <h2>4. Link &amp; content safety</h2>
        <ul>
          <li>
            All external links open with{' '}
            <code>rel="noopener noreferrer nofollow"</code> — no tab-nabbing,
            no referrer leakage, no link-spam credit.
          </li>
          <li>
            The dataset itself is <b>build-time generated</b> from the
            foundation repository&apos;s README. There is no runtime scraping of
            third-party content, so the site cannot be poisoned by a
            compromised upstream at request time.
          </li>
          <li>
            The public directory file (<code>/data/directory.json</code>) is
            static, public data — it contains no secrets, tokens or personal
            information by construction.
          </li>
        </ul>

        <h2>5. Privacy &amp; data minimisation</h2>
        <ul>
          <li>No analytics or tracking pixels. Accounts are optional for directory browsing.</li>
          <li>
            Signed-in users have private profile, saved-entry and key-metadata rows protected
            by row-level security. Raw API keys are never stored.
          </li>
          <li>
            Rate limiting works from ephemeral in-memory timestamps that expire within a minute.
          </li>
          <li>Directory searches run client-side by default; JSON API queries are not stored.</li>
        </ul>

        <h2>5a. Per-user API keys</h2>
        <ul>
          <li><b>Unique randomness:</b> every key contains 256 random bits; global unique constraints prevent duplicate keys or prefixes.</li>
          <li><b>Ownership:</b> issuance and revocation use <code>auth.uid()</code>; callers cannot supply another user&apos;s id.</li>
          <li><b>Hashed storage:</b> only SHA-256 key hashes are persisted. Direct table access is revoked from browser roles.</li>
          <li><b>Least privilege:</b> key-management functions are granted to authenticated users; verification is granted to service_role only.</li>
        </ul>

        <h2>6. Supply chain</h2>
        <ul>
          <li>
            Runtime dependencies are deliberately minimal:{' '}
            <code>next</code>, <code>react</code>, <code>react-dom</code>,{' '}
            <code>@supabase/supabase-js</code> — no UI
            mega-frameworks, no client-side CDN scripts, no external fonts
            (everything ships self-hosted, which also keeps the CSP tight).
          </li>
          <li>
            Run <code>npm audit</code> in the repository to review the dependency
            tree before deploying.
          </li>
        </ul>

        <h2>Reporting a vulnerability</h2>
        <p>
          If you find a security issue in smartoai.apis, please report it
          responsibly: open a security advisory or issue on the{' '}
          <a
            href="https://github.com/daks6036-cpu/public-apis/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            foundation repository
          </a>{' '}
          with reproduction steps, and avoid public disclosure until a fix is
          available.
        </p>

        <h2>Verify it yourself</h2>
        <pre>{`# security headers on any page
curl -I https://your-domain.example/search

# live API with rate limiting
curl https://your-domain.example/api/search?q=weather
curl https://your-domain.example/api/health`}</pre>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 26 }}>
          <a className="btn btn-primary" href="/api/health" target="_blank" rel="noopener noreferrer">
            Check live health endpoint ↗
          </a>
          <Link href="/attribution" className="btn btn-ghost">
            Attribution &amp; license
          </Link>
        </div>
      </div>
    </div>
  )
}
