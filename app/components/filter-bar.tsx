'use client'

import { useRouter } from 'next/navigation'
import { useTransition, useState, useRef, useEffect } from 'react'

const PRICE_OPTIONS = [
  { value: '', label: 'Any price' },
  { value: 'under_15k', label: 'Under KES 15k' },
  { value: '15k_30k', label: 'KES 15k – 30k' },
  { value: '30k_50k', label: 'KES 30k – 50k' },
  { value: '50k_plus', label: 'KES 50k+' },
]

const BEDS_OPTIONS = [
  { value: '', label: 'Any type' },
  { value: '0', label: 'Bedsitter' },
  { value: '1', label: '1 Bedroom' },
  { value: '2', label: '2 Bedrooms' },
  { value: '3+', label: '3+ Bedrooms' },
]

const WATER_OPTIONS = [
  { value: '', label: 'Any water' },
  { value: 'constant', label: 'Constant' },
  { value: 'intermittent', label: 'Intermittent' },
  { value: 'none', label: 'None' },
]

const SORT_OPTIONS = [
  { value: '', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
]

type FilterBarProps = {
  price: string
  beds: string
  water: string
  sort: string
  search: string
}

function FilterDropdown({
  label,
  value,
  options,
  active,
  paramKey,
  search,
  price,
  beds,
  water,
  sort,
  onUpdate,
  isPending,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  active: boolean
  paramKey: string
  search: string
  price: string
  beds: string
  water: string
  sort: string
  onUpdate: (key: string, val: string) => void
  isPending: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const selectedLabel = options.find((o) => o.value === value)?.label ?? label

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        disabled={isPending}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex items-center gap-1.5 rounded-lg border py-1.5 pl-2.5 pr-7 text-xs sm:py-2 sm:pl-3 sm:text-sm shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-wait disabled:opacity-60 whitespace-nowrap ${
          active
            ? 'border-blue-500 bg-blue-50/30 text-blue-700 ring-1 ring-blue-500/20'
            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:shadow-md'
        }`}
      >
        {selectedLabel}
        <svg
          className={`ml-auto h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-50 mt-1 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onUpdate(paramKey, opt.value)
                  setOpen(false)
                }}
                className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-sm transition ${
                  isSelected
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {isSelected && (
                  <svg className="h-4 w-4 shrink-0 text-blue-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
                {opt.label}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default function FilterBar({ price, beds, water, sort, search }: FilterBarProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (key === 'price' && value) params.set('price', value)
    else if (key !== 'price' && price) params.set('price', price)
    if (key === 'beds' && value) params.set('beds', value)
    else if (key !== 'beds' && beds) params.set('beds', beds)
    if (key === 'water' && value) params.set('water', value)
    else if (key !== 'water' && water) params.set('water', water)
    if (key === 'sort' && value) params.set('sort', value)
    else if (key !== 'sort' && sort) params.set('sort', sort)
    const qs = params.toString()
    startTransition(() => {
      router.push(qs ? `/?${qs}` : '/')
    })
  }

  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      <FilterDropdown
        label="Any price"
        value={price}
        options={PRICE_OPTIONS}
        active={!!price}
        paramKey="price"
        search={search}
        price={price}
        beds={beds}
        water={water}
        sort={sort}
        onUpdate={updateParam}
        isPending={isPending}
      />
      <FilterDropdown
        label="Any type"
        value={beds}
        options={BEDS_OPTIONS}
        active={!!beds}
        paramKey="beds"
        search={search}
        price={price}
        beds={beds}
        water={water}
        sort={sort}
        onUpdate={updateParam}
        isPending={isPending}
      />
      <FilterDropdown
        label="Any water"
        value={water}
        options={WATER_OPTIONS}
        active={!!water}
        paramKey="water"
        search={search}
        price={price}
        beds={beds}
        water={water}
        sort={sort}
        onUpdate={updateParam}
        isPending={isPending}
      />
      <FilterDropdown
        label="Newest"
        value={sort}
        options={SORT_OPTIONS}
        active={!!sort}
        paramKey="sort"
        search={search}
        price={price}
        beds={beds}
        water={water}
        sort={sort}
        onUpdate={updateParam}
        isPending={isPending}
      />

      {isPending && (
        <svg className="h-4 w-4 animate-spin text-blue-500" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
    </div>
  )
}
