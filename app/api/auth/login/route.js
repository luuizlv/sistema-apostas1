import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    // Get the Replit user info from headers
    const userId = request.headers.get('x-replit-user-id');
    const userName = request.headers.get('x-replit-user-name');
    const userRoles = request.headers.get('x-replit-user-roles');

    // For development, create a demo user if no headers present
    let user;
    if (!userId || !userName) {
      // In development mode, create a demo user
      if (process.env.NODE_ENV === 'development') {
        user = {
          id: 'demo-user-123',
          name: 'Demo User',
          roles: ['user'],
          avatar: 'https://replit.com/@demo/avatar'
        };
      } else {
        return NextResponse.redirect(new URL('/login?error=no_replit_auth', request.url));
      }
    } else {
      // Create user from Replit headers
      user = {
        id: userId,
        name: userName,
        roles: userRoles ? userRoles.split(',') : [],
        avatar: `https://replit.com/@${userName}/avatar`
      };
    }

    // Create response and set session cookie
    const response = NextResponse.redirect(new URL('/', request.url));
    
    // Set session cookie
    response.cookies.set('replit-auth-session', JSON.stringify(user), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.redirect(new URL('/login?error=auth_failed', request.url));
  }
}