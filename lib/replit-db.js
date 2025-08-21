// Replit Database operations for multi-device synchronization
import Database from "@replit/database";

const db = new Database();

// Helper function to get unique user key
function getUserKey(userId, dataType) {
  return `${dataType}_${userId}`;
}

// Save bet to Replit DB
export async function salvarAposta(userId, aposta) {
  try {
    const key = getUserKey(userId, 'apostas');
    let apostasExistentes = await db.get(key);
    
    // Ensure we always have an array
    if (!Array.isArray(apostasExistentes)) {
      apostasExistentes = [];
    }
    
    // Add unique ID to bet
    const novaAposta = {
      ...aposta,
      id: Date.now() + Math.random(), // Simple unique ID
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    apostasExistentes.push(novaAposta);
    await db.set(key, apostasExistentes);
    
    return novaAposta;
  } catch (error) {
    console.error('Erro ao salvar aposta:', error);
    throw error;
  }
}

// Load all bets for user
export async function carregarApostas(userId) {
  try {
    const key = getUserKey(userId, 'apostas');
    const apostas = (await db.get(key)) || [];
    
    // Ensure it's an array
    if (!Array.isArray(apostas)) {
      console.warn('Data retrieved is not an array, returning empty array');
      return [];
    }
    
    return apostas.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error('Erro ao carregar apostas:', error);
    return [];
  }
}

// Update bet status
export async function atualizarStatusAposta(userId, betId, novoStatus) {
  try {
    const key = getUserKey(userId, 'apostas');
    const apostas = (await db.get(key)) || [];
    
    const index = apostas.findIndex(aposta => aposta.id === betId);
    if (index !== -1) {
      apostas[index].status = novoStatus;
      apostas[index].updatedAt = new Date().toISOString();
      await db.set(key, apostas);
      return apostas[index];
    }
    
    return null;
  } catch (error) {
    console.error('Erro ao atualizar status da aposta:', error);
    throw error;
  }
}

// Delete bet
export async function deletarAposta(userId, betId) {
  try {
    const key = getUserKey(userId, 'apostas');
    const apostas = (await db.get(key)) || [];
    
    const apostasAtualizadas = apostas.filter(aposta => aposta.id !== betId);
    await db.set(key, apostasAtualizadas);
    
    return true;
  } catch (error) {
    console.error('Erro ao deletar aposta:', error);
    throw error;
  }
}

// Calculate statistics from bets
export async function obterEstatisticas(userId, period = 'all') {
  try {
    const apostas = await carregarApostas(userId);
    
    // Filter by period
    let filteredBets = apostas;
    const now = new Date();
    
    switch (period) {
      case 'today':
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        filteredBets = apostas.filter(bet => new Date(bet.date) >= today);
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filteredBets = apostas.filter(bet => new Date(bet.date) >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filteredBets = apostas.filter(bet => new Date(bet.date) >= monthAgo);
        break;
      case 'year':
        const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        filteredBets = apostas.filter(bet => new Date(bet.date) >= yearAgo);
        break;
    }
    
    const totalBets = filteredBets.length;
    const totalWagered = filteredBets.reduce((sum, bet) => sum + (bet.amount || 0), 0);
    const totalReturns = filteredBets.reduce((sum, bet) => sum + (bet.return || 0), 0);
    const totalProfit = totalReturns - totalWagered;
    
    // Count winning/losing bets (only completed ones)
    const completedBets = filteredBets.filter(bet => bet.status === 'completed');
    const winningBets = completedBets.filter(bet => (bet.return || 0) > (bet.amount || 0)).length;
    const losingBets = completedBets.filter(bet => (bet.return || 0) < (bet.amount || 0)).length;
    
    // Calculate additional metrics
    const profits = completedBets.map(bet => (bet.return || 0) - (bet.amount || 0));
    const biggestWin = profits.length > 0 ? Math.max(...profits) : 0;
    const biggestLoss = profits.length > 0 ? Math.min(...profits) : 0;
    const averageProfit = profits.length > 0 ? profits.reduce((sum, p) => sum + p, 0) / profits.length : 0;
    
    return {
      totalBets,
      totalWagered,
      totalReturns,
      totalProfit,
      winningBets,
      losingBets,
      biggestWin,
      biggestLoss,
      averageProfit
    };
  } catch (error) {
    console.error('Erro ao calcular estatísticas:', error);
    return {
      totalBets: 0,
      totalWagered: 0,
      totalReturns: 0,
      totalProfit: 0,
      winningBets: 0,
      losingBets: 0,
      biggestWin: 0,
      biggestLoss: 0,
      averageProfit: 0
    };
  }
}

// Save user preferences
export async function salvarPreferenciasUsuario(userId, preferencias) {
  try {
    const key = getUserKey(userId, 'preferencias');
    await db.set(key, {
      ...preferencias,
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error('Erro ao salvar preferências:', error);
    throw error;
  }
}

// Load user preferences
export async function carregarPreferenciasUsuario(userId) {
  try {
    const key = getUserKey(userId, 'preferencias');
    const preferencias = await db.get(key);
    return preferencias || {
      theme: 'dark',
      currency: 'BRL',
      notificationsEnabled: true
    };
  } catch (error) {
    console.error('Erro ao carregar preferências:', error);
    return {
      theme: 'dark',
      currency: 'BRL',
      notificationsEnabled: true
    };
  }
}