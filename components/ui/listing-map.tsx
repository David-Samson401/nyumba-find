'use client'

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import Link from 'next/link'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix default marker icons (Leaflet needs explicit image path in bundled apps)
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export type MapListing = {
  id: string
  title: string
  price: number
  location: string
  images: string[]
  lat: number
  lng: number
}

export function ListingMap({ listings, center }: { listings: MapListing[]; center?: [number, number] }) {
  const defaultCenter: [number, number] = center || [-1.2921, 36.8219]

  return (
    <MapContainer
      center={defaultCenter}
      zoom={12}
      scrollWheelZoom={true}
      className="h-full w-full rounded-2xl z-0"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {listings
        .filter((l) => l.lat != null && l.lng != null)
        .map((l) => (
          <Marker key={l.id} position={[l.lat, l.lng]}>
            <Popup>
              <Link href={`/listing/${l.id}`} className="no-underline">
                <div className="w-40">
                  {l.images?.[0] && (
                    <img
                      src={l.images[0]}
                      alt={l.title}
                      className="mb-1 h-24 w-full rounded-lg object-cover"
                    />
                  )}
                  <p className="truncate text-xs font-semibold text-gray-900">{l.title}</p>
                  <p className="text-xs text-gray-500">{l.location}</p>
                  <p className="mt-0.5 text-xs font-bold text-blue-600">
                    KSh {l.price.toLocaleString()}
                  </p>
                </div>
              </Link>
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  )
}
