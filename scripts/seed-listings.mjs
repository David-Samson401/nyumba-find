// scripts/seed-listings.mjs — Run with: node scripts/seed-listings.mjs --yes
// Uses Node.js built-in fetch — no npm install required.

import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'
import { createInterface } from 'readline'

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env.local')
  if (!existsSync(envPath)) { console.error('Missing .env.local'); process.exit(1) }
  const vars = {}
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    vars[trimmed.slice(0, eqIdx)] = trimmed.slice(eqIdx + 1)
  }
  return vars
}

const env = loadEnv()
const BASE = env.NEXT_PUBLIC_SUPABASE_URL
const KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const headers = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
}

async function supabase(method, path, body) {
  const res = await fetch(`${BASE}/rest/v1/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`${res.status} ${res.statusText}: ${err}`)
  }
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

const IMG = (n) => `https://picsum.photos/seed/apt${n}/800/600`

const CBD = {
  Kilimani: 4.2, Westlands: 5.1, Thika: 18.5, Ruaka: 12.3, 'South B': 5.4,
  Juja: 20.1, Lavington: 6.2, Kileleshwa: 4.7, 'Ngong Road': 7.0, Pipeline: 10.3,
  Embakasi: 15.2, Kasarani: 11.0, Kinoo: 19.4, Uthiru: 13.1, Roysambu: 9.8,
}

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function sample(arr, count) { return [...arr].sort(() => 0.5 - Math.random()).slice(0, count) }
function daysAgo(d) { const dt = new Date(); dt.setDate(dt.getDate() - d); return dt.toISOString() }

const listings = [
  { title: 'Cozy bedsitter near Thika Road', price: 9500, location: 'Thika', water: 'intermittent', beds: 0, featured: false, status: 'available' },
  { title: 'Modern 2-bedroom with balcony in Kilimani', price: 55000, location: 'Kilimani', water: 'constant', beds: 2, featured: true, status: 'available' },
  { title: 'Spacious 1-bedroom in Westlands near Sarit Centre', price: 28000, location: 'Westlands', water: 'constant', beds: 1, featured: false, status: 'available' },
  { title: 'Affordable single room in Ruaka', price: 8500, location: 'Ruaka', water: 'intermittent', beds: 0, featured: false, status: 'available' },
  { title: 'Executive 3-bedroom in Lavington', price: 95000, location: 'Lavington', water: 'constant', beds: 3, featured: true, status: 'available' },
  { title: 'Clean bedsitter with own kitchen in Pipeline', price: 10000, location: 'Pipeline', water: 'constant', beds: 0, featured: false, status: 'available' },
  { title: '2-bedroom apartment with parking in Kileleshwa', price: 48000, location: 'Kileleshwa', water: 'constant', beds: 2, featured: false, status: 'available' },
  { title: 'Budget 1-bedroom in Embakasi near JKIA', price: 16000, location: 'Embakasi', water: 'intermittent', beds: 1, featured: false, status: 'available' },
  { title: 'Servant quarter (SQ) in Kasarani', price: 7000, location: 'Kasarani', water: 'none', beds: 0, featured: false, status: 'available' },
  { title: 'Newly built 3-bedroom townhouse in Ruaka', price: 65000, location: 'Ruaka', water: 'constant', beds: 3, featured: true, status: 'available' },
  { title: '1-bedroom furnished along Ngong Road', price: 25000, location: 'Ngong Road', water: 'constant', beds: 1, featured: false, status: 'occupied' },
  { title: 'Shared 2-bedroom in Roysambu (per room)', price: 14000, location: 'Roysambu', water: 'intermittent', beds: 2, featured: false, status: 'available' },
  { title: 'Studio apartment with gym access in Westlands', price: 32000, location: 'Westlands', water: 'constant', beds: 1, featured: false, status: 'pending' },
  { title: '3-bedroom bungalow with garden in South B', price: 58000, location: 'South B', water: 'constant', beds: 3, featured: false, status: 'available' },
  { title: 'Cheapest bedsitter in Uthiru', price: 6500, location: 'Uthiru', water: 'none', beds: 0, featured: false, status: 'available' },
  { title: '2-bedroom near Daystar University', price: 30000, location: 'Juja', water: 'intermittent', beds: 2, featured: false, status: 'available' },
  { title: 'Modern 1-bedroom in a gated community in Kinoo', price: 18000, location: 'Kinoo', water: 'intermittent', beds: 1, featured: false, status: 'available' },
  { title: 'Penthouse 4-bedroom with rooftop in Kilimani', price: 120000, location: 'Kilimani', water: 'constant', beds: 4, featured: true, status: 'available' },
]

const payload = listings.map((l) => ({
  title: l.title,
  price: l.price,
  location: l.location,
  water_availability: l.water,
  bedrooms: l.beds,
  is_featured: l.featured,
  images: sample(Array.from({ length: 18 }, (_, i) => IMG(i + 1)), rand(1, 5)),
  views: rand(5, 250),
  distance_to_cbd_km: CBD[l.location] ?? rand(5, 20),
  created_at: daysAgo(rand(0, 30)),
}))

async function main() {
  if (!process.argv.includes('--yes')) {
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    const answer = await new Promise((resolve) => rl.question("This will DELETE all listings and seed fresh data. Type 'yes' to continue: ", (a) => { rl.close(); resolve(a) }))
    if (answer !== 'yes') { console.log('Aborted.'); process.exit(0) }
  }

  console.log('Deleting existing listings...')
  try {
    await supabase('DELETE', 'listings?id=neq.00000000-0000-0000-0000-000000000000')
  } catch (e) {
    console.error('Delete failed:', e.message)
    process.exit(1)
  }

  console.log(`Inserting ${payload.length} listings...`)
  try {
    const data = await supabase('POST', 'listings', payload)
    console.log(`Seeded ${data.length} listings successfully.`)
  } catch (e) {
    console.error('Insert failed:', e.message)
    process.exit(1)
  }
}

main()
