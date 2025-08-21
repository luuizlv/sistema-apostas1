import { NextResponse } from 'next/server';
import { deletarAposta } from '../../../../lib/replit-db.js';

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

// DELETE /api/bets/[id] - Delete bet
export async function DELETE(request, { params }) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params
    const betId = resolvedParams.id;

    const success = await deletarAposta(user.id, betId);
    
    if (!success) {
      return NextResponse.json({ error: 'Bet not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/bets/[id] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}