'use client'

import { useEffect, useState } from 'react'
import { useReplitAuth } from '../lib/replit-auth'
import { CircularProgress, Box } from '@mui/material'

export default function AuthProvider({ children }) {
  const { isAuthenticated, loading } = useReplitAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !loading && !isAuthenticated && typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }, [mounted, loading, isAuthenticated])

  if (!mounted || loading) {
    return (
      <Box 
        sx={{ 
          height: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          backgroundColor: '#000000'
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return children
}