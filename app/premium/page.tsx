'use client'

import { useState } from 'react'
import Link from 'next/link'
import RippleButton from '@/app/components/ripple-button'

const PRICING_TIERS = [
  {
    name: 'Basic Boost',
    price: 500,
    description: '7-day boost',
    features: ['2× more views', 'Appears in "Featured" section', 'Basic listing analytics'],
    badge: null,
    popular: false,
  },
  {
    name: 'Premium Boost',
    price: 1000,
    description: '14-day boost',
    features: ['5× more views', 'Featured placement + priority ranking', 'SMS alerts for enquiries', 'Dedicated support'],
    badge: 'MOST POPULAR',
    popular: true,
  },
  {
    name: 'Ultra Boost',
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

const MOCK_BOOSTS = [
  { listing: '2BR in Kilimani', package: 'Premium Boost', startDate: 'Jun 1, 2026', daysLeft: 12, status: 'Active' as const },
]

function handlePurchase(tier: string) {
  if (typeof window !== 'undefined') {
    alert(`Payment integration coming soon — M-Pesa, Card, Bank Transfer.\n\nYou selected: ${tier}`)
  }
}

export default function PremiumPage() {
  const [selectedTier, setSelectedTier] = useState<string>('Premium Boost')
  const [boosts] = useState(MOCK_BOOSTS)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <svg className="h-6 w-6 text-blue-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M9.5 1.5a.75.75 0 0 1 1 0l4.122 3.437a.75.75 0 0 0 .882.06l4.76-2.91a.75.75 0 0 1 1.133.828l-1.726 5.363a.75.75 0 0 0 .14.66l3.427 4.122a.75.75 0 0 1-.374 1.217l-5.363 1.726a.75.75 0 0 0-.66.14l-4.122 3.427a.75.75 0 0 1-1.217-.374l-1.726-5.363a.75.75 0 0 0-.14-.66L6.063 3.314a.75.75 0 0 1 .374-1.217l5.363-1.726a.75.75 0 0 0 .66-.14L9.5 1.5Z" />
            </svg>
            Premium Services
          </h1>
          <p className="mt-1 text-sm text-gray-500">Boost your listings and reach more potential tenants</p>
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

      {/* Pricing tiers */}
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {PRICING_TIERS.map((tier) => {
          const isSelected = selectedTier === tier.name
          return (
          <div
            key={tier.name}
            onClick={() => setSelectedTier(tier.name)}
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
                handlePurchase(tier.name)
              }}
              variant={isSelected ? 'primary' : 'secondary'}
              className="mt-6 w-full rounded-xl py-2.5 text-sm"
            >
              Get {tier.name}
            </RippleButton>
          </div>
          )
        })}
      </div>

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
        {boosts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center">
            <svg className="mx-auto h-10 w-10 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M9.5 1.5a.75.75 0 0 1 1 0l4.122 3.437a.75.75 0 0 0 .882.06l4.76-2.91a.75.75 0 0 1 1.133.828l-1.726 5.363a.75.75 0 0 0 .14.66l3.427 4.122a.75.75 0 0 1-.374 1.217l-5.363 1.726a.75.75 0 0 0-.66.14l-4.122 3.427a.75.75 0 0 1-1.217-.374l-1.726-5.363a.75.75 0 0 0-.14-.66L6.063 3.314a.75.75 0 0 1 .374-1.217l5.363-1.726a.75.75 0 0 0 .66-.14L9.5 1.5Z" />
            </svg>
            <p className="mt-3 text-sm font-medium text-gray-900">No active boosts</p>
            <p className="mt-1 text-sm text-gray-500">Select a package above to get started.</p>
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
                {boosts.map((b) => (
                  <tr key={b.listing} className="border-b border-gray-100 last:border-none">
                    <td className="px-6 py-4 font-medium text-gray-900">{b.listing}</td>
                    <td className="px-6 py-4 text-gray-600">{b.package}</td>
                    <td className="px-6 py-4 text-gray-600">{b.startDate}</td>
                    <td className="px-6 py-4 text-gray-600">{b.daysLeft} days left</td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">Active</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
