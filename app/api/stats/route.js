import { NextResponse } from 'next/server';
import { obterEstatisticas } from '../../../lib/replit-db.js';

// No database initialization needed for Replit DB

function getUserFromRequest(request) {
  const sessionCookie = request.cookies.get('replit-auth-session');
  if (!sessionCookie) {
    return null;
  }
  
  try {
    const user = JSON.parse(sessionCookie.value);
    return user.id ? user : null;
  } catch {
    return null;
  }
}

// GET /api/stats - Get betting statistics
export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all';

    const validPeriods = ['today', 'week', 'month', 'year', 'all'];
    if (!validPeriods.includes(period)) {
      return NextResponse.json({ error: 'Invalid period' }, { status: 400 });
    }

    const stats = await obterEstatisticas(user.id, period);

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('GET /api/stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}