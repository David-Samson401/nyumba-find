'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MOCK_CONVERSATIONS } from './mock-data'

export default function MessagesPage() {
  const [conversations] = useState(MOCK_CONVERSATIONS)

  if (conversations.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
        <div className="mt-28 flex flex-col items-center justify-center text-center">
          <svg className="mb-4 h-16 w-16 text-gray-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
          </svg>
          <h2 className="text-lg font-semibold text-gray-900">No messages yet</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">When someone contacts you about a listing, it&apos;ll appear here.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Messages</h1>
      <ul className="space-y-1">
        {conversations.map((c) => (
          <li key={c.id}>
            <Link
              href={`/messages/${c.id}`}
              className="flex items-start gap-4 rounded-xl bg-white p-4 ring-1 ring-gray-200 transition hover:bg-gray-50"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-base font-bold text-white">
                {c.participantName.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-900">{c.participantName}</p>
                  <p className="shrink-0 text-xs text-gray-400">{c.lastMessageTime}</p>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Re: {c.listingTitle}</p>
                <p className="mt-1 text-sm text-gray-500 truncate">{c.lastMessage}</p>
              </div>
              {c.unreadCount > 0 && (
                <span className="ml-2 mt-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {c.unreadCount}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
