export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar skeleton */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/20 shadow-[0_1px_3px_rgba(0,0,0,0.2)] backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="h-7 w-32 animate-pulse rounded bg-white/20" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="ml-2 h-9 w-28 animate-pulse rounded-lg bg-white/30" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
          </div>
        </div>
      </header>

      {/* Hero skeleton */}
      <section className="relative bg-gradient-to-br from-blue-600 to-blue-800">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-900/45 via-blue-800/30 to-blue-900/45" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-6 text-center sm:px-6 sm:py-8">
          <div className="h-10 w-96 animate-pulse rounded bg-white/20 sm:h-12 sm:w-[28rem]" />
          <div className="mt-1 h-7 w-72 animate-pulse rounded bg-white/10" />
          <div className="mt-5 h-14 w-full animate-pulse rounded-2xl bg-white/10 sm:max-w-xl" />
          <div className="mt-4 flex justify-center gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-8 w-24 animate-pulse rounded-full bg-white/10" />
            ))}
          </div>
          <div className="mt-3 flex justify-center gap-2">
            <div className="h-6 w-10 animate-pulse rounded-full bg-white/10" />
            <div className="h-6 w-32 animate-pulse rounded-full bg-white/10" />
            <div className="h-6 w-32 animate-pulse rounded-full bg-white/10" />
            <div className="h-6 w-32 animate-pulse rounded-full bg-white/10" />
          </div>
        </div>
      </section>

      {/* Filter bar skeleton */}
      <div className="sticky top-[65px] z-10 border-b border-gray-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="h-7 w-28 animate-pulse rounded-full bg-gray-200" />
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-9 w-28 animate-pulse rounded-lg bg-gray-200" />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Card grid skeleton */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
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
      </main>
    </div>
  )
}
