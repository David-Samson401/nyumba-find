import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const protectedRoutes = [
  '/dashboard',
  '/saved',
  '/messages',
  '/notifications',
  '/profile',
  '/add-listing',
]

const PROJECT_REF = 'didyqqpibsinibmztpkk'
const AUTH_COOKIE = `sb-${PROJECT_REF}-auth-token`

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  )

  if (!isProtected) return NextResponse.next()

  const authCookie = request.cookies.get(AUTH_COOKIE)
  const hasSession = !!authCookie?.value

  if (!hasSession) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
