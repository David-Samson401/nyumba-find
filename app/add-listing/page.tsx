'use client'

import { useAuth } from '@/app/components/auth-provider'
import { useRouter } from 'next/navigation'
import ListingForm from './listing-form'
import Header from '@/app/components/header'
import { PageGlow } from '@/components/ui/page-glow'

export default function AddListingPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  return (
    <div className="relative min-h-screen bg-[#f8f9fb]">
      <PageGlow />
      <Header variant="back" />

      {isLoading ? (
        <div className="flex min-h-[60vh] items-center justify-center">
          <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
      ) : !user ? (
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Add a Listing</h1>
            <p className="mt-1 text-sm text-gray-500">Post your property on NyumbaFind</p>
          </div>
          <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-gray-200">
            <svg className="mx-auto mb-3 h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
            </svg>
            <h3 className="mb-1 text-lg font-semibold text-gray-900">Please sign in</h3>
            <p className="mb-4 text-gray-500">Sign in to post your property and reach potential tenants</p>
            <button
              onClick={() => router.push('/login?redirect=/add-listing')}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
            >
              Sign In
            </button>
          </div>
        </div>
      ) : (
        <ListingForm />
      )}
    </div>
  )
}
