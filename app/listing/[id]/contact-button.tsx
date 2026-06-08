'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/components/auth-provider'
import { supabase } from '@/app/lib/supabase/client'
import { createConversation } from '@/app/messages/actions'

export default function ContactLandlordButton({ listingId }: { listingId: string }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function handleContact() {
    if (sending) return
    setError('')

    if (!user) {
      router.push(`/login?redirect=/listing/${listingId}`)
      return
    }

    setSending(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')
      const conversationId = await createConversation(listingId, user.id, session.access_token)
      router.push(`/messages?c=${conversationId}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      setError(message)
      setSending(false)
    }
  }

  if (isLoading) {
    return (
      <button
        disabled
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-400 px-6 py-3 text-sm font-semibold text-white sm:w-auto"
      >
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading...
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleContact}
        disabled={sending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30 disabled:opacity-50 sm:w-auto"
      >
        {sending ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Opening chat...
          </>
        ) : user ? (
          <>
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M3.43 2.524A41.29 41.29 0 0 1 10 2c2.236 0 4.43.18 6.57.524 1.437.231 2.43 1.49 2.43 2.902v5.148c0 1.413-.993 2.67-2.43 2.902a41.202 41.202 0 0 1-5.183.501.78.78 0 0 0-.528.224l-3.579 3.58A.75.75 0 0 1 6 15.25v-3.443a41.033 41.033 0 0 1-2.57-.33C1.993 11.244 1 9.987 1 8.573V5.426c0-1.413.993-2.67 2.43-2.902Z" clipRule="evenodd" />
            </svg>
            Message Owner
          </>
        ) : (
          'Sign in to contact'
        )}
      </button>
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  )
}
