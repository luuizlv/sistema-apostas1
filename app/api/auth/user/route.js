import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    // Get session from cookie
    const sessionCookie = request.cookies.get('replit-auth-session');
    
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const user = JSON.parse(sessionCookie.value);
    
    // Validate user data
    if (!user.id || !user.name) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('User info error:', error);
    return NextResponse.json({ error: 'Session invalid' }, { status: 401 });
  }
}