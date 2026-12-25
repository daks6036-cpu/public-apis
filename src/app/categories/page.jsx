import Link from 'next/link'
import { getDirectory } from '@/lib/data'

export const metadata = {
  title: 'Categories',
  description:
    'All 51 categories of the public-apis directory — Animals to Weather — ported into smartoai.apis.',
}

export const dynamic = 'force-static'

export default function CategoriesPage() {
  const { categories, stats } = getDirectory()

  return (
    <div className="container">
      <div className="page-head" data-reveal>
        <h1>
          All <span className="grad-text">categories</span>
        </h1>
        <p>
          {stats.categories} categories · {stats.apis.toLocaleString()} APIs ·{' '}
          {stats.mcp} MCP servers — the complete index from the original
          repository, ported one-for-one.
        </p>
      </div>

      <section className="section">
        <div className="cat-grid" data-reveal>
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`/categories/${c.slug}`}
              className="cat-card"
              style={{ '--cat-c': `var(--c${(i % 8) + 1})` }}
            >
              <span>{c.name}</span>
              <span className="count">{c.count}</span>
            </Link>
          ))}
        </div>
      </section>

      <div style={{ paddingBottom: 60 }}>
        <Link href="/search" className="btn btn-primary">
          Or search everything →
        </Link>
      </div>
    </div>
  )
}
