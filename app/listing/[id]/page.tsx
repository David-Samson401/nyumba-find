import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import type { WaterAvailability } from '@/app/page'
import Sidebar from '@/app/components/sidebar'

// ─── Types ───────────────────────────────────────────────────────────────────

type Listing = {
  id: string
  title: string
  price: number
  location: string
  water_availability: WaterAvailability
  bedrooms: number
  images: string[]
  created_at: string
  is_featured: boolean
  views: number
  distance_to_cbd_km: number | null
}

const WATER_BADGE: Record<
  WaterAvailability,
  { label: string; className: string }
> = {
  constant: { label: 'Constant water', className: 'bg-green-100 text-green-800' },
  intermittent: { label: 'Intermittent water', className: 'bg-amber-100 text-amber-800' },
  none: { label: 'No water', className: 'bg-red-100 text-red-800' },
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function timeAgo(dateString: string): string {
  const now = Date.now()
  const then = new Date(dateString).getTime()
  const seconds = Math.floor((now - then) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks}w ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

function isValidStorageUrl(url: unknown): url is string {
  if (typeof url !== 'string' || url.length < 60) return false
  const afterPublic = url.split('/storage/v1/object/public/')[1]
  return typeof afterPublic === 'string' && afterPublic.includes('/')
}

// ─── Metadata ────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const { data } = await supabase
    .from('listings')
    .select('title')
    .eq('id', id)
    .single()

  return {
    title: data ? `${data.title} — NyumbaFind` : 'Listing — NyumbaFind',
  }
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const { data: listing, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !listing) {
    notFound()
  }

  const typed = listing as Listing
  const badge = WATER_BADGE[typed.water_availability]
  const validImages = (typed.images ?? []).filter(isValidStorageUrl)
  const heroImage = validImages[0] ?? null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-gray-200/60 bg-white/90 backdrop-blur-md">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Sidebar />
            <Link href="/" className="flex items-baseline gap-0.5">
              <span className="text-xl font-bold text-blue-600">Nyumba</span>
              <span className="text-xl font-bold text-gray-900">Find</span>
            </Link>
          </div>
          <Link
            href="/add-listing"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Listing
          </Link>
        </div>
      </header>

      {/* Back link */}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition hover:text-gray-700"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z"
              clipRule="evenodd"
            />
          </svg>
          Back to listings
        </Link>
      </div>

      {/* Main content */}
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
          {/* Image */}
          <div className="relative aspect-[16/9] w-full bg-gray-100">
            {heroImage ? (
              <>
                <img
                  src={heroImage}
                  alt={typed.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {typed.is_featured && (
                  <div className="absolute right-4 top-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-amber-900 shadow-sm">
                      ⭐ FEATURED
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-300">
                <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
                </svg>
                <span className="text-sm text-gray-400">No photos</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                  {typed.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <svg className="h-4 w-4 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z" clipRule="evenodd" />
                    </svg>
                    {typed.location}
                  </span>
                  {typed.distance_to_cbd_km != null && (
                    <span className="flex items-center gap-1">
                      📍 {typed.distance_to_cbd_km} km to CBD
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    🛏️ {typed.bedrooms} bedroom{typed.bedrooms !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                <p className="text-3xl font-bold text-blue-600">
                  KES {typed.price.toLocaleString('en-KE')}
                  <span className="text-base font-normal text-gray-400"> /mo</span>
                </p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${badge.className}`}
                >
                  💧 {badge.label}
                </span>
              </div>
            </div>

            {/* Footer meta */}
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-gray-100 pt-6 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z" clipRule="evenodd" />
                </svg>
                Posted {timeAgo(typed.created_at)}
              </span>
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                  <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                </svg>
                {typed.views ?? 0} views
              </span>
            </div>

            {/* Photo gallery — secondary images */}
            {validImages.length > 1 && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4">Photos</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {validImages.map((url, i) => (
                    <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={url}
                        alt={`${typed.title} — photo ${i + 1}`}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
