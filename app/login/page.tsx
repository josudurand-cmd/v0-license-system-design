'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Log de intento de login
    await fetch('/api/audit-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'LOGIN_ATTEMPT',
        accessType: 'PERSONAL',
        result: 'PENDING_AUTH',
        message: `Intento de login para: ${email}`,
      }),
    })

    // Simulación de autenticación
    // En producción, conectar con Supabase Auth
    if (email === 'admin@municipalidad.gob.pe' && password === 'Admin123!') {
      // Login exitoso
      await fetch('/api/audit-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'LOGIN_SUCCESS',
          accessType: 'PERSONAL',
          result: 'SUCCESS',
          message: `Login exitoso: ${email}`,
        }),
      })

      // Guardar sesión (en producción usar Supabase)
      localStorage.setItem('auth_token', 'test_token_' + Date.now())
      localStorage.setItem('user_role', 'admin')
      localStorage.setItem('user_email', email)

      router.push('/admin')
    } else {
      // Fallo de autenticación
      setAttempts(attempts + 1)

      if (attempts >= 2) {
        setError(
          'Demasiados intentos fallidos. Por favor contacta a soporte@municastilla.gob.pe'
        )

        await fetch('/api/audit-log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'LOGIN_BLOCKED',
            accessType: 'PERSONAL',
            result: 'ERROR',
            message: `Usuario bloqueado por intentos fallidos: ${email}`,
          }),
        })
      } else {
        setError('Credenciales inválidas. Intenta nuevamente.')

        await fetch('/api/audit-log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'LOGIN_FAILED',
            accessType: 'PERSONAL',
            result: 'ERROR',
            message: `Fallo de login para: ${email}`,
          }),
        })
      }
    }

    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center">
              <Shield className="w-7 h-7 text-blue-900" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Personal Municipal</h1>
          <p className="text-blue-100">Acceso Administrativo Restringido</p>
        </div>

        <Card className="shadow-2xl border-0">
          <CardHeader>
            <CardTitle>Inicia Sesión</CardTitle>
            <CardDescription>
              Ingresa tus credenciales de personal municipal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Correo Electrónico
                </label>
                <Input
                  type="email"
                  placeholder="tu.email@municipalidad.gob.pe"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full"
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Contraseña
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full"
                  required
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-800">Error de Autenticación</p>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Autenticando...
                  </>
                ) : (
                  'Inicia Sesión'
                )}
              </Button>
            </form>

            {/* Información de prueba */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs font-semibold text-blue-900 mb-2">Credenciales de Prueba:</p>
              <p className="text-xs text-blue-700 font-mono">
                Email: admin@municipalidad.gob.pe
              </p>
              <p className="text-xs text-blue-700 font-mono">Contraseña: Admin123!</p>
            </div>

            <div className="mt-6 text-center">
              <Button
                variant="ghost"
                onClick={() => window.location.href = '/'}
                className="text-blue-600 hover:text-blue-700"
              >
                ← Volver a Inicio
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-blue-100 text-sm">
          <p>¿Problemas para acceder?</p>
          <p>Contacta a soporte@municastilla.gob.pe</p>
        </div>
      </div>
    </main>
  )
}
