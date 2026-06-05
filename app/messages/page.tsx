'use client'

import { useState } from 'react'
import { useAuth } from '@/app/components/auth-provider'
import { useRouter } from 'next/navigation'
import ConversationSidebar from './components/conversation-sidebar'
import ChatThread from './components/chat-thread'

export default function MessagesPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [activeId, setActiveId] = useState('conv_1')
  const [showSidebar, setShowSidebar] = useState(true)

  function handleSelect(id: string) {
    setActiveId(id)
    setShowSidebar(false)
  }

  function handleMobileBack() {
    setShowSidebar(true)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <svg className="h-8 w-8 animate-spin text-blue-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
            <p className="mt-1 text-sm text-gray-500">Chat with tenants and landlords</p>
          </div>
        </div>
        <div className="mt-8 rounded-2xl bg-white p-12 text-center ring-1 ring-gray-200">
          <svg className="mx-auto mb-3 h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
          </svg>
          <h3 className="mb-1 text-lg font-semibold text-gray-900">Please sign in</h3>
          <p className="mb-4 text-gray-500">Sign in to send and receive messages</p>
          <button
            onClick={() => router.push('/login?redirect=/messages')}
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-65px)] max-w-6xl flex-col sm:flex-row sm:px-4 sm:pt-4">
      <div className={`${showSidebar ? 'flex' : 'hidden'} sm:flex sm:w-80 sm:shrink-0 flex-col border-r border-gray-200 bg-white sm:rounded-l-2xl`}>
        <ConversationSidebar
          activeId={activeId}
          onSelect={handleSelect}
          onClose={() => setShowSidebar(false)}
        />
      </div>
      <div className={`${showSidebar ? 'hidden' : 'flex'} sm:flex flex-1 flex-col overflow-hidden`}>
        <ChatThread
          conversationId={activeId}
          onMobileBack={handleMobileBack}
        />
      </div>
    </div>
  )
}
