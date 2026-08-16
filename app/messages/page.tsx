'use client'

import { Suspense, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/app/components/auth-provider'
import { useRouter } from 'next/navigation'
import ConversationSidebar from './components/conversation-sidebar'
import ChatThread from './components/chat-thread'

function MessagesContent() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const convFromUrl = searchParams.get('c')
  const [activeId, setActiveId] = useState(convFromUrl || '')
  const [showSidebar, setShowSidebar] = useState(!convFromUrl)
  const openedExternally = useRef(!!convFromUrl)

  function handleSelect(id: string) {
    setActiveId(id)
    setShowSidebar(false)
    openedExternally.current = false
    router.replace(`/messages?c=${id}`, { scroll: false })
  }

  function handleBack() {
    if (openedExternally.current && window.history.length > 1) {
      router.back()
      return
    }
    setActiveId('')
    setShowSidebar(true)
    router.replace('/messages', { scroll: false })
  }

  function handleBackFromList() {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.replace('/', { scroll: false })
    }
  }

  function handleConversationDelete(id: string) {
    if (activeId === id) {
      setActiveId('')
    }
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
          onClose={handleBackFromList}
          onDelete={handleConversationDelete}
        />
      </div>
      <div className={`${showSidebar ? 'hidden' : 'flex'} sm:flex flex-1 flex-col overflow-hidden`}>
        {activeId ? (
          <ChatThread
            conversationId={activeId}
            onBack={handleBack}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center bg-white sm:rounded-r-2xl">
            <svg className="mb-3 h-12 w-12 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
            </svg>
            <p className="text-sm font-medium text-gray-500">Select a conversation</p>
            <p className="mt-1 text-xs text-gray-400">Choose a chat from the sidebar to get started</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesContent />
    </Suspense>
  )
}
