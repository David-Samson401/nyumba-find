'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

const TIER_DAYS: Record<string, number> = { basic: 7, premium: 14, ultra: 30 }

function getServerSupabase(accessToken: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    }
  )
}

export async function activateFreeBoost(
  listingId: string,
  tier: string,
  userId: string,
  accessToken: string
): Promise<{ success: true } | { error: string }> {
  const days = TIER_DAYS[tier]
  if (!days) return { error: 'Invalid boost tier.' }

  const supabase = getServerSupabase(accessToken)

  const { data: listing } = await supabase
    .from('listings')
    .select('id, landlord_id')
    .eq('id', listingId)
    .single()

  if (!listing || listing.landlord_id !== userId) {
    return { error: 'You do not own this listing.' }
  }

  const { data: existing } = await supabase
    .from('boosts')
    .select('id')
    .eq('listing_id', listingId)
    .eq('status', 'active')
    .limit(1)

  if (existing && existing.length > 0) {
    return { error: 'This listing already has an active boost.' }
  }

  await supabase.from('boosts').insert({
    listing_id: listingId,
    user_id: userId,
    tier,
    starts_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + days * 86_400_000).toISOString(),
  })

  await supabase.from('listings').update({ is_featured: true }).eq('id', listingId)

  try {
    await supabase.rpc('create_notification', {
      p_user_id: userId,
      p_type: 'boost',
      p_title: 'Boost activated',
      p_description: `Your listing has been boosted for ${days} days!`,
      p_link: `/listing/${listingId}`,
    })
  } catch (e) {
    console.error('[activateFreeBoost] notification:', e instanceof Error ? e.message : e)
  }

  revalidatePath('/premium')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function getUserListings(userId: string, accessToken: string) {
  const supabase = getServerSupabase(accessToken)
  const { data, error } = await supabase
    .from('listings')
    .select('id, title')
    .eq('landlord_id', userId)
    .order('created_at', { ascending: false })

  if (error || !data) return []
  return data
}

export async function getActiveBoosts(userId: string, accessToken: string) {
  const supabase = getServerSupabase(accessToken)
  const { data } = await supabase
    .from('boosts')
    .select('id, listing_id, tier, starts_at, expires_at, listings!inner(title)')
    .eq('user_id', userId)
    .eq('status', 'active')
    .gte('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })

  return data ?? []
}
