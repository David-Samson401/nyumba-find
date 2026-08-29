'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/app/components/auth-provider'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase/client'
import ListingRow from './components/listing-row'
import StatsCard from './components/stats-card'

export type DashboardListing = {
  id: string
  title: string
  price: number
  location: string
  images: string[]
  status: 'available' | 'occupied' | 'pending'
  views_count: number
  created_at: string
  expires_at: string | null
  landlord_id: string | null
}

export function getDaysUntilExpiry(expiresAt: string | null): number | null {
  if (!expiresAt) return null
  const now = new Date()
  const expiry = new Date(expiresAt)
  const diffTime = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [listings, setListings] = useState<DashboardListing[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)

  useEffect(() => {
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()
      console.log('Dashboard session:', data.session?.access_token ? 'Has token' : 'No token', error?.message ?? '')
    }
    checkSession()
  }, [])

  useEffect(() => {
    if (!user) {
      setListings([])
      setLoading(false)
      return
    }
    ;(async () => {
      setFetchError(false)
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('landlord_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('[Dashboard] fetch error:', error.message)
        setFetchError(true)
      } else {
        setListings((data ?? []) as DashboardListing[])
      }
      setLoading(false)
    })()
  }, [user?.id])

  const activeListings = listings.filter((l) => l.status === 'available')
  const totalViews = listings.reduce((sum, l) => sum + (l.views_count ?? 0), 0)
  const inquiryRate = listings.length > 0 ? Math.round((activeListings.length / listings.length) * 100) : 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Adverts</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your properties and track performance</p>
        </div>
        {user && (
          <Link
            href="/add-listing"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Add Listing
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
      ) : !user ? (
        <div className="mt-8 rounded-2xl bg-white p-12 text-center ring-1 ring-gray-200">
          <svg className="mx-auto mb-3 h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
          </svg>
          <h3 className="mb-1 text-lg font-semibold text-gray-900">Please sign in</h3>
          <p className="mb-4 text-gray-500">Sign in to view your dashboard</p>
          <button
            onClick={() => router.push('/login?redirect=/dashboard')}
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
          >
            Sign In
          </button>
        </div>
      ) : (
        <>
          {/* Stats row */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              label="Total Listings"
              value={listings.length}
              icon={
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M11.664 1.252a.98.98 0 0 0-1.328 0l-8 7.2a.98.98 0 0 0 .592 1.712h.404l.916 7.292a1 1 0 0 0 .992.877h4.26a1 1 0 0 0 .5-.134v-5.2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5.2a1 1 0 0 0 .5.134h4.26a1 1 0 0 0 .992-.877l.916-7.292h.404a.98.98 0 0 0 .592-1.712l-8-7.2Z" clipRule="evenodd" />
                </svg>
              }
            />
            <StatsCard
              label="Total Views"
              value={totalViews.toLocaleString()}
              icon={
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                </svg>
              }
            />
            <StatsCard
              label="Active Listings"
              value={activeListings.length}
              icon={
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                </svg>
              }
            />
            <StatsCard
              label="Inquiry Rate"
              value={`${inquiryRate}%`}
              icon={
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
                </svg>
              }
            />
          </div>

          {/* Listings table */}
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-gray-900">Your Properties</h2>
            {loading ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-[72px] animate-pulse rounded-2xl bg-gray-200" />
                ))}
              </div>
            ) : fetchError ? (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
                <svg className="mx-auto mb-3 h-10 w-10 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.068A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.068A1.75 1.75 0 0 0 9.253 9H9Z" clipRule="evenodd" />
                </svg>
                <p className="text-sm font-medium text-red-700">Could not load your listings</p>
                <p className="mt-1 text-sm text-red-600">Refresh the page or check your connection. If this persists, contact support.</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  Retry
                </button>
              </div>
            ) : listings.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
                <svg className="h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M11.664 1.252a.98.98 0 0 0-1.328 0l-8 7.2a.98.98 0 0 0 .592 1.712h.404l.916 7.292a1 1 0 0 0 .992.877h4.26a1 1 0 0 0 .5-.134v-5.2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5.2a1 1 0 0 0 .5.134h4.26a1 1 0 0 0 .992-.877l.916-7.292h.404a.98.98 0 0 0 .592-1.712l-8-7.2Z" clipRule="evenodd" />
                </svg>
                <h3 className="mt-3 text-sm font-medium text-gray-900">No listings yet</h3>
                <p className="mt-1 text-sm text-gray-500">Post your first property — it takes under 2 minutes.</p>
                <Link
                  href="/add-listing"
                  className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
                >
                  Post your first listing
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {listings.map((listing) => (
                  <ListingRow key={listing.id} listing={listing} onDeleted={() => {
                    setListings((prev) => prev.filter((l) => l.id !== listing.id))
                  }} onStatusChange={(id, status) => {
                    setListings((prev) =>
                      prev.map((l) => (l.id === id ? { ...l, status } : l))
                    )
                  }} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
