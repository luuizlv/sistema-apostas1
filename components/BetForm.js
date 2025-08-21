import React, { useState } from 'react'
import {
  Card, CardContent, TextField, Button, MenuItem, FormControl,
  InputLabel, Select, Stack, Typography, Alert, Box, FormHelperText,
  Chip, ToggleButton, ToggleButtonGroup, Grid2 as Grid, Tooltip
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { BETTING_HOUSES } from '../constants/bettingHouses'

// Bet types configuration
const BET_TYPES = {
  'giros-gratis': { label: 'Giros Grátis', icon: '🎰' },
  'aposta-esportiva': { label: 'Aposta Esportiva', icon: '⚽' },
  'casino': { label: 'Casino', icon: '🎲' },
  'poker': { label: 'Poker', icon: '🃏' },
  'crash': { label: 'Crash', icon: '📈' },
  'slots': { label: 'Slots', icon: '🎯' }
}

// Status options
const STATUS_OPTIONS = {
  'pending': { label: 'Pendente', color: 'warning' },
  'won': { label: 'Ganhou', color: 'success' },
  'lost': { label: 'Perdeu', color: 'error' },
  'cancelled': { label: 'Cancelada', color: 'default' }
}

// Validation schema
const betSchema = z.object({
  date: z.string().min(1, 'Data é obrigatória'),
  amount: z.number().min(0.01, 'Valor deve ser maior que R$ 0,01'),
  return: z.number().min(0, 'Retorno deve ser maior ou igual a R$ 0'),
  house: z.string().min(1, 'Casa de aposta é obrigatória'),
  description: z.string().optional(),
  betType: z.string().min(1, 'Tipo de aposta é obrigatório'),
  status: z.string().min(1, 'Status é obrigatório')
})

export default function BetForm({ onSubmit, isMobile = false }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [profitCalculated, setProfitCalculated] = useState(null)

  const { control, handleSubmit, formState: { errors }, reset, watch } = useForm({
    resolver: zodResolver(betSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      amount: '',
      return: '',
      house: '',
      description: '',
      betType: 'giros-gratis',
      status: 'pending'
    }
  })

  const watchedAmount = watch('amount')
  const watchedReturn = watch('return')

  // Calculate profit/loss in real-time
  React.useEffect(() => {
    if (watchedAmount && watchedReturn) {
      const amount = parseFloat(watchedAmount)
      const returnAmount = parseFloat(watchedReturn)
      if (!isNaN(amount) && !isNaN(returnAmount)) {
        const profit = returnAmount - amount
        setProfitCalculated(profit)
      } else {
        setProfitCalculated(null)
      }
    } else {
      setProfitCalculated(null)
    }
  }, [watchedAmount, watchedReturn])

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const onFormSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      
      const validatedData = betSchema.parse({
        ...data,
        amount: parseFloat(data.amount),
        return: parseFloat(data.return)
      })

      await onSubmit(validatedData)
      
      reset()
      setProfitCalculated(null)
      
      toast.success('Aposta adicionada com sucesso!')
    } catch (error) {
      console.error('Form submission error:', error)
      if (error instanceof z.ZodError) {
        error.errors.forEach(err => {
          toast.error(`${err.path.join('.')}: ${err.message}`)
        })
      } else {
        toast.error('Erro ao salvar aposta. Tente novamente.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card sx={{ mb: 3, border: '2px solid', borderColor: 'primary.main' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
          ➕ Adicionar Nova Aposta
        </Typography>
        
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <Stack spacing={3}>
            {/* Date and Status */}
            <Grid container spacing={2}>
              <Grid size={6}>
                <Controller
                  name="date"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Data"
                      type="date"
                      size="small"
                      error={!!errors.date}
                      helperText={errors.date?.message}
                      InputLabelProps={{ shrink: true }}
                    />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth size="small" error={!!errors.status}>
                      <InputLabel>Status</InputLabel>
                      <Select {...field} label="Status">
                        {Object.entries(STATUS_OPTIONS).map(([key, value]) => (
                          <MenuItem key={key} value={key}>
                            <Chip 
                              label={value.label} 
                              size="small" 
                              color={value.color}
                              variant="outlined"
                            />
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.status && (
                        <FormHelperText>{errors.status.message}</FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>

            {/* Bet Type */}
            <Controller
              name="betType"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.betType}>
                  <Typography variant="subtitle2" gutterBottom>
                    Tipo de Aposta
                  </Typography>
                  <ToggleButtonGroup
                    {...field}
                    exclusive
                    size="small"
                    sx={{ display: 'flex', flexWrap: 'wrap' }}
                  >
                    {Object.entries(BET_TYPES).map(([key, type]) => (
                      <ToggleButton key={key} value={key} sx={{ flex: '1 1 45%', m: 0.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <span>{type.icon}</span>
                          <Typography variant="caption">{type.label}</Typography>
                        </Stack>
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  {errors.betType && (
                    <FormHelperText>{errors.betType.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            {/* Amount and Return */}
            <Grid container spacing={2}>
              <Grid size={6}>
                <Controller
                  name="amount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Valor Apostado (R$)"
                      type="number"
                      size="small"
                      error={!!errors.amount}
                      helperText={errors.amount?.message}
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  )}
                />
              </Grid>
              <Grid size={6}>
                <Controller
                  name="return"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Retorno (R$)"
                      type="number"
                      size="small"
                      error={!!errors.return}
                      helperText={errors.return?.message}
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  )}
                />
              </Grid>
            </Grid>

            {/* Profit/Loss Preview */}
            {profitCalculated !== null && (
              <Alert 
                severity={profitCalculated >= 0 ? 'success' : 'error'}
                sx={{ fontSize: '1.1rem', fontWeight: 'bold' }}
              >
                {profitCalculated >= 0 ? '💰' : '📉'} 
                {profitCalculated >= 0 ? ' Lucro: ' : ' Prejuízo: '}
                {formatCurrency(Math.abs(profitCalculated))}
              </Alert>
            )}

            {/* Betting House */}
            <Controller
              name="house"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.house}>
                  <InputLabel>Casa de Aposta</InputLabel>
                  <Select {...field} label="Casa de Aposta">
                    {Object.entries(BETTING_HOUSES).map(([key, house]) => (
                      <MenuItem key={key} value={key}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Box
                            component="img"
                            src={house.logo}
                            alt={house.name}
                            sx={{ width: 24, height: 24 }}
                          />
                          {house.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.house && (
                    <FormHelperText>{errors.house.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            {/* Description */}
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Descrição (opcional)"
                  multiline
                  rows={2}
                  placeholder="Ex: Flamengo x Palmeiras - Over 2.5 gols"
                  helperText="Descreva sua aposta para facilitar o acompanhamento"
                />
              )}
            />

            {/* Submit Button */}
            <Tooltip title={isSubmitting ? "Salvando..." : "Adicionar aposta"}>
              <span>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={isSubmitting}
                  sx={{ py: 1.5, fontSize: '1.1rem', fontWeight: 'bold' }}
                  fullWidth
                >
                  {isSubmitting ? '⏳ Salvando...' : '✅ Adicionar Aposta'}
                </Button>
              </span>
            </Tooltip>
          </Stack>
        </form>
      </CardContent>
    </Card>
  )
}