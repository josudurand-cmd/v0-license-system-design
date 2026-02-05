'use client'

import React from "react"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { signIn, signUp } from '@/lib/auth'
import { AlertCircle, Loader2 } from 'lucide-react'

interface AuthComponentProps {
  onAuthSuccess: (role: string) => void
}

export default function AuthComponent({ onAuthSuccess }: AuthComponentProps) {
  const [activeTab, setActiveTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState<'citizen' | 'admin'>('citizen')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const result = await signIn(email, password)

      if (!result.success) {
        throw new Error(result.error instanceof Error ? result.error.message : 'Login failed')
      }

      onAuthSuccess(result.profile?.role || 'citizen')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (!fullName.trim()) {
      setError('Por favor ingresa tu nombre')
      setLoading(false)
      return
    }

    try {
      const result = await signUp(email, password, fullName, role)

      if (!result.success) {
        throw new Error(result.error instanceof Error ? result.error.message : 'Registration failed')
      }

      setError(null)
      setEmail('')
      setPassword('')
      setFullName('')
      setActiveTab('login')
      // Show success message
      alert('Registro exitoso. Por favor inicia sesión.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-2 border-green-700 shadow-lg">
          <CardHeader className="bg-green-700 text-white rounded-t-lg">
            <CardTitle className="text-2xl">Municipalidad de Castilla</CardTitle>
            <CardDescription className="text-green-100">
              Sistema de Gestión de Solicitudes
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            {error && (
              <Alert className="mb-6 bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </Alert>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-green-100">
                <TabsTrigger value="login" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
                  Iniciar Sesión
                </TabsTrigger>
                <TabsTrigger value="signup" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
                  Registrarse
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-6">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="login-email" className="text-gray-700">
                      Correo Electrónico
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label htmlFor="login-password" className="text-gray-700">
                      Contraseña
                    </Label>
                    <Input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={loading}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    disabled={loading}
                  >
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Iniciar Sesión
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-6">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div>
                    <Label htmlFor="signup-name" className="text-gray-700">
                      Nombre Completo
                    </Label>
                    <Input
                      id="signup-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Tu nombre"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label htmlFor="signup-email" className="text-gray-700">
                      Correo Electrónico
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label htmlFor="signup-password" className="text-gray-700">
                      Contraseña
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label className="text-gray-700">Tipo de Cuenta</Label>
                    <div className="flex gap-4 mt-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          value="citizen"
                          checked={role === 'citizen'}
                          onChange={() => setRole('citizen')}
                          disabled={loading}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">Ciudadano</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          value="admin"
                          checked={role === 'admin'}
                          onChange={() => setRole('admin')}
                          disabled={loading}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">Personal Municipal</span>
                      </label>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    disabled={loading}
                  >
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Crear Cuenta
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>
            Para más información, visita{' '}
            <a
              href="https://www.municastilla.gob.pe"
              className="text-green-700 font-semibold hover:underline"
            >
              www.municastilla.gob.pe
            </a>
          </p>
        </div>
      </div>
    </main>
  )
}
