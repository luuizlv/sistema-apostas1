'use client'

import React, { useMemo } from 'react'
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  LinearProgress,
  Alert,
  Stack
} from '@mui/material'
import { 
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Analytics as AnalyticsIcon,
  ShowChart as PredictIcon
} from '@mui/icons-material'

export default function ProfitPrediction({ bets = [] }) {
  const predictions = useMemo(() => {
    if (bets.length < 3) return null
    
    // Sort bets by date
    const sortedBets = [...bets].sort((a, b) => new Date(a.date) - new Date(b.date))
    
    // Calculate daily profits
    const dailyProfits = {}
    sortedBets.forEach(bet => {
      const date = bet.date
      if (!dailyProfits[date]) {
        dailyProfits[date] = 0
      }
      dailyProfits[date] += (bet.return - bet.amount)
    })
    
    const profits = Object.values(dailyProfits)
    const recentProfits = profits.slice(-7) // Last 7 days
    
    // Simple moving average prediction
    const avgProfit = recentProfits.reduce((sum, profit) => sum + profit, 0) / recentProfits.length
    
    // Trend analysis
    const firstHalf = recentProfits.slice(0, Math.floor(recentProfits.length / 2))
    const secondHalf = recentProfits.slice(Math.floor(recentProfits.length / 2))
    const firstAvg = firstHalf.reduce((sum, p) => sum + p, 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((sum, p) => sum + p, 0) / secondHalf.length
    const trend = secondAvg > firstAvg ? 'up' : secondAvg < firstAvg ? 'down' : 'stable'
    
    // Weekly prediction
    const weeklyPrediction = avgProfit * 7
    
    // Monthly prediction  
    const monthlyPrediction = avgProfit * 30
    
    // Win rate calculation
    const totalBets = bets.length
    const winningBets = bets.filter(bet => bet.return > bet.amount).length
    const winRate = (winningBets / totalBets) * 100
    
    // ROI calculation
    const totalWagered = bets.reduce((sum, bet) => sum + bet.amount, 0)
    const totalReturns = bets.reduce((sum, bet) => sum + bet.return, 0)
    const currentROI = totalWagered > 0 ? ((totalReturns - totalWagered) / totalWagered) * 100 : 0
    
    return {
      avgDailyProfit: avgProfit,
      weeklyPrediction,
      monthlyPrediction,
      trend,
      winRate,
      currentROI,
      dataPoints: recentProfits.length
    }
  }, [bets])
  
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }
  
  if (!predictions) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PredictIcon color="primary" />
            🔮 Previsão de Lucro
          </Typography>
          <Alert severity="info">
            Adicione pelo menos 3 apostas para ver as previsões baseadas em seus dados históricos.
          </Alert>
        </CardContent>
      </Card>
    )
  }
  
  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUpIcon color="success" />
      case 'down': return <TrendingDownIcon color="error" />
      default: return <AnalyticsIcon color="info" />
    }
  }
  
  const getTrendColor = (trend) => {
    switch (trend) {
      case 'up': return 'success'
      case 'down': return 'error'
      default: return 'info'
    }
  }
  
  const getTrendLabel = (trend) => {
    switch (trend) {
      case 'up': return 'Tendência Positiva'
      case 'down': return 'Tendência Negativa'
      default: return 'Tendência Estável'
    }
  }
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <PredictIcon color="primary" />
          🔮 Previsão de Lucro
          <Chip 
            size="small" 
            label={`${predictions.dataPoints} dias de dados`}
            variant="outlined"
            color="primary"
          />
        </Typography>
        
        {/* Key Metrics */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6}>
            <Box sx={{ 
              p: 2, 
              borderRadius: 2, 
              bgcolor: predictions.currentROI >= 0 ? 'success.light' : 'error.light',
              color: 'white'
            }}>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                ROI Atual
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {predictions.currentROI.toFixed(1)}%
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ 
              p: 2, 
              borderRadius: 2, 
              bgcolor: predictions.winRate >= 50 ? 'success.light' : 'warning.light',
              color: 'white'
            }}>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Taxa de Acerto
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {predictions.winRate.toFixed(1)}%
              </Typography>
            </Box>
          </Grid>
        </Grid>
        
        {/* Trend Analysis */}
        <Alert 
          severity={getTrendColor(predictions.trend)}
          icon={getTrendIcon(predictions.trend)}
          sx={{ mb: 3 }}
        >
          <Typography fontWeight="bold">
            {getTrendLabel(predictions.trend)}
          </Typography>
          <Typography variant="body2">
            Baseado na análise dos últimos {predictions.dataPoints} dias de atividade
          </Typography>
        </Alert>
        
        {/* Predictions */}
        <Stack spacing={2}>
          <Typography variant="subtitle1" fontWeight="bold" color="primary">
            📈 Previsões Baseadas em Dados Históricos
          </Typography>
          
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">
                Lucro Médio Diário
              </Typography>
              <Typography variant="body2" fontWeight="bold" color={predictions.avgDailyProfit >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(predictions.avgDailyProfit)}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.min(Math.abs(predictions.avgDailyProfit) / 100 * 100, 100)}
              color={predictions.avgDailyProfit >= 0 ? 'success' : 'error'}
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
          
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">
                Previsão Semanal (7 dias)
              </Typography>
              <Typography variant="body2" fontWeight="bold" color={predictions.weeklyPrediction >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(predictions.weeklyPrediction)}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.min(Math.abs(predictions.weeklyPrediction) / 500 * 100, 100)}
              color={predictions.weeklyPrediction >= 0 ? 'success' : 'error'}
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
          
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">
                Previsão Mensal (30 dias)
              </Typography>
              <Typography variant="body2" fontWeight="bold" color={predictions.monthlyPrediction >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(predictions.monthlyPrediction)}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.min(Math.abs(predictions.monthlyPrediction) / 2000 * 100, 100)}
              color={predictions.monthlyPrediction >= 0 ? 'success' : 'error'}
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
        </Stack>
        
        <Alert severity="warning" sx={{ mt: 3 }}>
          <Typography variant="caption">
            ⚠️ <strong>Aviso:</strong> As previsões são baseadas em dados históricos e não garantem resultados futuros. 
            Use como referência, mas sempre aposte com responsabilidade.
          </Typography>
        </Alert>
      </CardContent>
    </Card>
  )
}