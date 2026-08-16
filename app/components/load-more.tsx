'use client'

import { useState } from 'react'
import { supabase } from '@/app/lib/supabase/client'
import ListingCard from '@/app/components/listing-card'
import {
  PAGE_SIZE,
  applyListingsCursor,
  buildListingsQuery,
  getListingCursor,
} from '@/app/lib/listings'
import type { Listing, ListingCursor, ListingFilters } from '@/app/lib/listings'

export default function LoadMore({
  filters,
  initialCount,
  totalCount,
  initialCursor,
}: {
  filters: ListingFilters
  initialCount: number
  totalCount: number
  initialCursor: ListingCursor | null
}) {
  const [items, setItems] = useState<Listing[]>([])
  const [cursor, setCursor] = useState<ListingCursor | null>(initialCursor)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const shown = initialCount + items.length
  const hasMore = cursor != null && shown < totalCount

  async function handleLoadMore() {
    if (loading || !cursor) return
    setLoading(true)
    setError(null)
    try {
      const query = applyListingsCursor(
        buildListingsQuery(supabase, filters),
        filters,
        cursor
      ).limit(PAGE_SIZE)
      const { data, error: fetchError } = await query
      if (fetchError) throw fetchError
      const next = (data ?? []) as Listing[]
      setItems((prev) => [...prev, ...next])
      setCursor(next.length > 0 ? getListingCursor(next[next.length - 1]) : null)
    } catch {
      setError('Could not load more listings. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!hasMore && items.length === 0) return null

  return (
    <div className="mt-8">
      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((listing, i) => (
            <ListingCard key={listing.id} listing={listing} index={i} />
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-col items-center gap-3 text-sm text-gray-500">
        <span>
          Showing{' '}
          <span className="font-semibold text-gray-700">
            {shown.toLocaleString('en-KE')}
          </span>{' '}
          of{' '}
          <span className="font-semibold text-gray-700">
            {totalCount.toLocaleString('en-KE')}
          </span>{' '}
          properties
        </span>

        {hasMore && (
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            {loading && (
              <svg
                className="h-4 w-4 animate-spin text-blue-500"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
            )}
            {loading ? 'Loading…' : 'Load more'}
          </button>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </div>
  )
}
