'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { supabase } from '@/app/lib/supabase/client'
import { useAuth } from '@/app/components/auth-provider'
import { resolveReport, deleteReport } from '../actions'

type Report = {
  id: string
  listing_id: string
  reporter_id: string
  reason: string
  status: string
  created_at: string
  listing?: { title: string; location: string; images: string[] } | null
  reporter?: { full_name: string | null; email: string | null } | null
}

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  reviewed: 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
}

export default function AdminReportsPage() {
  const { user, session } = useAuth()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('pending')

  const fetchReports = useCallback(async () => {
    let query = supabase
      .from('reported_listings')
      .select('*, listing:listings(title, location, images)')
      .order('created_at', { ascending: false })

    if (filter !== 'all') query = query.eq('status', filter)
    const { data } = await query

    // Fetch reporter profiles separately since FK points to auth.users, not profiles
    const reports = (data ?? []) as Report[]
    const reporterIds = reports.map((r) => r.reporter_id).filter(Boolean)
    if (reporterIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', reporterIds)
      const profileMap = new Map((profiles ?? []).map((p: any) => [p.id, p]))
      for (const report of reports) {
        report.reporter = profileMap.get(report.reporter_id) ?? null
      }
    }

    setReports(reports)
    setLoading(false)
  }, [filter])

  useEffect(() => {
    if (!user) return
    fetchReports()
  }, [user, fetchReports])

  async function handleResolve(id: string, status: 'reviewed' | 'resolved') {
    if (!session?.access_token) return
    const res = await resolveReport(id, status, session.access_token)
    if (res.success) {
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
    } else {
      alert(res.message)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this report?')) return
    if (!session?.access_token) return
    const res = await deleteReport(id, session.access_token)
    if (res.success) {
      setReports((prev) => prev.filter((r) => r.id !== id))
    } else {
      alert(res.message)
    }
  }

  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="mt-1 text-sm text-gray-500">Review and manage reported listings</p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex gap-2">
        {['pending', 'reviewed', 'resolved', 'all'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-[100px] animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 2a.75.75 0 0 1 .75.75v.258a33.186 33.186 0 0 1 6.668.83.75.75 0 0 1-.336 1.461 31.28 31.28 0 0 0-1.103-.24l1.702 7.545a.75.75 0 0 1-.326.782A3.5 3.5 0 0 1 14.5 15h-5a3.5 3.5 0 0 1-2.605-1.364.75.75 0 0 1-.326-.782L8.27 5.31a33.467 33.467 0 0 0-4.393.576.75.75 0 0 1-.248-1.48 34.66 34.66 0 0 1 5.621-.905V2.75A.75.75 0 0 1 10 2Z" clipRule="evenodd" />
          </svg>
          <h3 className="mt-3 text-sm font-medium text-gray-900">No reports</h3>
          <p className="mt-1 text-sm text-gray-500">No {filter === 'all' ? '' : filter + ' '}reports to show.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        statusStyles[report.status] ?? 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(report.created_at).toLocaleDateString('en-KE', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-medium text-gray-900">
                    Reason: <span className="font-normal text-gray-600">{report.reason}</span>
                  </p>

                  {report.listing && (
                    <Link
                      href={`/listing/${report.listing_id}`}
                      className="mt-1 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
                    >
                      {report.listing.images?.[0] && (
                        <img
                          src={report.listing.images[0]}
                          alt=""
                          className="h-6 w-6 rounded object-cover"
                        />
                      )}
                      {report.listing.title}
                    </Link>
                  )}

                  {report.reporter && (
                    <p className="mt-1 text-xs text-gray-400">
                      Reported by: {report.reporter.full_name || report.reporter.email || 'Unknown'}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {report.status === 'pending' && (
                    <button
                      onClick={() => handleResolve(report.id, 'reviewed')}
                      className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
                    >
                      Mark Reviewed
                    </button>
                  )}
                  {report.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolve(report.id, 'resolved')}
                      className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-100"
                    >
                      Resolve
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(report.id)}
                    className="rounded-lg p-1.5 text-red-400 transition hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete report"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 0 0-.894.553L7.382 4H4a1 1 0 0 0 0 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6a1 1 0 1 0 0-2h-3.382l-.724-1.447A1 1 0 0 0 11 2H9Z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
