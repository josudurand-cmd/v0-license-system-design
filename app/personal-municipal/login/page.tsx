'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import LoginInternoForm from '@/components/login-interno-form'

export default function PersonalMunicipalLoginPage() {
  const router = useRouter()
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [intentosFallidos, setIntentosFallidos] = useState(0)

  const handleLogin = async (usuario: string, password: string) => {
    setCargando(true)
    setError('')

    try {
      // Auditoría: LOGIN_INTENTO
      console.log('[v0] Auditoria: LOGIN_INTENTO', {
        usuario: usuario.substring(0, 3) + '****',  // Enmascarar
        timestamp: new Date(),
        ip: 'obtener-de-servidor',
      })

      // RB-LOGIN-01: Bloqueo por intentos fallidos
      if (intentosFallidos >= 5) {
        setError('Cuenta bloqueada temporalmente. Intenta más tarde.')
        console.log('[v0] Auditoria: LOGIN_BLOQUEADO', {
          usuario,
          intentos: intentosFallidos,
          timestamp: new Date(),
        })
        setCargando(false)
        return
      }

      // Simular búsqueda en BD (en producción: API real)
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Validar credenciales específicas
      const usuarioValido = usuario === 'registrador' && password === 'password123'

      if (usuarioValido) {
        // Login exitoso
        const mockUsuario = {
          id: 'usr-001',
          usuarioNombre: usuario,
          correoInstitucional: `${usuario}@municastilla.gob.pe`,
          rol: 'REGISTRADOR' as const,
          nombres: 'Juan',
          apellidos: 'Pérez García',
          activo: true,
          passwordExpirado: false,
          debeChangiarPassword: false,
          ultimoLogin: new Date().toISOString(),
        }

        // Auditoría: LOGIN_EXITOSO
        console.log('[v0] Auditoria: LOGIN_EXITOSO', {
          usuario,
          rol: mockUsuario.rol,
          timestamp: new Date(),
        })

        // Guardar token en sessionStorage Y cookie (mock)
        const mockToken = 'mock-token-' + Date.now()
        sessionStorage.setItem('token_interno', mockToken)
        sessionStorage.setItem('usuario_interno', JSON.stringify(mockUsuario))
        
        // También guardar en cookie para que el middleware lo vea
        document.cookie = `token_interno=${mockToken}; path=/; SameSite=Strict`

        console.log('[v0] Token guardado en:', {
          sessionStorage: sessionStorage.getItem('token_interno'),
          cookie: document.cookie,
        })

        // RB-LOGIN-02: Redirigir al dashboard interno
        router.push('/interno/dashboard')

        setIntentosFallidos(0)
      } else {
        // Login fallido
        setIntentosFallidos((prev) => prev + 1)
        setError('Credenciales inválidas')

        // Auditoría: LOGIN_FALLIDO
        console.log('[v0] Auditoria: LOGIN_FALLIDO', {
          usuario,
          intentos: intentosFallidos + 1,
          timestamp: new Date(),
        })

        // A2: Cuenta deshabilitada (simulado)
        if (usuario === 'bloqueado') {
          setError('Acceso no disponible. Contacta al administrador.')
        }

        // A3: Sistema no disponible (simulado)
        if (usuario === 'sistema_error') {
          setError('Sistema no disponible. Intenta más tarde.')
        }
      }
    } catch (err) {
      console.error('[v0] Error en login:', err)
      setError('Error en el servidor. Intenta más tarde.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src="/images/municipalidad-castilla-logo.jpg"
                alt="Municipalidad de Castilla"
                className="w-12 h-12 rounded-full shadow-md object-cover"
              />
              <div>
                <p className="text-xs text-gray-600">Municipalidad Distrital de Castilla</p>
                <h1 className="text-xl font-bold text-gray-900">Acceso Personal Municipal</h1>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/')}
              className="border-gray-300 hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4">
        <div className="w-full max-w-md">
          {/* Card de Login */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Inicia Sesión</h2>
              <p className="text-sm text-gray-600">
                Acceso exclusivo para personal municipal registrado
              </p>
            </div>

            {/* Formulario */}
            <LoginInternoForm
              onLogin={handleLogin}
              loading={cargando}
              error={error}
            />

            {/* Credenciales de Acceso */}
            <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs font-semibold text-blue-900 mb-3">Credenciales de Acceso:</p>
                <div className="space-y-2 text-xs text-blue-800 font-mono">
                  <p>
                    <strong>Usuario:</strong> registrador<br/>
                    <strong>Contraseña:</strong> password123
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer informativo */}
          <div className="mt-6 text-center text-xs text-gray-600 space-y-2">
            <p>
              Si eres un ciudadano externo, usa{' '}
              <Button
                variant="link"
                onClick={() => router.push('/ciudadano')}
                className="p-0 h-auto text-green-600 hover:underline"
              >
                Portal del Administrado
              </Button>
            </p>
            <p className="text-gray-500">
              Seguridad: Esta conexión está protegida con encriptación
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
