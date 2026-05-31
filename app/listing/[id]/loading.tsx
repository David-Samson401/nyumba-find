export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-20 border-b border-gray-200/60 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="h-7 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-9 w-28 animate-pulse rounded-lg bg-gray-200" />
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
