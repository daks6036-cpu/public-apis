import Link from 'next/link'
import Scene3D from './Scene3D'

const SCENES = [
  {
    variant: 'atlas',
    href: '/search',
    kicker: '01 / DIRECTORY',
    title: 'Search the atlas',
    body: 'Explore the complete API, MCP and external-provider index without an account.',
    cta: 'Open the directory',
  },
  {
    variant: 'orbit',
    href: '/pricing',
    kicker: '02 / ACCESS',
    title: 'Access in orbit',
    body: 'Browse key-free, credential-required and billing-mentioned entries.',
    cta: 'Explore access categories',
  },
  {
    variant: 'stack',
    href: '/providers',
    kicker: '03 / YOUR ACCOUNT',
    title: 'Your key, your space',
    body: 'Create and revoke a unique credential from your private account.',
    cta: 'Manage my keys',
  },
]

export default function LandingScenes() {
  return (
    <section className="section motion-section" aria-labelledby="motion-showcase-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <span className="eyebrow">Spatial index</span>
            <h2 id="motion-showcase-title">A different way to see the directory</h2>
            <p>Three dimensional scenes, each with a real destination in the directory.</p>
          </div>
          <Link href="/search" className="section-link">Start exploring →</Link>
        </div>
        <div className="motion-showcase-grid" data-reveal>
          {SCENES.map((scene, index) => (
            <Link
              key={scene.variant}
              href={scene.href}
              className="motion-showcase-card"
              style={{ '--motion-order': index }}
            >
              <div className="motion-showcase-visual">
                <Scene3D variant={scene.variant} compact />
              </div>
              <div className="motion-showcase-copy">
                <span className="motion-card-kicker">{scene.kicker}</span>
                <h3>{scene.title}</h3>
                <p>{scene.body}</p>
                <span className="feature-link">{scene.cta} →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
