'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useAuth } from '@/app/components/auth-provider'
import { supabase } from '@/app/lib/supabase/client'
import { deleteUserAccount } from './actions'
import { normalizePhone } from '@/app/lib/phone'

const NEIGHBORHOODS = ['Kilimani', 'Westlands', 'Thika', 'Ruaka', 'South B', 'Juja', 'Lavington']

const MOCK_TRANSACTIONS = [
  { date: 'Jun 1, 2026', description: 'Top up', amount: 'KSh 1,000', status: 'completed' as const },
  { date: 'May 28, 2026', description: 'Boost payment', amount: '-KSh 500', status: 'completed' as const },
  { date: 'May 20, 2026', description: 'Refund', amount: 'KSh 200', status: 'pending' as const },
]

type PerformanceStats = {
  listings: number
  views: number
  inquiryRate: number
  averageResponseMinutes: number | null
  recentActivity: Array<{
    id: string
    icon: 'eye' | 'message' | 'zap'
    text: string
    time: string
  }>
}

export default function ProfilePage() {
  const { user, isLoading } = useAuth()
  const userId = user?.id
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const searchParams = useSearchParams()
  const tabFromUrl = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(tabFromUrl || 'profile')

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (tabFromUrl) setActiveTab(tabFromUrl)
  }, [tabFromUrl])

  useEffect(() => {
    setMounted(true)
  }, [])

  // Profile state
  const [editMode, setEditMode] = useState(false)
  const [phoneVisible, setPhoneVisible] = useState(true)
  const [profile, setProfile] = useState({
    name: '',
    email: user?.email || '',
    phone: '',
    whatsapp: '',
    location: 'Kilimani',
  })

  // Settings state
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [smsAlerts, setSmsAlerts] = useState(false)
  const [language, setLanguage] = useState('English')
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [performance, setPerformance] = useState<PerformanceStats | null>(null)
  const [performanceLoading, setPerformanceLoading] = useState(false)
  const [performanceError, setPerformanceError] = useState<string | null>(null)

  // Fetch profile from Supabase
  const [profileLoading, setProfileLoading] = useState(true)
  useEffect(() => {
    if (!user || isLoading) return

    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone, whatsapp, location, phone_visible, email_notifications, push_notifications, sms_alerts, language')
        .eq('id', user.id)
        .maybeSingle()

      if (cancelled) return

      if (error) {
        const code = (error as { code?: string }).code
        if (code === 'PGRST116') {
          // No rows — expected for new users, will auto-create on save
          setProfile((p) => ({ ...p, name: user.user_metadata?.full_name || '', email: user.email || '' }))
        } else {
          console.error('[Profile] fetch error:', error.message, error)
          setProfile((p) => ({ ...p, name: user.user_metadata?.full_name || '' }))
        }
        setProfileLoading(false)
        return
      }

      if (data) {
        setProfile({
          name: data.full_name || user.user_metadata?.full_name || '',
          email: data.email || user.email || '',
          phone: data.phone || '',
          whatsapp: data.whatsapp || '',
          location: data.location || 'Kilimani',
        })
        setPhoneVisible(data.phone_visible ?? true)
        setEmailNotifications(data.email_notifications ?? true)
        setPushNotifications(data.push_notifications ?? true)
        setSmsAlerts(data.sms_alerts ?? false)
        setLanguage(data.language || 'English')
      } else {
        setProfile((p) => ({ ...p, name: user.user_metadata?.full_name || '', email: user.email || '' }))
      }
      setProfileLoading(false)
    })()

    return () => { cancelled = true }
  }, [user?.id, isLoading])

  const [saving, setSaving] = useState(false)

  async function handleSaveProfile() {
    if (!user) return
    setSaving(true)
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: profile.name,
      email: profile.email,
      phone: profile.phone,
      whatsapp: profile.whatsapp,
      location: profile.location,
      phone_visible: phoneVisible,
      updated_at: new Date().toISOString(),
    })
    if (error) {
      alert('Failed to save profile: ' + error.message)
    } else {
      setEditMode(false)
    }
    setSaving(false)
  }

  async function saveSettings(settings: {
    email_notifications?: boolean
    push_notifications?: boolean
    sms_alerts?: boolean
    language?: string
  }) {
    if (!user) return

    setSettingsSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ ...settings, updated_at: new Date().toISOString() })
      .eq('id', user.id)

    if (error) {
      alert('Failed to save settings: ' + error.message)
    }
    setSettingsSaving(false)
  }

  function handleEmailNotifications(value: boolean) {
    setEmailNotifications(value)
    void saveSettings({ email_notifications: value })
  }

  function handlePushNotifications(value: boolean) {
    setPushNotifications(value)
    void saveSettings({ push_notifications: value })
  }

  function handleSmsAlerts(value: boolean) {
    setSmsAlerts(value)
    void saveSettings({ sms_alerts: value })
  }

  function handleLanguage(value: string) {
    setLanguage(value)
    void saveSettings({ language: value })
  }

  useEffect(() => {
    if (!userId || activeTab !== 'performance') return

    let cancelled = false

    ;(async () => {
      await Promise.resolve()
      if (cancelled) return
      setPerformanceLoading(true)
      setPerformanceError(null)

      const [listingsResult, conversationsResult, notificationsResult] = await Promise.all([
        supabase.from('listings').select('id, views').eq('landlord_id', userId),
        supabase.from('conversations').select('id').eq('landlord_id', userId),
        supabase
          .from('notifications')
          .select('id, type, title, description, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(5),
      ])

      if (listingsResult.error) throw listingsResult.error
      if (conversationsResult.error) throw conversationsResult.error
      if (notificationsResult.error) throw notificationsResult.error

      const conversations = conversationsResult.data ?? []
      const conversationIds = conversations.map((conversation) => conversation.id)
      const messagesResult = conversationIds.length
        ? await supabase
          .from('messages')
          .select('conversation_id, sender_id, created_at')
          .in('conversation_id', conversationIds)
          .order('created_at', { ascending: true })
        : { data: [], error: null }

      if (messagesResult.error) throw messagesResult.error
      if (cancelled) return

      const listings = listingsResult.data ?? []
      const totalViews = listings.reduce((sum, listing) => sum + (listing.views ?? 0), 0)
      const responseTimes = getResponseTimes(messagesResult.data ?? [], userId)

      setPerformance({
        listings: listings.length,
        views: totalViews,
        inquiryRate: listings.length ? (conversations.length / listings.length) * 100 : 0,
        averageResponseMinutes: responseTimes.length
          ? responseTimes.reduce((sum, minutes) => sum + minutes, 0) / responseTimes.length
          : null,
        recentActivity: (notificationsResult.data ?? []).map((notification) => ({
          id: notification.id,
          icon: notification.type === 'message' || notification.type === 'inquiry'
            ? 'message'
            : notification.type === 'boost'
              ? 'zap'
              : 'eye',
          text: `${notification.title}: ${notification.description}`,
          time: formatActivityTime(notification.created_at),
        })),
      })
    })().catch((error: { message?: string }) => {
      if (!cancelled) {
        console.error('[Profile] performance fetch error:', error)
        setPerformanceError(error.message || 'Unable to load performance data.')
      }
    }).finally(() => {
      if (!cancelled) setPerformanceLoading(false)
    })

    return () => { cancelled = true }
  }, [activeTab, userId])

  // Feedback state
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [feedbackText, setFeedbackText] = useState('')
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)

  const profileInitials = profile.name
    ? profile.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.split('@')[0]?.slice(0, 2).toUpperCase() || 'U'

  const memberSince = user?.created_at
    ? `Member since ${new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
    : ''

  const tabs = [
    { key: 'profile', label: 'Profile Info' },
    { key: 'balance', label: 'Balance' },
    { key: 'performance', label: 'Performance' },
    { key: 'settings', label: 'Settings' },
    { key: 'feedback', label: 'Feedback' },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page header — always visible */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your profile, settings, and preferences</p>
      </div>

      {!mounted || isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
      ) : !user ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-gray-200">
          <svg className="mx-auto mb-3 h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
          </svg>
          <h3 className="mb-1 text-lg font-semibold text-gray-900">Please sign in</h3>
          <p className="mb-4 text-gray-500">Sign in to view your account</p>
          <button
            onClick={() => router.push('/login?redirect=/profile')}
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
          >
            Sign In
          </button>
        </div>
        </div>
      ) : (
      <div>
      {/* Profile card header */}
      <div className="mb-6 rounded-2xl bg-white p-6 ring-1 ring-gray-200">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <div className="relative group">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-2xl font-bold text-white">
              {profileInitials}
            </div>
            <div className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
              <svg className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M1 8a2 2 0 0 1 2-2h.93a2 2 0 0 0 1.664-.89l.812-1.22A2 2 0 0 1 8.07 3h3.86a2 2 0 0 1 1.664.89l.812 1.22A2 2 0 0 0 16.07 6H17a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8Zm13.5 3a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-xl font-bold text-gray-900">{profile.name}</h1>
            <p className="text-sm text-gray-500">{profile.email}</p>
            <p className="mt-0.5 text-sm text-gray-400">{memberSince}</p>
          </div>
          <button
            onClick={() => setActiveTab('profile')}
            className="ml-auto hidden rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600 sm:block"
            aria-label="Edit profile"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="m2.695 14.762-1.262 4.232a.75.75 0 0 0 .916.916l4.232-1.262a3.75 3.75 0 0 0 2.995-1.763l4.79-7.185a1.5 1.5 0 0 0-.356-2.006l-2.232-1.674a1.5 1.5 0 0 0-2.006.356L5.728 12.03a3.75 3.75 0 0 0-1.763 2.995Z" />
              <path d="M12.233 2.075a1.5 1.5 0 0 1 2.006.356l1.674 2.232a1.5 1.5 0 0 1-.356 2.006l-7.185 4.79a1.5 1.5 0 0 1-.356-.356l4.79-7.185a1.5 1.5 0 0 1 1.763-2.995l2.232 1.674a.75.75 0 0 1 .132.098l-2.7-3.62Z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-6 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`pb-3 text-sm font-medium capitalize transition-colors ${
              activeTab === tab.key
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Profile Info tab ── */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            <div className="flex flex-col items-center gap-3 pb-6">
              <div className="relative group">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-3xl font-bold text-white">
                  {profileInitials}
                </div>
                <div className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                  <svg className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M1 8a2 2 0 0 1 2-2h.93a2 2 0 0 0 1.664-.89l.812-1.22A2 2 0 0 1 8.07 3h3.86a2 2 0 0 1 1.664.89l.812 1.22A2 2 0 0 0 16.07 6H17a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8Zm13.5 3a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <p className="text-sm text-gray-500">Change photo</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  disabled={!editMode}
                  className={`mt-1 w-full rounded-xl px-4 py-2.5 text-sm font-normal outline-none transition ${
                    editMode
                      ? 'border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500'
                      : 'border border-transparent bg-gray-50 text-gray-900 font-normal'
                  }`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  disabled={!editMode}
                  className={`mt-1 w-full rounded-xl px-4 py-2.5 text-sm font-normal outline-none transition ${
                    editMode
                      ? 'border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500'
                      : 'border border-transparent bg-gray-50 text-gray-900 font-normal'
                  }`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                <input
                  type="tel"
                  inputMode="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  onBlur={(e) => setProfile({ ...profile, phone: normalizePhone(e.target.value) })}
                  disabled={!editMode}
                  className={`mt-1 w-full rounded-xl px-4 py-2.5 text-sm font-normal outline-none transition ${
                    editMode
                      ? 'border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500'
                      : 'border border-transparent bg-gray-50 text-gray-900 font-normal'
                  }`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">WhatsApp Number (optional)</label>
                <input
                  type="tel"
                  inputMode="tel"
                  value={profile.whatsapp}
                  onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })}
                  onBlur={(e) => setProfile({ ...profile, whatsapp: normalizePhone(e.target.value) })}
                  placeholder="+254 7XX XXX XXX"
                  disabled={!editMode}
                  className={`mt-1 w-full rounded-xl px-4 py-2.5 text-sm font-normal outline-none transition ${
                    editMode
                      ? 'border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500'
                      : 'border border-transparent bg-gray-50 text-gray-900 font-normal'
                  }`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Location / Neighborhood</label>
                {editMode ? (
                  <select
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-normal text-gray-900 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
                  >
                    {NEIGHBORHOODS.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                ) : (
                  <p className="mt-1 rounded-xl border border-transparent bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-900">{profile.location}</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex gap-3 border-t border-gray-100 pt-6">
              {editMode ? (
                <>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditMode(true)}
                  className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Balance tab ── */}
      {activeTab === 'balance' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            <p className="text-sm text-gray-500">Current Balance</p>
            <p className="mt-1 text-4xl font-bold text-gray-900">KSh 0</p>
            <button
              onClick={() => alert('Payment integration coming soon \u2014 M-Pesa, Card, Bank Transfer')}
              className="mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
            >
              Top Up
            </button>
          </div>

          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-medium uppercase tracking-wider text-gray-500">
                    <th className="pb-3 pr-4">Date</th>
                    <th className="pb-3 pr-4">Description</th>
                    <th className="pb-3 pr-4">Amount</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {MOCK_TRANSACTIONS.map((tx, i) => (
                    <tr key={i}>
                      <td className="py-3 pr-4 text-gray-500">{tx.date}</td>
                      <td className="py-3 pr-4 text-gray-700">{tx.description}</td>
                      <td className={`py-3 pr-4 font-medium ${tx.amount.startsWith('-') ? 'text-red-600' : 'text-gray-900'}`}>{tx.amount}</td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          tx.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {tx.status === 'completed' ? 'Completed' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Performance tab ── */}
      {activeTab === 'performance' && (
        <div className="space-y-6">
          {performanceError && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{performanceError}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-200">
              <p className="text-sm text-gray-500">Total Listings</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{performanceLoading ? '—' : performance?.listings ?? 0}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-200">
              <p className="text-sm text-gray-500">Total Views</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{performanceLoading ? '—' : (performance?.views ?? 0).toLocaleString()}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-200">
              <p className="text-sm text-gray-500">Inquiry Rate</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{performanceLoading ? '—' : `${(performance?.inquiryRate ?? 0).toFixed(1)}%`}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-200">
              <p className="text-sm text-gray-500">Avg. Response Time</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{performanceLoading ? '—' : formatResponseTime(performance?.averageResponseMinutes ?? null)}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            {performanceLoading ? (
              <p className="mt-4 text-sm text-gray-500">Loading activity…</p>
            ) : performance?.recentActivity.length ? (
              <div className="mt-4 space-y-3">
              {performance.recentActivity.map((item) => (
                <div key={item.id} className="flex items-start gap-3 rounded-xl bg-gray-50 p-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    {item.icon === 'eye' && (
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                      </svg>
                    )}
                    {item.icon === 'message' && (
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
                      </svg>
                    )}
                    {item.icon === 'zap' && (
                      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M10.339 2.237a.532.532 0 0 0-.678 0 11.947 11.947 0 0 1-7.078 2.75.5.5 0 0 0-.479.425A12.11 12.11 0 0 0 2 7c0 5.163 3.26 9.564 7.834 11.257a.48.48 0 0 0 .332 0C14.74 16.564 18 12.163 18 7.001c0-.55-.035-1.097-.104-1.63a.5.5 0 0 0-.479-.425A11.938 11.938 0 0 1 10.34 2.236ZM12.33 8.082a.75.75 0 0 1 .058 1.06l-3 3.25a.75.75 0 0 1-1.13-.012l-1.5-1.75a.75.75 0 0 1 1.14-.976l.95 1.108 2.422-2.622a.75.75 0 0 1 1.06-.058Z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-gray-700">{item.text}</p>
                    <p className="mt-0.5 text-xs text-gray-400">{item.time}</p>
                  </div>
                </div>
              ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-500">No recent activity yet.</p>
            )}
            <a href="/dashboard" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700">
              View detailed analytics
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
        </div>
      )}

      {/* ── Settings tab ── */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-lg font-semibold text-gray-900">Notification Preferences</h3>
              <span className="text-sm text-gray-500" role="status" aria-live="polite">
                {settingsSaving ? 'Saving…' : ''}
              </span>
            </div>
            <div className="mt-4 space-y-4">
              <ToggleRow label="Email notifications" checked={emailNotifications} onChange={handleEmailNotifications} />
              <ToggleRow label="Push notifications" checked={pushNotifications} onChange={handlePushNotifications} />
              <ToggleRow label="SMS alerts for new inquiries" checked={smsAlerts} onChange={handleSmsAlerts} />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Privacy</h3>
            <div className="mt-4">
              <ToggleRow
                label="Make my phone number visible to interested tenants"
                checked={phoneVisible}
                onChange={async (v) => {
                  setPhoneVisible(v)
                  if (user) {
                    await supabase.from('profiles').upsert({
                      id: user.id,
                      phone_visible: v,
                      updated_at: new Date().toISOString(),
                    })
                  }
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Language</h3>
            <div className="mt-4">
              <select
                value={language}
                onChange={(e) => handleLanguage(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-normal text-gray-900 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500 sm:w-64"
              >
                <option value="English">English</option>
                <option value="Kiswahili">Kiswahili</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-red-50/50 p-6 ring-1 ring-red-200">
            <h3 className="text-lg font-semibold text-red-600">Danger Zone</h3>
            <p className="mt-1 text-sm text-gray-600">Once you delete your account, there is no going back. Please be certain.</p>
            <button
              onClick={async () => {
                if (!confirm('Are you sure? This will permanently delete your account and all listings. This cannot be undone.')) return
                try {
                  const { data: { session } } = await supabase.auth.getSession()
                  if (!session) return
                  await deleteUserAccount(session.access_token)
                  await supabase.auth.signOut()
                  router.push('/')
                } catch (err) {
                  alert(err instanceof Error ? err.message : 'Failed to delete account')
                }
              }}
              className="mt-4 rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              Delete Account
            </button>
          </div>
        </div>
      )}

      {/* ── Feedback tab ── */}
      {activeTab === 'feedback' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-gray-200">
            {feedbackSubmitted ? (
              <div className="flex flex-col items-center py-8 text-center">
                <svg className="h-12 w-12 text-green-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                </svg>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">Thank you for your feedback!</h3>
                <p className="mt-1 text-sm text-gray-500">We appreciate your input.</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-gray-900">How was your experience?</h3>
                <div className="mt-4 flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= (hoverRating || rating)
                    return (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-0.5 transition-transform hover:scale-110"
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      >
                        <svg
                          className={`h-8 w-8 transition-colors ${filled ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
                          viewBox="0 0 20 20"
                          fill={filled ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          strokeWidth="1"
                          aria-hidden="true"
                        >
                          <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z" clipRule="evenodd" />
                        </svg>
                      </button>
                    )
                  })}
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700">Tell us more (optional)</label>
                  <textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Share your thoughts, suggestions, or report an issue..."
                    className="mt-1 min-h-[120px] w-full rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm font-normal text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <button
                  onClick={() => setFeedbackSubmitted(true)}
                  className="mt-4 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
                >
                  Submit Feedback
                </button>
              </>
            )}
          </div>
        </div>
      )}
      </div>
      )}
    </div>
  )
}

function getResponseTimes(messages: Array<{ conversation_id: string; sender_id: string; created_at: string }>, userId: string) {
  const pendingMessages = new Map<string, number>()
  const responseTimes: number[] = []

  for (const message of messages) {
    const timestamp = new Date(message.created_at).getTime()
    if (message.sender_id === userId) {
      const incomingAt = pendingMessages.get(message.conversation_id)
      if (incomingAt !== undefined) {
        responseTimes.push((timestamp - incomingAt) / 60_000)
        pendingMessages.delete(message.conversation_id)
      }
    } else if (!pendingMessages.has(message.conversation_id)) {
      pendingMessages.set(message.conversation_id, timestamp)
    }
  }

  return responseTimes
}

function formatResponseTime(minutes: number | null) {
  if (minutes === null) return '—'
  const roundedMinutes = Math.round(minutes)
  if (roundedMinutes < 60) return `${roundedMinutes} min`
  const hours = Math.floor(roundedMinutes / 60)
  const remainingMinutes = roundedMinutes % 60
  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`
}

function formatActivityTime(date: string) {
  return new Intl.DateTimeFormat('en-KE', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="text-sm text-gray-700">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-4 focus:ring-blue-300 ${
          checked ? 'bg-blue-600' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 translate-y-px transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </label>
  )
}
