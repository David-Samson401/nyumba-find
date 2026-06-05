'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import RippleButton from '@/app/components/ripple-button'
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

interface Props {
  conversationId: string
  onMobileBack?: () => void
}

export default function ChatThread({ conversationId, onMobileBack }: Props) {
  const conv = MOCK_CONVERSATIONS.find((c) => c.id === conversationId)
  const [messages, setMessages] = useState<Message[]>(conv?.messages ?? [])
  const [newMsg, setNewMsg] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)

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
  }, [conversationId, conv?.messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!conv) return null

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
    <div ref={chatRef} className="flex h-full flex-col bg-white sm:rounded-r-2xl chat-enter">
      {/* Chat header — sticky */}
      <div className="flex shrink-0 items-center gap-3 border-b border-gray-200 px-4 py-3">
        <button onClick={onMobileBack} className="sm:hidden text-gray-400 hover:text-gray-600" aria-label="Back to conversations">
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

      {/* Messages area — scrollable */}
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

      {/* Input area — fixed at bottom */}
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
          onClick={send}
          disabled={!newMsg.trim()}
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
