export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header skeleton */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white shadow-sm backdrop-blur-md">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="h-7 w-32 animate-pulse rounded bg-gray-200" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
            <div className="ml-2 h-9 w-28 animate-pulse rounded-lg bg-gray-200" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Title row */}
        <div className="flex items-start justify-between">
          <div>
            <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 h-5 w-64 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="flex items-center gap-4">
            <div className="h-5 w-28 animate-pulse rounded bg-gray-200" />
            <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
          </div>
        </div>

        {/* Card grid skeleton */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="aspect-[4/3] w-full animate-pulse bg-gray-200" />
              <div className="flex flex-col gap-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                <div className="h-6 w-1/3 animate-pulse rounded bg-gray-200" />
                <div className="border-t border-gray-100 pt-3">
                  <div className="flex flex-col gap-2">
                    <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-2/5 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                  <div className="flex gap-3">
                    <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-10 animate-pulse rounded bg-gray-200" />
                  </div>
                  <div className="h-6 w-14 animate-pulse rounded-full bg-gray-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
