'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { deleteListingPhotos } from '@/app/lib/delete-listing-photos'

function adminClient(accessToken: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    }
  )
}

async function requireAdmin(accessToken: string) {
  const supabase = adminClient(accessToken)
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Authentication required.')

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  if (!profile?.is_admin) throw new Error('Admin access required.')
  return { supabase, user }
}

export async function reportListing(
  listingId: string,
  reason: string,
  accessToken: string
): Promise<{ success: boolean; message: string }> {
  if (!listingId || !reason?.trim()) {
    return { success: false, message: 'Listing ID and reason are required.' }
  }

  const supabase = adminClient(accessToken)
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, message: 'Please sign in to report a listing.' }

  const { error } = await supabase
    .from('reported_listings')
    .insert({ listing_id: listingId, reporter_id: user.id, reason: reason.trim() })

  if (error) return { success: false, message: `Could not submit report: ${error.message}` }
  return { success: true, message: 'Report submitted. Thank you.' }
}

export async function adminDeleteListing(
  listingId: string,
  accessToken: string
): Promise<{ success: boolean; message: string }> {
  try {
    const { supabase } = await requireAdmin(accessToken)
    // Row-level security skips rows silently, so check that one was really deleted.
    const { data, error } = await supabase.from('listings').delete().eq('id', listingId).select('images')
    if (error) return { success: false, message: error.message }
    if (!data?.length) return { success: false, message: 'Listing not found or could not be deleted.' }
    await deleteListingPhotos(supabase, data[0].images)
    revalidatePath('/admin')
    revalidatePath('/admin/listings')
    revalidatePath('/')
    return { success: true, message: 'Listing deleted.' }
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : 'Failed.' }
  }
}

export async function adminUpdateListingStatus(
  listingId: string,
  status: string,
  accessToken: string
): Promise<{ success: boolean; message: string }> {
  if (!['available', 'occupied', 'pending'].includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }
  try {
    const { supabase } = await requireAdmin(accessToken)
    // Row-level security skips rows silently, so check that one was really updated.
    const { data, error } = await supabase.from('listings').update({ status }).eq('id', listingId).select('id')
    if (error) return { success: false, message: error.message }
    if (!data?.length) return { success: false, message: 'Listing not found or could not be updated.' }
    revalidatePath('/admin/listings')
    revalidatePath('/')
    return { success: true, message: 'Status updated.' }
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : 'Failed.' }
  }
}

export async function resolveReport(
  reportId: string,
  status: 'reviewed' | 'resolved',
  accessToken: string
): Promise<{ success: boolean; message: string }> {
  try {
    const { supabase } = await requireAdmin(accessToken)
    const { error } = await supabase.from('reported_listings').update({ status }).eq('id', reportId)
    if (error) return { success: false, message: error.message }
    revalidatePath('/admin/reports')
    return { success: true, message: 'Report updated.' }
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : 'Failed.' }
  }
}

export async function deleteReport(
  reportId: string,
  accessToken: string
): Promise<{ success: boolean; message: string }> {
  try {
    const { supabase } = await requireAdmin(accessToken)
    const { error } = await supabase.from('reported_listings').delete().eq('id', reportId)
    if (error) return { success: false, message: error.message }
    revalidatePath('/admin/reports')
    return { success: true, message: 'Report removed.' }
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : 'Failed.' }
  }
}
