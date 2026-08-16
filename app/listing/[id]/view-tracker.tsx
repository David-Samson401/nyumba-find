'use client'

import { useEffect } from 'react'
import { supabase } from '@/app/lib/supabase/client'

export default function ViewTracker({ listingId }: { listingId: string }) {
  useEffect(() => {
    // Prevent double-counting on refresh
    const storageKey = `viewed_listing_${listingId}`
    const hasViewed = sessionStorage.getItem(storageKey)
    
    if (hasViewed) return
    
    // Mark as viewed
    sessionStorage.setItem(storageKey, 'true')
    
    // Increment view count
    async function trackView() {
      try {
        await supabase.rpc('increment_views', { p_listing_id: listingId })
      } catch (err) {
        console.error('[ViewTracker] Failed to increment views:', err)
      }
    }
    
    trackView()
  }, [listingId])
  
  return null
}
