'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { geocodeLocation } from '@/lib/geocode'

export type ListingFormState = {
  success: boolean
  message: string
  duplicates?: { id: string; title: string; created_at: string }[]
} | null

function isValidStorageUrl(url: string): boolean {
  return (
    typeof url === 'string' &&
    url.startsWith('https://') &&
    url.includes('/storage/v1/object/public/listing-images/') &&
    url.length > 100
  )
}

export async function createListing(
  _prevState: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const accessToken = (formData.get('_accessToken') as string) || ''
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      },
    }
  )

  const title = (formData.get('title') as string)?.trim()
  const priceRaw = formData.get('price') as string
  const location = (formData.get('location') as string)?.trim()
  const water_availability = formData.get('water_availability') as string
  const bedroomsRaw = formData.get('bedrooms') as string
  const distanceRaw = (formData.get('distance_to_cbd_km') as string)?.trim()

  const price = parseInt(priceRaw, 10)
  const bedrooms = parseInt(bedroomsRaw, 10)
  const distance_to_cbd_km = distanceRaw ? parseFloat(distanceRaw) : null

  if (!title || !location || !water_availability) {
    return { success: false, message: 'Please fill in all fields.' }
  }
  if (isNaN(price) || price <= 0) {
    return { success: false, message: 'Please enter a valid price.' }
  }
  if (isNaN(bedrooms) || bedrooms < 0) {
    return { success: false, message: 'Please enter a valid number of bedrooms.' }
  }
  if (!['constant', 'intermittent', 'none'].includes(water_availability)) {
    return { success: false, message: 'Invalid water availability value.' }
  }
  if (distance_to_cbd_km !== null && (isNaN(distance_to_cbd_km) || distance_to_cbd_km < 0)) {
    return { success: false, message: 'Please enter a valid distance to CBD.' }
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, message: 'Authentication required. Please sign in.' }
  }

  const skipDupCheck = formData.get('_skipDuplicateCheck') === 'true'
  if (!skipDupCheck) {
    const { data: existing } = await supabase
      .from('listings')
      .select('id, title, created_at')
      .eq('landlord_id', user.id)
      .ilike('title', title)
      .eq('location', location)

    if (existing && existing.length > 0) {
      return {
        success: false,
        message: 'DUPLICATE_DETECTED',
        duplicates: existing,
      }
    }
  }

  const imagesRaw = formData.get('images') as string | null
  let images: string[] = []
  if (imagesRaw) {
    try {
      const parsed: unknown = JSON.parse(imagesRaw)
      if (Array.isArray(parsed)) {
        images = parsed.filter((u): u is string => typeof u === 'string')
      }
    } catch {
      // malformed JSON
    }
  }

  const validImages = images.filter(isValidStorageUrl)
  const invalidCount = images.length - validImages.length

  if (invalidCount > 0) {
    console.error('[createListing] Rejected invalid URLs:', images)
    return {
      success: false,
      message: `Image upload failed: ${invalidCount} image(s) have invalid URLs. Please re-upload.`,
    }
  }

  // Geocode location (non-blocking — listing still creates if geocoding fails)
  let lat: number | null = null
  let lng: number | null = null
  try {
    const coords = await geocodeLocation(location)
    if (coords) {
      lat = coords.lat
      lng = coords.lng
    }
  } catch {
    // geocoding failed — listing will still be created without coordinates
  }

  const { data: inserted, error } = await supabase
    .from('listings')
    .insert({
      title,
      price,
      location,
      water_availability,
      bedrooms,
      distance_to_cbd_km,
      images: validImages,
      landlord_id: user.id,
      lat,
      lng,
    })
    .select('id')
    .single()

  if (error || !inserted) {
    console.error('[createListing] Supabase error:', error)
    return { success: false, message: `Could not save listing: ${error?.message ?? 'Unknown error'}` }
  }

  revalidatePath('/')
  redirect(`/listing/${inserted.id}`)
}
