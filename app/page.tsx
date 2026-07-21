import type { Metadata } from 'next'
import Link from 'next/link'
import { createServerClient } from '@/app/lib/supabase/server'
import ListingCard from '@/app/components/listing-card'
import FilterBar from '@/app/components/filter-bar'
import Header from '@/app/components/header'
import RippleButton from '@/app/components/ripple-button'
import { AnimatedHero } from '@/components/ui/animated-hero'
import { PageGlow } from '@/components/ui/page-glow'

export const metadata: Metadata = {
  title: 'Find Verified Rentals in Nairobi — NyumbaFind',
  description:
    'Real photos. Real prices. No broker fees. Browse verified rental properties across Nairobi with honest water availability info.',
}

// ─── Types ───────────────────────────────────────────────────────────────────

export type WaterAvailability = 'constant' | 'intermittent' | 'none'

export type Listing = {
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

// ─── Constants ────────────────────────────────────────────────────────────────

const VALID_WATER = new Set<string>(['constant', 'intermittent', 'none'])
const VALID_SORT = new Set<string>(['price_asc', 'price_desc'])

const NEIGHBORHOODS = [
  'Kilimani',
  'Westlands',
  'Thika',
  'Ruaka',
  'South B',
  'Juja',
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { water, search, price, beds, sort } = await searchParams

  const waterFilter =
    typeof water === 'string' && VALID_WATER.has(water) ? water : ''
  const searchQuery = typeof search === 'string' ? search.trim() : ''
  const priceFilter = typeof price === 'string' ? price : ''
  const bedsFilter = typeof beds === 'string' ? beds : ''
  const sortOrder =
    typeof sort === 'string' && VALID_SORT.has(sort) ? sort : ''

  // ── Build Supabase query ──────────────────────────────────────────────────

  const supabase = createServerClient()
  let query = supabase.from('listings').select('*')

  if (sortOrder === 'price_asc') {
    query = query.order('price', { ascending: true })
  } else if (sortOrder === 'price_desc') {
    query = query.order('price', { ascending: false })
  } else {
    query = query.order('created_at', { ascending: false })
  }

  if (searchQuery) {
    const escaped = searchQuery.replace(/%/g, '\\%').replace(/_/g, '\\_')
    query = query.or(`title.ilike.%${escaped}%,location.ilike.%${escaped}%`)
  }

  if (waterFilter) {
    query = query.eq('water_availability', waterFilter)
  }

  if (priceFilter === 'under_15k') {
    query = query.lt('price', 15000)
  } else if (priceFilter === '15k_30k') {
    query = query.gte('price', 15000).lte('price', 30000)
  } else if (priceFilter === '30k_50k') {
    query = query.gte('price', 30000).lte('price', 50000)
  } else if (priceFilter === '50k_plus') {
    query = query.gt('price', 50000)
  }

  if (bedsFilter === '0') {
    query = query.eq('bedrooms', 0)
  } else if (bedsFilter === '1') {
    query = query.eq('bedrooms', 1)
  } else if (bedsFilter === '2') {
    query = query.eq('bedrooms', 2)
  } else if (bedsFilter === '3+') {
    query = query.gte('bedrooms', 3)
  }

  const { data, error } = await query
  const listings = (data ?? []) as Listing[]

  // Collect active filter params for hidden form inputs
  const hiddenParams: [string, string][] = []
  if (waterFilter) hiddenParams.push(['water', waterFilter])
  if (priceFilter) hiddenParams.push(['price', priceFilter])
  if (bedsFilter) hiddenParams.push(['beds', bedsFilter])
  if (sortOrder) hiddenParams.push(['sort', sortOrder])

  // Determine if any filters are active
  const hasFilters = !!(waterFilter || searchQuery || priceFilter || bedsFilter || sortOrder)

  // ── Filter chip labels & removal URL helper ────────────────────────────────

  const PRICE_LABELS: Record<string, string> = {
    under_15k: 'Under KES 15k',
    '15k_30k': 'KES 15k – 30k',
    '30k_50k': 'KES 30k – 50k',
    '50k_plus': 'KES 50k+',
  }
  const BEDS_LABELS: Record<string, string> = {
    '0': 'Bedsitter',
    '1': '1 Bedroom',
    '2': '2 Bedrooms',
    '3+': '3+ Bedrooms',
  }
  const WATER_LABELS: Record<string, string> = {
    constant: 'Constant water',
    intermittent: 'Intermittent water',
    none: 'No water',
  }
  const SORT_LABELS: Record<string, string> = {
    price_asc: 'Price: Low → High',
    price_desc: 'Price: High → Low',
  }

  function removeFilterUrl(key: string): string {
    const params = new URLSearchParams()
    if (searchQuery && key !== 'search') params.set('search', searchQuery)
    if (waterFilter && key !== 'water') params.set('water', waterFilter)
    if (priceFilter && key !== 'price') params.set('price', priceFilter)
    if (bedsFilter && key !== 'beds') params.set('beds', bedsFilter)
    if (sortOrder && key !== 'sort') params.set('sort', sortOrder)
    const qs = params.toString()
    return qs ? `/?${qs}` : '/'
  }

  type Chip = { key: string; label: string }

  const chips: Chip[] = []
  if (searchQuery) chips.push({ key: 'search', label: `"${searchQuery}"` })
  if (priceFilter) chips.push({ key: 'price', label: PRICE_LABELS[priceFilter] ?? priceFilter })
  if (bedsFilter) chips.push({ key: 'beds', label: BEDS_LABELS[bedsFilter] ?? bedsFilter })
  if (waterFilter) chips.push({ key: 'water', label: WATER_LABELS[waterFilter] ?? waterFilter })
  if (sortOrder) chips.push({ key: 'sort', label: SORT_LABELS[sortOrder] ?? sortOrder })

  return (
    <div className="relative min-h-screen bg-[#faf8f5]">
      {/* ── Navbar ── */}
      <Header />

      {/* ── Hero wrapper ── */}
      <section
        className="relative -mt-[57px] overflow-hidden rounded-b-[20px] bg-gray-800 bg-cover bg-center"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80&fit=crop&auto=format")',
        }}
      >
        {/* Gradient overlay for text readability — stronger at top and bottom */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/50" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M40 0H0v40' stroke='%23ffffff' stroke-width='0.3' fill='none' stroke-opacity='0.08'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Hero content */}
        <AnimatedHero listingCount={listings.length} />

          {/* Hero search bar */}
          <form method="GET" action="/" className="relative z-10 -mt-4 mb-4 flex w-full justify-center px-4 sm:px-6">
            {hiddenParams.map(([key, val]) => (
              <input key={key} type="hidden" name={key} value={val} />
            ))}
            <div className="flex w-full flex-col overflow-hidden rounded-2xl shadow-xl sm:max-w-xl sm:flex-row">
              <input
                type="search"
                name="search"
                defaultValue={searchQuery}
                placeholder="Search Thika, Kilimani, Westlands…"
                autoComplete="off"
                className="w-full border-0 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:px-5 sm:py-3.5"
              />
              <RippleButton
                type="submit"
                variant="primary"
                className="flex items-center justify-center gap-2 px-4 py-3 text-sm sm:px-5 sm:py-3.5"
              >
                <svg className="h-4 w-4 sm:hidden" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                    clipRule="evenodd"
                  />
                </svg>
                <svg className="hidden h-4 w-4 sm:inline" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="hidden sm:inline">Search</span>
              </RippleButton>
            </div>
          </form>

          {/* Neighborhood pills */}
          <div className="relative z-10 mb-4 w-full px-4 sm:px-6">
            <div className="flex justify-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center" style={{ scrollbarWidth: 'none' }}>
              {NEIGHBORHOODS.map((hood) => (
                <Link
                  key={hood}
                  href={`/?search=${encodeURIComponent(hood)}`}
                  className="shrink-0 rounded-full bg-white/20 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/30 active:scale-95 sm:px-4"
                >
                  {hood}
                </Link>
              ))}
            </div>
          </div>

          {/* Search hint pills */}
          <div className="relative z-10 pb-8 hidden flex-wrap items-center justify-center gap-2 px-4 sm:flex sm:px-6">
            <span className="py-1 text-xs text-white/40">Try:</span>
            <Link
              href="/?search=bedsitter+in+Kilimani"
              className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70 transition hover:bg-white/20"
            >
              bedsitter in Kilimani
            </Link>
            <Link
              href="/?search=under+20k+near+Thika"
              className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70 transition hover:bg-white/20"
            >
              under 20k near Thika
            </Link>
            <Link
              href="/?search=2+bedroom+Westlands"
              className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70 transition hover:bg-white/20"
            >
              2 bedroom Westlands
            </Link>
          </div>
      </section>

      {/* ── Filter bar — outside hero overflow, overlaps hero bottom curve ── */}
      <div className="relative z-20 -mt-2 mx-4 rounded-2xl bg-white/95 px-4 py-3 shadow-[0_-2px_16px_rgba(0,0,0,0.08),0_4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md sm:mx-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                {listings.length} {listings.length === 1 ? 'property' : 'properties'}
                {searchQuery && (
                  <>
                    {' '}
                    &middot; &ldquo;{searchQuery}&rdquo;
                  </>
                )}
              </span>
              {hasFilters && (
                <Link
                  href="/"
                  className="text-sm text-blue-600 underline transition hover:text-blue-800"
                >
                  Clear all
                </Link>
              )}
            </div>
            <FilterBar
              price={priceFilter}
              beds={bedsFilter}
              water={waterFilter}
              sort={sortOrder}
              search={searchQuery}
            />
          </div>

          {/* Active filter chips */}
          {chips.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <Link
                  key={chip.key}
                  href={removeFilterUrl(chip.key)}
                  className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
                >
                  {chip.label}
                  <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                  </svg>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <PageGlow />

      {/* ── Main content ── */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* ── Error state ── */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <p className="font-medium">Could not load listings</p>
            <p className="mt-1 text-red-600">Check that your Supabase project is running and the <code className="rounded bg-red-100 px-1 text-xs">listings</code> table exists. Try refreshing the page.</p>
          </div>
        )}

        {/* ── Empty state ── */}
        {!error && listings.length === 0 && (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <span className="mb-4 text-6xl" aria-hidden="true">
              🏠
            </span>
            {hasFilters ? (
              <>
                <h2 className="text-lg font-semibold text-gray-900">
                  No listings match your filters
                </h2>
                <p className="mt-1 max-w-xs text-sm text-gray-500">
                  Try broadening your search or removing some filters.
                </p>
                <Link
                  href="/"
                  className="mt-6 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Clear all filters
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-gray-900">
                  No listings yet
                </h2>
                <p className="mt-1 max-w-xs text-sm text-gray-500">
                  Be the first to post a property and start reaching potential tenants across Nairobi.
                </p>
                <Link
                  href="/add-listing"
                  className="mt-6 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
                >
                  Post your first listing
                </Link>
              </>
            )}
          </div>
        )}

        {/* ── Listings grid ── */}
        {listings.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing, i) => (
              <ListingCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
