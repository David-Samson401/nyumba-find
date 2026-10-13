export async function geocodeAddress(query: string): Promise<{ lat: number; lng: number } | null> {
  const trimmed = query.trim()
  if (!trimmed) return null

  const searchQuery = trimmed.toLowerCase().includes('kenya') ? trimmed : `${trimmed}, Kenya`

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&countrycodes=ke`

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'NyumbaFind/1.0 (rental platform)',
      },
    })
    if (!res.ok) return null
    const data = (await res.json()) as Array<{ lat: string; lon: string }>
    if (!Array.isArray(data) || data.length === 0) return null
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  } catch {
    return null
  }
}

export const geocodeLocation = geocodeAddress