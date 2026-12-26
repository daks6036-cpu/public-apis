import AtlasScene from './AtlasScene'

const FACES = ['API', 'MCP', 'AUTH', 'HTTPS', 'CORS', 'KEY']

const SCENE_LABELS = {
  hero: 'INDEX',
  cube: 'SEARCH',
  orbit: 'ACCESS',
  stack: 'KEYS',
  search: 'FIND',
  categories: 'INDEX',
  mcp: 'MCP',
  keys: 'KEY',
  docs: 'DOCS',
  security: 'SECURE',
  about: 'ABOUT',
  credits: 'CREDITS',
  privacy: 'PRIVACY',
  terms: 'TERMS',
  account: 'ACCOUNT',
  default: 'API',
}

/**
 * A small, dependency-free 3D composition. Every moving part is decorative;
 * the parent is hidden from assistive technology and never intercepts input.
 * Nested wrappers keep scroll, drift, orbit and cube transforms independent.
 */
export default function Scene3D({ variant = 'cube', compact = false, className = '', count = 0 }) {
  if (variant === 'hero' || variant === 'atlas') {
    return <AtlasScene variant={variant} compact={compact} className={className} count={count} />
  }
  const label = SCENE_LABELS[variant] || SCENE_LABELS.default

  return (
    <div
      className={`scene-3d scene-variant-${variant}${compact ? ' scene-compact' : ''}${className ? ` ${className}` : ''}`}
      data-scene={variant}
      aria-hidden="true"
    >
      <div className="scene-3d-scroll">
        <div className="scene-3d-stage">
          <div className="scene-3d-drift">
            <div className="scene-ground" />
            <div className="scene-grid">
              {Array.from({ length: 9 }).map((_, index) => (
                <span key={index} className={`scene-grid-cell scene-grid-cell-${index + 1}`} />
              ))}
            </div>

            <div className="scene-orbit scene-orbit-a">
              <i className="scene-satellite scene-satellite-a" />
              <i className="scene-satellite scene-satellite-b" />
            </div>
            <div className="scene-orbit scene-orbit-b">
              <i className="scene-satellite scene-satellite-c" />
            </div>
            <div className="scene-orbit scene-orbit-c">
              <i className="scene-satellite scene-satellite-d" />
            </div>

            <div className="scene-cube-rotator">
              <div className="scene-cube">
                {FACES.map((face, index) => (
                  <span key={face} className={`scene-cube-face scene-face-${index}`}>
                    {face}
                  </span>
                ))}
              </div>
            </div>

            <div className="scene-float scene-float-a">
              <div className="scene-float-inner">
                <b>{label}</b>
                <small>DIRECTORY</small>
              </div>
            </div>
            <div className="scene-float scene-float-b">
              <div className="scene-float-inner">
                <b>HTTPS</b>
                <small>VERIFIED</small>
              </div>
            </div>
            <div className="scene-float scene-float-c">
              <div className="scene-float-inner">
                <b>CORS</b>
                <small>CHECKED</small>
              </div>
            </div>

            <div className="scene-stack">
              <div className="scene-stack-card scene-stack-back">
                <span>02</span><b>AUTH</b><small>VERIFY</small>
              </div>
              <div className="scene-stack-card scene-stack-mid">
                <span>01</span><b>SEARCH</b><small>INDEX</small>
              </div>
              <div className="scene-stack-card scene-stack-front">
                <span>03</span><b>YOUR KEY</b><small>PRIVATE</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      {!compact && (
        <div className="scene-caption">
          <span>3D / {label}</span>
          <span>SCROLL TO MOVE</span>
        </div>
      )}
    </div>
  )
}
