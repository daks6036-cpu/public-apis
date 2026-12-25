import { Suspense } from 'react'
import Link from 'next/link'
import Explorer from '@/components/Explorer'
import { getDirectory } from '@/lib/data'

export const metadata = {
  title: 'MCP Servers',
  description:
    'Every Model Context Protocol server from the ported public-apis directory, in its own dedicated listing — search, filter by category and take one.',
}

const EMPTY = {
  q: '',
  category: '',
  auth: '',
  kind: 'mcp',
  https: '',
  cors: '',
}

export default function McpPage() {
  const { stats, categories } = getDirectory()

  return (
    <>
      <div className="container">
        <div className="page-head" data-reveal>
          <span className="eyebrow">Directory</span>
          <h1>
            MCP <span className="grad-text">servers</span>
          </h1>
          <p className="lead">
            All {stats.mcp} Model Context Protocol servers from the ported
            directory, pre-filtered. Search them, narrow by category, then open
            the official source to install one.
          </p>
          <p className="mcp-links">
            Looking for regular APIs instead?{' '}
            <Link href="/search">Browse all {stats.apis.toLocaleString()} APIs</Link>{' '}
            · or the{' '}
            <Link href="/search?auth=none">
              {stats.free.toLocaleString()} key-free options
            </Link>
            .
          </p>
        </div>
      </div>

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
        <Explorer key="mcp" initial={EMPTY} categories={categories} />
      </Suspense>
    </>
  )
}
