'use client'

import { useActionState, useTransition, useEffect, useRef } from 'react'
import { supabase } from '@/app/lib/supabase/client'
import { updateListing, type ListingFormState } from '@/app/add-listing/actions'

type Listing = {
  id: string
  title: string
  price: number
  location: string
  water_availability: string
  bedrooms: number
  distance_to_cbd_km: number | null
  images: string[]
  status: string
}

function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}

export default function EditListingForm({ listing }: { listing: Listing }) {
  const [state, formAction, pending] = useActionState(updateListing, null)
  const [, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state && !state.success && state.message !== 'DUPLICATE_DETECTED') {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [state])

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.append('_listingId', listing.id)
    formData.append('images', JSON.stringify(listing.images))

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.access_token) {
        formData.append('_accessToken', session.access_token)
      }
      startTransition(() => formAction(formData))
    })
  }

  return (
    <div className="flex items-center justify-center">
      <div className="w-full max-w-lg">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Edit Listing
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your property details on{' '}
            <span className="font-semibold text-blue-600">NyumbaFind</span>
          </p>
        </div>

        {state && !state.success && state.message !== 'DUPLICATE_DETECTED' && (
          <div
            ref={errorRef}
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            <span className="mt-0.5 shrink-0 text-base">⚠️</span>
            <span>{state.message}</span>
          </div>
        )}

        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 p-8">
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1.5">
                Title
              </label>
              <input
                type="text" id="title" name="title" required
                defaultValue={listing.title}
                placeholder="e.g. Spacious 2-bedroom in Kilimani"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Price */}
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1.5">
                Price <span className="font-normal text-gray-400">(KES / month)</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-gray-400">KES</span>
                <input
                  type="number" id="price" name="price" required min={0}
                  defaultValue={listing.price}
                  placeholder="25000"
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-12 pr-4 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1.5">
                Location
              </label>
              <input
                type="text" id="location" name="location" required
                defaultValue={listing.location}
                placeholder="e.g. Westlands, Nairobi"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Water availability */}
            <div>
              <label htmlFor="water_availability" className="block text-sm font-medium text-gray-700 mb-1.5">
                Water Availability
              </label>
              <select
                id="water_availability" name="water_availability" required
                defaultValue={listing.water_availability}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="constant">Constant — water available 24/7</option>
                <option value="intermittent">Intermittent — available some hours</option>
                <option value="none">None — no piped water</option>
              </select>
            </div>

            {/* Bedrooms */}
            <div>
              <label htmlFor="bedrooms" className="block text-sm font-medium text-gray-700 mb-1.5">
                Bedrooms
              </label>
              <input
                type="number" id="bedrooms" name="bedrooms" required min={0}
                defaultValue={listing.bedrooms}
                placeholder="e.g. 2"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Distance to CBD */}
            <div>
              <label htmlFor="distance_to_cbd_km" className="block text-sm font-medium text-gray-700 mb-1.5">
                Distance to CBD <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type="number" id="distance_to_cbd_km" name="distance_to_cbd_km" min={0} step={0.1}
                  defaultValue={listing.distance_to_cbd_km ?? ''}
                  placeholder="e.g. 5.2"
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-4 pr-12 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-sm text-gray-400">km</span>
              </div>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1.5">
                Availability Status
              </label>
              <select
                id="status" name="status" required
                defaultValue={listing.status || 'available'}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="available">Available — bookable by tenants</option>
                <option value="pending">Pending — application in progress</option>
                <option value="occupied">Occupied — hidden from public search</option>
              </select>
              <p className="mt-1.5 text-xs text-gray-400">
                Occupied listings are removed from the home page and map.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={pending}
              className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? (
                <span className="flex items-center justify-center gap-2">
                  <Spinner />
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
