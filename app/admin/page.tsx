'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/app/lib/supabase/client'
import { useAuth } from '@/app/components/auth-provider'
import StatsCard from '@/app/dashboard/components/stats-card'

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalListings: 0,
    totalUsers: 0,
    pendingReports: 0,
    occupiedListings: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const fetchStats = async () => {
      const [listingsRes, profilesRes, reportsRes] = await Promise.all([
        supabase.from('listings').select('id, status', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('reported_listings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ])

      const { data: allListings } = await supabase.from('listings').select('status')

      setStats({
        totalListings: listingsRes.count ?? 0,
        totalUsers: profilesRes.count ?? 0,
        pendingReports: reportsRes.count ?? 0,
        occupiedListings: (allListings ?? []).filter((l) => l.status === 'occupied').length,
      })
      setLoading(false)
    }
    fetchStats()
  }, [user])

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[100px] animate-pulse rounded-2xl bg-gray-200" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Admin Overview</h1>
      <p className="mt-1 text-sm text-gray-500">Platform statistics at a glance</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <StatsCard
          label="Total Listings"
          value={stats.totalListings}
          icon={
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M11.664 1.252a.98.98 0 0 0-1.328 0l-8 7.2a.98.98 0 0 0 .592 1.712h.404l.916 7.292a1 1 0 0 0 .992.877h4.26a1 1 0 0 0 .5-.134v-5.2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5.2a1 1 0 0 0 .5.134h4.26a1 1 0 0 0 .992-.877l.916-7.292h.404a.98.98 0 0 0 .592-1.712l-8-7.2Z" clipRule="evenodd" />
            </svg>
          }
        />
        <StatsCard
          label="Total Users"
          value={stats.totalUsers}
          icon={
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M7 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM14.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.615 16.428a1.224 1.224 0 0 1-.569-1.175 6.002 6.002 0 0 1 11.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 0 1 7 18a9.953 9.953 0 0 1-5.385-1.572ZM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 0 0-1.588-3.755 4.502 4.502 0 0 1 5.874 2.636.818.818 0 0 1-.36.98A7.465 7.465 0 0 1 14.5 16Z" />
            </svg>
          }
        />
        <StatsCard
          label="Pending Reports"
          value={stats.pendingReports}
          icon={
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 2a.75.75 0 0 1 .75.75v.258a33.186 33.186 0 0 1 6.668.83.75.75 0 0 1-.336 1.461 31.28 31.28 0 0 0-1.103-.24l1.702 7.545a.75.75 0 0 1-.326.782A3.5 3.5 0 0 1 14.5 15h-5a3.5 3.5 0 0 1-2.605-1.364.75.75 0 0 1-.326-.782L8.27 5.31a33.467 33.467 0 0 0-4.393.576.75.75 0 0 1-.248-1.48 34.66 34.66 0 0 1 5.621-.905V2.75A.75.75 0 0 1 10 2Z" clipRule="evenodd" />
            </svg>
          }
        />
        <StatsCard
          label="Occupied Listings"
          value={stats.occupiedListings}
          icon={
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M13.5 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM11 6.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM16 8.25a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM13.5 10.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM11 14.25a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM16 15.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" clipRule="evenodd" />
            </svg>
          }
        />
      </div>
    </div>
  )
}
