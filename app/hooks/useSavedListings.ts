'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/app/components/auth-provider'
import { supabase } from '@/app/lib/supabase/client'

export function useSavedListings() {
  const { user } = useAuth()
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [hydrated, setHydrated] = useState(false)

  // Fetch saved IDs from Supabase
  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSavedIds([])
      setHydrated(true)
      return
    }
    ;(async () => {
      const { data } = await supabase
        .from('saved_listings')
        .select('listing_id')
        .eq('user_id', user.id)

      setSavedIds((data ?? []).map((r) => r.listing_id))
      setHydrated(true)
    })()
  }, [user])

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds]
  )

  const toggleSaved = useCallback(
    async (id: string) => {
      if (!user) return
      if (savedIds.includes(id)) {
        setSavedIds((prev) => prev.filter((x) => x !== id))
        await supabase
          .from('saved_listings')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', id)
      } else {
        setSavedIds((prev) => [...prev, id])
        await supabase
          .from('saved_listings')
          .insert({ user_id: user.id, listing_id: id })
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
    await supabase.from('saved_listings').delete().eq('user_id', user.id)
  }, [user])

  return { savedIds, isSaved, toggleSaved, removeSaved, clearAll, hydrated }
}
