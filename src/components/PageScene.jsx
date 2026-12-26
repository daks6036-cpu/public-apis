import Scene3D from './Scene3D'

function sceneFor(pathname) {
  if (pathname.startsWith('/search') || pathname.startsWith('/explore')) return ['search', 'SEARCH']
  if (pathname.startsWith('/categories')) return ['categories', 'CATEGORIES']
  if (pathname.startsWith('/mcp')) return ['mcp', 'MCP SERVERS']
  if (pathname.startsWith('/providers') || pathname.startsWith('/dashboard')) return ['keys', 'YOUR KEYS']
  if (pathname.startsWith('/pricing')) return ['orbit', 'ACCESS']
  if (pathname.startsWith('/docs')) return ['docs', 'DOCUMENTATION']
  if (pathname.startsWith('/security')) return ['security', 'SECURITY']
  if (pathname.startsWith('/about')) return ['about', 'ABOUT']
  if (pathname.startsWith('/attribution')) return ['credits', 'CREDITS']
  if (pathname.startsWith('/privacy')) return ['privacy', 'PRIVACY']
  if (pathname.startsWith('/terms')) return ['terms', 'TERMS']
  if (pathname.startsWith('/signin')) return ['account', 'ACCOUNT']
  return ['default', 'DIRECTORY']
}

/** Shared decorative scene for pages reached through the sidebar. */
export default function PageScene({ pathname = '' }) {
  if (!pathname || pathname === '/') return null
  const [variant, label] = sceneFor(pathname)

  return (
    <div className={`page-scene page-scene-${variant}`} data-scene={variant} aria-hidden="true">
      <span className="page-scene-tag">{label} / 3D</span>
      <Scene3D variant={variant} compact />
    </div>
  )
}
