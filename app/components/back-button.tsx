'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'

export default function BackButton({
  fallbackHref = '/',
  className,
  children,
}: {
  fallbackHref?: string
  className?: string
  children: ReactNode
}) {
  const router = useRouter()

  function handleClick() {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push(fallbackHref)
    }
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  )
}
