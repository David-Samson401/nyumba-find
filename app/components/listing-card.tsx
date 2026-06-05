'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/components/auth-provider'
import { useSavedListings } from '@/app/hooks/useSavedListings'
import type { Listing } from '@/app/page'

const WATER_BADGE: Record<
  Listing['water_availability'],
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

function timeAgo(dateString: string): string {
  const now = Date.now()
  const then = new Date(dateString).getTime()
  const seconds = Math.floor((now - then) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks}w ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

function isValidStorageUrl(url: unknown): url is string {
  if (typeof url !== 'string' || url.length < 20) return false
  if (url.startsWith('https://') && url.length > 30) return true
  const afterPublic = url.split('/storage/v1/object/public/')[1]
  return typeof afterPublic === 'string' && afterPublic.includes('/')
}

export default function ListingCard({
  listing,
  index = 0,
}: {
  listing: Listing
  index?: number
}) {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const badge = WATER_BADGE[listing.water_availability]
  const validImages = (listing.images ?? []).filter(isValidStorageUrl)
  const heroImage = validImages[0] ?? null
  const photoCount = validImages.length
  const { isSaved, toggleSaved, hydrated } = useSavedListings()
  const saved = isSaved(listing.id)

  function handleSaveClick(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (authLoading || !hydrated) return
    if (!user) {
      router.push('/login?redirect=/')
      return
    }
    toggleSaved(listing.id)
  }

  return (
    <>
      {/* Staggered fade-in keyframes — defined once in the first card */}
      {index === 0 && (
        <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
      )}
      <article
        className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-400/15 hover:ring-2 hover:ring-blue-400"
        style={{
          animation: `fadeInUp 400ms ease-out forwards`,
          animationDelay: `${index * 80}ms`,
          opacity: 0,
        }}
      >
        <div className="relative aspect-[4/3] w-full bg-gray-100 overflow-hidden">
          <Link href={`/listing/${listing.id}`} className="block h-full w-full">
            {heroImage ? (
              <img
                src={heroImage}
                alt={listing.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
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
          </Link>

          {/* Gradient overlay on image bottom */}
          {heroImage && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent" />
          )}

          {/* Top-left water badge */}
          <div className="absolute left-3 top-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium shadow-sm ${badge.className}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
              {badge.label}
            </span>
          </div>

          {/* Top-right featured badge */}
          {listing.is_featured && (
            <div className="absolute right-3 top-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-semibold text-amber-900 shadow-sm">
                ⭐ FEATURED
              </span>
            </div>
          )}

          {/* Photo count badge */}
          {photoCount > 1 && (
            <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm transition-transform group-hover:scale-110">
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
        </div>

        {/* Info section */}
        <div className="flex flex-1 flex-col gap-2 p-5">
          <Link href={`/listing/${listing.id}`} className="block">
            <h2 className="line-clamp-2 text-lg font-bold leading-snug text-gray-900 transition-colors group-hover:text-blue-600">
              {listing.title}
            </h2>
          </Link>

          <p className="text-xl font-bold text-blue-600 transition-colors group-hover:text-blue-700">
            KES {listing.price.toLocaleString('en-KE')}
            <span className="text-sm font-normal text-gray-400"> /mo</span>
          </p>

          <div className="mt-auto flex flex-col gap-1.5 border-t border-gray-100 pt-3">
            <div className="flex items-center gap-1.5 text-sm text-gray-600">
              <svg className="h-4 w-4 shrink-0 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="truncate">{listing.location}</span>
            </div>

            {listing.distance_to_cbd_km != null && (
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <span className="text-gray-400">📍</span>
                {listing.distance_to_cbd_km} km to CBD
              </div>
            )}

            <div className="flex items-center gap-1.5 text-sm text-gray-600">
              <span className="text-gray-400">🛏️</span>
              {listing.bedrooms} bedroom{listing.bedrooms !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Footer row */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z"
                    clipRule="evenodd"
                  />
                </svg>
                {timeAgo(listing.created_at)}
              </span>
              <span className="flex items-center gap-1">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                  <path
                    fillRule="evenodd"
                    d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                    clipRule="evenodd"
                  />
                </svg>
                {listing.views ?? 0}
              </span>
            </div>
            <button
              onClick={handleSaveClick}
              className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition active:scale-90 ${
                authLoading || !hydrated
                  ? 'text-gray-300 cursor-wait'
                  : saved
                    ? 'bg-red-50 text-red-500'
                    : 'text-gray-400 hover:bg-gray-100 hover:text-red-400'
              }`}
              aria-label={saved ? 'Unsave listing' : 'Save listing'}
              disabled={authLoading || !hydrated}
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 20 20"
                fill={saved ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth={saved ? 0 : 1.5}
                aria-hidden="true"
              >
                <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.162-.682 11.045 11.045 0 0 1-2.582-1.9C4.045 12.733 2 10.352 2 7.5a4.5 4.5 0 0 1 8-2.828A4.5 4.5 0 0 1 18 7.5c0 2.852-2.044 5.233-3.885 6.82a11.049 11.049 0 0 1-2.582 1.9 20.763 20.763 0 0 1-1.162.682l-.019.01-.005.003h-.002L10 17l-.347-.085Z" />
              </svg>
              Save
            </button>
          </div>
        </div>
      </article>
    </>
  )
}
