// Database connection and operations
import { Pool } from 'pg'

let pool = null

export async function getDbClient() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/betting_app',
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    })
  }
  return pool
}

// Initialize database tables
export async function initDatabase() {
  const pool = await getDbClient()
  
  // Create bets table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bets (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(255) NOT NULL,
      date DATE NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      return_amount DECIMAL(10,2) NOT NULL,
      house VARCHAR(255) NOT NULL,
      description TEXT,
      bet_type VARCHAR(100) DEFAULT 'standard',
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // Create user_preferences table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_preferences (
      id SERIAL PRIMARY KEY,
      user_id VARCHAR(255) UNIQUE NOT NULL,
      theme VARCHAR(50) DEFAULT 'dark',
      currency VARCHAR(10) DEFAULT 'BRL',
      notifications_enabled BOOLEAN DEFAULT true,
      max_profit_alert DECIMAL(10,2),
      max_loss_alert DECIMAL(10,2),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // Create indexes for better performance
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_bets_user_id ON bets(user_id);
    CREATE INDEX IF NOT EXISTS idx_bets_date ON bets(date);
    CREATE INDEX IF NOT EXISTS idx_bets_house ON bets(house);
  `)
}

// Bet operations
export async function createBet(userId, betData) {
  const pool = await getDbClient()
  const result = await pool.query(
    `INSERT INTO bets (user_id, date, amount, return_amount, house, description, bet_type, status) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
     RETURNING *`,
    [
      userId,
      betData.date,
      betData.amount,
      betData.return,
      betData.house,
      betData.description || null,
      betData.betType || 'standard',
      betData.status || 'pending'
    ]
  )
  return result.rows[0]
}

export async function getBets(userId, filters = {}) {
  const pool = await getDbClient()
  let query = 'SELECT * FROM bets WHERE user_id = $1'
  let params = [userId]
  let paramIndex = 2

  if (filters.startDate) {
    query += ` AND date >= $${paramIndex}`
    params.push(filters.startDate)
    paramIndex++
  }

  if (filters.endDate) {
    query += ` AND date <= $${paramIndex}`
    params.push(filters.endDate)
    paramIndex++
  }

  if (filters.house) {
    query += ` AND house = $${paramIndex}`
    params.push(filters.house)
    paramIndex++
  }

  if (filters.betType) {
    query += ` AND bet_type = $${paramIndex}`
    params.push(filters.betType)
    paramIndex++
  }

  if (filters.status) {
    query += ` AND status = $${paramIndex}`
    params.push(filters.status)
    paramIndex++
  }

  query += ' ORDER BY date DESC, created_at DESC'

  const result = await pool.query(query, params)
  return result.rows.map(row => ({
    id: row.id,
    date: row.date,
    amount: parseFloat(row.amount),
    return: parseFloat(row.return_amount),
    house: row.house,
    description: row.description,
    betType: row.bet_type,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }))
}

export async function updateBet(userId, betId, betData) {
  const pool = await getDbClient()
  const result = await pool.query(
    `UPDATE bets 
     SET amount = $3, return_amount = $4, house = $5, description = $6, bet_type = $7, status = $8, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND user_id = $2 
     RETURNING *`,
    [
      betId,
      userId,
      betData.amount,
      betData.return,
      betData.house,
      betData.description || null,
      betData.betType || 'standard',
      betData.status || 'pending'
    ]
  )
  return result.rows[0]
}

export async function updateBetStatus(userId, betId, status) {
  const pool = await getDbClient()
  const result = await pool.query(
    'UPDATE bets SET status = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND user_id = $2 RETURNING *',
    [betId, userId, status]
  )
  return result.rows[0]
}

export async function deleteBet(userId, betId) {
  const pool = await getDbClient()
  const result = await pool.query(
    'DELETE FROM bets WHERE id = $1 AND user_id = $2 RETURNING *',
    [betId, userId]
  )
  return result.rows[0]
}

// User preferences operations
export async function getUserPreferences(userId) {
  const pool = await getDbClient()
  const result = await pool.query(
    'SELECT * FROM user_preferences WHERE user_id = $1',
    [userId]
  )
  
  if (result.rows.length === 0) {
    // Create default preferences
    const defaultPrefs = await pool.query(
      `INSERT INTO user_preferences (user_id, theme, currency, notifications_enabled) 
       VALUES ($1, 'dark', 'BRL', true) 
       RETURNING *`,
      [userId]
    )
    return defaultPrefs.rows[0]
  }
  
  return result.rows[0]
}

export async function updateUserPreferences(userId, preferences) {
  const pool = await getDbClient()
  const result = await pool.query(
    `UPDATE user_preferences 
     SET theme = $2, currency = $3, notifications_enabled = $4, max_profit_alert = $5, max_loss_alert = $6, updated_at = CURRENT_TIMESTAMP
     WHERE user_id = $1 
     RETURNING *`,
    [
      userId,
      preferences.theme || 'dark',
      preferences.currency || 'BRL',
      preferences.notificationsEnabled !== undefined ? preferences.notificationsEnabled : true,
      preferences.maxProfitAlert || null,
      preferences.maxLossAlert || null
    ]
  )
  return result.rows[0]
}

// Statistics and analytics
export async function getBetStatistics(userId, period = 'all') {
  const pool = await getDbClient()
  let dateFilter = ''
  
  switch (period) {
    case 'today':
      dateFilter = "AND date = CURRENT_DATE"
      break
    case 'week':
      dateFilter = "AND date >= CURRENT_DATE - INTERVAL '7 days'"
      break
    case 'month':
      dateFilter = "AND date >= CURRENT_DATE - INTERVAL '30 days'"
      break
    case 'year':
      dateFilter = "AND date >= CURRENT_DATE - INTERVAL '1 year'"
      break
    default:
      dateFilter = ''
  }

  const result = await pool.query(`
    SELECT 
      COUNT(*) as total_bets,
      SUM(amount) as total_wagered,
      SUM(return_amount) as total_returns,
      SUM(return_amount - amount) as total_profit,
      AVG(return_amount - amount) as average_profit,
      MAX(return_amount - amount) as biggest_win,
      MIN(return_amount - amount) as biggest_loss
    FROM bets 
    WHERE user_id = $1 ${dateFilter}
  `, [userId])

  const stats = result.rows[0]
  return {
    totalBets: parseInt(stats.total_bets) || 0,
    totalWagered: parseFloat(stats.total_wagered) || 0,
    totalReturns: parseFloat(stats.total_returns) || 0,
    totalProfit: parseFloat(stats.total_profit) || 0,
    averageProfit: parseFloat(stats.average_profit) || 0,
    biggestWin: parseFloat(stats.biggest_win) || 0,
    biggestLoss: parseFloat(stats.biggest_loss) || 0
  }
}