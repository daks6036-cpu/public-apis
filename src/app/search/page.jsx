import { Suspense } from 'react'
import Explorer from '@/components/Explorer'
import { getDirectory } from '@/lib/data'

export const metadata = {
  title: 'Search APIs',
  description:
    'Search and filter the full public-apis directory — public APIs and MCP servers. Filter by auth, HTTPS, CORS and category, then create your own smartoai.apis key.',
}

const parseInitial = (sp = {}) => ({
  q: typeof sp.q === 'string' ? sp.q.slice(0, 120) : '',
  category: typeof sp.category === 'string' ? sp.category.slice(0, 80) : '',
  auth: ['none', 'apiKey', 'oauth'].includes(sp.auth) ? sp.auth : '',
  kind: ['api', 'mcp'].includes(sp.kind) ? sp.kind : '',
  https: sp.https === '1' ? '1' : '',
  cors: sp.cors === '1' ? '1' : '',
})

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams
  const initial = parseInitial(sp)
  const { categories } = getDirectory()

  return (
    <Suspense
      fallback={
        <div className="container explorer">
          <div className="skeleton-grid" aria-hidden="true">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="skeleton" />
            ))}
          </div>
        </div>
      }
    >
      {/* key forces a fresh explorer whenever the URL query changes */}
      <Explorer key={JSON.stringify(initial)} initial={initial} categories={categories} />
    </Suspense>
  )
}
