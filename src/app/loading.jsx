/** Route-level loading state — skeletons while a page stream resolves. */
export default function Loading() {
  return (
    <div className="container explorer">
      <div className="skeleton-grid" aria-hidden="true">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    </div>
  )
}
