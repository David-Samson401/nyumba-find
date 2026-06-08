import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <Link href="/" className="text-sm font-semibold text-gray-900">
              NyumbaFind
            </Link>
            <p className="text-xs text-gray-500">Find Verified Rentals in Nairobi</p>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/messages" className="text-xs text-gray-500 transition hover:text-gray-700">
              Messages
            </Link>
            <Link href="/saved" className="text-xs text-gray-500 transition hover:text-gray-700">
              Saved
            </Link>
            <Link href="/dashboard" className="text-xs text-gray-500 transition hover:text-gray-700">
              Dashboard
            </Link>
            <Link href="/add-listing" className="text-xs text-gray-500 transition hover:text-gray-700">
              Add Listing
            </Link>
          </div>

          <div className="text-center sm:text-right">
            <p className="text-xs text-gray-500">info@nyumbafind.co.ke</p>
            <p className="text-xs text-gray-400">Nairobi, Kenya</p>
          </div>
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4 text-center">
          <p className="text-xs text-gray-400">&copy; 2026 NyumbaFind</p>
        </div>
      </div>
    </footer>
  )
}
