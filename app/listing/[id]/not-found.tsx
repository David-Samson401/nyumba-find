import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-20 border-b border-gray-200/60 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-baseline gap-0.5">
            <span className="text-xl font-bold text-blue-600">Nyumba</span>
            <span className="text-xl font-bold text-gray-900">Find</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-28 text-center sm:px-6">
        <span className="text-6xl" aria-hidden="true">🏠</span>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Listing not found</h1>
        <p className="mt-2 text-sm text-gray-500">
          This listing may have been removed or the URL is incorrect.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Browse listings
        </Link>
      </main>
    </div>
  )
}
