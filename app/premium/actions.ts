'use server'

import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder')

const TIER_PRICES: Record<string, { amount: number; days: number }> = {
  basic: { amount: 500, days: 7 },
  premium: { amount: 1000, days: 14 },
  ultra: { amount: 2500, days: 30 },
}

export async function createBoostCheckout(
  listingId: string,
  tier: string,
  userId: string,
  accessToken: string
): Promise<{ url: string } | { error: string }> {
  const tierData = TIER_PRICES[tier]
  if (!tierData) return { error: 'Invalid boost tier.' }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    }
  )

  const { data: listing, error: listingError } = await supabase
    .from('listings')
    .select('id, title, landlord_id')
    .eq('id', listingId)
    .single()

  if (listingError || !listing) return { error: 'Listing not found.' }
  if (listing.landlord_id !== userId) return { error: 'You do not own this listing.' }

  const tierLabel = tier.charAt(0).toUpperCase() + tier.slice(1)
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'kes',
          product_data: {
            name: `NyumbaFind ${tierLabel} Boost`,
            description: `Boost for "${listing.title}" — ${tierData.days} days`,
          },
          unit_amount: tierData.amount * 100,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${baseUrl}/premium?success=true`,
      cancel_url: `${baseUrl}/premium?canceled=true`,
      metadata: {
        listing_id: listingId,
        tier,
        user_id: userId,
      },
    })

    return { url: session.url! }
  } catch (err) {
    console.error('[createBoostCheckout] Stripe error:', err)
    return { error: 'Payment setup failed. Please try again.' }
  }
}

export async function getUserListings(userId: string, accessToken: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    }
  )

  const { data, error } = await supabase
    .from('listings')
    .select('id, title')
    .eq('landlord_id', userId)
    .order('created_at', { ascending: false })

  if (error || !data) return []
  return data
}

export async function getActiveBoosts(userId: string, accessToken: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    }
  )

  const { data, error } = await supabase
    .from('boosts')
    .select('id, listing_id, tier, amount_kes, status, starts_at, expires_at, created_at, listings(title)')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  if (error || !data) return []
  return data
}
