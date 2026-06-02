export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header skeleton */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white shadow-sm backdrop-blur-md">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="h-7 w-32 animate-pulse rounded bg-gray-200" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-9 w-20 animate-pulse rounded-lg bg-gray-200" />
          </div>
        </div>
      </header>

      {/* Form skeleton */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg">
          <div className="mb-8">
            <div className="h-9 w-48 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 h-5 w-72 animate-pulse rounded bg-gray-200" />
          </div>

          <div className="space-y-5">
            {/* Title field */}
            <div>
              <div className="mb-1.5 h-5 w-16 animate-pulse rounded bg-gray-200" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200" />
            </div>

            {/* Price + Bedrooms row */}
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="mb-1.5 h-5 w-16 animate-pulse rounded bg-gray-200" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200" />
              </div>
              <div className="flex-1">
                <div className="mb-1.5 h-5 w-24 animate-pulse rounded bg-gray-200" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200" />
              </div>
            </div>

            {/* Location field */}
            <div>
              <div className="mb-1.5 h-5 w-20 animate-pulse rounded bg-gray-200" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200" />
            </div>

            {/* Distance field */}
            <div>
              <div className="mb-1.5 h-5 w-32 animate-pulse rounded bg-gray-200" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200" />
            </div>

            {/* Water dropdown */}
            <div>
              <div className="mb-1.5 h-5 w-36 animate-pulse rounded bg-gray-200" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200" />
            </div>

            {/* Photo upload area */}
            <div>
              <div className="mb-1.5 h-5 w-24 animate-pulse rounded bg-gray-200" />
              <div className="h-32 w-full animate-pulse rounded-xl bg-gray-200" />
            </div>
          </div>

          {/* Submit button */}
          <div className="mt-8 h-12 w-full animate-pulse rounded-xl bg-gray-300" />
        </div>
      </div>
    </div>
  )
}
