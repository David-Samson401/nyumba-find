'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/app/lib/supabase/client'
import { useAuth } from '@/app/components/auth-provider'
import { getConversations, deleteConversation, type Conversation } from '../actions'

interface Props {
  activeId: string
  onSelect: (id: string) => void
  onClose?: () => void
  onDelete?: (id: string) => void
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

export default function ConversationSidebar({ activeId, onSelect, onClose, onDelete }: Props) {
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

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation() // Prevent selecting the conversation
    if (!user) return
    if (!confirm('Delete this conversation? This cannot be undone.')) return
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      await deleteConversation(id, user.id, session.access_token)
      setConversations(prev => prev.filter(c => c.id !== id))
      if (onDelete) onDelete(id)
    } catch (err) {
      console.error('[ConversationSidebar] delete error:', err)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
        {onClose && (
          <button onClick={onClose} className="inline-flex items-center gap-1.5 text-gray-500 transition hover:text-gray-700" aria-label="Back">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" /></svg>
            <span className="text-sm font-medium">Back</span>
          </button>
        )}
        <h2 className="text-sm font-semibold text-gray-900">Messages</h2>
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
              className={`group flex cursor-pointer items-start gap-3 px-4 py-3 border-l-4 transition-all duration-200 ${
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
              <div className="flex shrink-0 items-center gap-2">
                {c.unread_count > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                    {c.unread_count}
                  </span>
                )}
                <button
                  onClick={(e) => handleDelete(c.id, e)}
                  className="text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-600"
                  aria-label="Delete conversation"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
