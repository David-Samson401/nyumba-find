'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/app/components/auth-provider'
import { supabase } from '@/app/lib/supabase/client'
import StatsCard from './components/stats-card'
import ListingRow from './components/listing-row'

export interface DashboardListing {
  id: string
  title: string
  location: string
  price: number
  status: 'available' | 'occupied' | 'pending'
  views_count: number
  images: string[]
  created_at: string
}

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth()
  const [listings, setListings] = useState<DashboardListing[]>([])
  const [listingsLoading, setListingsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    ;(async () => {
      const { data } = await supabase
        .from('listings')
        .select('*')
        .eq('landlord_id', user.id)
        .order('created_at', { ascending: false })

      if (data) {
        setListings(data as DashboardListing[])
      }
      setListingsLoading(false)
    })()
  }, [user])

  if (authLoading || listingsLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 rounded-lg bg-gray-200" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-24 rounded-2xl bg-gray-200" />
            <div className="h-24 rounded-2xl bg-gray-200" />
            <div className="h-24 rounded-2xl bg-gray-200" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-gray-200" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <svg className="mb-4 h-16 w-16 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-5.5-2.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM10 12a5.99 5.99 0 0 0-4.793 2.39A6.483 6.483 0 0 0 10 16.5a6.483 6.483 0 0 0 4.793-2.11A5.99 5.99 0 0 0 10 12Z" clipRule="evenodd" />
        </svg>
        <h2 className="text-lg font-semibold text-gray-700">Please sign in to view your dashboard</h2>
        <Link
          href="/login"
          className="mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
        >
          Sign In
        </Link>
      </div>
    )
  }

  const activeCount = listings.filter((l) => l.status === 'available').length
  const totalViews = listings.reduce((sum, l) => sum + l.views_count, 0)

  if (listings.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <svg className="mb-4 h-16 w-16 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M14.5 9.5a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 0 0 5ZM10.5 7.5a3.5 3.5 0 0 0 7 0 3.5 3.5 0 0 0-7 0ZM11 10.5c.22 0 .433.035.634.098l2.866-2.867a.75.75 0 0 1 .212.75l-1.104 3.136a1.5 1.5 0 0 1-.395.622l-3.647 3.647a1.5 1.5 0 0 1-2.121 0l-3.647-3.647a1.5 1.5 0 0 1 0-2.121l3.647-3.647a1.5 1.5 0 0 1 .622-.395l3.136-1.104a.75.75 0 0 1 .75.212L8.902 9.966A2.5 2.5 0 0 1 11 10.5Z" />
        </svg>
        <h2 className="text-lg font-semibold text-gray-700">No listings yet</h2>
        <p className="mt-1 text-sm text-gray-500">Post your first property to start reaching tenants</p>
        <Link
          href="/add-listing"
          className="mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
        >
          Post your first listing
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
              <svg className="h-6 w-6 text-blue-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M2 3.75A.75.75 0 0 1 2.75 3h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 3.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.166a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
              </svg>
              My Adverts
            </h1>
            <p className="mt-1 text-sm text-gray-500">Manage your listings and track performance</p>
          </div>
          <Link
            href="/add-listing"
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Post New Property
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <StatsCard
            label="Active Listings"
            value={activeCount}
            icon={
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M2 3.75A.75.75 0 0 1 2.75 3h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 3.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.166a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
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
            label="Inquiries"
            value={0}
            icon={
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
              </svg>
            }
          />
        </div>

        {/* Listings */}
        <div className="mt-8">
          {/* Desktop header */}
          <div className="mb-3 hidden items-center gap-6 rounded-2xl bg-gray-50 px-5 py-3 text-xs font-medium uppercase tracking-wider text-gray-500 lg:flex">
            <div className="flex flex-1 items-center gap-4 pl-[72px]">
              <span className="flex-1">Property</span>
            </div>
            <span className="w-28 text-right">Price</span>
            <span className="w-28 text-center">Status</span>
            <span className="w-20 text-center">Views</span>
            <span className="w-24 text-center">Listed</span>
            <span className="w-20 text-right">Actions</span>
          </div>

          <div className="space-y-3">
            {listings.map((listing) => (
              <ListingRow key={listing.id} listing={listing} />
            ))}
          </div>
        </div>
      </div>
  )
}
