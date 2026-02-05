'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import CitizenPortal from '@/components/citizen-portal'
import AdminDashboard from '@/components/admin-dashboard'
import AuthComponent from '@/components/auth-component'
import { Loader2 } from 'lucide-react'

export default function Home() {
  const { user, loading } = useAuth()
  const [showAuth, setShowAuth] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      setShowAuth(true)
    }
  }, [loading, user])

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-700 font-semibold">Cargando...</p>
        </div>
      </main>
    )
  }

  if (showAuth || !user) {
    return (
      <AuthComponent
        onAuthSuccess={(role) => {
          window.location.reload()
        }}
      />
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {user.role === 'citizen' ? (
        <CitizenPortal onLogout={() => window.location.reload()} />
      ) : (
        <AdminDashboard onLogout={() => window.location.reload()} />
      )}
    </main>
  )
}
