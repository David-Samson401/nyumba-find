'use client'

import dynamic from 'next/dynamic'
import type { MapListing } from '@/components/ui/listing-map'

const LazyMap = dynamic(() => import('@/components/ui/listing-map').then((mod) => ({ default: mod.ListingMap })), {
  ssr: false,
  loading: () => (
    <div className="flex h-[calc(100vh-65px)] items-center justify-center">
      <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
    </div>
  ),
})

export default function MapPageClient({ listings }: { listings: MapListing[] }) {
  return (
    <div className="h-[calc(100vh-65px)]">
      <LazyMap listings={listings} />
    </div>
  )
}
