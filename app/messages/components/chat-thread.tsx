'use client'

import { useState, useRef, useEffect } from 'react'
import RippleButton from '@/app/components/ripple-button'
import { supabase } from '@/app/lib/supabase/client'
import { useAuth } from '@/app/components/auth-provider'
import { getMessages, sendMessage, markConversationRead, deleteMessage, type Message } from '../actions'

function timeFmt(dateStr: string): string {
  const d = new Date(dateStr)
  const h = d.getHours()
  const m = d.getMinutes().toString().padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${m} ${ampm}`
}

interface Props {
  conversationId: string
  onBack?: () => void
}

export default function ChatThread({ conversationId, onBack }: Props) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [newMsg, setNewMsg] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    setLoading(true)
    setNewMsg('')
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        setLoading(false)
        return
      }
      const data = await getMessages(conversationId, user.id, session.access_token)
      if (!cancelled) {
        setMessages(data)
        setLoading(false)
      }

      // Mark messages from the other party as read, then refresh header badges
      await markConversationRead(conversationId, user.id, session.access_token)
      window.dispatchEvent(new Event('nyumba:unread-updated'))
    })()
    return () => { cancelled = true }
  }, [conversationId, user])

  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages])

  async function handleSend() {
    const trimmed = newMsg.trim()
    if (!trimmed || sending) return
    setSending(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || !user) return
      await sendMessage(conversationId, trimmed, user.id, session.access_token)
      setNewMsg('')
      const updated = await getMessages(conversationId, user.id, session.access_token)
      setMessages(updated)
    } catch (err) {
      console.error('[ChatThread] send error:', err)
    }
    setSending(false)
  }

  async function handleDeleteMessage(id: string) {
    if (!user) return
    if (!confirm('Delete this message?')) return
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      await deleteMessage(id, user.id, session.access_token)
      setMessages((prev) => prev.filter((m) => m.id !== id))
    } catch (err) {
      console.error('[ChatThread] delete error:', err)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const hasMessages = messages.length > 0

  return (
    <div className="flex h-full flex-col bg-white sm:rounded-r-2xl">
      <div className="flex shrink-0 items-center gap-3 border-b border-gray-200 px-4 py-3">
        <button onClick={onBack} className="sm:hidden inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-700" aria-label="Back">
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" /></svg>
          <span className="text-sm font-medium">Back</span>
        </button>
        <button onClick={onBack} className="hidden sm:inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-700" aria-label="Back">
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" /></svg>
          <span className="text-sm font-medium">Back</span>
        </button>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900">Conversation</p>
          <p className="truncate text-xs text-gray-500">Messages</p>
        </div>
      </div>

      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <svg className="h-6 w-6 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : !hasMessages ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <svg className="mb-3 h-10 w-10 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-gray-500">No messages yet</p>
            <p className="mt-1 text-xs text-gray-400">Send a message to start the conversation</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`mb-3 flex group ${msg.is_me ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] ${msg.is_me ? 'order-1' : ''}`}>
                <div className={`relative rounded-2xl px-4 py-2.5 text-sm ${
                  msg.is_me
                    ? 'rounded-br-sm bg-blue-600 text-white'
                    : 'rounded-bl-sm bg-gray-100 text-gray-900'
                }`}>
                  {msg.content}
                  {msg.is_me && (
                    <button
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="absolute -top-2 -right-2 hidden h-5 w-5 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm ring-1 ring-gray-200 opacity-0 transition-opacity group-hover:flex group-hover:opacity-100 hover:text-red-600 hover:ring-red-200"
                      aria-label="Delete message"
                    >
                      <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
                <div className={`mt-0.5 flex items-center gap-1.5 ${msg.is_me ? 'justify-end' : ''}`}>
                  <p className="text-[11px] text-gray-400">
                    {timeFmt(msg.created_at)}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex shrink-0 items-end gap-2 border-t border-gray-200 px-4 py-3">
        <textarea
          value={newMsg}
          onChange={(e) => setNewMsg(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          rows={1}
          className="flex-1 resize-none rounded-full bg-gray-100 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <RippleButton
          onClick={handleSend}
          disabled={!newMsg.trim() || sending}
          variant="primary"
          className="h-10 w-10 shrink-0 rounded-full p-0 flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
          aria-label="Send message"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M3.105 2.288a.75.75 0 0 0-.826.95l1.414 4.926A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.897 28.897 0 0 0 15.293-7.155.75.75 0 0 0 0-1.114A28.897 28.897 0 0 0 3.105 2.288Z" />
          </svg>
        </RippleButton>
      </div>
    </div>
  )
}
