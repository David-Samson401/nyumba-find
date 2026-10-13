'use client'

import { useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import type { MapListing } from '@/components/ui/listing-map'
import { Search, SlidersHorizontal, X } from 'lucide-react'

const LazyMap = dynamic(() => import('@/components/ui/listing-map').then((mod) => ({ default: mod.ListingMap })), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
    </div>
  ),
})

interface MapFilters {
  search: string
  minPrice: number
  maxPrice: number
  bedrooms: number | null
  water: string
  neighborhood: string
}

const defaultFilters: MapFilters = {
  search: '',
  minPrice: 0,
  maxPrice: 500000,
  bedrooms: null,
  water: 'all',
  neighborhood: 'all',
}

const waterOptions = [
  { value: 'all', label: 'Any Water' },
  { value: 'constant', label: 'Constant' },
  { value: 'intermittent', label: 'Intermittent' },
  { value: 'none', label: 'None' },
]

const bedroomOptions = [
  { value: null, label: 'Any Beds' },
  { value: 0, label: 'Bedsitter' },
  { value: 1, label: '1 BR' },
  { value: 2, label: '2 BR' },
  { value: 3, label: '3 BR' },
  { value: 4, label: '4+ BR' },
]

export default function MapPageClient({
  listings,
  neighborhoods,
}: {
  listings: MapListing[]
  neighborhoods: string[]
}) {
  const [filters, setFilters] = useState<MapFilters>(defaultFilters)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const filteredListings = useMemo(() => {
    return listings.filter((l) => {
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const matchesSearch =
          l.title.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q)
        if (!matchesSearch) return false
      }
      if (l.price < filters.minPrice || l.price > filters.maxPrice) return false
      if (filters.bedrooms !== null) {
        if (filters.bedrooms === 4) {
          if ((l.bedrooms ?? 0) < 4) return false
        } else {
          if ((l.bedrooms ?? 0) !== filters.bedrooms) return false
        }
      }
      if (filters.water !== 'all' && l.water_availability !== filters.water) return false
      if (filters.neighborhood !== 'all' && l.location !== filters.neighborhood) return false
      return true
    })
  }, [listings, filters])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.search) count++
    if (filters.minPrice > 0 || filters.maxPrice < 500000) count++
    if (filters.bedrooms !== null) count++
    if (filters.water !== 'all') count++
    if (filters.neighborhood !== 'all') count++
    return count
  }, [filters])

  function resetFilters() {
    setFilters(defaultFilters)
  }

  return (
    <div className="relative h-full w-full">
      {/* Map */}
      <div className="absolute inset-0 z-0">
        <LazyMap listings={filteredListings} />
      </div>

      {/* Controls overlay */}
      <div className="pointer-events-none absolute inset-0 z-[1000]">
        {/* Search bar - always visible */}
        <div className="pointer-events-auto absolute left-4 right-4 top-4 sm:left-auto sm:right-4 sm:w-80">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              enterKeyHint="search"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  ;(e.target as HTMLInputElement).blur()
                }
              }}
              placeholder="Search by title or location..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm shadow-lg outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            {filters.search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setFilters((f) => ({ ...f, search: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {filters.search && (
            <div className="mt-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs text-gray-600 shadow-lg backdrop-blur-sm">
              <span className="font-semibold text-gray-900">{filteredListings.length}</span>{' '}
              {filteredListings.length === 1 ? 'result' : 'results'} for &ldquo;{filters.search}&rdquo;
            </div>
          )}
        </div>

        {/* Filter toggle button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="pointer-events-auto absolute left-4 top-20 flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-lg ring-1 ring-gray-200 transition hover:bg-gray-50 sm:top-4 sm:left-auto sm:right-[21rem]"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Filter sidebar */}
        {sidebarOpen && (
          <>
            <div
              className="pointer-events-auto absolute inset-0 bg-black/20 sm:hidden"
              onClick={() => setSidebarOpen(false)}
            />

            <div className="pointer-events-auto absolute left-0 top-0 h-full w-80 overflow-y-auto bg-white shadow-2xl sm:relative sm:h-auto sm:w-72 sm:shadow-lg sm:ring-1 sm:ring-gray-200">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                <div className="flex items-center gap-2">
                  {activeFilterCount > 0 && (
                    <button
                      onClick={resetFilters}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-5 p-4">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Price Range (KSh)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, minPrice: parseInt(e.target.value) || 0 }))
                      }
                      placeholder="Min"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                    <span className="text-gray-400">-</span>
                    <input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters((f) => ({
                          ...f,
                          maxPrice: parseInt(e.target.value) || 500000,
                        }))
                      }
                      placeholder="Max"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Bedrooms
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {bedroomOptions.map((opt) => (
                      <button
                        key={opt.value ?? 'all'}
                        onClick={() =>
                          setFilters((f) => ({ ...f, bedrooms: opt.value }))
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          filters.bedrooms === opt.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Water
                  </label>
                  <select
                    value={filters.water}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, water: e.target.value }))
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  >
                    {waterOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Neighborhood
                  </label>
                  <select
                    value={filters.neighborhood}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, neighborhood: e.target.value }))
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="all">All Neighborhoods</option>
                    {neighborhoods.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-lg bg-gray-50 px-3 py-2 text-center text-sm text-gray-600">
                  <span className="font-semibold text-gray-900">{filteredListings.length}</span> listings found
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}