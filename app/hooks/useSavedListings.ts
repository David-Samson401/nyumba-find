'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '@/app/components/auth-provider'
import { supabase } from '@/app/lib/supabase/client'

export function useSavedListings() {
  const { user, isLoading: authLoading } = useAuth()
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lastUserId = useRef<string | null>(null)

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      setSavedIds([])
      setHydrated(true)
      setError(null)
      lastUserId.current = null
      return
    }

    // Prevent duplicate fetches for the same user
    if (lastUserId.current === user.id && hydrated) return
    lastUserId.current = user.id

    let cancelled = false

    ;(async () => {
      setError(null)
      const { data, error: fetchError } = await supabase
        .from('saved_listings')
        .select('listing_id')
        .eq('user_id', user.id)

      if (cancelled) return

      if (fetchError) {
        if (fetchError.code === '403' || fetchError.message.includes('permission denied')) {
          console.error('[useSavedListings] Permission denied. Check RLS policies for saved_listings table.')
        } else {
          console.error('[useSavedListings] fetch error:', fetchError.message)
        }
        setError(fetchError.message)
        setSavedIds([])
      } else {
        setSavedIds((data ?? []).map((r) => r.listing_id))
      }
      setHydrated(true)
    })()

    return () => {
      cancelled = true
    }
  }, [user?.id, authLoading])

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds]
  )

  const toggleSaved = useCallback(
    async (id: string) => {
      if (!user) return
      if (savedIds.includes(id)) {
        setSavedIds((prev) => prev.filter((x) => x !== id))
        const { error: delError } = await supabase
          .from('saved_listings')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', id)
        if (delError) {
          setSavedIds((prev) => [...prev, id])
          console.error('[useSavedListings] delete error:', delError.message)
        }
      } else {
        setSavedIds((prev) => [...prev, id])
        const { error: insError } = await supabase
          .from('saved_listings')
          .insert({ user_id: user.id, listing_id: id })
        if (insError) {
          setSavedIds((prev) => prev.filter((x) => x !== id))
          console.error('[useSavedListings] insert error:', insError.message)
        }
      }
    },
    [user, savedIds]
  )

  const removeSaved = useCallback(
    (id: string) => {
      toggleSaved(id)
    },
    [toggleSaved]
  )

  const clearAll = useCallback(async () => {
    if (!user) return
    setSavedIds([])
    const { error: clrError } = await supabase
      .from('saved_listings')
      .delete()
      .eq('user_id', user.id)
    if (clrError) {
      console.error('[useSavedListings] clearAll error:', clrError.message)
    }
  }, [user])

  return { savedIds, isSaved, toggleSaved, removeSaved, clearAll, hydrated, error }
}
