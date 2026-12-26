/** Original dependency-free spatial composition used by the landing hero. */
export default function AtlasScene({ variant = 'atlas', compact = false, className = '', count = 0 }) {
  return (
    <div
      className={`scene-3d scene-variant-${variant} atlas-scene${compact ? ' scene-compact' : ''}${className ? ` ${className}` : ''}`}
      data-scene="atlas"
      aria-hidden="true"
    >
      <div className="scene-3d-scroll">
        <div className="scene-3d-stage">
          <div className="scene-3d-drift">
            <div className="atlas-ground">
              {Array.from({ length: 25 }).map((_, index) => <i key={index} />)}
            </div>

            <div className="atlas-orbit atlas-orbit-back"><i /><i /><i /></div>
            <div className="atlas-orbit atlas-orbit-front"><i /><i /></div>

            <div className="atlas-stack">
              <div className="atlas-slab atlas-slab-back">
                <span>02 / MCP</span><b>CONNECT</b><i /><i /><i />
              </div>
              <div className="atlas-slab atlas-slab-mid">
                <span>01 / ACCESS</span><b>CHOOSE</b><i /><i /><i />
              </div>
              <div className="atlas-slab atlas-slab-front">
                <div className="atlas-card-top"><span /><span>DIRECTORY / 3D</span><b>API</b></div>
                <div className="atlas-card-title">One index.<br /><em>Every connection.</em></div>
                <div className="atlas-card-rows">
                  <div><span>SEARCH</span><i /><b>FIND</b></div>
                  <div><span>AUTH</span><i /><b>CHECK</b></div>
                  <div><span>HTTPS</span><i /><b>VERIFY</b></div>
                </div>
                <div className="atlas-card-foot"><span>{count ? count.toLocaleString() : 'FULL'} APIs</span><span>MIT / OPEN</span></div>
              </div>
            </div>

            <div className="atlas-float atlas-float-search"><span>FIND</span><b>SEARCH</b><small>RANKED RESULTS</small></div>
            <div className="atlas-float atlas-float-access"><span>ACCESS</span><b>AUTH</b><small>CLEAR LABELS</small></div>
            <div className="atlas-float atlas-float-key"><span>KEY</span><b>YOURS</b><small>PRIVATE ACCOUNT</small></div>
          </div>
        </div>
      </div>
      {!compact && (
        <div className="scene-caption"><span>3D / API ATLAS</span><span>SCROLL TO MOVE</span></div>
      )}
    </div>
  )
}
