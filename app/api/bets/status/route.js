import { NextResponse } from 'next/server';
import { atualizarStatusAposta } from '../../../../lib/replit-db.js';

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

// PATCH /api/bets/status - Update bet status
export async function PATCH(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { betId, status } = await request.json();
    
    if (!betId || !status) {
      return NextResponse.json({ error: 'Missing betId or status' }, { status: 400 });
    }

    if (!['pending', 'completed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const updatedBet = await atualizarStatusAposta(user.id, betId, status);
    
    if (!updatedBet) {
      return NextResponse.json({ error: 'Bet not found' }, { status: 404 });
    }

    return NextResponse.json({ bet: updatedBet });
  } catch (error) {
    console.error('PATCH /api/bets/status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}