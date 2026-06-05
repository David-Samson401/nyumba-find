import type { DashboardListing } from '../page'

const statusStyles: Record<string, string> = {
  available: 'bg-green-100 text-green-700',
  occupied: 'bg-gray-100 text-gray-600',
  pending: 'bg-amber-100 text-amber-700',
  default: 'bg-gray-100 text-gray-600',
}

const dotColors: Record<string, string> = {
  available: 'bg-green-500',
  occupied: 'bg-gray-400',
  pending: 'bg-amber-500',
  default: 'bg-gray-400',
}

interface ListingRowProps {
  listing: DashboardListing
}

function statusLabel(s: string | null | undefined): string {
  if (!s) return 'Draft'
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default function ListingRow({ listing }: ListingRowProps) {
  const status = listing.status || 'default'
  const heroImage = listing.images?.[0] ?? null

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 transition-all duration-300 hover:shadow-lg hover:shadow-blue-400/15 hover:ring-2 hover:ring-blue-400 lg:flex lg:items-center lg:gap-6 lg:p-5">
      {/* Thumbnail */}
      <div className="flex items-start gap-4 lg:flex-shrink-0 lg:gap-0">
        {heroImage ? (
          <img
            src={heroImage}
            alt={listing.title}
            className="h-16 w-16 rounded-lg object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100">
            <svg className="h-6 w-6 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M11.664 1.252a.98.98 0 0 0-1.328 0l-8 7.2a.98.98 0 0 0 .592 1.712h.404l.916 7.292a1 1 0 0 0 .992.877h4.26a1 1 0 0 0 .5-.134v-5.2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5.2a1 1 0 0 0 .5.134h4.26a1 1 0 0 0 .992-.877l.916-7.292h.404a.98.98 0 0 0 .592-1.712l-8-7.2Z" clipRule="evenodd" />
            </svg>
          </div>
        )}
        {/* Title / Location / Price — mobile */}
        <div className="min-w-0 flex-1 lg:hidden">
          <h3 className="truncate font-semibold text-gray-900">{listing.title}</h3>
          <p className="text-sm text-gray-500">{listing.location}</p>
          <p className="mt-0.5 font-bold text-gray-900">KSh {listing.price.toLocaleString()}</p>
        </div>
      </div>

      {/* Title — desktop */}
      <div className="hidden lg:block lg:min-w-0 lg:flex-1">
        <h3 className="truncate font-semibold text-gray-900">{listing.title}</h3>
        <p className="text-sm text-gray-500">{listing.location}</p>
      </div>

      {/* Price — desktop */}
      <p className="hidden lg:block lg:w-28 lg:text-right lg:font-bold lg:text-gray-900">KSh {listing.price.toLocaleString()}</p>

      {/* Status */}
      <div className="mt-3 flex items-center gap-2 lg:mt-0 lg:w-28 lg:justify-center">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${dotColors[status]}`} />
          {statusLabel(listing.status)}
        </span>
      </div>

      {/* Views — mobile */}
      <div className="mt-2 flex items-center gap-1 text-sm text-gray-500 lg:hidden">
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
        </svg>
        <span>{listing.views_count ?? 0}</span>
      </div>

      {/* Views — desktop */}
      <div className="hidden items-center gap-1 text-sm text-gray-500 lg:flex lg:w-20 lg:justify-center">
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
        </svg>
        <span>{listing.views_count ?? 0}</span>
      </div>

      {/* Created date — desktop */}
      <span className="hidden text-sm text-gray-400 lg:block lg:w-24 lg:text-center">
        {new Date(listing.created_at).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })}
      </span>

      {/* Actions */}
      <div className="mt-3 flex items-center gap-2 lg:mt-0 lg:w-20 lg:justify-end">
        <button
          className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
          aria-label="Edit listing"
          onClick={() => alert('Edit listing — coming soon')}
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="m2.695 14.762-1.262 4.232a.75.75 0 0 0 .916.916l4.232-1.262a3.75 3.75 0 0 0 2.995-1.763l4.79-7.185a1.5 1.5 0 0 0-.356-2.006l-2.232-1.674a1.5 1.5 0 0 0-2.006.356L5.728 12.03a3.75 3.75 0 0 0-1.763 2.995Z" />
            <path d="M12.233 2.075a1.5 1.5 0 0 1 2.006.356l1.674 2.232a1.5 1.5 0 0 1-.356 2.006l-7.185 4.79a1.5 1.5 0 0 1-.356-.356l4.79-7.185a1.5 1.5 0 0 1 1.763-2.995l2.232 1.674a.75.75 0 0 1 .132.098l-2.7-3.62Z" />
          </svg>
        </button>
        {listing.status === 'available' && (
          <button
            className="rounded-lg p-2 text-amber-500 transition hover:bg-amber-50 hover:text-amber-600"
            aria-label="Boost listing"
            onClick={() => alert('Boost coming soon \u2014 KSh 1,000')}
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10.339 2.237a.532.532 0 0 0-.678 0 11.947 11.947 0 0 1-7.078 2.75.5.5 0 0 0-.479.425A12.11 12.11 0 0 0 2 7c0 5.163 3.26 9.564 7.834 11.257a.48.48 0 0 0 .332 0C14.74 16.564 18 12.163 18 7.001c0-.55-.035-1.097-.104-1.63a.5.5 0 0 0-.479-.425A11.938 11.938 0 0 1 10.34 2.236ZM12.33 8.082a.75.75 0 0 1 .058 1.06l-3 3.25a.75.75 0 0 1-1.13-.012l-1.5-1.75a.75.75 0 0 1 1.14-.976l.95 1.108 2.422-2.622a.75.75 0 0 1 1.06-.058Z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
