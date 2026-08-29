import { createServerClient } from '@/app/lib/supabase/server'
import type { MapListing } from '@/components/ui/listing-map'
import MapPageClient from './map-client'

export default async function MapPage() {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('listings')
    .select('id, title, price, location, images, lat, lng, bedrooms, water_availability, status')
    .not('lat', 'is', null)
    .not('lng', 'is', null)
    .or('status.is.null,status.neq.occupied')
    .order('created_at', { ascending: false })
    .limit(500)

  const listings: MapListing[] = (data ?? []).map((l: any) => ({
    id: l.id,
    title: l.title,
    price: l.price,
    location: l.location,
    images: l.images,
    lat: l.lat,
    lng: l.lng,
    bedrooms: l.bedrooms,
    water_availability: l.water_availability,
    status: l.status,
  }))

  // Extract unique neighborhoods for filter
  const neighborhoods = [...new Set(listings.map((l) => l.location).filter(Boolean))].sort()

  return <MapPageClient listings={listings} neighborhoods={neighborhoods} />
}
