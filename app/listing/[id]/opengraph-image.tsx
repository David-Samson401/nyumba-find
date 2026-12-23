import { ImageResponse } from 'next/og'
import { createServerClient } from '@/app/lib/supabase/server'
import { isListingImageUrl } from '@/app/lib/storage-url'

export const alt = 'NyumbaFind rental listing'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

type ListingOgData = {
  title: string
  price: number
  location: string
  bedrooms: number
  images: string[] | null
}

async function fetchHeroImage(url: string): Promise<{ src: string } | null> {
  try {
    // Landlords control this URL, so never let the server fetch anything else.
    if (!isListingImageUrl(url)) return null
    const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(5000) })
    if (!res.ok) return null
    const contentType = res.headers.get('content-type') ?? 'image/jpeg'
    if (!/^image\/(jpeg|png|webp)\b/.test(contentType)) return null
    const buffer = await res.arrayBuffer()
    if (buffer.byteLength > 3_500_000) return null
    return { src: `data:${contentType};base64,${Buffer.from(buffer).toString('base64')}` }
  } catch {
    return null
  }
}

export default async function OgImage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const supabase = createServerClient()
  const { data } = await supabase
    .from('listings')
    .select('title, price, location, bedrooms, images')
    .eq('id', id)
    .maybeSingle()

  const listing = (data as ListingOgData | null) ?? null
  const hero = listing?.images?.[0] ? await fetchHeroImage(listing.images[0]) : null
  const price = listing ? `KES ${listing.price.toLocaleString('en-KE')}` : 'NyumbaFind'

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          backgroundColor: '#ffffff',
        }}
      >
        {/* Photo */}
        <div
          style={{
            display: 'flex',
            width: 660,
            height: '100%',
            backgroundColor: '#1e293b',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {hero ? (
            <img src={hero.src} width={660} height={630} alt="" style={{ objectFit: 'cover' }} />
          ) : (
            <div
              style={{
                display: 'flex',
                fontSize: 44,
                fontWeight: 700,
                color: '#94a3b8',
              }}
            >
              NyumbaFind
            </div>
          )}
        </div>

        {/* Details */}
        <div
          style={{
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '56px',
            backgroundColor: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                display: 'flex',
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontSize: 28,
                fontWeight: 700,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              N
            </div>
            <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: '#111827', marginLeft: 16 }}>
              NyumbaFind
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'baseline' }}>
              <span style={{ fontSize: 56, fontWeight: 700, color: '#2563eb' }}>{price}</span>
              {listing && (
                <span style={{ fontSize: 28, color: '#9ca3af', marginLeft: 10 }}>/mo</span>
              )}
            </div>
            {listing && (
              <div style={{ display: 'flex', flexDirection: 'column', marginTop: 32 }}>
                <span style={{ fontSize: 22, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 2 }}>
                  Location · Bedrooms
                </span>
                <span style={{ fontSize: 36, color: '#111827', fontWeight: 600 }}>
                  {listing.location} · {listing.bedrooms} bedroom{listing.bedrooms !== 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 26,
              color: '#6b7280',
              borderTop: '2px solid #e5e7eb',
              paddingTop: 24,
            }}
          >
            Real photos. Real prices. No broker fees.
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
