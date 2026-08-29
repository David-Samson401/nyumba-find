'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { supabase } from '@/app/lib/supabase/client'
import { useAuth } from '@/app/components/auth-provider'
import { adminDeleteListing, adminUpdateListingStatus } from '../actions'

type AdminListing = {
  id: string
  title: string
  price: number
  location: string
  status: string
  images: string[]
  views_count: number
  created_at: string
  landlord_id: string | null
}

const statusStyles: Record<string, string> = {
  available: 'bg-green-100 text-green-700',
  occupied: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700',
}

export default function AdminListingsPage() {
  const { user, session } = useAuth()
  const [listings, setListings] = useState<AdminListing[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  const fetchListings = useCallback(async () => {
    let query = supabase.from('listings').select('*').order('created_at', { ascending: false })
    if (filter !== 'all') query = query.eq('status', filter)
    const { data } = await query
    setListings((data ?? []) as AdminListing[])
    setLoading(false)
  }, [filter])

  useEffect(() => {
    if (!user) return
    fetchListings()
  }, [user, fetchListings])

  async function handleStatusChange(id: string, status: string) {
    if (!session?.access_token) return
    const res = await adminUpdateListingStatus(id, status, session.access_token)
    if (res.success) {
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
    } else {
      alert(res.message)
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    if (!session?.access_token) return
    const res = await adminDeleteListing(id, session.access_token)
    if (res.success) {
      setListings((prev) => prev.filter((l) => l.id !== id))
    } else {
      alert(res.message)
    }
  }

  const filtered = filter === 'all' ? listings : listings.filter((l) => l.status === filter)

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Listings</h1>
          <p className="mt-1 text-sm text-gray-500">{listings.length} total listings on the platform</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex gap-2">
        {['all', 'available', 'occupied', 'pending'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Listings */}
      {loading ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-[72px] animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
          <p className="text-sm text-gray-500">No listings found.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((listing) => (
            <div
              key={listing.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 lg:flex lg:items-center lg:gap-4 lg:p-5"
            >
              {/* Image */}
              {listing.images?.[0] ? (
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                  <svg className="h-5 w-5 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M11.664 1.252a.98.98 0 0 0-1.328 0l-8 7.2a.98.98 0 0 0 .592 1.712h.404l.916 7.292a1 1 0 0 0 .992.877h4.26a1 1 0 0 0 .5-.134v-5.2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5.2a1 1 0 0 0 .5.134h4.26a1 1 0 0 0 .992-.877l.916-7.292h.404a.98.98 0 0 0 .592-1.712l-8-7.2Z" clipRule="evenodd" />
                  </svg>
                </div>
              )}

              {/* Info */}
              <div className="mt-3 min-w-0 flex-1 lg:mt-0">
                <Link
                  href={`/listing/${listing.id}`}
                  className="truncate font-semibold text-gray-900 hover:text-blue-600"
                >
                  {listing.title}
                </Link>
                <p className="text-sm text-gray-500">{listing.location}</p>
              </div>

              <p className="hidden font-bold text-gray-900 lg:block lg:w-28 lg:text-right">
                KSh {listing.price.toLocaleString()}
              </p>

              {/* Status + actions */}
              <div className="mt-3 flex flex-wrap items-center gap-2 lg:mt-0 lg:w-auto lg:gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    statusStyles[listing.status] ?? 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {listing.status?.charAt(0).toUpperCase() + (listing.status?.slice(1) ?? '')}
                </span>

                <select
                  value={listing.status ?? 'available'}
                  onChange={(e) => handleStatusChange(listing.id, e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="pending">Pending</option>
                </select>

                <span className="text-xs text-gray-400">
                  {listing.views_count ?? 0} views
                </span>

                <button
                  onClick={() => handleDelete(listing.id, listing.title)}
                  className="rounded-lg p-1.5 text-red-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete listing"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 0 0-.894.553L7.382 4H4a1 1 0 0 0 0 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6a1 1 0 1 0 0-2h-3.382l-.724-1.447A1 1 0 0 0 11 2H9Z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
