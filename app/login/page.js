'use client'

import { useState, useEffect } from 'react'
import {
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Alert,
  CircularProgress
} from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { LoginOutlined as LoginIcon } from '@mui/icons-material'
import { theme as customTheme } from '../theme'
import { useReplitAuth } from '../../lib/replit-auth'

export default function LoginPage() {
  const { isAuthenticated, loading, login } = useReplitAuth()
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    // Check for error in URL params - only in browser
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const error = urlParams.get('error')
      if (error === 'auth_failed') {
        setLoginError('Authentication failed. Please try again.')
      }

      // Redirect if already authenticated
      if (isAuthenticated) {
        window.location.href = '/'
      }
    }
  }, [isAuthenticated])

  const handleLogin = async () => {
    try {
      await login()
    } catch (error) {
      setLoginError('Login failed. Please try again.')
    }
  }

  if (loading) {
    return (
      <ThemeProvider theme={customTheme}>
        <Container 
          maxWidth="sm" 
          sx={{ 
            height: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}
        >
          <CircularProgress />
        </Container>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={customTheme}>
      <Container 
        maxWidth="sm" 
        sx={{ 
          height: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          backgroundColor: '#000000'
        }}
      >
        <Card sx={{ width: '100%', maxWidth: 400 }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h4" component="h1" gutterBottom>
                🎯 Gerenciador de Apostas
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Faça login para acessar seu sistema de apostas
              </Typography>
            </Box>

            {loginError && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {loginError}
              </Alert>
            )}

            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<LoginIcon />}
              onClick={handleLogin}
              sx={{ 
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600
              }}
            >
              Login com Replit
            </Button>

            <Typography 
              variant="caption" 
              color="text.secondary" 
              sx={{ mt: 3, display: 'block' }}
            >
              Acesso seguro através da sua conta Replit
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </ThemeProvider>
  )
}