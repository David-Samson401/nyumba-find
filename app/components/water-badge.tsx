'use client'

import { useState, useEffect, useRef } from 'react'
import { WATER_INFO, type WaterAvailability } from '@/app/lib/water'

export function WaterBadge({ availability }: { availability: string }) {
  const badge = WATER_INFO[availability as WaterAvailability] || WATER_INFO.none
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  // Close on click outside
  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  // Close on scroll
  useEffect(() => {
    if (!open) return
    function handleScroll() { setOpen(false) }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [open])

  return (
    <span ref={ref} className="group/badge relative inline-flex">
      <span
        role="button"
        tabIndex={0}
        aria-expanded={open}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium shadow-sm ${badge.className}`}
        onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); setOpen(!open) } }}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
        {badge.label}
      </span>
      <span
        role="tooltip"
        className={`pointer-events-none absolute left-0 top-full z-10 mt-1 w-56 rounded-lg bg-gray-900 px-3 py-2 text-xs leading-relaxed text-white shadow-lg transition-opacity ${
          open ? 'opacity-100' : 'opacity-0 group-hover/badge:opacity-100'
        }`}
      >
        {badge.description}
      </span>
    </span>
  )
}
