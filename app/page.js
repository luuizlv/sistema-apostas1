'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Paper,
  Divider,
  CssBaseline,
  Stack,
  Drawer,
  IconButton,
  useMediaQuery,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Fab,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Checkbox,
  Collapse
} from '@mui/material'
import { ThemeProvider, useTheme } from '@mui/material/styles'
import { 
  Menu as MenuIcon, 
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Close as CloseIcon
} from '@mui/icons-material'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell } from 'recharts'
import { toast, Toaster } from 'react-hot-toast'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

import { theme as customTheme } from './theme'
import AuthProvider from '../components/AuthProvider'
import AuthHeader from '../components/AuthHeader'
import BetForm from '../components/BetForm'
import Dashboard from '../components/Dashboard'
import ProfitPrediction from '../components/ProfitPrediction'
import { BETTING_HOUSES } from '../constants/bettingHouses'

const MONTH_NAMES = {
  1: "Janeiro", 2: "Fevereiro", 3: "Março", 4: "Abril",
  5: "Maio", 6: "Junho", 7: "Julho", 8: "Agosto", 
  9: "Setembro", 10: "Outubro", 11: "Novembro", 12: "Dezembro"
}

const DASHBOARD_PERIODS = {
  'today': 'Hoje',
  'week': 'Esta semana'
}

const BET_TYPES = {
  'giros-gratis': 'Giros grátis',
  'surebet': 'Surebet',
  'vicio': 'Vicio',
  'superodd': 'Superodd',
  'dnc': 'DNC',
  'bingo': 'Bingo',
  'gastos': 'Gastos'
}

function BettingApp() {
  // State management
  const [bets, setBets] = useState([])
  const [stats, setStats] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState('')
  const [dashboardPeriod, setDashboardPeriod] = useState('today')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dashboardLoading, setDashboardLoading] = useState(false)
  
  // Form and UI state
  const [showBetForm, setShowBetForm] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [filters, setFilters] = useState({
    house: '',
    betType: '',
    status: ''
  })

  // Dialog state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, bet: null })

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  // API Functions
  const fetchBets = async (customFilters = {}) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        ...filters,
        ...customFilters
      })
      
      // Add period-based date filtering
      if (selectedPeriod) {
        if (selectedPeriod !== 'Geral') {
          const [month, year] = selectedPeriod.split('/')
          params.append('startDate', `${year}-${month.padStart(2, '0')}-01`)
          const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate()
          params.append('endDate', `${year}-${month.padStart(2, '0')}-${lastDay}`)
        }
      }

      const response = await fetch(`/api/bets?${params}`)
      if (!response.ok) throw new Error('Failed to fetch bets')
      
      const data = await response.json()
      
      // Handle direct array response from Replit DB
      if (Array.isArray(data)) {
        setBets(data)
      } else {
        setBets([])
      }
    } catch (error) {
      console.error('Error fetching bets:', error)
      toast.error('Erro ao carregar apostas')
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async (period = dashboardPeriod) => {
    try {
      setDashboardLoading(true)
      const response = await fetch(`/api/stats?period=${period}`)
      if (!response.ok) throw new Error('Failed to fetch stats')
      
      const data = await response.json()
      setStats(data.stats)
    } catch (error) {
      console.error('Error fetching stats:', error)
      toast.error('Erro ao carregar estatísticas')
    } finally {
      setDashboardLoading(false)
    }
  }

  const createBet = async (betData) => {
    const response = await fetch('/api/bets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(betData)
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to create bet')
    }
    
    return response.json()
  }

  // Remove update functionality as requested

  const deleteBet = async (betId) => {
    const response = await fetch(`/api/bets/${betId}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to delete bet')
    }
    
    return response.json()
  }



  // Event Handlers
  const handleBetSubmit = async (betData) => {
    try {
      await createBet(betData)
      
      await Promise.all([fetchBets(), fetchStats()])
      setShowBetForm(false)
    } catch (error) {
      throw error // Re-throw to let form handle the error
    }
  }

  const handleDeleteConfirm = async () => {
    try {
      await deleteBet(deleteDialog.bet.id)
      await Promise.all([fetchBets(), fetchStats()])
      toast.success('Aposta excluída com sucesso!')
    } catch (error) {
      toast.error('Erro ao excluir aposta')
    } finally {
      setDeleteDialog({ open: false, bet: null })
    }
  }

  // Remove edit functionality as requested

  const handleStatusToggle = async (bet) => {
    try {
      const newStatus = bet.status === 'pending' ? 'completed' : 'pending'
      const response = await fetch('/api/bets/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ betId: bet.id, status: newStatus })
      })
      
      if (!response.ok) {
        throw new Error('Failed to update status')
      }
      
      // Update local state
      setBets(prevBets => 
        prevBets.map(b => 
          b.id === bet.id ? { ...b, status: newStatus } : b
        )
      )
      
      // Show success message
      const message = newStatus === 'completed' ? 'Aposta marcada como finalizada!' : 'Aposta marcada como pendente!'
      toast.success(message)
      
      // Refresh stats
      await fetchStats()
    } catch (error) {
      toast.error('Erro ao atualizar status da aposta')
    }
  }

  const handleRefresh = async () => {
    await Promise.all([fetchBets(), fetchStats()])
  }

  // Calculate available periods from bets
  const availablePeriods = useMemo(() => {
    const periods = new Set()
    bets.forEach(bet => {
      const date = new Date(bet.date)
      const month = date.getMonth() + 1
      const year = date.getFullYear()
      periods.add(`${month}/${year}`)
    })
    return ['Geral', ...Array.from(periods).sort().reverse()]
  }, [bets])

  // Filter and paginate bets
  const filteredBets = useMemo(() => {
    return bets.filter(bet => {
      if (filters.house && bet.house !== filters.house) return false
      if (filters.betType && bet.betType !== filters.betType) return false
      if (filters.status && bet.status !== filters.status) return false
      return true
    })
  }, [bets, filters])

  const paginatedBets = useMemo(() => {
    const start = page * rowsPerPage
    return filteredBets.slice(start, start + rowsPerPage)
  }, [filteredBets, page, rowsPerPage])

  // Chart data
  const chartData = useMemo(() => {
    const monthlyData = {}
    bets.forEach(bet => {
      const date = new Date(bet.date)
      const monthYear = `${MONTH_NAMES[date.getMonth() + 1]} ${date.getFullYear()}`
      
      if (!monthlyData[monthYear]) {
        monthlyData[monthYear] = { month: monthYear, profit: 0, count: 0 }
      }
      
      monthlyData[monthYear].profit += (bet.return - bet.amount)
      monthlyData[monthYear].count++
    })
    
    return Object.values(monthlyData).slice(-6) // Last 6 months
  }, [bets])

  // Initial data load
  useEffect(() => {
    fetchBets()
    fetchStats()
  }, [selectedPeriod, dashboardPeriod])

  // Filter change effect
  useEffect(() => {
    fetchBets()
  }, [filters])

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  // Get status chip props
  const getStatusChip = (status) => {
    const statusMap = {
      'completed': { label: 'Finalizada', color: 'success' },
      'pending': { label: 'Pendente', color: 'warning' },
      'cancelled': { label: 'Cancelada', color: 'error' }
    }
    return statusMap[status] || { label: status, color: 'default' }
  }

  // Unified Menu Content
  const MenuContent = () => (
    <Box sx={{ p: 2, width: 280 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button
          variant="outlined"
          startIcon={<MenuIcon />}
          onClick={() => setShowFilters(!showFilters)}
          fullWidth
          sx={{ 
            justifyContent: 'flex-start',
            textTransform: 'none',
            fontWeight: 'bold'
          }}
        >
          {showFilters ? 'Ocultar Filtros' : 'Mostrar Filtros'}
        </Button>
        {isMobile && (
          <IconButton onClick={() => setSidebarOpen(false)} sx={{ ml: 1 }}>
            <CloseIcon />
          </IconButton>
        )}
      </Box>

      <Collapse in={showFilters} timeout="auto" unmountOnExit>
        <Stack spacing={3}>
          {/* Dashboard Period */}
          <FormControl fullWidth size="small">
            <InputLabel>Período do Dashboard</InputLabel>
            <Select
              value={dashboardPeriod}
              onChange={(e) => setDashboardPeriod(e.target.value)}
              label="Período do Dashboard"
            >
              {Object.entries(DASHBOARD_PERIODS).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Divider />

          {/* Monthly Filter */}
          <FormControl fullWidth size="small">
            <InputLabel>Filtrar por Mês</InputLabel>
            <Select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              label="Filtrar por Mês"
            >
              {availablePeriods.map(period => (
                <MenuItem key={period} value={period}>
                  {period === 'Geral' ? '📅 Todos os Períodos' : `📊 ${period}`}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Collapse>
    </Box>
  )

  return (
    <ThemeProvider theme={customTheme}>
      <CssBaseline />
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      
      <AuthHeader />
      
      <Container maxWidth="xl" sx={{ py: 2 }}>
        {/* Mobile Header */}
        {isMobile && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => setSidebarOpen(true)}
              sx={{ color: 'primary.main' }}
            >
              <MenuIcon />
            </IconButton>
            
            <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              Hermes Planilha
            </Typography>
            
            <Box sx={{ width: 40 }} /> {/* Spacer */}
          </Box>
        )}

        {/* Desktop Layout */}
        <Grid container spacing={3}>
          {/* Sidebar */}
          {!isMobile && (
            <Grid item xs={12} md={3}>
              <Paper sx={{ p: 0, height: 'fit-content', position: 'sticky', top: 20 }}>
                <MenuContent />
              </Paper>
            </Grid>
          )}

          {/* Main Content */}
          <Grid item xs={12} md={isMobile ? 12 : 9}>
            {/* Dashboard */}
            <Dashboard
              stats={stats}
              period={dashboardPeriod}
              onRefresh={() => fetchStats(dashboardPeriod)}
              loading={dashboardLoading}
            />

            {/* Profit Prediction */}
            <Box sx={{ mb: 3 }}>
              <ProfitPrediction bets={bets} />
            </Box>

            {/* Add Bet Button */}
            {!showBetForm && (
              <Box sx={{ mb: 3, textAlign: 'center' }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowBetForm(true)}
                  size="large"
                  sx={{ minWidth: 200, minHeight: 50 }}
                >
                  Nova Aposta
                </Button>
              </Box>
            )}

            {/* Bet Form */}
            {showBetForm && (
              <BetForm
                onSubmit={handleBetSubmit}
                isMobile={isMobile}
              />
            )}

            {/* Cancel Form Button */}
            {showBetForm && (
              <Box sx={{ mb: 3, textAlign: 'center' }}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setShowBetForm(false)
                  }}
                >
                  Cancelar
                </Button>
              </Box>
            )}

            {/* Chart removed as requested */}

            {/* Bets Table */}
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ color: 'primary.main' }}>
                    📋 Histórico de Apostas
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {filteredBets.length} apostas encontradas
                  </Typography>
                </Box>

                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                  </Box>
                ) : filteredBets.length === 0 ? (
                  <Alert severity="info" sx={{ textAlign: 'center' }}>
                    Nenhuma aposta encontrada. Adicione sua primeira aposta!
                  </Alert>
                ) : (
                  <>
                    <TableContainer>
                      <Table size={isMobile ? 'small' : 'medium'}>
                        <TableHead>
                          <TableRow>
                            <TableCell>Data</TableCell>
                            <TableCell>Casa</TableCell>
                            <TableCell>Tipo</TableCell>
                            <TableCell align="right">Apostado</TableCell>
                            <TableCell align="right">Retorno</TableCell>
                            <TableCell align="right">Lucro/Prejuízo</TableCell>
                            {!isMobile && <TableCell>Finalizada</TableCell>}
                            <TableCell align="center">Ações</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {paginatedBets.map((bet) => {
                            const profit = bet.return - bet.amount
                            return (
                              <TableRow key={bet.id} hover>
                                <TableCell>
                                  {format(new Date(bet.date), 'dd/MM/yyyy', { locale: ptBR })}
                                </TableCell>
                                <TableCell>
                                  {BETTING_HOUSES[bet.house] ? (
                                    <Link 
                                      href={BETTING_HOUSES[bet.house]} 
                                      target="_blank"
                                      underline="hover"
                                      sx={{ color: 'primary.main' }}
                                    >
                                      {bet.house}
                                    </Link>
                                  ) : bet.house}
                                </TableCell>
                                <TableCell>
                                  <Chip 
                                    label={BET_TYPES[bet.betType] || bet.betType}
                                    size="small"
                                    variant="outlined"
                                    color="primary"
                                  />
                                </TableCell>
                                <TableCell align="right">
                                  {formatCurrency(bet.amount)}
                                </TableCell>
                                <TableCell align="right">
                                  {formatCurrency(bet.return)}
                                </TableCell>
                                <TableCell align="right">
                                  <Typography
                                    fontWeight="bold"
                                    color={profit >= 0 ? 'success.main' : 'error.main'}
                                  >
                                    {profit >= 0 ? '+' : ''}{formatCurrency(profit)}
                                  </Typography>
                                </TableCell>
                                {!isMobile && (
                                  <TableCell>
                                    <Tooltip title={bet.status === 'pending' ? 'Clique para marcar como finalizada' : 'Clique para marcar como pendente'}>
                                      <Checkbox
                                        checked={bet.status === 'completed'}
                                        onChange={() => handleStatusToggle(bet)}
                                        color="success"
                                        size="small"
                                      />
                                    </Tooltip>
                                  </TableCell>
                                )}
                                <TableCell align="center">
                                  <Stack direction="row" spacing={1} justifyContent="center">
                                    {/* Edit functionality removed as requested */}
                                    <Tooltip title="Excluir">
                                      <IconButton
                                        size="small"
                                        onClick={() => setDeleteDialog({ open: true, bet })}
                                        color="error"
                                      >
                                        <DeleteIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </Stack>
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <TablePagination
                      rowsPerPageOptions={[5, 10, 25]}
                      component="div"
                      count={filteredBets.length}
                      rowsPerPage={rowsPerPage}
                      page={page}
                      onPageChange={(_, newPage) => setPage(newPage)}
                      onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10))
                        setPage(0)
                      }}
                      labelRowsPerPage="Linhas por página:"
                      labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Mobile Menu Drawer */}
      <Drawer
        anchor="left"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        <MenuContent />
      </Drawer>

      {/* FAB for mobile */}
      {isMobile && !showBetForm && (
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setShowBetForm(true)}
        >
          <AddIcon />
        </Fab>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, bet: null })}
      >
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>
            Tem certeza que deseja excluir esta aposta? Esta ação não pode ser desfeita.
          </Typography>
          {deleteDialog.bet && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
              <Typography variant="body2">
                <strong>Data:</strong> {format(new Date(deleteDialog.bet.date), 'dd/MM/yyyy')}
              </Typography>
              <Typography variant="body2">
                <strong>Casa:</strong> {deleteDialog.bet.house}
              </Typography>
              <Typography variant="body2">
                <strong>Valor:</strong> {formatCurrency(deleteDialog.bet.amount)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, bet: null })}>
            Cancelar
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <BettingApp />
    </AuthProvider>
  )
}