'use server'

import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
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
    url.length > 100
  )
}

// Create an authenticated server client using the user's session cookie
async function createServerSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const cookieStore = await cookies()

  // Supabase stores the session in a cookie named sb-<project-ref>-auth-token
  // The project ref is the subdomain: didyqqpibsinibmztpkk
  const sessionCookie = cookieStore.get('sb-didyqqpibsinibmztpkk-auth-token')
  const fallbackCookie = cookieStore.get('sb-nyumbafind-auth-auth-token')

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
      storageKey: 'nyumbafind-auth',
    },
  })

  // Try to restore session from cookie
  const tokenData = sessionCookie?.value || fallbackCookie?.value
  if (tokenData) {
    try {
      const parsed = JSON.parse(tokenData)
      if (Array.isArray(parsed) && parsed.length >= 2) {
        const [accessToken, refreshToken] = parsed
        await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
      }
    } catch {
      // Invalid cookie format — proceed as anon
    }
  }

  return supabase
}

export async function createListing(
  _prevState: ListingFormState,
  formData: FormData
): Promise<ListingFormState> {
  const supabase = await createServerSupabase()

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

  // Get authenticated user from session
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, message: 'Authentication required. Please sign in.' }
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
