export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header skeleton */}
      <div className="sticky top-0 z-20 border-b border-[#e8e4df] bg-white/80 backdrop-blur-md">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="h-7 w-28 animate-pulse rounded bg-gray-200" />
          <div className="hidden items-center gap-2 md:flex">
            <div className="h-10 w-72 animate-pulse rounded-2xl bg-gray-200" />
            <div className="ml-2 h-9 w-28 animate-pulse rounded-lg bg-gray-200" />
          </div>
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="relative h-[320px] animate-pulse bg-gray-300 sm:h-[400px]" />

      {/* Filter skeleton */}
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 w-32 animate-pulse rounded-lg bg-gray-200" />
          ))}
        </div>
      </div>

      {/* Grid skeleton */}
      <main className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
              <div className="aspect-[4/3] animate-pulse bg-gray-200" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                <div className="h-6 w-1/2 animate-pulse rounded bg-gray-200" />
                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
