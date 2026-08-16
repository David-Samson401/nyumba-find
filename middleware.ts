import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { Redis } from '@upstash/redis'

const MAX_ATTEMPTS = 5
const WINDOW_SECONDS = 60

const redisUrl = process.env.UPSTASH_REDIS_REST_URL
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null

if (!redis) {
  console.warn(
    '[rate-limit] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set. Using in-memory rate limiter (not production-safe).'
  )
}

const memoryStore = new Map<string, { count: number; resetAt: number }>()

function getKey(req: NextRequest): string {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  return `${ip}:${req.nextUrl.pathname}`
}

type RateLimitResult = { limited: boolean; remaining: number; retryAfter: number }

async function checkRateLimit(key: string): Promise<RateLimitResult> {
  if (redis) {
    try {
      const count = await redis.incr(key)
      if (count === 1) {
        await redis.expire(key, WINDOW_SECONDS)
      }
      if (count > MAX_ATTEMPTS) {
        const ttl = await redis.ttl(key)
        return { limited: true, remaining: 0, retryAfter: ttl > 0 ? ttl : WINDOW_SECONDS }
      }
      return { limited: false, remaining: Math.max(0, MAX_ATTEMPTS - count), retryAfter: 0 }
    } catch (error) {
      console.error('[rate-limit] Redis error, failing open:', error)
      return { limited: false, remaining: MAX_ATTEMPTS, retryAfter: 0 }
    }
  }

  const now = Date.now()
  const entry = memoryStore.get(key)

  if (entry && now < entry.resetAt) {
    entry.count += 1
    if (entry.count > MAX_ATTEMPTS) {
      return {
        limited: true,
        remaining: 0,
        retryAfter: Math.ceil((entry.resetAt - now) / 1000),
      }
    }
    return { limited: false, remaining: Math.max(0, MAX_ATTEMPTS - entry.count), retryAfter: 0 }
  }

  memoryStore.set(key, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 })
  return { limited: false, remaining: MAX_ATTEMPTS - 1, retryAfter: 0 }
}

export async function middleware(req: NextRequest) {
  if (req.method !== 'POST') return NextResponse.next()

  const path = req.nextUrl.pathname
  const isAuthEndpoint =
    path === '/login' ||
    path === '/signup' ||
    path === '/forgot-password' ||
    path.startsWith('/api/auth/')

  if (!isAuthEndpoint) return NextResponse.next()

  const { limited, remaining, retryAfter } = await checkRateLimit(getKey(req))

  if (limited) {
    return NextResponse.json(
      { error: 'Too many attempts. Please try again in a minute.' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    )
  }

  const response = NextResponse.next()
  response.headers.set('X-RateLimit-Remaining', String(remaining))
  return response
}

export const config = {
  matcher: ['/login', '/signup', '/forgot-password', '/api/auth/:path*'],
}
