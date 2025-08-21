import { NextResponse } from 'next/server';
import { getBets } from '../../../lib/database.js';
import Papa from 'papaparse';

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

// GET /api/export - Export betting data as CSV
export async function GET(request) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'csv';

    if (format !== 'csv') {
      return NextResponse.json({ error: 'Only CSV format is supported' }, { status: 400 });
    }

    // Get all bets for the user
    const bets = await getBets(user.id);

    // Transform data for export
    const exportData = bets.map(bet => ({
      'Data': new Date(bet.date).toLocaleDateString('pt-BR'),
      'Casa de Aposta': bet.house,
      'Valor Apostado (R$)': bet.amount.toFixed(2),
      'Retorno (R$)': bet.return.toFixed(2),
      'Lucro/Prejuízo (R$)': (bet.return - bet.amount).toFixed(2),
      'Descrição': bet.description || '',
      'Tipo': bet.betType || 'standard',
      'Status': bet.status || 'completed',
      'Criado em': new Date(bet.createdAt).toLocaleString('pt-BR')
    }));

    // Convert to CSV
    const csv = Papa.unparse(exportData);

    // Create filename with current date
    const filename = `apostas_${new Date().toISOString().split('T')[0]}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache',
      },
    });

  } catch (error) {
    console.error('GET /api/export error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}