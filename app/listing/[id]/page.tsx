import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createServerClient } from '@/app/lib/supabase/server'
import type { WaterAvailability } from '@/app/lib/water'
import Header from '@/app/components/header'
import BackButton from '@/app/components/back-button'
import ContactLandlordButton from './contact-button'
import ShareButtons from './share-button'
import { WaterBadge } from '@/app/components/water-badge'
import { PageGlow } from '@/components/ui/page-glow'
import { timeAgo } from '@/lib/utils'
import { formatPhone } from '@/app/lib/phone'
import ViewTracker from './view-tracker'

// ─── Types ───────────────────────────────────────────────────────────────────

type Listing = {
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
  landlord_id: string | null
}

type LandlordProfile = {
  full_name: string | null
  phone: string | null
  whatsapp: string | null
  avatar_url: string | null
  location: string | null
  created_at: string | null
  phone_visible: boolean
}

type LandlordResponseStats = {
  total_inquiries: number
  responded_inquiries: number
  response_rate: number | null
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isValidStorageUrl(url: unknown): url is string {
  if (typeof url !== 'string' || url.length < 20) return false
  if (url.startsWith('https://') && url.length > 30) return true
  const afterPublic = url.split('/storage/v1/object/public/')[1]
  return typeof afterPublic === 'string' && afterPublic.includes('/')
}

function isSafeHttpUrl(url: unknown): url is string {
  return typeof url === 'string' && /^https?:\/\//i.test(url)
}

function getInitials(name: string | null): string {
  if (!name?.trim()) return '?'
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
  return initials || '?'
}

function isProfileComplete(profile: LandlordProfile): boolean {
  return Boolean(
    profile.full_name?.trim() &&
      profile.location?.trim() &&
      (profile.phone?.trim() || profile.whatsapp?.trim())
  )
}

const supabase = createServerClient()

// ─── Metadata ────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const { data } = await supabase
    .from('listings')
    .select('title, price, location, bedrooms')
    .eq('id', id)
    .single()

  if (!data) {
    return { title: 'Listing — NyumbaFind' }
  }

  const title = `${data.title} — NyumbaFind`
  const description = `KES ${data.price.toLocaleString('en-KE')}/mo · ${data.bedrooms} bedroom${data.bedrooms !== 1 ? 's' : ''} · ${data.location}. Real photos, no broker fees.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/listing/${id}`,
      siteName: 'NyumbaFind',
      locale: 'en_KE',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const { data: listing, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !listing) {
    notFound()
  }

  const typed = listing as Listing
  const validImages = (typed.images ?? []).filter(isValidStorageUrl)
  const heroImage = validImages[0] ?? null

  let landlord: LandlordProfile | null = null
  let responseStats: LandlordResponseStats | null = null
  if (typed.landlord_id) {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('full_name, phone, whatsapp, avatar_url, location, created_at, phone_visible')
      .eq('id', typed.landlord_id)
      .maybeSingle()
    landlord = profileData as LandlordProfile | null

    const { data: statsData } = await supabase.rpc('get_landlord_response_stats', {
      p_landlord_id: typed.landlord_id,
    })
    responseStats = (statsData as LandlordResponseStats[] | null)?.[0] ?? null
  }

  return (
    <div className="relative min-h-screen bg-[#faf8f5]">
      <PageGlow />
      <ViewTracker listingId={typed.id} />
      {/* Navbar */}
      <Header />

      {/* Back link */}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <BackButton
          fallbackHref="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition hover:text-gray-700"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z"
              clipRule="evenodd"
            />
          </svg>
          Back to listings
        </BackButton>
      </div>

      {/* Main content */}
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
          {/* Image */}
          <div className="relative aspect-[16/9] w-full bg-gray-100">
            {heroImage ? (
              <>
                <img
                  src={heroImage}
                  alt={typed.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {typed.is_featured && (
                  <div className="absolute right-4 top-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-amber-900 shadow-sm">
                      ⭐ FEATURED
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-300">
                <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
                </svg>
                <span className="text-sm text-gray-400">No photos</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                  {typed.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <svg className="h-4 w-4 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z" clipRule="evenodd" />
                    </svg>
                    {typed.location}
                  </span>
                  {typed.distance_to_cbd_km != null && (
                    <span className="flex items-center gap-1">
                      📍 {typed.distance_to_cbd_km} km to CBD
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    🛏️ {typed.bedrooms} bedroom{typed.bedrooms !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                <p className="text-3xl font-bold text-blue-600">
                  KES {typed.price.toLocaleString('en-KE')}
                  <span className="text-base font-normal text-gray-400"> /mo</span>
                </p>
                <WaterBadge availability={typed.water_availability} />
              </div>
            </div>

            {/* Contact + share */}
            <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
              <ContactLandlordButton listingId={typed.id} />
              <ShareButtons
                listingId={typed.id}
                title={typed.title}
                shareText={`${typed.title} — KES ${typed.price.toLocaleString('en-KE')}/mo · ${typed.location}`}
              />
            </div>

            {/* Footer meta */}
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-gray-100 pt-6 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z" clipRule="evenodd" />
                </svg>
                Posted {timeAgo(typed.created_at)}
              </span>
              <span className="flex items-center gap-1">
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                  <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                </svg>
                {typed.views ?? 0} views
              </span>
            </div>

            {/* Photo gallery — secondary images */}
            {validImages.length > 1 && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4">Photos</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {validImages.map((url, i) => (
                    <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={url}
                        alt={`${typed.title} — photo ${i + 1}`}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* About the Landlord */}
            {landlord && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4">About the Landlord</h2>
                <div className="rounded-xl bg-gray-50 p-5">
                  <div className="flex items-start gap-4">
                    {isSafeHttpUrl(landlord.avatar_url) ? (
                      <img
                        src={landlord.avatar_url}
                        alt={landlord.full_name || 'Property Owner'}
                        className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-gray-200"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-lg font-bold text-white">
                        {getInitials(landlord.full_name)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-semibold text-gray-900">
                          {landlord.full_name || 'Property Owner'}
                        </p>
                        {isProfileComplete(landlord) && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-blue-200">
                            <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                              <path fillRule="evenodd" d="M16.403 12.652a3 3 0 000-5.304 3 3 0 00-3.75-3.751 3 3 0 00-5.305 0 3 3 0 00-3.751 3.75 3 3 0 000 5.305 3 3 0 003.75 3.751 3 3 0 005.305 0 3 3 0 003.751-3.75zm-2.546-4.46a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                            </svg>
                            Verified
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                        {landlord.created_at && (
                          <span>Member since {new Date(landlord.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                        )}
                        {responseStats?.response_rate != null && (
                          <span className="flex items-center gap-0.5">
                            <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                              <path fillRule="evenodd" d="M10 2c-2.716 0-5.07.862-6.824 2.302C1.419 5.744.5 7.772.5 10c0 2.228.918 4.256 2.676 5.698.09.074.152.178.178.292l.441 1.947c.05.22.23.385.454.42a.75.75 0 00.66-.213l1.39-1.39c.17-.17.407-.25.64-.23 1.02.09 2.04-.01 3.06-.26A11.96 11.96 0 0010 18c2.716 0 5.07-.862 6.824-2.302C18.581 14.256 19.5 12.228 19.5 10c0-2.228-.918-4.256-2.676-5.698C15.07 2.862 12.716 2 10 2Z" clipRule="evenodd" />
                            </svg>
                            ~{responseStats.response_rate}% response rate
                          </span>
                        )}
                        {landlord.location && (
                          <span className="flex items-center gap-0.5">
                            <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                              <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z" clipRule="evenodd" />
                            </svg>
                            {landlord.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {(landlord.phone_visible && landlord.phone) || landlord.whatsapp ? (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-200 pt-4">
                      {landlord.phone_visible && landlord.phone && (
                        <a
                          href={`tel:${landlord.phone}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M2 3.5A1.5 1.5 0 013.5 2h1.148a1.5 1.5 0 011.465 1.175l.716 3.223a1.5 1.5 0 01-1.052 1.767l-.933.267c-.41.117-.643.555-.48.95a11.542 11.542 0 006.254 6.254c.395.163.833-.07.95-.48l.267-.933a1.5 1.5 0 011.767-1.052l3.223.716A1.5 1.5 0 0118 15.352V16.5a1.5 1.5 0 01-1.5 1.5H15c-1.149 0-2.263-.15-3.326-.43A13.022 13.022 0 012.43 8.326 13.019 13.019 0 012 5V3.5z" clipRule="evenodd" />
                          </svg>
                          {formatPhone(landlord.phone)}
                        </a>
                      )}
                      {landlord.whatsapp && (
                        <a
                          href={`https://wa.me/${landlord.whatsapp.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                          </svg>
                          WhatsApp
                        </a>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
