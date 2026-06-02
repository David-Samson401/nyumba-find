'use client'

import { usePathname } from 'next/navigation'
import { useRef, useEffect } from 'react'

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const prevPathname = useRef(pathname)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname
      const el = wrapperRef.current
      if (el) {
        el.classList.remove('page-enter')
        // Force reflow to restart animation
        void el.offsetWidth
        el.classList.add('page-enter')
      }
    }
  }, [pathname])

  return (
    <div ref={wrapperRef} className="page-enter">
      {children}
    </div>
  )
}
