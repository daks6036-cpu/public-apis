import Scene3D from './Scene3D'

/** A clean, full-size hero scene with a real directory readout. */
export default function HeroVisual({ count = 0 }) {
  return (
    <div className="hero-visual" aria-hidden="true">
      <Scene3D variant="hero" className="hero-scene-3d" count={count} />
      <div className="hero-visual-caption">
        <span>3D INDEX</span>
        <span>SCROLL TO EXPLORE</span>
      </div>
      <div className="hero-visual-readout">
        <span><b>{count.toLocaleString()}</b> APIs in the index</span>
        <span>ONE DIRECTORY · THREE DIMENSIONS</span>
      </div>
    </div>
  )
}
