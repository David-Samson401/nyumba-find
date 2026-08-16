'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/app/components/auth-provider'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase/client'
import ListingCard from '@/app/components/listing-card'
import type { Listing } from '@/app/lib/listings'

export default function SavedPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setListings([])
      setLoading(false)
      return
    }
    ;(async () => {
      const { data: savedRows } = await supabase
        .from('saved_listings')
        .select('listing_id')
        .eq('user_id', user.id)

      if (!savedRows || savedRows.length === 0) {
        setListings([])
        setLoading(false)
        return
      }

      const ids = savedRows.map((r) => r.listing_id)

      const { data: listingData } = await supabase
        .from('listings')
        .select('*')
        .in('id', ids)

      setListings((listingData ?? []) as Listing[])
      setLoading(false)
    })()
  }, [user?.id])

  if (loading && !isLoading) return null

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Listings</h1>
          <p className="mt-1 text-sm text-gray-500">
            {!user
              ? 'Sign in to view your saved listings'
              : listings.length === 0
                ? 'You have no saved listings yet'
                : `${listings.length} listing${listings.length !== 1 ? 's' : ''} saved`}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
      ) : !user ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <svg className="h-16 w-16 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
          </svg>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">Please sign in</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Sign in to save listings and view them here.
          </p>
          <button
            onClick={() => router.push('/login?redirect=/saved')}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
          >
            Sign In
          </button>
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <svg className="h-16 w-16 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.162-.682 11.045 11.045 0 0 1-2.582-1.9C4.045 12.733 2 10.352 2 7.5a4.5 4.5 0 0 1 8-2.828A4.5 4.5 0 0 1 18 7.5c0 2.852-2.044 5.233-3.885 6.82a11.049 11.049 0 0 1-2.582 1.9 20.763 20.763 0 0 1-1.162.682l-.019.01-.005.003h-.002L10 17l-.347-.085Z" />
          </svg>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">No saved listings</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Tap the heart icon on any listing to save it here for later.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing, i) => (
            <ListingCard key={listing.id} listing={listing} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
