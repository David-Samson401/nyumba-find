'use client'

import { useState, useEffect, useCallback, type JSX } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/components/auth-provider'
import { supabase } from '@/app/lib/supabase/client'
import { getNotifications, markAsRead as markReadAction, markAllAsRead as markAllReadAction, type NotificationItem } from './actions'

type NotificationType = 'message' | 'view' | 'inquiry' | 'boost' | 'system'

interface NotificationUI extends NotificationItem {
  type: NotificationType
}

const ICON_STYLES: Record<NotificationType, { bg: string; color: string; icon: JSX.Element }> = {
  message: {
    bg: 'bg-blue-100',
    color: 'text-blue-600',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
      </svg>
    ),
  },
  view: {
    bg: 'bg-green-100',
    color: 'text-green-600',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
        <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
      </svg>
    ),
  },
  inquiry: {
    bg: 'bg-amber-100',
    color: 'text-amber-600',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
      </svg>
    ),
  },
  boost: {
    bg: 'bg-purple-100',
    color: 'text-purple-600',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M12.577 4.878a.75.75 0 0 1 .28-.53 11.951 11.951 0 0 1 4.795-2.298.75.75 0 0 1 .897.897 11.951 11.951 0 0 1-2.298 4.795.75.75 0 0 1-.53.28c-.938.235-1.63-.456-1.425-1.394a6.011 6.011 0 0 0-1.719-1.719c-.938-.205-1.629-.487-1.394-1.425Z" clipRule="evenodd" />
        <path fillRule="evenodd" d="M8.91 5.91a.75.75 0 0 1 .75.75v7.5a.75.75 0 0 1-1.5 0v-7.5a.75.75 0 0 1 .75-.75ZM4.91 8.91a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
      </svg>
    ),
  },
  system: {
    bg: 'bg-gray-100',
    color: 'text-gray-600',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.068A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.068A1.75 1.75 0 0 0 9.253 9H9Z" clipRule="evenodd" />
      </svg>
    ),
  },
}

function today() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function yesterday() {
  const d = today()
  d.setDate(d.getDate() - 1)
  return d
}

function isToday(d: Date) { return d >= today() }
function isYesterday(d: Date) { const y = yesterday(); return d >= y && d < today() }

function groupLabel(d: Date): string {
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return 'Earlier'
}

function relativeTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diffMs = now - then
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return 'Just now'
  if (diffMin < 60) return diffMin + ' min ago'
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return diffHr + ' hour' + (diffHr > 1 ? 's' : '') + ' ago'
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay === 1) return 'Yesterday'
  if (diffDay < 7) return diffDay + ' days ago'
  return new Date(dateStr).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })
}

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', type: 'message', title: 'New message from John M.', description: 'Is this property still available? I am interested in viewing it this weekend.', timestamp: '2 min ago', date: new Date(Date.now() - 2 * 60 * 1000), isRead: false, link: '/messages' },
  { id: '2', type: 'view', title: 'Your listing got 12 views', description: '2BR in Kilimani is getting attention. 12 people viewed it today.', timestamp: '1 hour ago', date: new Date(Date.now() - 60 * 60 * 1000), isRead: false, link: '/dashboard' },
  { id: '3', type: 'inquiry', title: 'Someone inquired about your property', description: 'A potential tenant asked about the water availability and rent terms.', timestamp: '3 hours ago', date: new Date(Date.now() - 3 * 60 * 60 * 1000), isRead: false, link: '/messages' },
  { id: '4', type: 'boost', title: 'Boost your listing for more visibility', description: 'Your listings can reach 3x more people. Try a 7-day boost for KES 500.', timestamp: '5 hours ago', date: new Date(Date.now() - 5 * 60 * 60 * 1000), isRead: true, link: '/premium' },
  { id: '5', type: 'message', title: 'New message from Sarah W.', description: 'Hello, I saw your listing and I would like to schedule a viewing on Saturday.', timestamp: 'Yesterday', date: new Date(Date.now() - 24 * 60 * 60 * 1000), isRead: true, link: '/messages' },
  { id: '6', type: 'system', title: 'Welcome to NyumbaFind!', description: 'Your account has been created. Start by posting your first listing or browsing available properties.', timestamp: 'Yesterday', date: new Date(Date.now() - 25 * 60 * 60 * 1000), isRead: true },
  { id: '7', type: 'view', title: 'Your listing reached 50 views', description: '1BR in Westlands has been viewed 50 times since posting. Keep it updated for more interest.', timestamp: '2 days ago', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), isRead: true, link: '/dashboard' },
  { id: '8', type: 'inquiry', title: 'Price negotiation request', description: 'A user is offering KES 25,000 for your 1-bedroom in Ngong Road. View and respond.', timestamp: '3 days ago', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), isRead: true, link: '/messages' },
  { id: '9', type: 'message', title: 'New message from Agents Hub', description: 'We have a client looking for properties in your area. Would you like to connect?', timestamp: '4 days ago', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), isRead: true, link: '/messages' },
  { id: '10', type: 'system', title: 'Your listing is expiring soon', description: '1BR in Westlands will expire in 3 days. Renew it to keep it visible to potential tenants.', timestamp: '5 days ago', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), isRead: true },
]

export default function NotificationsPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [notifications, setNotifications] = useState<NotificationUI[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [deleting, setDeleting] = useState<Set<string>>(new Set())
  const [tab, setTab] = useState<'all' | 'unread'>('all')

  useEffect(() => {
    if (!user) { setLoadingData(false); return }
    let cancelled = false
    setLoadingData(true)
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || cancelled) return
      const data = await getNotifications(user.id, session.access_token)
      if (!cancelled) { setNotifications(data as NotificationUI[]); setLoadingData(false) }
    })()
    return () => { cancelled = true }
  }, [user])

  useEffect(() => {
    if (!user) { setLoadingData(false); return }
    let cancelled = false
    setLoadingData(true)
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || cancelled) return
      const data = await getNotifications(user.id, session.access_token)
      if (!cancelled) { setNotifications(data as NotificationUI[]); setLoadingData(false) }
    })()
    return () => { cancelled = true }
  }, [user])

  const filtered = tab === 'unread'
    ? notifications.filter((n) => !n.is_read)
    : notifications

  const grouped = useCallback(() => {
    const groups: { label: string; items: Notification[] }[] = []
    const seen = new Set<string>()
    for (const n of filtered) {
      const label = groupLabel(new Date(n.created_at))
      if (!seen.has(label)) {
        seen.add(label)
        groups.push({ label, items: [] })
      }
      groups[groups.length - 1].items.push(n)
    }
    return groups
  }, [filtered])()
  const unreadCount = notifications.filter((n) => !n.is_read).length

  async function markAsRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    )
    const { data: { session } } = await supabase.auth.getSession()
    if (session) { markReadAction(id, session.access_token) }
  }

  async function markAllAsRead() {
    if (!user) return
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    const { data: { session } } = await supabase.auth.getSession()
    if (session) { markAllReadAction(user.id, session.access_token) }
  }

  function deleteNotification(id: string) {
    setDeleting((prev) => new Set(prev).add(id))
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
      setDeleting((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }, 200)
  }

  function handleNotificationClick(n: Notification) {
    if (!n.is_read) markAsRead(n.id)
    if (n.type === 'system') return
    if (n.link) {
      router.push(n.link)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title row — always visible */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <svg className="h-6 w-6 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 0 0 .515 1.076 32.91 32.91 0 0 0 3.256.508 3.5 3.5 0 0 0 6.972 0 32.903 32.903 0 0 0 3.256-.508.75.75 0 0 0 .515-1.076C16.454 11.665 16 9.887 16 8a6 6 0 0 0-6-6Zm0 14.408a2 2 0 0 1-1.975-1.658 32.08 32.08 0 0 0 3.95 0A2 2 0 0 1 10 16.408Z" clipRule="evenodd" />
            </svg>
            Notifications
          </h1>
          <p className="mt-1 text-sm text-gray-500">Stay updated on your listings and activity</p>
        </div>
        {user && (
          <div className="flex items-center gap-4">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm font-medium text-blue-600 transition-all duration-200 hover:text-blue-700 hover:shadow-sm hover:shadow-blue-400/10 rounded-lg px-3 py-1.5"
              >
                Mark all as read
              </button>
            )}
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm font-medium text-gray-500 transition hover:text-gray-700"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
              </svg>
              Back to listings
            </Link>
          </div>
        )}
      </div>

      {authLoading || loadingData ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
      ) : !user ? (
        <div className="mt-8 rounded-2xl bg-white p-12 text-center ring-1 ring-gray-200">
          <svg className="mx-auto mb-3 h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 0 0 .515 1.076 32.91 32.91 0 0 0 3.256.508 3.5 3.5 0 0 0 6.972 0 32.903 32.903 0 0 0 3.256-.508.75.75 0 0 0 .515-1.076C16.454 11.665 16 9.887 16 8a6 6 0 0 0-6-6Zm0 14.408a2 2 0 0 1-1.975-1.658 32.08 32.08 0 0 0 3.95 0A2 2 0 0 1 10 16.408Z" clipRule="evenodd" />
          </svg>
          <h3 className="mb-1 text-lg font-semibold text-gray-900">Please sign in</h3>
          <p className="mb-4 text-gray-500">Sign in to view your notifications</p>
          <button
            onClick={() => router.push('/login?redirect=/notifications')}
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
          >
            Sign In
          </button>
        </div>
      ) : (
      <>
      {/* Filter tabs */}
      <div className="mt-5 flex items-center gap-2">
        <button
          onClick={() => setTab('all')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            tab === 'all'
              ? 'bg-blue-600 text-white'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setTab('unread')}
          className={`flex items-center rounded-full px-4 py-1.5 text-sm font-medium transition ${
            tab === 'unread'
              ? 'bg-blue-600 text-white'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white ${tab === 'unread' ? 'bg-white/20' : 'bg-red-500'}`}>
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Empty states */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-28 text-center">
          {tab === 'unread' ? (
            <>
              <svg className="mb-4 h-16 w-16 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
              </svg>
              <h2 className="text-lg font-semibold text-gray-900">All caught up!</h2>
              <p className="mt-1 max-w-sm text-sm text-gray-500">You have no unread notifications.</p>
            </>
          ) : (
            <>
              <svg className="mb-4 h-16 w-16 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 0 0 .515 1.076 32.91 32.91 0 0 0 3.256.508 3.5 3.5 0 0 0 6.972 0 32.903 32.903 0 0 0 3.256-.508.75.75 0 0 0 .515-1.076C16.454 11.665 16 9.887 16 8a6 6 0 0 0-6-6Zm0 14.408a2 2 0 0 1-1.975-1.658 32.08 32.08 0 0 0 3.95 0A2 2 0 0 1 10 16.408Z" clipRule="evenodd" />
              </svg>
              <h2 className="text-lg font-semibold text-gray-900">No notifications yet</h2>
              <p className="mt-1 max-w-sm text-sm text-gray-500">
                When you get messages, views, or updates, they&apos;ll appear here.
              </p>
            </>
          )}
        </div>
      )}

      {/* Notification list with date grouping */}
      {filtered.length > 0 && (
        <ul className="mt-4">
          {grouped.map((group) => (
            <li key={group.label}>
              <h3 className="mt-6 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 first:mt-0">
                {group.label}
              </h3>
              <ul className="space-y-3">
                {group.items.map((n) => {
                  const styles = ICON_STYLES[n.type]
                  return (
                    <li key={n.id}>
                      <div
                        className={`relative flex items-start gap-4 rounded-xl bg-white p-4 ring-1 transition-all duration-200 group ${
                          deleting.has(n.id)
                            ? 'opacity-0'
                            : 'opacity-100'
                        } ${
                          n.is_read
                            ? 'ring-gray-200 hover:shadow-md hover:shadow-blue-400/10 hover:ring-blue-300'
                            : 'ring-blue-200 hover:shadow-md hover:shadow-blue-400/10'
                        }`}
                      >
                        {!n.is_read && (
                          <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-blue-600" />
                        )}
                        <div onClick={() => handleNotificationClick(n)} className={`flex items-start gap-4 ${n.type !== 'system' || n.link ? 'cursor-pointer' : ''}`}>
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${styles.bg} ${styles.color}`}>
                            {styles.icon}
                          </div>
                          <div className="min-w-0">
                            <p className={`text-sm ${n.is_read ? 'font-medium text-gray-700' : 'font-semibold text-gray-900'}`}>
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-sm text-gray-500 line-clamp-2">{n.description}</p>
                            <p className="mt-1 text-xs text-gray-400">{relativeTime(n.created_at)}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (typeof window !== 'undefined' && confirm('Delete this notification?')) {
                              deleteNotification(n.id)
                            }
                          }}
                          className="ml-auto mt-1 shrink-0 text-gray-300 opacity-0 transition-all duration-150 hover:text-red-500 group-hover:opacity-100"
                          aria-label="Delete notification"
                        >
                          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
      </>
      )}
    </div>
  )
}
