'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import Link from 'next/link'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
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
  bedrooms?: number
  water_availability?: string
  status?: string
}

const waterIcons: Record<string, string> = {
  constant: '💧',
  intermittent: '🌦️',
  none: '🚱',
}

const KENYA_CENTER: [number, number] = [-0.0236, 37.9062]
const KENYA_ZOOM = 6

/**
 * Auto-fit the map to whatever listings are currently visible.
 * If no listings have coordinates, fall back to Kenya (or the passed center).
 */
function FitBounds({
  listings,
  fallbackCenter,
}: {
  listings: MapListing[]
  fallbackCenter?: [number, number]
}) {
  const map = useMap()

  useEffect(() => {
    const valid = listings.filter((l) => l.lat != null && l.lng != null)

    if (valid.length === 0) {
      if (fallbackCenter) {
        map.setView(fallbackCenter, 12, { animate: true })
      } else {
        map.setView(KENYA_CENTER, KENYA_ZOOM, { animate: true })
      }
      return
    }

    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lng], 14, { animate: true })
      return
    }

    const bounds = L.latLngBounds(valid.map((l) => [l.lat, l.lng] as [number, number]))
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14, animate: true })
  }, [listings, map, fallbackCenter])

  return null
}

export function ListingMap({
  listings,
  center,
}: {
  listings: MapListing[]
  center?: [number, number]
}) {
  return (
    <MapContainer
      center={center || KENYA_CENTER}
      zoom={center ? 12 : KENYA_ZOOM}
      scrollWheelZoom={true}
      className="h-full w-full rounded-2xl z-0"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitBounds listings={listings} fallbackCenter={center} />

      <MarkerClusterGroup
        chunkedLoading
        maxClusterRadius={50}
        spiderfyOnMaxZoom={true}
        showCoverageOnHover={false}
      >
        {listings
          .filter((l) => l.lat != null && l.lng != null)
          .map((l) => (
            <Marker key={l.id} position={[l.lat, l.lng]}>
              <Popup>
                <Link href={`/listing/${l.id}`} className="no-underline">
                  <div className="w-44">
                    {l.images?.[0] && (
                      <img
                        src={l.images[0]}
                        alt={l.title}
                        className="mb-1.5 h-24 w-full rounded-lg object-cover"
                      />
                    )}
                    <p className="truncate text-xs font-semibold text-gray-900">{l.title}</p>
                    <p className="text-xs text-gray-500">{l.location}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-xs font-bold text-blue-600">
                        KSh {l.price.toLocaleString()}
                      </p>
                      {l.water_availability && (
                        <span className="text-xs" title={`Water: ${l.water_availability}`}>
                          {waterIcons[l.water_availability] ?? ''}
                        </span>
                      )}
                    </div>
                    {l.bedrooms != null && (
                      <p className="mt-0.5 text-xs text-gray-400">
                        {l.bedrooms === 0 ? 'Bedsitter' : `${l.bedrooms} BR`}
                      </p>
                    )}
                  </div>
                </Link>
              </Popup>
            </Marker>
          ))}
      </MarkerClusterGroup>
    </MapContainer>
  )
}