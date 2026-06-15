export async function geocodeLocation(query: string): Promise<{ lat: number; lng: number } | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', Nairobi, Kenya')}&limit=1`
  const res = await fetch(url, { headers: { 'User-Agent': 'NyumbaFind/1.0' } })
  if (!res.ok) return null
  const data = await res.json()
  if (!Array.isArray(data) || !data.length) return null
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
}
