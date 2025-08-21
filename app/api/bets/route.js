import { NextResponse } from 'next/server';
import { salvarAposta, carregarApostas } from '../../../lib/replit-db.js';
import { z } from 'zod';

// No database initialization needed for Replit DB

// Validation schema
const betSchema = z.object({
  date: z.string().refine(date => !isNaN(Date.parse(date)), {
    message: "Invalid date format"
  }),
  amount: z.number().positive("Amount must be positive"),
  return: z.number().nonnegative("Return cannot be negative"),
  house: z.string().min(1, "House is required"),
  description: z.string().optional(),
  betType: z.string().optional(),
  status: z.string().optional()
});

const filtersSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  house: z.string().optional(),
  betType: z.string().optional(),
  status: z.string().optional()
}).optional();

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

// GET /api/bets - Get all bets for user with optional filters
export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bets = await carregarApostas(user.id);

    return NextResponse.json(bets);
  } catch (error) {
    console.error('GET /api/bets error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid filters', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/bets - Create new bet
export async function POST(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate input
    const validatedData = betSchema.parse({
      ...body,
      amount: parseFloat(body.amount),
      return: parseFloat(body.return)
    });

    const bet = await salvarAposta(user.id, validatedData);

    return NextResponse.json({ bet }, { status: 201 });
  } catch (error) {
    console.error('POST /api/bets error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}