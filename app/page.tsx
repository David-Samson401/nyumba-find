import type { Metadata } from 'next'
// import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import WaterFilter from '@/app/components/water-filter'

export const metadata: Metadata = {
  title: 'NyumbaFind — Nairobi Property Listings',
  description:
    'Browse rental properties across Nairobi. Filter by water availability, price, and more.',
}

// ─── Types ───────────────────────────────────────────────────────────────────

type WaterAvailability = 'constant' | 'intermittent' | 'none'

type Listing = {
  id: string
  title: string
  price: number
  location: string
  water_availability: WaterAvailability
  bedrooms: number
  images: string[]   // public Storage URLs, may be empty
  created_at: string
}

// ─── URL validation ───────────────────────────────────────────────────────────

/**
 * Returns true only for a well-formed Supabase Storage public URL.
 * A valid URL must:
 *   1. Contain the /storage/v1/object/public/ infix
 *   2. Have something after that infix that includes at least one slash
 *      (i.e. <bucket>/<path> — not just the bucket root)
 *
 * This guards the UI against truncated URLs that were written to the DB
 * before the upload function validated its output.
 */
function isValidStorageUrl(url: unknown): url is string {
  if (typeof url !== 'string' || url.length < 60) return false
  const afterPublic = url.split('/storage/v1/object/public/')[1]
  // afterPublic must be "<bucket>/<at-least-one-char>" e.g. "listing-images/listings/uuid.jpg"
  return typeof afterPublic === 'string' && afterPublic.includes('/')
}

// ─── Constants ────────────────────────────────────────────────────────────────

const VALID_WATER = new Set<string>(['constant', 'intermittent', 'none'])

const WATER_BADGE: Record<
  WaterAvailability,
  { label: string; className: string; dot: string }
> = {
  constant: {
    label: 'Constant water',
    className: 'bg-green-100 text-green-800',
    dot: 'bg-green-500',
  },
  intermittent: {
    label: 'Intermittent water',
    className: 'bg-amber-100 text-amber-800',
    dot: 'bg-amber-500',
  },
  none: {
    label: 'No water',
    className: 'bg-red-100 text-red-800',
    dot: 'bg-red-500',
  },
}

// ─── Listing card ─────────────────────────────────────────────────────────────

function ListingCard({ listing }: { listing: Listing }) {
  const badge = WATER_BADGE[listing.water_availability]
  // Filter out any truncated/malformed URLs before touching the UI.
  const validImages = (listing.images ?? []).filter(isValidStorageUrl)
  const heroImage = validImages[0] ?? null
  const photoCount = validImages.length

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm transition-shadow hover:shadow-md">

      {/* ── Hero image ── */}
      <div className="relative aspect-[4/3] w-full bg-gray-100">
        {heroImage ? (
          <>
                <img
      src={heroImage}
      alt={listing.title}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      loading="lazy"
    />
            {/* Photo count badge */}
            {photoCount > 1 && (
              <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                <svg
                  className="h-3 w-3"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M1 8a2 2 0 0 1 2-2h.93a2 2 0 0 0 1.664-.89l.812-1.22A2 2 0 0 1 8.07 3h3.86a2 2 0 0 1 1.664.89l.812 1.22A2 2 0 0 0 16.07 6H17a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8Zm13.5 3a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM10 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                    clipRule="evenodd"
                  />
                </svg>
                {photoCount}
              </div>
            )}
          </>
        ) : (
          /* Placeholder shown when no photos were uploaded */
          <div className="flex h-full flex-col items-center justify-center gap-1 text-gray-300">
            <svg
              className="h-10 w-10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z"
              />
            </svg>
            <span className="text-xs text-gray-400">No photos</span>
          </div>
        )}

        {/* Water badge — floated over the image */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium shadow-sm ${badge.className}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
          {badge.label}
        </span>
      </div>

      {/* ── Info section ── */}
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        {/* Title */}
        <h2 className="line-clamp-2 text-base font-semibold leading-snug text-gray-900 transition-colors group-hover:text-blue-600">
          {listing.title}
        </h2>

        {/* Price */}
        <p className="text-xl font-bold text-blue-600">
          KES {listing.price.toLocaleString('en-KE')}
          <span className="text-sm font-normal text-gray-400"> /mo</span>
        </p>

        {/* Location + bedrooms */}
        <div className="mt-auto flex flex-col gap-1.5 border-t border-gray-100 pt-3">
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <svg
              className="h-4 w-4 shrink-0 text-gray-400"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
                clipRule="evenodd"
              />
            </svg>
            <span className="truncate">{listing.location}</span>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <svg
              className="h-4 w-4 shrink-0 text-gray-400"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M2 4.5A2.5 2.5 0 0 1 4.5 2h11A2.5 2.5 0 0 1 18 4.5v3.59a3.001 3.001 0 0 0-1-.09H3a3.001 3.001 0 0 0-1 .09V4.5ZM3 10a1 1 0 0 0-1 1v4.5A2.5 2.5 0 0 0 4.5 18h11a2.5 2.5 0 0 0 2.5-2.5V11a1 1 0 0 0-1-1H3Z" />
            </svg>
            <span>
              {listing.bedrooms} bedroom{listing.bedrooms !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function Home({
  searchParams,
}: {
  // Next.js 16: searchParams is a Promise
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  // Await the search params (opts route into dynamic rendering)
  const { water } = await searchParams
  const waterFilter =
    typeof water === 'string' && VALID_WATER.has(water)
      ? (water as WaterAvailability)
      : undefined

  // Fetch listings from Supabase — filter applied server-side
  let query = supabase
    .from('listings')
    .select('*')
    .order('created_at', { ascending: false })

  if (waterFilter) {
    query = query.eq('water_availability', waterFilter)
  }

  const { data, error } = await query
  const listings = (data ?? []) as Listing[]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-baseline gap-0.5">
            <span className="text-xl font-bold text-blue-600">Nyumba</span>
            <span className="text-xl font-bold text-gray-900">Find</span>
          </Link>
          <Link
            href="/add-listing"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            + Add Listing
          </Link>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Heading + filter row */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Nairobi Listings
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {listings.length}{' '}
              {listings.length === 1 ? 'property' : 'properties'}
              {waterFilter && (
                <>
                  {' '}
                  &middot; filtered by{' '}
                  <span className="font-medium text-gray-700">{waterFilter}</span>{' '}
                  water
                </>
              )}
            </p>
          </div>

          {/* Client-side filter dropdown — current value passed as prop */}
          <WaterFilter current={waterFilter ?? ''} />
        </div>

        {/* ── Error state ── */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            ⚠️ Failed to load listings: {error.message}
          </div>
        )}

        {/* ── Empty state ── */}
        {!error && listings.length === 0 && (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <span className="mb-4 text-6xl" aria-hidden="true">
              🏠
            </span>
            <h2 className="text-lg font-semibold text-gray-900">
              {waterFilter ? 'No matching listings' : 'No listings yet'}
            </h2>
            <p className="mt-1 max-w-xs text-sm text-gray-500">
              {waterFilter
                ? `No properties have "${waterFilter}" water availability. Try a different filter.`
                : 'Be the first to post a property in Nairobi.'}
            </p>
            <div className="mt-6 flex gap-3">
              {waterFilter && (
                <Link
                  href="/"
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Clear filter
                </Link>
              )}
              <Link
                href="/add-listing"
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Add a listing
              </Link>
            </div>
          </div>
        )}

        {/* ── Listings grid ── */}
        {listings.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
