'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useParams, notFound } from 'next/navigation'
import { MOCK_CONVERSATIONS, type Message } from '../mock-data'

function timeFmt(d: Date): string {
  const h = d.getHours()
  const m = d.getMinutes().toString().padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${m} ${ampm}`
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function dateLabel(d: Date, prev?: Date): string | null {
  if (!prev) return 'Today'
  if (!isSameDay(d, prev)) return 'Older messages'
  return null
}

export default function ChatPage() {
  const params = useParams()
  const id = params.conversationId as string
  const conv = MOCK_CONVERSATIONS.find((c) => c.id === id)
  const [messages, setMessages] = useState<Message[]>(conv?.messages ?? [])
  const [newMsg, setNewMsg] = useState('')
  const [showSidebar, setShowSidebar] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Trigger fade/slide animation when conversation changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(conv?.messages ?? [])
    setNewMsg('')
    const el = chatRef.current
    if (el) {
      el.classList.remove('chat-enter')
      void el.offsetWidth
      el.classList.add('chat-enter')
    }
  }, [id, conv?.messages])

  if (!conv) return notFound()

  function send() {
    const trimmed = newMsg.trim()
    if (!trimmed) return
    const msg: Message = {
      id: `m${Date.now()}`,
      senderId: 'me',
      senderName: 'You',
      content: trimmed,
      timestamp: new Date(),
      isMe: true,
    }
    setMessages((prev) => [...prev, msg])
    setNewMsg('')
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-65px)] max-w-6xl flex-col sm:flex-row sm:px-4 sm:pt-4">
      {/* Conversation sidebar — hidden on mobile unless toggled */}
      <div className={`${showSidebar ? 'flex' : 'hidden'} sm:flex sm:w-80 sm:shrink-0 flex-col border-r border-gray-200 bg-white sm:rounded-l-2xl`}>
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">Messages</h2>
          <button onClick={() => setShowSidebar(false)} className="sm:hidden text-gray-400 hover:text-gray-600" aria-label="Close sidebar">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.22 5.22a.75.75 0 0 1 1.06 0L10 8.94l3.72-3.72a.75.75 0 1 1 1.06 1.06L11.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06L10 11.06l-3.72 3.72a.75.75 0 0 1-1.06-1.06L8.94 10 5.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {MOCK_CONVERSATIONS.map((c) => (
            <Link
              key={c.id}
              href={`/messages/${c.id}`}
              className={`flex items-start gap-3 px-4 py-3 transition-all duration-200 hover:bg-gray-50 border-l-4 ${
                c.id === id ? 'border-blue-600 bg-blue-50' : 'border-transparent'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                {c.participantName.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-medium text-gray-900">{c.participantName}</p>
                  <p className="shrink-0 text-[11px] text-gray-400">{c.lastMessageTime}</p>
                </div>
                <p className="truncate text-xs text-gray-500">{c.listingTitle}</p>
              </div>
              {c.unreadCount > 0 && (
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {c.unreadCount}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* Chat thread */}
      <div ref={chatRef} className="flex flex-1 flex-col bg-white sm:rounded-r-2xl chat-enter">
        {/* Chat header */}
        <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3">
          <button onClick={() => setShowSidebar(true)} className="sm:hidden text-gray-400 hover:text-gray-600" aria-label="Open conversations">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" /></svg>
          </button>
          <Link href="/messages" className="hidden sm:flex text-gray-400 hover:text-gray-600" aria-label="Back to messages">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" /></svg>
          </Link>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
            {conv.participantName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900">{conv.participantName}</p>
            <p className="truncate text-xs text-gray-500">Re: {conv.listingTitle}</p>
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.map((msg, i) => (
            <div key={msg.id}>
              {dateLabel(msg.timestamp, i > 0 ? messages[i - 1].timestamp : undefined) && (
                <p className="my-4 text-center text-xs text-gray-400">── {dateLabel(msg.timestamp, i > 0 ? messages[i - 1].timestamp : undefined)} ──</p>
              )}
              <div className={`mb-3 flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] ${msg.isMe ? 'order-1' : ''}`}>
                  <div className={`rounded-2xl px-4 py-2.5 text-sm ${
                    msg.isMe
                      ? 'rounded-br-sm bg-blue-600 text-white'
                      : 'rounded-bl-sm bg-gray-100 text-gray-900'
                  }`}>
                    {msg.content}
                  </div>
                  <p className={`mt-0.5 text-[11px] text-gray-400 ${msg.isMe ? 'text-right' : ''}`}>
                    {timeFmt(msg.timestamp)}
                  </p>
                </div>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="flex items-end gap-2 border-t border-gray-200 px-4 py-3">
          <textarea
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 resize-none rounded-full bg-gray-100 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={send}
            disabled={!newMsg.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700 disabled:opacity-50"
            aria-label="Send message"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3.105 2.288a.75.75 0 0 0-.826.95l1.414 4.926A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.897 28.897 0 0 0 15.293-7.155.75.75 0 0 0 0-1.114A28.897 28.897 0 0 0 3.105 2.288Z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
