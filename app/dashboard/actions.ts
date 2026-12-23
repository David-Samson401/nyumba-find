'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { deleteListingPhotos } from '@/app/lib/delete-listing-photos'

const VALID_STATUSES = new Set(['available', 'occupied', 'pending'])

export async function updateListingStatus(
  listingId: string,
  accessToken: string,
  status: string
): Promise<void> {
  if (!VALID_STATUSES.has(status)) {
    throw new Error('Invalid listing status.')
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

  const { error } = await supabase
    .from('listings')
    .update({ status })
    .eq('id', listingId)

  if (error) throw new Error(error.message)

  revalidatePath('/')
  revalidatePath('/dashboard')
  revalidatePath(`/listing/${listingId}`)
}

export async function deleteListing(listingId: string, accessToken: string): Promise<void> {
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

  const { data, error } = await supabase
    .from('listings')
    .delete()
    .eq('id', listingId)
    .select('images')

  if (error) throw new Error(error.message)
  if (!data.length) throw new Error('Listing not found or could not be deleted.')

  await deleteListingPhotos(supabase, data[0].images)

  revalidatePath('/dashboard')
}

export async function renewListing(listingId: string, accessToken: string): Promise<void> {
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

  // Extend expiry by 30 days from now
  const newExpiry = new Date()
  newExpiry.setDate(newExpiry.getDate() + 30)

  const { error } = await supabase
    .from('listings')
    .update({ expires_at: newExpiry.toISOString() })
    .eq('id', listingId)

  if (error) throw new Error(error.message)

  revalidatePath('/dashboard')
}
