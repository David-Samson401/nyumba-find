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
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const storageHost = new URL(supabaseUrl).hostname
    const parsed = new URL(url)
    return (
      parsed.hostname === storageHost &&
      parsed.pathname.startsWith('/storage/v1/object/public/listing-images/') &&
      parsed.pathname.length > 50
    )
  } catch {
    return false
  }
}

const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

async function validateImageContent(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(5000) })
    const contentType = (res.headers.get('content-type') || '').split(';')[0].trim()
    const contentLength = parseInt(res.headers.get('content-length') || '0', 10)
    return res.ok && ACCEPTED_IMAGE_TYPES.has(contentType) && contentLength > 0 && contentLength <= MAX_IMAGE_BYTES
  } catch {
    return false
  }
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

  await supabase.from('profiles').upsert(
    {
      id: user.id,
      full_name: user.user_metadata?.full_name ?? null,
      email: user.email ?? null,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  )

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

  const contentResults = await Promise.all(validImages.map(validateImageContent))
  const verifiedImages = validImages.filter((_, i) => contentResults[i])
  if (verifiedImages.length < validImages.length) {
    console.error('[createListing] Rejected URLs with invalid content:', validImages.filter((_, i) => !contentResults[i]))
    return {
      success: false,
      message: 'Image validation failed. Some uploaded images could not be verified. Please re-upload.',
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
      images: verifiedImages,
      landlord_id: user.id,
      lat,
      lng,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    })
    .select('id')
    .single()

  if (error || !inserted) {
    console.error('[createListing] Supabase error:', error)
    return { success: false, message: `Could not save listing: ${error?.message ?? 'Unknown error'}` }
  }

  // Notify landlord that their listing is now live
  try {
    await supabase.rpc('create_notification', {
      p_user_id: user.id,
      p_type: 'system',
      p_title: 'Listing published',
      p_description: `"${title}" is now live on NyumbaFind`,
      p_link: `/listing/${inserted.id}`,
    })
  } catch (e) {
    console.error('[createListing] notification error:', e instanceof Error ? e.message : e)
  }

  revalidatePath('/')
  redirect(`/listing/${inserted.id}`)
}

export async function updateListing(
  _prevState: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const accessToken = (formData.get('_accessToken') as string) || ''
  const listingId = (formData.get('_listingId') as string) || ''

  if (!listingId) {
    return { success: false, message: 'Listing ID is required.' }
  }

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

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, message: 'Authentication required. Please sign in.' }
  }

  const { data: existing } = await supabase
    .from('listings')
    .select('id, landlord_id')
    .eq('id', listingId)
    .single()

  if (!existing || existing.landlord_id !== user.id) {
    return { success: false, message: 'You do not have permission to edit this listing.' }
  }

  const title = (formData.get('title') as string)?.trim()
  const priceRaw = formData.get('price') as string
  const location = (formData.get('location') as string)?.trim()
  const water_availability = formData.get('water_availability') as string
  const bedroomsRaw = formData.get('bedrooms') as string
  const distanceRaw = (formData.get('distance_to_cbd_km') as string)?.trim()
  const status = (formData.get('status') as string) || 'available'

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
  if (!['available', 'occupied', 'pending'].includes(status)) {
    return { success: false, message: 'Invalid listing status value.' }
  }

  const imagesRaw = formData.get('images') as string | null
  let images: string[] = []
  if (imagesRaw) {
    try {
      const parsed: unknown = JSON.parse(imagesRaw)
      if (Array.isArray(parsed)) {
        images = parsed.filter((u): u is string => typeof u === 'string')
      }
    } catch {}
  }

  const validImages = images.filter(isValidStorageUrl)
  if (images.length > 0 && validImages.length !== images.length) {
    return {
      success: false,
      message: 'Image validation failed. Please re-upload your images.',
    }
  }

  if (validImages.length > 0) {
    const contentResults = await Promise.all(validImages.map(validateImageContent))
    const verifiedImages = validImages.filter((_, i) => contentResults[i])
    if (verifiedImages.length < validImages.length) {
      return {
        success: false,
        message: 'Image verification failed. Please re-upload your images.',
      }
    }
  }

  let lat: number | null = null
  let lng: number | null = null
  try {
    const coords = await geocodeLocation(location)
    if (coords) { lat = coords.lat; lng = coords.lng }
  } catch {}

  const updateData: Record<string, unknown> = {
    title, price, location, water_availability, bedrooms, distance_to_cbd_km,
    lat, lng, status,
  }

  if (validImages.length > 0) {
    updateData.images = validImages
  }

  const { error } = await supabase
    .from('listings')
    .update(updateData)
    .eq('id', listingId)

  if (error) {
    console.error('[updateListing] Supabase error:', error)
    return { success: false, message: `Could not update listing: ${error.message}` }
  }

  revalidatePath('/')
  revalidatePath('/dashboard')
  revalidatePath('/listing/' + listingId)
  redirect(`/listing/${listingId}`)
}
