import Link from 'next/link'
import { MapPin, Mail, Shield, Users } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-[#e8e4df] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="text-lg font-bold text-blue-700">
              Nyumba<span className="text-gray-900">Find</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              The trusted platform for finding verified rental properties in Nairobi. No broker fees, real photos, honest water info.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Explore</h4>
            <ul className="mt-4 space-y-3">
              <li><Link href="/" className="text-sm text-gray-600 hover:text-gray-900 transition">Browse Listings</Link></li>
              <li><Link href="/map" className="text-sm text-gray-600 hover:text-gray-900 transition">Map View</Link></li>
              <li><Link href="/premium" className="text-sm text-gray-600 hover:text-gray-900 transition">Boost Listing</Link></li>
              <li><Link href="/add-listing" className="text-sm text-gray-600 hover:text-gray-900 transition">Post a Property</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Account</h4>
            <ul className="mt-4 space-y-3">
              <li><Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900 transition">My Adverts</Link></li>
              <li><Link href="/messages" className="text-sm text-gray-600 hover:text-gray-900 transition">Messages</Link></li>
              <li><Link href="/saved" className="text-sm text-gray-600 hover:text-gray-900 transition">Saved</Link></li>
              <li><Link href="/profile" className="text-sm text-gray-600 hover:text-gray-900 transition">Account Settings</Link></li>
            </ul>
          </div>

          {/* Trust */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Why NyumbaFind</h4>
            <ul className="mt-4 space-y-3">
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <Shield className="h-4 w-4 shrink-0 text-green-600" />
                Verified listings
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="h-4 w-4 shrink-0 text-blue-600" />
                No broker fees
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 shrink-0 text-red-400" />
                Nairobi focused
              </li>
            </ul>
            <div className="mt-4 flex items-center gap-1 text-sm text-gray-500">
              <Mail className="h-3.5 w-3.5" />
              divokorino284@gmail.com
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-100 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-gray-400">&copy; {new Date().getFullYear()} NyumbaFind. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/terms" className="text-xs text-gray-400 transition hover:text-gray-600">
                Terms of Service
              </Link>
              <Link href="/privacy" className="text-xs text-gray-400 transition hover:text-gray-600">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
