'use client'

import { useState } from 'react'
import ConversationSidebar from './components/conversation-sidebar'
import ChatThread from './components/chat-thread'

export default function MessagesPage() {
  const [activeId, setActiveId] = useState('conv_1')
  const [showSidebar, setShowSidebar] = useState(true)

  function handleSelect(id: string) {
    setActiveId(id)
    setShowSidebar(false)
  }

  function handleMobileBack() {
    setShowSidebar(true)
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-65px)] max-w-6xl flex-col sm:flex-row sm:px-4 sm:pt-4">
      {/* Conversation sidebar */}
      <div className={`${showSidebar ? 'flex' : 'hidden'} sm:flex sm:w-80 sm:shrink-0 flex-col border-r border-gray-200 bg-white sm:rounded-l-2xl`}>
        <ConversationSidebar
          activeId={activeId}
          onSelect={handleSelect}
          onClose={() => setShowSidebar(false)}
        />
      </div>

      {/* Chat thread — only rendered when a conversation is selected */}
      <div className={`${showSidebar ? 'hidden' : 'flex'} sm:flex flex-1 flex-col overflow-hidden`}>
        <ChatThread
          conversationId={activeId}
          onMobileBack={handleMobileBack}
        />
      </div>
    </div>
  )
}
