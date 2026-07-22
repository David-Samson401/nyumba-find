import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const MAX_ATTEMPTS = 5
const WINDOW_MS = 60_000

function getKey(req: NextRequest): string {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
  const path = req.nextUrl.pathname
  return `${ip}:${path}`
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname

  if (req.method !== 'POST') return NextResponse.next()

  const isAuthEndpoint =
    path === '/login' ||
    path === '/signup' ||
    path === '/forgot-password' ||
    path.startsWith('/api/auth/')

  if (!isAuthEndpoint) return NextResponse.next()

  const key = getKey(req)
  const now = Date.now()
  const entry = rateLimitMap.get(key)

  if (entry && now < entry.resetAt) {
    if (entry.count >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: 'Too many attempts. Please try again in a minute.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((entry.resetAt - now) / 1000)),
          },
        }
      )
    }
    entry.count++
  } else {
    rateLimitMap.set(key, { count: 1, resetAt: now + WINDOW_MS })
  }

  const response = NextResponse.next()

  response.headers.set(
    'X-RateLimit-Remaining',
    String(Math.max(0, MAX_ATTEMPTS - (rateLimitMap.get(key)?.count ?? 0)))
  )

  return response
}

export const config = {
  matcher: ['/login', '/signup', '/forgot-password', '/api/auth/:path*'],
}
