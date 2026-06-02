'use client'

import { useState, useRef, useCallback, type MouseEvent, type ButtonHTMLAttributes } from 'react'

interface Ripple { x: number; y: number; id: number }
let nextId = 0

interface RippleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
}

export default function RippleButton({ children, variant = 'primary', className = '', onClick, ...props }: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const buttonRef = useRef<HTMLButtonElement>(null)

  const handleClick = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const btn = buttonRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const id = nextId++
    setRipples((prev) => [...prev, { x: e.clientX - rect.left, y: e.clientY - rect.top, id }])
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600)
    onClick?.(e)
  }, [onClick])

  const variantClasses = variant === 'primary'
    ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30'
    : 'bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 hover:border-blue-700 hover:shadow-lg hover:shadow-blue-400/20'

  const rippleColor = variant === 'primary' ? 'bg-white/30' : 'bg-blue-400/20'

  return (
    <button
      ref={buttonRef}
      onClick={handleClick}
      className={`relative overflow-hidden font-medium transition-all duration-200 active:scale-[0.98] ${variantClasses} ${className}`}
      {...props}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className={`animate-ripple absolute rounded-full pointer-events-none ${rippleColor}`}
          style={{ left: r.x, top: r.y, transform: 'translate(-50%, -50%)' }}
        />
      ))}
    </button>
  )
}
