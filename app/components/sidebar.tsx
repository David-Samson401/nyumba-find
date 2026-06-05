'use client'

import { useState, useCallback, useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '@/app/lib/supabase/client'
import { useSavedListings } from '@/app/hooks/useSavedListings'

type SavedListing = {
  id: string
  title: string
  price: number
  location: string
}

export default function Sidebar() {
  const [open, setOpen] = useState(false)
  const { savedIds, removeSaved } = useSavedListings()
  const [savedListings, setSavedListings] = useState<SavedListing[]>([])
  const [loadingSaved, setLoadingSaved] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === '/'

  const fetchSavedListings = useCallback(async () => {
    if (savedIds.length === 0) {
      setSavedListings([])
      return
    }
    setLoadingSaved(true)
    const { data } = await supabase
      .from('listings')
      .select('id, title, price, location')
      .in('id', savedIds)
    setSavedListings((data ?? []) as SavedListing[])
    setLoadingSaved(false)
  }, [savedIds])

  const handleOpen = useCallback(() => {
    setOpen(true)
    document.body.style.overflow = 'hidden'
  }, [])

  // Re-fetch when sidebar opens or savedIds change
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchSavedListings()
    }
  }, [open, fetchSavedListings])

  const close = useCallback(() => {
    setOpen(false)
    document.body.style.overflow = ''
  }, [])

  const sidebar = (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={close}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <div
        className={`fixed inset-y-0 left-0 z-40 flex w-80 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
          <Link href="/" onClick={close} className="flex items-baseline gap-0.5">
            <span className="text-lg font-bold text-blue-600">Nyumba</span>
            <span className="text-lg font-bold text-gray-900">Find</span>
          </Link>
          <button
            onClick={close}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 active:scale-90"
            aria-label="Close menu"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M5.22 5.22a.75.75 0 0 1 1.06 0L10 8.94l3.72-3.72a.75.75 0 1 1 1.06 1.06L11.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06L10 11.06l-3.72 3.72a.75.75 0 0 1-1.06-1.06L8.94 10 5.22 6.28a.75.75 0 0 1 0-1.06Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="shrink-0 border-b border-gray-100 px-5 py-3">
          <ul className="space-y-0.5">
            {isHome ? (
              <>
                <li>
                  <span className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-700">
                    <svg className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z" clipRule="evenodd" />
                    </svg>
                    Home
                  </span>
                </li>
                <li>
                  <Link
                    href="/add-listing"
                    onClick={close}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100"
                  >
                    <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                    </svg>
                    Add Listing
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    href="/"
                    onClick={close}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100"
                  >
                    <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
                    </svg>
                    Back to listings
                  </Link>
                </li>
                {pathname.startsWith('/listing/') && (
                  <li>
                    <Link
                      href="/add-listing"
                      onClick={close}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100"
                    >
                      <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                      </svg>
                      Add Listing
                    </Link>
                  </li>
                )}
              </>
            )}
          </ul>
        </nav>

        {/* Saved listings */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
            <svg className="h-4 w-4 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.162-.682 11.045 11.045 0 0 1-2.582-1.9C4.045 12.733 2 10.352 2 7.5a4.5 4.5 0 0 1 8-2.828A4.5 4.5 0 0 1 18 7.5c0 2.852-2.044 5.233-3.885 6.82a11.049 11.049 0 0 1-2.582 1.9 20.763 20.763 0 0 1-1.162.682l-.019.01-.005.003h-.002L10 17l-.347-.085Z" />
            </svg>
            Saved Listings
            {savedIds.length > 0 && (
              <span className="ml-auto rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                {savedIds.length}
              </span>
            )}
          </h2>

          {savedIds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center">
              <svg className="mx-auto h-6 w-6 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.162-.682 11.045 11.045 0 0 1-2.582-1.9C4.045 12.733 2 10.352 2 7.5a4.5 4.5 0 0 1 8-2.828A4.5 4.5 0 0 1 18 7.5c0 2.852-2.044 5.233-3.885 6.82a11.049 11.049 0 0 1-2.582 1.9 20.763 20.763 0 0 1-1.162.682l-.019.01-.005.003h-.002L10 17l-.347-.085Z" />
              </svg>
              <p className="mt-2 text-sm text-gray-400">
                Tap the ❤️ on any listing to save it here.
              </p>
            </div>
          ) : loadingSaved ? (
            <div className="space-y-3">
              {Array.from({ length: Math.min(savedIds.length, 3) }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg px-3 py-2.5">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-gray-200" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-0.5">
              {savedListings.map((listing) => (
                <li key={listing.id}>
                  <Link
                    href={`/listing/${listing.id}`}
                    onClick={close}
                    className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-gray-50 active:bg-gray-100"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900 group-hover:text-blue-600">
                        {listing.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        KES {listing.price.toLocaleString('en-KE')} · {listing.location}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        removeSaved(listing.id)
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-300 transition hover:bg-red-50 hover:text-red-400 active:scale-90"
                      aria-label={`Remove ${listing.title} from saved`}
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                      </svg>
                    </button>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  return (
    <>
      {/* Hamburger button — rendered inline in the navbar */}
      <button
        onClick={handleOpen}
        className="group flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        aria-label="Open menu"
      >
        <svg
          className="h-5 w-5 transition-transform group-active:scale-90"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 10.5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Portal: renders overlay + panel at document.body level, avoiding header stacking context */}
      {mounted && createPortal(sidebar, document.body)}
    </>
  )
}

export { useSavedListings }
