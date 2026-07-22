/**
 * Seed script: inserts 18 realistic Nairobi rental listings into Supabase.
 *
 * Usage:  npx tsx scripts/seed-listings.ts
 *
 * First apply the migration to add status + landlord_id columns:
 *   Open your Supabase SQL Editor and run supabase/migrations/20260601000000_add_status_landlord.sql
 */

import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import * as readline from 'readline'

// ── Load .env.local ──────────────────────────────────────────────────────────

function loadEnv(): Record<string, string> {
  const envPath = path.resolve(process.cwd(), '.env.local')
  if (!fs.existsSync(envPath)) {
    console.error('Missing .env.local file — cannot load Supabase credentials.')
    process.exit(1)
  }
  const vars: Record<string, string> = {}
  const content = fs.readFileSync(envPath, 'utf-8')
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    vars[trimmed.slice(0, eqIdx)] = trimmed.slice(eqIdx + 1)
  }
  return vars
}

const env = loadEnv()
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// ── Constants ────────────────────────────────────────────────────────────────

const LANDLORD_ID = 'e8f3a7c1-2b4d-4e6a-9f1c-8d5e3b7f0a12' // mock, replace with real auth

const IMAGE_POOL = [
  'https://picsum.photos/seed/apt1/800/600',
  'https://picsum.photos/seed/apt2/800/600',
  'https://picsum.photos/seed/apt3/800/600',
  'https://picsum.photos/seed/apt4/800/600',
  'https://picsum.photos/seed/apt5/800/600',
  'https://picsum.photos/seed/apt6/800/600',
  'https://picsum.photos/seed/apt7/800/600',
  'https://picsum.photos/seed/apt8/800/600',
  'https://picsum.photos/seed/apt9/800/600',
  'https://picsum.photos/seed/apt10/800/600',
  'https://picsum.photos/seed/apt11/800/600',
  'https://picsum.photos/seed/apt12/800/600',
  'https://picsum.photos/seed/apt13/800/600',
  'https://picsum.photos/seed/apt14/800/600',
  'https://picsum.photos/seed/apt15/800/600',
  'https://picsum.photos/seed/apt16/800/600',
  'https://picsum.photos/seed/apt17/800/600',
  'https://picsum.photos/seed/apt18/800/600',
]

const CBD_DISTANCES: Record<string, number> = {
  Kilimani: 4.2,
  Westlands: 5.1,
  Thika: 18.5,
  Ruaka: 12.3,
  'South B': 5.4,
  Juja: 20.1,
  Lavington: 6.2,
  Kileleshwa: 4.7,
  'Ngong Road': 7.0,
  Pipeline: 10.3,
  Embakasi: 15.2,
  Kasarani: 11.0,
  Kinoo: 19.4,
  Uthiru: 13.1,
  Roysambu: 9.8,
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function sample<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, Math.min(count, arr.length))
}

function daysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

// ── Listing definitions ──────────────────────────────────────────────────────

interface ListingSeed {
  title: string
  price: number
  location: string
  water_availability: 'constant' | 'intermittent' | 'none'
  bedrooms: number
  status: 'available' | 'occupied' | 'pending'
  is_featured: boolean
}

const listings: ListingSeed[] = [
  { title: 'Cozy bedsitter near Thika Road', price: 9500, location: 'Thika', water_availability: 'intermittent', bedrooms: 0, status: 'available', is_featured: false },
  { title: 'Modern 2-bedroom with balcony in Kilimani', price: 55000, location: 'Kilimani', water_availability: 'constant', bedrooms: 2, status: 'available', is_featured: true },
  { title: 'Spacious 1-bedroom in Westlands near Sarit Centre', price: 28000, location: 'Westlands', water_availability: 'constant', bedrooms: 1, status: 'available', is_featured: false },
  { title: 'Affordable single room in Ruaka', price: 8500, location: 'Ruaka', water_availability: 'intermittent', bedrooms: 0, status: 'available', is_featured: false },
  { title: 'Executive 3-bedroom in Lavington', price: 95000, location: 'Lavington', water_availability: 'constant', bedrooms: 3, status: 'available', is_featured: true },
  { title: 'Clean bedsitter with own kitchen in Pipeline', price: 10000, location: 'Pipeline', water_availability: 'constant', bedrooms: 0, status: 'available', is_featured: false },
  { title: '2-bedroom apartment with parking in Kileleshwa', price: 48000, location: 'Kileleshwa', water_availability: 'constant', bedrooms: 2, status: 'available', is_featured: false },
  { title: 'Budget 1-bedroom in Embakasi near JKIA', price: 16000, location: 'Embakasi', water_availability: 'intermittent', bedrooms: 1, status: 'available', is_featured: false },
  { title: 'Servant quarter (SQ) in Kasarani', price: 7000, location: 'Kasarani', water_availability: 'none', bedrooms: 0, status: 'available', is_featured: false },
  { title: 'Newly built 3-bedroom townhouse in Ruaka', price: 65000, location: 'Ruaka', water_availability: 'constant', bedrooms: 3, status: 'available', is_featured: true },
  { title: '1-bedroom furnished along Ngong Road', price: 25000, location: 'Ngong Road', water_availability: 'constant', bedrooms: 1, status: 'occupied', is_featured: false },
  { title: 'Shared 2-bedroom in Roysambu (per room)', price: 14000, location: 'Roysambu', water_availability: 'intermittent', bedrooms: 2, status: 'available', is_featured: false },
  { title: 'Studio apartment with gym access in Westlands', price: 32000, location: 'Westlands', water_availability: 'constant', bedrooms: 1, status: 'pending', is_featured: false },
  { title: '3-bedroom bungalow with garden in South B', price: 58000, location: 'South B', water_availability: 'constant', bedrooms: 3, status: 'available', is_featured: false },
  { title: 'Cheapest bedsitter in Uthiru', price: 6500, location: 'Uthiru', water_availability: 'none', bedrooms: 0, status: 'available', is_featured: false },
  { title: '2-bedroom near Daystar University', price: 30000, location: 'Juja', water_availability: 'intermittent', bedrooms: 2, status: 'available', is_featured: false },
  { title: 'Modern 1-bedroom in a gated community in Kinoo', price: 18000, location: 'Kinoo', water_availability: 'intermittent', bedrooms: 1, status: 'available', is_featured: false },
  { title: 'Penthouse 4-bedroom with rooftop in Kilimani', price: 120000, location: 'Kilimani', water_availability: 'constant', bedrooms: 4, status: 'available', is_featured: true },
]

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  // Safety check — skip prompt when --yes flag is passed
  const skipPrompt = process.argv.includes('--yes')
  if (!skipPrompt) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    const answer = await new Promise<string>((resolve) => {
      rl.question("This will DELETE all existing listings and insert fresh seed data. Type 'yes' to continue: ", resolve)
    })
    rl.close()
    if (answer !== 'yes') {
      console.log('Aborted.')
      process.exit(0)
    }
  }

  // Delete all existing listings
  console.log('Deleting existing listings...')
  const { error: deleteError } = await supabase.from('listings').delete().gte('created_at', '2000-01-01')
  if (deleteError) {
    console.error('Failed to delete existing listings:', deleteError.message)
    process.exit(1)
  }

  // Build payload
  const payload = listings.map((l) => ({
    title: l.title,
    price: l.price,
    location: l.location,
    water_availability: l.water_availability,
    bedrooms: l.bedrooms,
    is_featured: l.is_featured,
    images: sample(IMAGE_POOL, rand(1, 5)),
    views: rand(5, 250),
    distance_to_cbd_km: CBD_DISTANCES[l.location] ?? rand(5, 20),
    created_at: daysAgo(rand(0, 30)),
  }))

  // Insert
  console.log(`Inserting ${payload.length} listings...`)
  const { data, error } = await supabase.from('listings').insert(payload).select('id')

  if (error) {
    console.error('Insert failed:', error.message)
    process.exit(1)
  }

  console.log(`Seeded ${(data ?? []).length} listings successfully.`)
  process.exit(0)
}

main()
