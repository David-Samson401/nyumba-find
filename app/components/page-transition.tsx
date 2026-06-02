'use client'

import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef, useCallback } from 'react'

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [state, setState] = useState<{
    prevPathname: string
    prevChildren: React.ReactNode
    transitioning: boolean
  }>({ prevPathname: pathname, prevChildren: children, transitioning: false })
  const enteringRef = useRef<HTMLDivElement>(null)

  const onTransitionEnd = useCallback(() => {
    setState((s) => ({
      prevPathname: s.prevPathname,
      prevChildren: children,
      transitioning: false,
    }))
  }, [children])

  useEffect(() => {
    if (state.prevPathname !== pathname && !state.transitioning) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState((s) => ({
        prevPathname: pathname,
        prevChildren: s.prevChildren,
        transitioning: true,
      }))
      // Force reflow on the entering element to restart animation
      requestAnimationFrame(() => {
        const el = enteringRef.current
        if (el) {
          el.classList.remove('page-enter')
          void el.offsetWidth
          el.classList.add('page-enter')
        }
      })
    }
  }, [pathname, state.prevPathname, state.transitioning])

  return (
    <div className="relative">
      {state.transitioning && state.prevPathname !== pathname && (
        <div
          key={state.prevPathname}
          className="page-exit"
          onAnimationEnd={onTransitionEnd}
          aria-hidden="true"
        >
          {state.prevChildren}
        </div>
      )}
      <div ref={enteringRef}>
        {children}
      </div>
    </div>
  )
}
