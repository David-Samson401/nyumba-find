'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/app/lib/supabase/client'
import { useAuth } from '@/app/components/auth-provider'
import { getConversations, type Conversation } from '../actions'

interface Props {
  activeId: string
  onSelect: (id: string) => void
  onClose?: () => void
}

function timeAgo(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const seconds = Math.floor((now - then) / 1000)
  if (seconds < 60) return 'now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return `${Math.floor(days / 7)}w`
}

export default function ConversationSidebar({ activeId, onSelect, onClose }: Props) {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        setLoading(false)
        return
      }
      const data = await getConversations(user.id, session.access_token)
      if (!cancelled) {
        setConversations(data)
        setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [user])

  return (
    <>
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <h2 className="text-sm font-semibold text-gray-900">Messages</h2>
        {onClose && (
          <button onClick={onClose} className="sm:hidden text-gray-400 hover:text-gray-600" aria-label="Close sidebar">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.22 5.22a.75.75 0 0 1 1.06 0L10 8.94l3.72-3.72a.75.75 0 1 1 1.06 1.06L11.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06L10 11.06l-3.72 3.72a.75.75 0 0 1-1.06-1.06L8.94 10 5.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <svg className="h-6 w-6 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <svg className="mb-3 h-10 w-10 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-gray-500">No messages yet</p>
            <p className="mt-1 text-xs text-gray-400">Contact a landlord to start a conversation</p>
          </div>
        ) : (
          conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`flex cursor-pointer items-start gap-3 px-4 py-3 border-l-4 transition-all duration-200 ${
                c.id === activeId
                  ? 'border-blue-600 bg-blue-50 shadow-sm shadow-blue-400/10'
                  : 'border-transparent hover:bg-blue-50 hover:shadow-sm hover:shadow-blue-400/10'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                {c.participant_name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-medium text-gray-900">{c.participant_name}</p>
                  <p className="shrink-0 text-[11px] text-gray-400">
                    {c.last_message_at ? timeAgo(c.last_message_at) : ''}
                  </p>
                </div>
                <p className="truncate text-xs text-gray-500">{c.listing_title || c.last_message}</p>
              </div>
              {c.unread_count > 0 && (
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {c.unread_count}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </>
  )
}
