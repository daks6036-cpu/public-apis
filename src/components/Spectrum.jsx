/**
 * Eight flat colour blocks — the site's palette made visible.
 * Rendered at the very top of every page and above the footer.
 * Static only: no animation, no gradient (adjacent solid blocks).
 */
export default function Spectrum() {
  return (
    <div className="spectrum" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  )
}
