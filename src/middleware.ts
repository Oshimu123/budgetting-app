import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Define protected routes - all dashboard pages
const PROTECTED_ROUTES = [
  '/overview',
  '/accounts',
  '/transactions',
  '/budgets',
  '/goals',
  '/subscriptions',
  '/vault',
  '/investments',
  '/calculators',
  '/reports',
  '/settings',
  '/dashboard',
  '/import',
  '/advisor',
]

// Auth routes - should redirect to dashboard if already logged in
const AUTH_ROUTES = ['/login', '/register', '/forgot-password', '/auth/login', '/auth/register']

// Public routes - accessible without authentication
const PUBLIC_ROUTES = ['/', '/about', '/pricing', '/contact', '/terms', '/privacy']

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  // Get session - this also refreshes the session if needed
  const { data: { session } } = await supabase.auth.getSession()

  const pathname = request.nextUrl.pathname

  // Check if current route is protected
  const isProtectedRoute = PROTECTED_ROUTES.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  )

  // Check if current route is an auth route
  const isAuthRoute = AUTH_ROUTES.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  )

  // CRITICAL SECURITY CHECKS

  // 1. User trying to access protected route without session
  if (isProtectedRoute && !session) {
    const returnUrl = pathname + request.nextUrl.search
    const redirectUrl = new URL(`/login?returnUrl=${encodeURIComponent(returnUrl)}`, request.url)
    return NextResponse.redirect(redirectUrl)
  }

  // 2. Authenticated user trying to access auth pages - redirect to dashboard
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // 3. Refresh user data if session exists (validates the session)
  if (session) {
    await supabase.auth.getUser()
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder assets (images, icons)
     * - api routes (handled separately)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
