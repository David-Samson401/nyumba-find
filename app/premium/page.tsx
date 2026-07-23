'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/app/components/auth-provider'
import { supabase } from '@/app/lib/supabase/client'
import { activateFreeBoost, getUserListings, getActiveBoosts } from './actions'
import RippleButton from '@/app/components/ripple-button'

const PRICING_TIERS = [
  {
    name: 'Basic Boost',
    tier: 'basic',
    price: 500,
    description: '7-day boost',
    features: ['2× more views', 'Appears in "Featured" section', 'Basic listing analytics'],
    badge: null,
    popular: false,
  },
  {
    name: 'Premium Boost',
    tier: 'premium',
    price: 1000,
    description: '14-day boost',
    features: ['5× more views', 'Featured placement + priority ranking', 'Priority in search results', 'Dedicated support'],
    badge: 'MOST POPULAR',
    popular: true,
  },
  {
    name: 'Ultra Boost',
    tier: 'ultra',
    price: 2500,
    description: '30-day boost',
    features: ['10× more views', 'Homepage banner spot', 'Social media promotion', 'Priority in search results', 'Weekly performance report'],
    badge: 'BEST VALUE',
    popular: false,
  },
]

const STEPS = [
  {
    title: 'Select a listing',
    description: 'Choose any listing from your dashboard to promote.',
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M11.664 1.252a.98.98 0 0 0-1.328 0l-8 7.2a.98.98 0 0 0 .592 1.712h.404l.916 7.292a1 1 0 0 0 .992.877h4.26a1 1 0 0 0 .5-.134v-5.2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5.2a1 1 0 0 0 .5.134h4.26a1 1 0 0 0 .992-.877l.916-7.292h.404a.98.98 0 0 0 .592-1.712l-8-7.2Z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    title: 'Choose your package',
    description: 'Pick the boost tier that fits your needs and budget.',
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M9.5 1.5a.75.75 0 0 1 1 0l4.122 3.437a.75.75 0 0 0 .882.06l4.76-2.91a.75.75 0 0 1 1.133.828l-1.726 5.363a.75.75 0 0 0 .14.66l3.427 4.122a.75.75 0 0 1-.374 1.217l-5.363 1.726a.75.75 0 0 0-.66.14l-4.122 3.427a.75.75 0 0 1-1.217-.374l-1.726-5.363a.75.75 0 0 0-.14-.66L6.063 3.314a.75.75 0 0 1 .374-1.217l5.363-1.726a.75.75 0 0 0 .66-.14L9.5 1.5Z" />
      </svg>
    ),
  },
  {
    title: 'Get more visibility',
    description: 'Your listing reaches more tenants and you get more enquiries.',
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M12.577 4.878a.75.75 0 0 1 .28-.53 11.951 11.951 0 0 1 4.795-2.298.75.75 0 0 1 .897.897 11.951 11.951 0 0 1-2.298 4.795.75.75 0 0 1-.53.28c-.938.235-1.63-.456-1.425-1.394a6.011 6.011 0 0 0-1.719-1.719c-.938-.205-1.629-.487-1.394-1.425Z" clipRule="evenodd" />
        <path fillRule="evenodd" d="M8.91 5.91a.75.75 0 0 1 .75.75v7.5a.75.75 0 0 1-1.5 0v-7.5a.75.75 0 0 1 .75-.75ZM4.91 8.91a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
      </svg>
    ),
  },
]

const TIER_LABELS: Record<string, string> = {
  basic: 'Basic Boost',
  premium: 'Premium Boost',
  ultra: 'Ultra Boost',
}

export default function PremiumPage() {
  const { user, isLoading: authLoading } = useAuth()
  const [selectedTier, setSelectedTier] = useState<string>('premium')
  const [selectedListingId, setSelectedListingId] = useState<string>('')
  const [listings, setListings] = useState<{ id: string; title: string }[]>([])
  const [activeBoosts, setActiveBoosts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [pageLoading, setPageLoading] = useState(true)

  // Fetch listings + boosts on mount
  useEffect(() => {
    if (authLoading) return
    if (!user) { setPageLoading(false); return }

    let cancelled = false
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || cancelled) { setPageLoading(false); return }

      const [userListings, boosts] = await Promise.all([
        getUserListings(user.id, session.access_token),
        getActiveBoosts(user.id, session.access_token),
      ])

      if (!cancelled) {
        setListings(userListings)
        setActiveBoosts(boosts)
        if (userListings.length > 0) {
          setSelectedListingId(userListings[0].id)
        }
        setPageLoading(false)
      }
    })()

    return () => { cancelled = true }
  }, [user?.id, authLoading])

  async function handleActivate(tier: string) {
    if (!selectedListingId) {
      setFeedback({ type: 'error', message: 'Please select a listing to boost.' })
      return
    }

    setLoading(true)
    setFeedback(null)

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      setFeedback({ type: 'error', message: 'Please sign in to activate a boost.' })
      setLoading(false)
      return
    }

    const result = await activateFreeBoost(
      selectedListingId,
      tier,
      user!.id,
      session.access_token
    )

    if ('error' in result) {
      setFeedback({ type: 'error', message: result.error })
    } else {
      setFeedback({ type: 'success', message: `Boost activated! Your listing is now featured.` })
      // Refresh boosts
      const updated = await getActiveBoosts(user!.id, session.access_token)
      setActiveBoosts(updated)
    }

    setLoading(false)
  }

  if (authLoading || pageLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    )
  }

  const boostedListingIds = new Set(activeBoosts.map((b: any) => b.listing_id))
  const unboostedListings = listings.filter((l) => !boostedListingIds.has(l.id))

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Boost Your Listings</h1>
          <p className="mt-1 text-sm text-gray-500">Get more views by promoting your properties</p>
        </div>
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 transition hover:text-gray-700"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
          </svg>
          Back to dashboard
        </Link>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          role="alert"
          className={`mt-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <span className="mt-0.5 shrink-0 text-base">
            {feedback.type === 'success' ? '✅' : '⚠️'}
          </span>
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Listing selector */}
      {listings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-gray-900">No listings yet</p>
          <p className="mt-1 text-sm text-gray-500">Post a property first, then come back to boost it.</p>
          <Link
            href="/add-listing"
            className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Post a listing
          </Link>
        </div>
      ) : (
        <>
          {/* Listing selector */}
          <div className="mt-8">
            <label htmlFor="listing-select" className="block text-sm font-medium text-gray-700 mb-2">
              Select listing to boost
            </label>
            {unboostedListings.length === 0 ? (
              <p className="text-sm text-amber-600 bg-amber-50 rounded-lg px-3 py-2">All your listings are already boosted.</p>
            ) : (
              <select
                id="listing-select"
                value={selectedListingId}
                onChange={(e) => setSelectedListingId(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.id} disabled={boostedListingIds.has(l.id)}>
                    {l.title} {boostedListingIds.has(l.id) ? '(already boosted)' : ''}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Pricing tiers */}
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {PRICING_TIERS.map((tier) => {
              const isSelected = selectedTier === tier.tier
              return (
                <div
                  key={tier.tier}
                  onClick={() => setSelectedTier(tier.tier)}
                  className={`relative flex cursor-pointer flex-col rounded-2xl bg-white p-6 transition-all duration-300 ease-out ${
                    isSelected
                      ? 'ring-2 ring-blue-600 bg-blue-50/30 shadow-lg shadow-blue-200/40 -translate-y-1'
                      : 'ring-1 ring-gray-200 shadow-sm hover:ring-2 hover:ring-blue-400 hover:shadow-lg hover:shadow-blue-400/20 hover:-translate-y-1'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute right-4 top-4">
                      <svg className="h-5 w-5 text-blue-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {tier.badge && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                      {tier.badge}
                    </span>
                  )}
                  <h3 className="text-lg font-semibold text-gray-900">{tier.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{tier.description}</p>
                  <p className="mt-4">
                    <span className="text-3xl font-bold text-gray-900">KSh {tier.price.toLocaleString('en-KE')}</span>
                    <span className="text-sm font-normal text-gray-500"> / boost</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-3">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                        <svg className="mt-0.5 h-4 w-4 shrink-0 text-green-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <RippleButton
                    onClick={(e) => {
                      e.stopPropagation()
                      handleActivate(tier.tier)
                    }}
                    variant={isSelected ? 'primary' : 'secondary'}
                    className="mt-6 w-full rounded-xl py-2.5 text-sm"
                    disabled={loading || unboostedListings.length === 0}
                  >
                    {loading ? 'Activating...' : `Get ${tier.name}`}
                  </RippleButton>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* How it works */}
      <div className="mt-16">
        <h2 className="text-center text-xl font-bold text-gray-900">How boosting works</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={i} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                {step.icon}
              </div>
              <h3 className="mt-3 text-sm font-semibold text-gray-900">{step.title}</h3>
              <p className="mt-1 text-sm text-gray-500">{step.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active boosts */}
      <div className="mt-16">
        <h2 className="text-xl font-bold text-gray-900">Your active boosts</h2>
        {activeBoosts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-gray-900">No active boosts</p>
            <p className="mt-1 text-sm text-gray-500">Select a listing and package above to get started.</p>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3 font-medium text-gray-500">Listing</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Package</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Start Date</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Expires In</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {activeBoosts.map((b: any) => {
                  const daysLeft = Math.max(0, Math.ceil((new Date(b.expires_at).getTime() - Date.now()) / 86_400_000))
                  return (
                    <tr key={b.id} className="border-b border-gray-100 last:border-none">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        <Link href={`/listing/${b.listing_id}`} className="hover:text-blue-600 transition">
                          {b.listings?.title || b.listing_id}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{TIER_LABELS[b.tier] || b.tier}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(b.starts_at).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{daysLeft} day{daysLeft !== 1 ? 's' : ''} left</td>
                      <td className="px-6 py-4">
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">Active</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
