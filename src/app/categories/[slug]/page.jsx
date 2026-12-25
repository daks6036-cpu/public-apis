import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getDirectory, getCategory, getApisByCategory } from '@/lib/data'
import ApiCard from '@/components/ApiCard'

export const dynamic = 'force-static'

export function generateStaticParams() {
  return getDirectory().categories.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) return { title: 'Category not found' }
  return {
    title: `${category.name} APIs`,
    description: `${category.count} ${category.name} APIs from the public-apis directory — free to browse and take on smartoai.apis.`,
  }
}

export default async function CategoryPage({ params }) {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) notFound()

  const apis = getApisByCategory(category.name)

  return (
    <div className="container">
      <div className="page-head">
        <span className="api-cat">Category</span>
        <h1>
          {category.name} <span className="grad-text">APIs</span>
        </h1>
        <p>
          {category.count} free {category.name} APIs. Select any card to open
          its official page and take it.
        </p>
      </div>

      <div className="results-bar">
        <span className="count">
          <b>{apis.length}</b> result{apis.length === 1 ? '' : 's'}
        </span>
        <Link href={`/search?category=${encodeURIComponent(category.name)}`} className="section-link">
          Open in explorer with filters →
        </Link>
      </div>

      <div className="api-grid">
        {apis.map((entry) => (
          <ApiCard key={entry.id} entry={entry} />
        ))}
      </div>

      <div className="load-more-wrap" style={{ paddingBottom: 60 }}>
        <Link href="/search" className="btn btn-ghost">
          ← Back to all APIs
        </Link>
      </div>
    </div>
  )
}
