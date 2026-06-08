'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { supabase } from '@/app/lib/supabase/client'
import { getUnreadCount } from '@/app/messages/actions'
import type { User } from '@supabase/supabase-js'

type IconButtonProps = {
  href: string
  label: string
  badge?: number
  dark?: boolean
  children: React.ReactNode
}

function IconButton({ href, label, badge, dark = true, children }: IconButtonProps) {
  const pathname = usePathname()
  const isActive = pathname === href || (href !== '/' && pathname.startsWith(href + '/'))

  const activeClass = dark
    ? 'bg-white/25 text-white ring-white/40 ring-2'
    : 'bg-blue-50 text-blue-600 ring-2 ring-blue-400 shadow-sm shadow-blue-400/10'

  const baseBtnClass = dark
    ? 'bg-white/15 text-white ring-1 ring-white/20 hover:bg-white/25 hover:ring-white/30 hover:shadow-lg hover:shadow-white/10'
    : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-blue-50 hover:ring-blue-300 hover:shadow-md hover:shadow-blue-400/20'

  const btnClass = isActive ? activeClass : baseBtnClass

  const tooltipClass = dark
    ? 'bg-gray-900 text-white'
    : 'bg-gray-800 text-white'

  return (
    <div className="relative group">
      <Link
        href={href}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${btnClass}`}
        aria-label={label}
      >
        {children}
        {badge != null && badge > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {badge}
          </span>
        )}
      </Link>
      <span className={`absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 pointer-events-none z-50 ${tooltipClass}`}>
        {label}
      </span>
    </div>
  )
}

function UserMenu({ user, dark }: { user: User; dark: boolean }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function handleLogout() {
    setOpen(false)
    await supabase.auth.signOut()
    router.refresh()
  }

  const initials = user.email
    ? user.email.substring(0, 2).toUpperCase()
    : 'U'

  const items = [
    { label: 'My adverts', href: '/dashboard' },
    { label: 'My Account', href: '/profile' },
  ]

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
          dark
            ? 'bg-white/20 text-white hover:bg-white/30'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
        aria-label="User menu"
      >
        {initials}
      </button>

      {open && (
        <div className={`absolute right-0 top-11 z-50 w-56 rounded-xl py-1 shadow-lg ring-1 ${
          dark ? 'bg-white ring-gray-200' : 'bg-white ring-gray-200'
        }`}>
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user.user_metadata?.full_name || user.email}
            </p>
            {user.email && (
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            )}
          </div>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              {item.label}
            </Link>
          ))}
          <div className="border-t border-gray-100">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-gray-50"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Header({ variant }: { variant?: 'default' | 'back' }) {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)
  const isBack = variant === 'back'
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const isHome = pathname === '/'
  const dark = isHome

  // Auth: get session on mount and subscribe to changes
  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return
        setUser(session?.user ?? null)
        setAuthLoading(false)
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Mobile menu outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMobileOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (!user) {
      setUnreadCount(0)
      return
    }
    let cancelled = false
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || cancelled) return
      const count = await getUnreadCount(user.id, session.access_token)
      if (!cancelled) setUnreadCount(count)
    })()
    return () => { cancelled = true }
  }, [user?.id, pathname])

  const icons = (
    <>
      <IconButton href="/saved" label="Saved" dark={dark}>
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M10 2c-1.716 0-3.408.106-5.07.31C3.806 2.45 3 3.414 3 4.517V17.25a.75.75 0 0 0 1.075.676L10 15.082l5.925 2.844A.75.75 0 0 0 17 17.25V4.517c0-1.103-.806-2.068-1.93-2.207A41.403 41.403 0 0 0 10 2Z" clipRule="evenodd" />
        </svg>
      </IconButton>
      <IconButton href="/messages" label="My messages" dark={dark} badge={unreadCount || undefined}>
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
        </svg>
      </IconButton>
      <IconButton href="/notifications" label="Notifications" dark={dark} badge={undefined}>
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 0 0 .515 1.076 32.91 32.91 0 0 0 3.256.508 3.5 3.5 0 0 0 6.972 0 32.903 32.903 0 0 0 3.256-.508.75.75 0 0 0 .515-1.076C16.454 11.665 16 9.887 16 8a6 6 0 0 0-6-6Zm0 14.408a2 2 0 0 1-1.975-1.658 32.08 32.08 0 0 0 3.95 0A2 2 0 0 1 10 16.408Z" clipRule="evenodd" />
        </svg>
      </IconButton>
      <IconButton href="/premium" label="Premium Services" dark={dark}>
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M9.5 1.5a.75.75 0 0 1 1 0l4.122 3.437a.75.75 0 0 0 .882.06l4.76-2.91a.75.75 0 0 1 1.133.828l-1.726 5.363a.75.75 0 0 0 .14.66l3.427 4.122a.75.75 0 0 1-.374 1.217l-5.363 1.726a.75.75 0 0 0-.66.14l-4.122 3.427a.75.75 0 0 1-1.217-.374l-1.726-5.363a.75.75 0 0 0-.14-.66L6.063 3.314a.75.75 0 0 1 .374-1.217l5.363-1.726a.75.75 0 0 0 .66-.14L9.5 1.5Z" />
        </svg>
      </IconButton>
      <IconButton href="/dashboard" label="My adverts" dark={dark}>
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M2 3.75A.75.75 0 0 1 2.75 3h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 3.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.166a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
        </svg>
      </IconButton>
    </>
  )

  return (
    <header
      className={`sticky top-0 z-20 transition-colors duration-200 ${
        dark
          ? 'border-b border-white/10 bg-black/20 shadow-[0_1px_3px_rgba(0,0,0,0.2)] backdrop-blur-sm'
          : 'border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white shadow-sm backdrop-blur-md'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-baseline gap-0.5">
          <span className={`text-xl font-bold transition-colors ${dark ? 'text-white drop-shadow' : 'text-blue-600'}`}>
            Nyumba
          </span>
          <span className={`text-xl font-bold transition-colors ${dark ? 'text-white/90 drop-shadow' : 'text-gray-900'}`}>
            Find
          </span>
        </Link>

        {/* Desktop: icon cluster + CTA */}
        <div className="hidden items-center gap-2 md:flex">
          {icons}
          <div className="ml-2 flex items-center gap-2">
            {isBack ? (
              <Link
                href="/"
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  dark ? 'bg-white/20 text-white hover:bg-white/30' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                ← Back to listings
              </Link>
            ) : (
              <Link
                href="/add-listing"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30 active:scale-[0.98]"
              >
                + Add Listing
              </Link>
            )}
            {authLoading ? (
              <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
            ) : user ? (
              <UserMenu user={user} dark={dark} />
            ) : (
              <Link
                href="/login"
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  dark
                    ? 'bg-white/20 text-white hover:bg-white/30'
                    : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile: avatar + add/back + hamburger */}
        <div ref={ref} className="flex items-center gap-2 md:hidden">
          {isBack ? (
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                dark ? 'bg-white/20 text-white hover:bg-white/30' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              ← Back
            </Link>
          ) : (
            <Link
              href="/add-listing"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              + Add
            </Link>
          )}
          {authLoading ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
          ) : user ? (
            <UserMenu user={user} dark={dark} />
          ) : (
            <Link
              href="/login"
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                dark
                  ? 'bg-white/20 text-white hover:bg-white/30'
                  : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Sign In
            </Link>
          )}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
              dark
                ? 'bg-white/15 text-white ring-1 ring-white/20'
                : 'bg-white text-gray-600 ring-1 ring-gray-200'
            }`}
            aria-label="Open menu"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 10.5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Z" clipRule="evenodd" />
            </svg>
          </button>

          {/* Mobile dropdown */}
          {mobileOpen && (
            <div className="absolute right-4 top-16 z-50 w-56 rounded-xl bg-white py-1 shadow-lg ring-1 ring-gray-200">
              <Link href="/saved" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 2c-1.716 0-3.408.106-5.07.31C3.806 2.45 3 3.414 3 4.517V17.25a.75.75 0 0 0 1.075.676L10 15.082l5.925 2.844A.75.75 0 0 0 17 17.25V4.517c0-1.103-.806-2.068-1.93-2.207A41.403 41.403 0 0 0 10 2Z" clipRule="evenodd" /></svg>
                Saved
              </Link>
              <Link href="/messages" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" /></svg>
                Messages
              </Link>
              <Link href="/notifications" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 0 0 .515 1.076 32.91 32.91 0 0 0 3.256.508 3.5 3.5 0 0 0 6.972 0 32.903 32.903 0 0 0 3.256-.508.75.75 0 0 0 .515-1.076C16.454 11.665 16 9.887 16 8a6 6 0 0 0-6-6Zm0 14.408a2 2 0 0 1-1.975-1.658 32.08 32.08 0 0 0 3.95 0A2 2 0 0 1 10 16.408Z" clipRule="evenodd" /></svg>
                Notifications
              </Link>
              <Link href="/premium" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.5 1.5a.75.75 0 0 1 1 0l4.122 3.437a.75.75 0 0 0 .882.06l4.76-2.91a.75.75 0 0 1 1.133.828l-1.726 5.363a.75.75 0 0 0 .14.66l3.427 4.122a.75.75 0 0 1-.374 1.217l-5.363 1.726a.75.75 0 0 0-.66.14l-4.122 3.427a.75.75 0 0 1-1.217-.374l-1.726-5.363a.75.75 0 0 0-.14-.66L6.063 3.314a.75.75 0 0 1 .374-1.217l5.363-1.726a.75.75 0 0 0 .66-.14L9.5 1.5Z" /></svg>
                Premium
              </Link>
              <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M2 3.75A.75.75 0 0 1 2.75 3h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 3.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.166a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Zm0 4.167a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" /></svg>
                My adverts
              </Link>
              <div className="border-t border-gray-100" />
              {user ? (
                <div className="border-b border-gray-100 px-4 py-3">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.user_metadata?.full_name || user.email}
                  </p>
                  <button
                    onClick={async () => {
                      setMobileOpen(false)
                      await supabase.auth.signOut()
                      router.refresh()
                    }}
                    className="mt-1 text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-blue-600 hover:bg-gray-50"
                >
                  Sign In
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
