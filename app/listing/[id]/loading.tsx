export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/20 shadow-[0_1px_3px_rgba(0,0,0,0.2)] backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="h-7 w-32 animate-pulse rounded bg-white/20" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-white/20" />
            <div className="ml-2 h-9 w-28 animate-pulse rounded-lg bg-white/30" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="h-5 w-36 animate-pulse rounded bg-gray-200" />
      </div>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
          <div className="aspect-[16/9] w-full animate-pulse bg-gray-200" />
          <div className="p-6 sm:p-8">
            <div className="h-8 w-3/4 animate-pulse rounded bg-gray-200" />
            <div className="mt-3 flex gap-3">
              <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
              <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
              <div className="h-5 w-28 animate-pulse rounded bg-gray-200" />
            </div>
            <div className="mt-6 flex gap-4">
              <div className="h-10 w-40 animate-pulse rounded bg-gray-200" />
              <div className="h-10 w-32 animate-pulse rounded-full bg-gray-200" />
            </div>
            <div className="mt-8 border-t border-gray-100 pt-6">
              <div className="flex gap-4">
                <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
                <div className="h-5 w-20 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
