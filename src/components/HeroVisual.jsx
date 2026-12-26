import Scene3D from './Scene3D'

/**
 * Decorative, dependency-free 3D index. CSS scroll timelines tilt the scene;
 * the idle turn is disabled for reduced-motion users and unsupported engines.
 */
export default function HeroVisual({ count = 0 }) {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="hero-3d-scene">
        <Scene3D variant="hero" compact className="hero-scene-3d" />
        <div className="hero-3d-scroll">
          <div className="hero-3d-turn">
            <div className="hero-3d-axis hero-axis-x" />
            <div className="hero-3d-axis hero-axis-y" />
            <div className="hero-3d-panel hero-panel-back">
              <span className="hero-panel-number">02</span>
              <b>VERIFY</b>
              <small>AUTH · HTTPS · CORS</small>
              <span className="hero-panel-rule" />
              <span className="hero-panel-rule short" />
            </div>
            <div className="hero-3d-panel hero-panel-mid">
              <span className="hero-panel-number">01</span>
              <b>SEARCH</b>
              <small>{count.toLocaleString()} INDEXED APIs</small>
              <span className="hero-panel-rule" />
              <span className="hero-panel-rule short" />
            </div>
            <div className="hero-3d-panel hero-panel-front">
              <div className="hero-key-icon">
                <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                  <circle cx="17" cy="17" r="8" stroke="currentColor" strokeWidth="2.5" />
                  <path d="M22.5 22.5L39 39M32 32l4-4M37 37l4-4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
                </svg>
              </div>
              <b>YOUR KEY</b>
              <small>UNIQUE · REVOCABLE</small>
              <div className="hero-key-bars"><span /><span /><span /></div>
            </div>
          </div>
        </div>
      </div>
      <div className="hero-visual-caption">
        <span>3D INDEX</span>
        <span>SCROLL TO TILT</span>
      </div>
    </div>
  )
}
