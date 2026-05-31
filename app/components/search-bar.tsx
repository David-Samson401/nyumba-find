'use client'

import { useRouter } from 'next/navigation'
import { useTransition, useState } from 'react'

export default function SearchBar({
  value,
  water,
}: {
  value: string
  water: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [localValue, setLocalValue] = useState(value)

  function navigate(searchVal: string) {
    const params = new URLSearchParams()
    if (searchVal.trim()) params.set('search', searchVal.trim())
    if (water) params.set('water', water)
    const qs = params.toString()
    startTransition(() => {
      router.push(qs ? `/?${qs}` : '/')
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    navigate(localValue)
  }

  return (
    <form onSubmit={handleSubmit} className="relative w-full sm:w-64">
      <label htmlFor="search-input" className="sr-only">
        Search listings by title or location
      </label>
      <input
        id="search-input"
        type="search"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder="Search title or location…"
        autoComplete="off"
        disabled={isPending}
        className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-4 pr-10 text-sm text-gray-700 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-wait disabled:opacity-60"
      />
      {localValue ? (
        <button
          type="button"
          onClick={() => {
            setLocalValue('')
            navigate('')
          }}
          className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      ) : (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      )}
      {isPending && (
        <span className="absolute -right-6 inset-y-0 flex items-center">
          <svg className="h-4 w-4 animate-spin text-blue-500" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        </span>
      )}
    </form>
  )
}
