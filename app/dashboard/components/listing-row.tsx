import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase/client'
import { deleteListing, updateListingStatus, renewListing } from '../actions'
import type { DashboardListing } from '../page'
import { getDaysUntilExpiry } from '../page'

const statusStyles: Record<string, string> = {
  available: 'bg-green-100 text-green-700',
  occupied: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700',
  default: 'bg-gray-100 text-gray-600',
}

const dotColors: Record<string, string> = {
  available: 'bg-green-500',
  occupied: 'bg-red-500',
  pending: 'bg-amber-500',
  default: 'bg-gray-400',
}

interface ListingRowProps {
  listing: DashboardListing
  onDeleted: () => void
  onStatusChange?: (
    id: string,
    status: DashboardListing['status']
  ) => void
}

function statusLabel(s: string | null | undefined): string {
  if (!s) return 'Draft'
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default function ListingRow({ listing, onDeleted, onStatusChange }: ListingRowProps) {
  const router = useRouter()
  const status = listing.status || 'default'
  const heroImage = listing.images?.[0] ?? null
  const [deleting, setDeleting] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [renewing, setRenewing] = useState(false)

  function handleCardClick() {
    router.push(`/listing/${listing.id}`)
  }

  async function handleStatusToggle() {
    if (updatingStatus) return
    const next = listing.status === 'occupied' ? 'available' : 'occupied'
    setUpdatingStatus(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      await updateListingStatus(listing.id, session.access_token, next)
      onStatusChange?.(listing.id, next)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status')
    }
    setUpdatingStatus(false)
  }

  async function handleRenew() {
    if (renewing) return
    setRenewing(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      await renewListing(listing.id, session.access_token)
      onStatusChange?.(listing.id, listing.status) // Trigger re-fetch
      window.location.reload() // Simple reload to refresh expiry date
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to renew listing')
    }
    setRenewing(false)
  }

  async function handleDelete() {
    if (!confirm(`Delete "${listing.title}"? This cannot be undone.`)) return
    setDeleting(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      await deleteListing(listing.id, session.access_token)
      onDeleted()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete listing')
    }
    setDeleting(false)
  }

  return (
    <div
      onClick={handleCardClick}
      className="cursor-pointer rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 transition-all duration-300 hover:shadow-lg hover:shadow-blue-400/15 hover:ring-2 hover:ring-blue-400 lg:flex lg:items-center lg:gap-6 lg:p-5"
    >
      <div className="flex items-start gap-4 lg:flex-shrink-0 lg:gap-0">
        {heroImage ? (
          <img src={heroImage} alt={listing.title} className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100">
            <svg className="h-6 w-6 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M11.664 1.252a.98.98 0 0 0-1.328 0l-8 7.2a.98.98 0 0 0 .592 1.712h.404l.916 7.292a1 1 0 0 0 .992.877h4.26a1 1 0 0 0 .5-.134v-5.2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5.2a1 1 0 0 0 .5.134h4.26a1 1 0 0 0 .992-.877l.916-7.292h.404a.98.98 0 0 0 .592-1.712l-8-7.2Z" clipRule="evenodd" />
            </svg>
          </div>
        )}
        <div className="min-w-0 flex-1 lg:hidden">
          <h3 className="truncate font-semibold text-gray-900">{listing.title}</h3>
          <p className="text-sm text-gray-500">{listing.location}</p>
          <p className="mt-0.5 font-bold text-gray-900">KSh {listing.price.toLocaleString()}</p>
        </div>
      </div>

      <div className="hidden lg:block lg:min-w-0 lg:flex-1">
        <h3 className="truncate font-semibold text-gray-900">{listing.title}</h3>
        <p className="text-sm text-gray-500">{listing.location}</p>
      </div>

      <p className="hidden lg:block lg:w-28 lg:text-right lg:font-bold lg:text-gray-900">KSh {listing.price.toLocaleString()}</p>

      <div className="mt-3 flex flex-wrap items-center justify-start gap-x-2 gap-y-1.5 lg:mt-0 lg:w-28 lg:justify-center">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${dotColors[status]}`} />
          {statusLabel(listing.status)}
        </span>
        {listing.expires_at && (() => {
          const days = getDaysUntilExpiry(listing.expires_at)
          if (days === null) return null
          if (days < 0) {
            return (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                Expired
              </span>
            )
          }
          if (days <= 7) {
            return (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                {days}d left
              </span>
            )
          }
          return (
            <span className="hidden lg:inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {days}d
            </span>
          )
        })()}
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleStatusToggle()
          }}
          disabled={updatingStatus}
          className={`rounded-full px-2 py-0.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
            listing.status === 'occupied'
              ? 'bg-green-50 text-green-700 hover:bg-green-100'
              : 'bg-red-50 text-red-700 hover:bg-red-100'
          }`}
          title={
            listing.status === 'occupied'
              ? 'Re-list this property as available'
              : 'Hide this listing from public search'
          }
        >
          {updatingStatus ? 'Saving…' : listing.status === 'occupied' ? 'Mark as Available' : 'Mark as Rented'}
        </button>
      </div>

      <div className="mt-2 flex items-center gap-1 text-sm text-gray-500 lg:hidden">
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
        </svg>
        <span>{listing.views_count ?? 0}</span>
      </div>

      <div className="hidden items-center gap-1 text-sm text-gray-500 lg:flex lg:w-20 lg:justify-center">
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
        </svg>
        <span>{listing.views_count ?? 0}</span>
      </div>

      <span className="hidden text-sm text-gray-400 lg:block lg:w-24 lg:text-center">
        {new Date(listing.created_at).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })}
      </span>

      <div className="mt-3 flex items-center gap-2 lg:mt-0 lg:w-28 lg:justify-end">
        <Link
          href={`/listing/${listing.id}/edit`}
          onClick={(e) => e.stopPropagation()}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
          aria-label="Edit listing"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M15.75 1a2.25 2.25 0 0 1 1.591 3.841L17 5.183l.659.659a2.25 2.25 0 1 1-3.182 3.182l-.659-.659-3.182 3.182a2.25 2.25 0 0 1-3.182-3.182l3.182-3.182-.659-.659A2.25 2.25 0 0 1 15.75 1ZM8.97 10.47l3.182-3.182-1.591-1.591L7.379 8.879 8.97 10.47Z" clipRule="evenodd" />
            <path d="M3.5 4.25a.75.75 0 0 0-1.5 0v11.5c0 .966.784 1.75 1.75 1.75h11.5a.75.75 0 0 0 0-1.5H3.75a.25.25 0 0 1-.25-.25V4.25Z" />
          </svg>
        </Link>
        {listing.status === 'available' && (
          <button
            className="rounded-lg p-2 text-amber-500 transition hover:bg-amber-50 hover:text-amber-600"
            aria-label="Boost listing"
            onClick={(e) => {
              e.stopPropagation()
              alert('Boost coming soon — KSh 1,000')
            }}
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10.339 2.237a.532.532 0 0 0-.678 0 11.947 11.947 0 0 1-7.078 2.75.5.5 0 0 0-.479.425A12.11 12.11 0 0 0 2 7c0 5.163 3.26 9.564 7.834 11.257a.48.48 0 0 0 .332 0C14.74 16.564 18 12.163 18 7.001c0-.55-.035-1.097-.104-1.63a.5.5 0 0 0-.479-.425A11.938 11.938 0 0 1 10.34 2.236Z" clipRule="evenodd" />
            </svg>
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleRenew()
          }}
          disabled={renewing}
          className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40"
          aria-label="Renew listing"
          title="Extend expiry by 30 days"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H4.28a.75.75 0 0 0-.75.75v3.955a.75.75 0 0 0 1.5 0v-2.433l.311.312a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.48-.228Zm-11.124-3.35a.75.75 0 0 0 1.48.228 5.5 5.5 0 0 1 9.201-2.466l.312.311h-2.433a.75.75 0 0 0 0 1.5h3.955a.75.75 0 0 0 .75-.75V2.955a.75.75 0 0 0-1.5 0v2.433l-.311-.312A7 7 0 0 0 3.952 8.178Z" clipRule="evenodd" />
          </svg>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleDelete()
          }}
          disabled={deleting}
          className="rounded-lg p-2 text-red-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          aria-label="Delete listing"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M9 2a1 1 0 0 0-.894.553L7.382 4H4a1 1 0 0 0 0 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6a1 1 0 1 0 0-2h-3.382l-.724-1.447A1 1 0 0 0 11 2H9Z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  )
}
