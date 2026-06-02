'use client'

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'nyumba-saved-ids'

function loadSavedIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.filter((v): v is string => typeof v === 'string')
    return []
  } catch {
    return []
  }
}

function persistSavedIds(ids: string[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

export function useSavedListings() {
  const [savedIds, setSavedIds] = useState<string[]>(() => [])

  // Hydrate from localStorage after mount (SSR-safe)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSavedIds(loadSavedIds())

    function onStorageChange(e: StorageEvent) {
      if (e.key === STORAGE_KEY) {
        setSavedIds(loadSavedIds())
      }
    }
    window.addEventListener('storage', onStorageChange)
    return () => window.removeEventListener('storage', onStorageChange)
  }, [])

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds]
  )

  const toggleSaved = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        persistSavedIds(next)
        return next
      })
    },
    []
  )

  const removeSaved = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const next = prev.filter((x) => x !== id)
        persistSavedIds(next)
        return next
      })
    },
    []
  )

  const clearAll = useCallback(() => {
    setSavedIds([])
    persistSavedIds([])
  }, [])

  return { savedIds, isSaved, toggleSaved, removeSaved, clearAll }
}
