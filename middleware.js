import { NextResponse } from 'next/server'

export function middleware(request) {
  // Check if this is a request to the API auth routes
  if (request.nextUrl.pathname.startsWith('/api/auth/')) {
    return NextResponse.next()
  }

  // For protected routes, check for Replit headers or session
  const protectedPaths = ['/']
  const isProtectedPath = protectedPaths.some(path => 
    request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(path + '/')
  )

  if (isProtectedPath) {
    // Check for Replit auth headers
    const userId = request.headers.get('x-replit-user-id')
    const userName = request.headers.get('x-replit-user-name')
    
    // Check for session cookie
    const sessionCookie = request.cookies.get('replit-auth-session')
    
    // If no auth headers and no session, redirect to login
    if ((!userId || !userName) && !sessionCookie) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login (login page)
     */
    '/((?!_next/static|_next/image|favicon.ico|login).*)',
  ],
}