import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder')
const TIER_DAYS: Record<string, number> = {
  basic: 7,
  premium: 14,
  ultra: 30,
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder'
    )
  } catch (err) {
    console.error('[Stripe webhook] Signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object
  const { listing_id, tier, user_id } = session.metadata || {}

  if (!listing_id || !tier || !user_id) {
    console.error('[Stripe webhook] Missing metadata:', session.metadata)
    return NextResponse.json({ error: 'Missing metadata' }, { status: 400 })
  }

  const days = TIER_DAYS[tier]
  if (!days) {
    console.error('[Stripe webhook] Invalid tier:', tier)
    return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
  }

  const now = new Date()
  const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    }
  )

  try {
    await supabase.from('boosts').insert({
      listing_id,
      user_id,
      tier,
      stripe_session_id: session.id,
      amount_kes: (session.amount_total || 0) / 100,
      status: 'active',
      starts_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    })

    await supabase.from('listings').update({ is_featured: true }).eq('id', listing_id)

    await supabase.rpc('create_notification', {
      p_user_id: user_id,
      p_type: 'boost',
      p_title: 'Boost activated',
      p_description: `Your listing has been boosted for ${days} days`,
      p_link: `/listing/${listing_id}`,
    })

    console.log('[Stripe webhook] Boost activated for listing:', listing_id)
  } catch (err) {
    console.error('[Stripe webhook] Database error:', err)
    return NextResponse.json({ error: 'Database error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
