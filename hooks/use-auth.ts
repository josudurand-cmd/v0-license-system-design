'use client'

import { useState, useEffect } from 'react'
import { User } from '@/lib/supabase'
import { getCurrentUser, signOut as signOutAuth } from '@/lib/auth'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication error')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const signOut = async () => {
    try {
      const result = await signOutAuth()
      if (result.success) {
        setUser(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign out error')
    }
  }

  return { user, loading, error, signOut }
}
