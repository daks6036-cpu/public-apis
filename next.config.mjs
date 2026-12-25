/**
 * smartoai.apis — Next.js configuration
 *
 * Security headers (CSP, frame denial, MIME sniffing protection, referrer &
 * permissions policies, HSTS) are applied to every response here so the whole
 * site ships with a hardened baseline on Vercel, Netlify or any Node host.
 */

// Note: style-src/script-src allow 'unsafe-inline' because Next.js hydrates
// with inline bootstrap scripts/styles. All other directives are strict, and
// the app never renders user-controlled HTML (no dangerouslySetInnerHTML).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  // No inline event-handler attributes are rendered anywhere (React wires
  // listeners itself), so onclick-style injection vectors can be cut outright.
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
]
  .join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    // Every powerful browser feature is denied by default; only same-origin
    // fullscreen/video pop-in are allowed back in for future media players.
    key: 'Permissions-Policy',
    value: [
      'accelerometer=()',
      'browsing-topics=()',
      'camera=()',
      'display-capture=()',
      'encrypted-media=()',
      'fullscreen=(self)',
      'gamepad=()',
      'geolocation=()',
      'gyroscope=()',
      'interest-cohort=()',
      'magnetometer=()',
      'midi=()',
      'microphone=()',
      'payment=()',
      'picture-in-picture=(self)',
      'serial=()',
      'screen-wake-lock=()',
      'usb=()',
      'web-share=()',
      'xr-spatial-tracking=()',
    ].join(', '),
  },
  // Legacy XSS auditor off (it is buggy and itself an attack surface).
  { key: 'X-XSS-Protection', value: '0' },
  // Cross-origin isolation: no other origin can open, embed or re-serve
  // these responses — closes Spectre-style cross-site read channels.
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Robots-Tag', value: 'index, follow' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      {
        // External provider profiles are gone; old bookmarks go to my keys.
        source: '/providers/:slug',
        destination: '/providers',
        permanent: false,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        // HTML must never be cached by proxies/CDNs: Next's default
        // s-maxage=31536000 made every deploy invisible to the preview
        // proxy (users kept seeing the previous build no matter what).
        source: '/((?!_next/static|_next/image|data/|api/).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, max-age=0',
          },
        ],
      },
      {
        // The static directory data never needs revalidation from browsers/CDNs
        // beyond a short window; API routes must never be cached.
        source: '/data/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=300, stale-while-revalidate=600' },
        ],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ]
  },
}

export default nextConfig
