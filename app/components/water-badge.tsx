'use client'

import { useState } from 'react'
import { WATER_INFO, type WaterAvailability } from '@/app/lib/water'

export function WaterBadge({ availability }: { availability: string }) {
  const badge = WATER_INFO[availability as WaterAvailability] || WATER_INFO.none
  const [open, setOpen] = useState(false)

  return (
    <span className="group/badge relative inline-flex">
      <span
        role="button"
        tabIndex={0}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium shadow-sm ${badge.className}`}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === 'Enter') setOpen(!open) }}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
        {badge.label}
      </span>
      <span
        className={`pointer-events-none absolute left-0 top-full z-10 mt-1 w-56 rounded-lg bg-gray-900 px-3 py-2 text-xs leading-relaxed text-white shadow-lg transition-opacity ${
          open ? 'opacity-100' : 'opacity-0 group-hover/badge:opacity-100'
        }`}
      >
        {badge.description}
      </span>
    </span>
  )
}
