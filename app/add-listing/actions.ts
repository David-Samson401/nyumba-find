// 'use server'

// import { supabase } from '@/lib/supabaseClient'

// export type ListingFormState = {
//   success: boolean
//   message: string
// } | null

// export async function createListing(
//   _prevState: ListingFormState,
//   formData: FormData
// ): Promise<ListingFormState> {
//   const title = (formData.get('title') as string)?.trim()
//   const priceRaw = formData.get('price') as string
//   const location = (formData.get('location') as string)?.trim()
//   const water_availability = formData.get('water_availability') as string
//   const bedroomsRaw = formData.get('bedrooms') as string

//   const price = parseInt(priceRaw, 10)
//   const bedrooms = parseInt(bedroomsRaw, 10)

//   // Basic server-side validation
//   if (!title || !location || !water_availability) {
//     return { success: false, message: 'Please fill in all fields.' }
//   }
//   if (isNaN(price) || price < 0) {
//     return { success: false, message: 'Please enter a valid price.' }
//   }
//   if (isNaN(bedrooms) || bedrooms < 0) {
//     return { success: false, message: 'Please enter a valid number of bedrooms.' }
//   }
//   if (!['constant', 'intermittent', 'none'].includes(water_availability)) {
//     return { success: false, message: 'Invalid water availability value.' }
//   }

//   // Images are uploaded client-side; the resulting public URLs are passed
//   // as a JSON-encoded array appended to FormData just before submission.
//   const imagesRaw = formData.get('images') as string | null
//   let images: string[] = []
//   if (imagesRaw) {
//     try {
//       const parsed: unknown = JSON.parse(imagesRaw)
//       if (Array.isArray(parsed)) {
//         images = parsed.filter((u): u is string => typeof u === 'string')
//       }
//     } catch {
//       // malformed JSON — fall back to empty array
//     }
//   }

//   const { error } = await supabase.from('listings').insert({
//     title,
//     price,
//     location,
//     water_availability,
//     bedrooms,
//     images,
//   })

//   if (error) {
//     console.error('[createListing] Supabase error:', error)
//     return { success: false, message: `Could not save listing: ${error.message}` }
//   }

//   return { success: true, message: '🎉 Listing added successfully!' }
// }



'use server'

import { supabase } from '@/lib/supabaseClient'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export type ListingFormState = {
  success: boolean
  message: string
} | null

// Helper: validate that a URL is a real Supabase Storage URL
function isValidStorageUrl(url: string): boolean {
  return (
    typeof url === 'string' &&
    url.startsWith('https://') &&
    url.includes('/storage/v1/object/public/listing-images/') &&
    url.length > 100 // real URLs with filenames are long
  )
}

export async function createListing(
  _prevState: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const title = (formData.get('title') as string)?.trim()
  const priceRaw = formData.get('price') as string
  const location = (formData.get('location') as string)?.trim()
  const water_availability = formData.get('water_availability') as string
  const bedroomsRaw = formData.get('bedrooms') as string
  const distanceRaw = (formData.get('distance_to_cbd_km') as string)?.trim()

  const price = parseInt(priceRaw, 10)
  const bedrooms = parseInt(bedroomsRaw, 10)
  const distance_to_cbd_km = distanceRaw ? parseFloat(distanceRaw) : null

  // Validation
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

  // Parse images from client
  const imagesRaw = formData.get('images') as string | null
  const landlordId = (formData.get('landlord_id') as string)?.trim() || null

  if (!landlordId) {
    return { success: false, message: 'Authentication required. Please sign in.' }
  }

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

  // NEW: Reject malformed URLs before saving
  const validImages = images.filter(isValidStorageUrl)
  const invalidCount = images.length - validImages.length

  if (invalidCount > 0) {
    console.error('[createListing] Rejected invalid URLs:', images)
    return {
      success: false,
      message: `Image upload failed: ${invalidCount} image(s) have invalid URLs. Please re-upload.`,
    }
  }

  // Insert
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
      landlord_id: landlordId,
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