import React, { useState } from 'react'
import {
  Box, Typography, Card, CardContent, IconButton, Tooltip,
  Alert, LinearProgress, Grid2 as Grid, Chip, Stack
} from '@mui/material'
import {
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AttachMoney as MoneyIcon,
  Casino as CasinoIcon,
  Timer as TimerIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material'

// StatCard component
function StatCard({ title, value, subtitle, icon: Icon, color = 'primary', trend, tooltip, loading = false }) {
  return (
    <Tooltip title={tooltip} arrow>
      <Card sx={{ 
        height: '100%', 
        border: '1px solid', 
        borderColor: `${color}.main`,
        '&:hover': { 
          borderColor: `${color}.dark`,
          transform: 'translateY(-2px)',
          transition: 'all 0.2s ease-in-out'
        }
      }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Stack spacing={1} sx={{ flex: 1 }}>
              <Typography variant="body2" color="text.secondary" noWrap>
                {title}
              </Typography>
              
              {loading ? (
                <LinearProgress sx={{ height: 8, borderRadius: 4 }} />
              ) : (
                <Typography variant="h6" fontWeight="bold" color={`${color}.main`} noWrap>
                  {value}
                </Typography>
              )}
              
              {subtitle && (
                <Typography variant="caption" color="text.secondary" noWrap>
                  {subtitle}
                </Typography>
              )}
            </Stack>
            
            <Icon sx={{ color: `${color}.main`, ml: 1 }} />
          </Stack>
          
          {trend && (
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
              {trend.positive ? <TrendingUpIcon color="success" /> : <TrendingDownIcon color="error" />}
              <Typography variant="caption" color={trend.positive ? 'success.main' : 'error.main'}>
                {trend.label}
              </Typography>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Tooltip>
  )
}

// ProgressBar component
function ProgressBar({ title, percentage, color = 'primary' }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="body2" fontWeight="bold">
          {percentage.toFixed(1)}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={Math.min(percentage, 100)}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          '& .MuiLinearProgress-bar': {
            borderRadius: 4,
            backgroundColor: color === 'success' ? '#4caf50' : color === 'error' ? '#f44336' : '#2196f3'
          }
        }}
      />
    </Box>
  )
}

export default function Dashboard({ stats, period = 'month', onRefresh, loading = false }) {
  const [refreshing, setRefreshing] = useState(false)
  
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(1)}%`
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }

  const getPeriodLabel = (period) => {
    switch (period) {
      case 'today': return 'Hoje'
      case 'week': return 'Esta Semana'
      case 'month': return 'Este Mês'
      case 'year': return 'Este Ano'
      default: return 'Histórico Completo'
    }
  }

  // Calculate additional metrics
  const roi = stats?.totalWagered > 0 ? ((stats.totalProfit / stats.totalWagered) * 100) : 0
  const avgBetSize = stats?.totalBets > 0 ? (stats.totalWagered / stats.totalBets) : 0

  // Determine profit color and trend
  const profitColor = (stats?.totalProfit || 0) >= 0 ? 'success' : 'error'
  const profitTrend = {
    positive: (stats?.totalProfit || 0) >= 0,
    label: (stats?.totalProfit || 0) >= 0 ? '+' + formatPercentage(Math.abs(roi)) : '-' + formatPercentage(Math.abs(roi))
  }

  return (
    <Box sx={{ mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold" sx={{ color: 'primary.main' }}>
          📊 Dashboard - {getPeriodLabel(period)}
        </Typography>
        <Tooltip title="Atualizar dados" arrow>
          <span>
            <IconButton 
              onClick={handleRefresh} 
              disabled={refreshing || loading}
              sx={{ color: 'primary.main' }}
            >
              <RefreshIcon sx={{ 
                animation: (refreshing || loading) ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': {
                  '0%': { transform: 'rotate(0deg)' },
                  '100%': { transform: 'rotate(360deg)' }
                }
              }} />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* Quick Stats Alert */}
      {stats?.totalBets > 0 && (
        <Alert 
          severity={profitColor}
          sx={{ mb: 3, fontSize: '1.1rem', fontWeight: 'bold' }}
          icon={profitColor === 'success' ? <TrendingUpIcon /> : <TrendingDownIcon />}
        >
          {profitColor === 'success' ? '🎉 ' : '⚠️ '}
          {stats.totalBets} apostas • ROI: {formatPercentage(roi)}
        </Alert>
      )}

      {/* Main Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Lucro/Prejuízo Geral"
            value={formatCurrency(stats?.totalProfit)}
            subtitle={`ROI: ${formatPercentage(roi)}`}
            icon={MoneyIcon}
            color={profitColor}
            trend={profitTrend}
            tooltip="Diferença entre retornos e valores apostados"
            loading={loading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total de Apostas"
            value={stats?.totalBets || 0}
            subtitle={(() => {
              const wins = stats?.winningBets || 0;
              const losses = stats?.losingBets || 0;
              const parts = [];
              if (wins > 0) parts.push(`${wins} ganhas`);
              if (losses > 0) parts.push(`${losses} perdidas`);
              return parts.length > 0 ? parts.join(' • ') : 'Aguardando apostas';
            })()}
            icon={CasinoIcon}
            color="primary"
            tooltip="Número total de apostas realizadas no período"
            loading={loading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title={`Lucro/Prejuízo ${getPeriodLabel(period)}`}
            value={formatCurrency(stats?.totalProfit)}
            subtitle={`ROI: ${formatPercentage(roi)}`}
            icon={TimerIcon}
            color={profitColor}
            tooltip={`Lucro/Prejuízo específico do período: ${getPeriodLabel(period)}`}
            loading={loading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Valor Total Apostado"
            value={formatCurrency(stats?.totalWagered)}
            subtitle={`${getPeriodLabel(period)}`}
            icon={AssessmentIcon}
            color="warning"
            tooltip="Soma de todos os valores apostados"
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* Empty State */}
      {stats?.totalBets === 0 && !loading && (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            📈 Nenhuma aposta encontrada
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Adicione sua primeira aposta para começar a acompanhar seus resultados
          </Typography>
        </Card>
      )}
    </Box>
  )
}