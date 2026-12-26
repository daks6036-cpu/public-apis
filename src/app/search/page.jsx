import { Suspense } from 'react'
import Explorer from '@/components/Explorer'
import { getDirectory } from '@/lib/data'
import { parseSearchState } from '@/lib/search-state'

export const metadata = {
  title: 'Search APIs',
  description:
    'Search the full public-apis directory without signing in. Filter by access, auth, external provider or own-key ownership, HTTPS, CORS and category. External keys remain with their providers.',
}

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams
  const initial = parseSearchState(sp)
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
