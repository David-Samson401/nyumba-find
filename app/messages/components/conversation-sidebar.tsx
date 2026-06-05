'use client'

import { MOCK_CONVERSATIONS } from '../mock-data'

interface Props {
  activeId: string
  onSelect: (id: string) => void
  onClose?: () => void
}

export default function ConversationSidebar({ activeId, onSelect, onClose }: Props) {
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
        {MOCK_CONVERSATIONS.map((c) => (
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
          </div>
        ))}
      </div>
    </>
  )
}
