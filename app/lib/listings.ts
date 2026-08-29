import type { SupabaseClient } from '@supabase/supabase-js'
import type { WaterAvailability } from '@/app/lib/water'

export const PAGE_SIZE = 30

export type Listing = {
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
}

export type ListingFilters = {
  search: string
  water: string
  price: string
  beds: string
  sort: string
}

export type ListingCursor = {
  createdAt: string
  price: number
  id: string
}

export function applyListingsWhere(query: any, filters: ListingFilters): any {
  if (filters.search) {
    const escaped = filters.search.replace(/%/g, '\\%').replace(/_/g, '\\_')
    query = query.or(`title.ilike.%${escaped}%,location.ilike.%${escaped}%`)
  }

  if (filters.water) {
    query = query.eq('water_availability', filters.water)
  }

  if (filters.price === 'under_15k') {
    query = query.lt('price', 15000)
  } else if (filters.price === '15k_30k') {
    query = query.gte('price', 15000).lte('price', 30000)
  } else if (filters.price === '30k_50k') {
    query = query.gte('price', 30000).lte('price', 50000)
  } else if (filters.price === '50k_plus') {
    query = query.gt('price', 50000)
  }

  if (filters.beds === '0') {
    query = query.eq('bedrooms', 0)
  } else if (filters.beds === '1') {
    query = query.eq('bedrooms', 1)
  } else if (filters.beds === '2') {
    query = query.eq('bedrooms', 2)
  } else if (filters.beds === '3+') {
    query = query.gte('bedrooms', 3)
  }

  return query
}

export function buildListingsQuery(
  supabase: SupabaseClient,
  filters: ListingFilters,
  options?: { count?: boolean }
): any {
  const selectOptions = options?.count
    ? { count: 'exact' as const }
    : undefined
  // Public browsing hides occupied and expired listings; NULL status (legacy rows) stays visible.
  let query = supabase
    .from('listings')
    .select('*', selectOptions)
    .or('status.is.null,status.neq.occupied')
    .or('expires_at.is.null,expires_at.gt.now()')

  if (filters.sort === 'price_asc') {
    query = query.order('price', { ascending: true }).order('id', {
      ascending: true,
    })
  } else if (filters.sort === 'price_desc') {
    query = query.order('price', { ascending: false }).order('id', {
      ascending: false,
    })
  } else {
    query = query.order('created_at', { ascending: false }).order('id', {
      ascending: false,
    })
  }

  return applyListingsWhere(query, filters)
}

export function applyListingsCursor(
  query: any,
  filters: ListingFilters,
  cursor: ListingCursor
): any {
  if (filters.sort === 'price_asc') {
    return query.or(
      `price.gt.${cursor.price},and(price.eq.${cursor.price},id.gt.${cursor.id})`
    )
  }
  if (filters.sort === 'price_desc') {
    return query.or(
      `price.lt.${cursor.price},and(price.eq.${cursor.price},id.lt.${cursor.id})`
    )
  }
  return query.or(
    `created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`
  )
}

export function getListingCursor(
  listing: Pick<Listing, 'created_at' | 'price' | 'id'>
): ListingCursor {
  return {
    createdAt: listing.created_at,
    price: listing.price,
    id: listing.id,
  }
}
