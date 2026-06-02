'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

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

function SelectChevron({ active }: { active: boolean }) {
  return (
    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center gap-0.5 pr-2 text-gray-400">
      {active && (
        <svg className="h-3.5 w-3.5 text-blue-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
            clipRule="evenodd"
          />
        </svg>
      )}
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
          clipRule="evenodd"
        />
      </svg>
    </span>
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

  function selectClass(active: boolean) {
    const base =
      'rounded-lg border py-1.5 pl-2.5 text-xs sm:py-2 sm:pl-3 sm:text-sm shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-wait disabled:opacity-60 appearance-none w-full'
    return active
      ? `${base} border-blue-500 bg-blue-50/30 text-blue-700 ring-1 ring-blue-500/20 pr-12 sm:pr-14`
      : `${base} border-gray-300 bg-white text-gray-700 pr-7 sm:pr-8 hover:border-blue-300 hover:shadow-md hover:shadow-blue-400/10`
  }

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
      <div className="relative">
        <select
          value={price}
          onChange={(e) => updateParam('price', e.target.value)}
          disabled={isPending}
          aria-label="Filter by price range"
          className={selectClass(!!price)}
        >
          {PRICE_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <SelectChevron active={!!price} />
      </div>

      <div className="relative">
        <select
          value={beds}
          onChange={(e) => updateParam('beds', e.target.value)}
          disabled={isPending}
          aria-label="Filter by property type"
          className={selectClass(!!beds)}
        >
          {BEDS_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <SelectChevron active={!!beds} />
      </div>

      <div className="relative">
        <select
          value={water}
          onChange={(e) => updateParam('water', e.target.value)}
          disabled={isPending}
          aria-label="Filter by water availability"
          className={selectClass(!!water)}
        >
          {WATER_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <SelectChevron active={!!water} />
      </div>

      <div className="relative">
        <select
          value={sort}
          onChange={(e) => updateParam('sort', e.target.value)}
          disabled={isPending}
          aria-label="Sort listings"
          className={selectClass(!!sort)}
        >
          {SORT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <SelectChevron active={!!sort} />
      </div>

      {isPending && (
        <svg className="h-4 w-4 animate-spin text-blue-500" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
    </div>
  )
}
