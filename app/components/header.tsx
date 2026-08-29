'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '@/app/components/auth-provider'
import BackButton from '@/app/components/back-button'
import { getUnreadCount } from '@/app/messages/actions'
import { getUnreadCount as getNotifUnreadCount } from '@/app/notifications/actions'
import { supabase } from '@/app/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import { ExpandableTabs } from '@/components/ui/expandable-tabs'
import { Heart, MessageSquare, Bell, Star, LayoutDashboard, Map, Bookmark, ChartBar, X, Shield } from 'lucide-react'

function UserMenu({
  user,
  dark,
  open,
  onOpenChange,
}: {
  user: User
  dark: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const { signOut } = useAuth()
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const checkAdmin = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()
      setIsAdmin(data?.is_admin ?? false)
    }
    checkAdmin()
  }, [user.id])

  useEffect(() => {
    onOpenChange(false)
  }, [pathname, onOpenChange])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const node = ref.current
      if (!node || node.getClientRects().length === 0) return
      if (!node.contains(e.target as Node)) onOpenChange(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onOpenChange])

  async function handleLogout() {
    onOpenChange(false)
    await signOut()
    router.refresh()
  }

  const initials = user.email
    ? user.email.substring(0, 2).toUpperCase()
    : 'U'

  const items = [
    { label: 'My adverts', href: '/dashboard' },
    { label: 'My Account', href: '/profile' },
    ...(isAdmin ? [{ label: 'Admin Panel', href: '/admin' }] : []),
  ]

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => onOpenChange(!open)}
        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
          dark
            ? 'bg-white/20 text-white hover:bg-white/30'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
        aria-label="User menu"
        aria-expanded={open}
      >
        {initials}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-56 rounded-xl bg-white py-1 shadow-lg ring-1 ring-gray-200">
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
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              {item.href === '/admin' && <Shield className="h-4 w-4 text-blue-600" />}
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
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, isLoading: authLoading, signOut, session } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifUnreadCount, setNotifUnreadCount] = useState(0)
  const [isAdmin, setIsAdmin] = useState(false)
  const isBack = variant === 'back'
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const isHome = pathname === '/'
  const dark = isHome

  useEffect(() => {
    if (!user) return
    const checkAdmin = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()
      setIsAdmin(data?.is_admin ?? false)
    }
    checkAdmin()
  }, [user])

  const handleUserMenuOpenChange = useCallback((open: boolean) => {
    setUserMenuOpen(open)
    if (open) setMobileOpen(false)
  }, [])

  // Mobile menu outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMobileOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Fetch unread counts
  const fetchCounts = useCallback(async () => {
    if (!user || !session?.access_token) {
      setUnreadCount(0)
      setNotifUnreadCount(0)
      return
    }
    try {
      const [msgCount, notifCount] = await Promise.all([
        getUnreadCount(user.id, session.access_token),
        getNotifUnreadCount(user.id, session.access_token),
      ])
      setUnreadCount(msgCount)
      setNotifUnreadCount(notifCount)
    } catch {
      // Silently fail — counts are non-critical
    }
  }, [user, session?.access_token])

  useEffect(() => {
    fetchCounts()
  }, [fetchCounts, pathname])

  // Refresh badges when a message/notification is read elsewhere in the app
  useEffect(() => {
    const handler = () => fetchCounts()
    window.addEventListener('nyumba:unread-updated', handler)
    return () => window.removeEventListener('nyumba:unread-updated', handler)
  }, [fetchCounts])

  const tabRoutes = ['/map', '/saved', '/messages', '/notifications', '/premium', '/dashboard']
  const activeTabIndex = tabRoutes.findIndex((r) => pathname === r || (r !== '/' && pathname.startsWith(r + '/')))

  function handleTabChange(index: number | null) {
    if (index === null) return
    if (index >= 0 && index < tabRoutes.length) {
      router.push(tabRoutes[index])
    }
  }

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-200 ${
        dark
          ? 'border-b border-white/10 bg-black/20 shadow-[0_1px_3px_rgba(0,0,0,0.2)] backdrop-blur-sm'
          : 'border-b border-[#e8e4df] bg-white/80 backdrop-blur-md shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-baseline gap-0.5">
          <span className={`text-xl font-bold transition-colors ${dark ? 'text-white drop-shadow' : 'text-blue-700'}`}>
            Nyumba
          </span>
          <span className={`text-xl font-bold transition-colors ${dark ? 'text-white/90 drop-shadow' : 'text-gray-900'}`}>
            Find
          </span>
        </Link>

        {/* Desktop: animated tabs + CTA */}
        <div className="hidden items-center gap-2 md:flex">
          <ExpandableTabs
            tabs={[
              { title: 'Map', icon: Map },
              { title: 'Saved', icon: Heart },
              { title: 'Messages', icon: MessageSquare, badge: unreadCount },
              { title: 'Notifications', icon: Bell, badge: notifUnreadCount },
              { title: 'Premium', icon: Star },
              { title: 'Dashboard', icon: LayoutDashboard },
            ]}
            activeColor={dark ? 'text-white' : 'text-blue-600'}
            activeIndex={activeTabIndex >= 0 ? activeTabIndex : null}
            onChange={handleTabChange}
            className={dark ? 'border-white/20 bg-white/10 [&_.text-muted-foreground]:!text-white/70 [&_.text-foreground]:!text-white' : 'border-gray-200 bg-white shadow-sm'}
          />
          <div className="ml-2 flex items-center gap-2">
            {isBack ? (
              <BackButton
                fallbackHref="/"
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  dark ? 'bg-white/20 text-white hover:bg-white/30' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                ← Back to listings
              </BackButton>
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
              <UserMenu
                user={user}
                dark={dark}
                open={userMenuOpen}
                onOpenChange={handleUserMenuOpenChange}
              />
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

        {/* Mobile: add/back + hamburger */}
        <div ref={ref} className="flex items-center gap-2 md:hidden">
          {isBack ? (
            <BackButton
              fallbackHref="/"
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                dark ? 'bg-white/20 text-white hover:bg-white/30' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              ← Back
            </BackButton>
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
            <UserMenu
              user={user}
              dark={dark}
              open={userMenuOpen}
              onOpenChange={handleUserMenuOpenChange}
            />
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
            onClick={() => {
              setMobileOpen(!mobileOpen)
              setUserMenuOpen(false)
            }}
            className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
              dark
                ? 'bg-white/15 text-white ring-1 ring-white/20'
                : 'bg-white text-gray-600 ring-1 ring-gray-200'
            }`}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 10.5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Z" clipRule="evenodd" />
              </svg>
            )}
            {unreadCount + notifUnreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadCount + notifUnreadCount > 99 ? '99+' : unreadCount + notifUnreadCount}
              </span>
            )}
          </button>

          {/* Mobile dropdown */}
          {mobileOpen && (
            <div className="absolute right-4 top-16 z-50 w-56 rounded-xl bg-white py-1 shadow-lg ring-1 ring-gray-200">
              <Link href="/map" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <Map className="h-4 w-4 text-gray-400" />
                Map
              </Link>
              <Link href="/saved" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <Heart className="h-4 w-4 text-gray-400" />
                Saved
              </Link>
              <Link href="/messages" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <MessageSquare className="h-4 w-4 text-gray-400" />
                Messages
                {unreadCount > 0 && (
                  <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{unreadCount}</span>
                )}
              </Link>
              <Link href="/notifications" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <Bell className="h-4 w-4 text-gray-400" />
                Notifications
                {notifUnreadCount > 0 && (
                  <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{notifUnreadCount}</span>
                )}
              </Link>
              <Link href="/premium" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <Star className="h-4 w-4 text-gray-400" />
                Premium
              </Link>
              <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <LayoutDashboard className="h-4 w-4 text-gray-400" />
                My adverts
              </Link>
              {isAdmin && (
                <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                  <Shield className="h-4 w-4 text-blue-600" />
                  Admin Panel
                </Link>
              )}
              <div className="border-t border-gray-100" />
              {user ? (
                <div className="border-b border-gray-100 px-4 py-3">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.user_metadata?.full_name || user.email}
                  </p>
                  <button
                    onClick={async () => {
                      setMobileOpen(false)
                      await signOut()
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
