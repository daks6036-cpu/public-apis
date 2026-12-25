import { Suspense } from 'react'
import Explorer from '@/components/Explorer'
import { getDirectory } from '@/lib/data'
import { ACCESS_IDS } from '@/lib/access'

export const metadata = {
  title: 'Search APIs',
  description:
    'Search the full public-apis directory without signing in. Filter by access category, auth, HTTPS, CORS and category, then create your own smartoai.apis key.',
}

const parseInitial = (sp = {}) => ({
  q: typeof sp.q === 'string' ? sp.q.slice(0, 120) : '',
  category: typeof sp.category === 'string' ? sp.category.slice(0, 80) : '',
  auth: ['none', 'apiKey', 'oauth'].includes(sp.auth) ? sp.auth : '',
  access: ACCESS_IDS.has(sp.access) ? sp.access : '',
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
