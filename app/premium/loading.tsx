export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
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
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex justify-between">
          <div>
            <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 h-5 w-64 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
              <div className="h-6 w-28 animate-pulse rounded bg-gray-200" />
              <div className="mt-2 h-4 w-20 animate-pulse rounded bg-gray-200" />
              <div className="mt-4 h-9 w-32 animate-pulse rounded bg-gray-200" />
              <div className="mt-6 space-y-3">
                {Array.from({ length: 3 + i }).map((_, j) => (
                  <div key={j} className="h-4 w-full animate-pulse rounded bg-gray-200" />
                ))}
              </div>
              <div className="mt-6 h-11 w-full animate-pulse rounded-xl bg-gray-300" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
