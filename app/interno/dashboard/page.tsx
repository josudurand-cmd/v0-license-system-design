'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, LogOut, FileText, CheckCircle, AlertCircle, Calendar, Users } from 'lucide-react'
import type { UsuarioInterno } from '@/lib/types'

export default function InternoDashboardPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    // Verificar sesión interna
    const tokenInterno = sessionStorage.getItem('token_interno')
    const usuarioInterno = sessionStorage.getItem('usuario_interno')

    if (!tokenInterno || !usuarioInterno) {
      // Sin sesión: redirigir a login
      router.push('/personal-municipal/login')
      return
    }

    try {
      const usuarioData = JSON.parse(usuarioInterno) as UsuarioInterno
      setUsuario(usuarioData)
      setCargando(false)

      // Auditoría: DASHBOARD_ACCESO
      console.log('[v0] Auditoria: DASHBOARD_ACCESO', {
        usuario: usuarioData.usuarioNombre,
        rol: usuarioData.rol,
        timestamp: new Date(),
      })
    } catch {
      // Token corrupto: limpiar y redirigir
      sessionStorage.removeItem('token_interno')
      sessionStorage.removeItem('usuario_interno')
      router.push('/personal-municipal/login')
    }
  }, [router])

  const handleLogout = () => {
    // Auditoría: LOGOUT
    console.log('[v0] Auditoria: LOGOUT', {
      usuario: usuario?.usuarioNombre,
      timestamp: new Date(),
    })

    sessionStorage.removeItem('token_interno')
    sessionStorage.removeItem('usuario_interno')
    router.push('/')
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full"></div>
          </div>
          <p className="text-gray-700">Cargando dashboard…</p>
        </div>
      </div>
    )
  }

  if (!usuario) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <img
                src="/images/municipalidad-castilla-logo.jpg"
                alt="Municipalidad de Castilla"
                className="w-12 h-12 rounded-full shadow-md object-cover"
              />
              <div>
                <h1 className="text-2xl font-bold">Panel Interno - Bandeja de Trabajo</h1>
                <p className="text-green-100 text-sm">
                  Bienvenido, {usuario.nombres} {usuario.apellidos}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right text-sm">
                <p className="text-green-100">Rol: <span className="font-semibold text-white">{usuario.rol}</span></p>
              </div>
              <Button
                onClick={handleLogout}
                className="bg-white text-green-700 hover:bg-green-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Resumen del Usuario */}
        <div className="mb-8 p-4 bg-white rounded-lg shadow">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Correo Institucional</p>
              <p className="font-mono text-sm">{usuario.correoInstitucional}</p>
            </div>
            <div>
              <p className="text-gray-600">Rol Asignado</p>
              <p className="font-semibold">{usuario.rol}</p>
            </div>
            <div>
              <p className="text-gray-600">Última Conexión</p>
              <p className="text-xs">
                {usuario.ultimoLogin
                  ? new Date(usuario.ultimoLogin).toLocaleDateString('es-PE')
                  : 'Primera vez'}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Estado</p>
              <p className="text-green-600 font-semibold">✓ Activo</p>
            </div>
          </div>
        </div>

        {/* Tarjetas de Acciones (por Rol) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Tarjeta 1: Nueva Solicitud por Ventanilla */}
          {['REGISTRADOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-6 h-6 text-green-600" />
                  Nueva Solicitud
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Registrar nueva solicitud de licencia de funcionamiento presentada en ventanilla
                </p>
                <Button
                  disabled
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  Registrar Solicitud (Próximamente)
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Tarjeta 2: Bandeja de Expedientes */}
          {['EVALUADOR', 'REGISTRADOR', 'INSPECTOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  Bandeja de Expedientes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Ver y filtrar expedientes por estado, plazo y prioridad
                </p>
                <Button
                  disabled
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Ver Bandeja (Próximamente)
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Tarjeta 3: Revisión de Expediente */}
          {['EVALUADOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-yellow-600" />
                  Revisar Expediente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Revisar documentos, emitir observaciones o aprobar
                </p>
                <Button
                  disabled
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  Acceder (Próximamente)
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Tarjeta 4: Gestión ITSE */}
          {['INSPECTOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-purple-600" />
                  Gestión ITSE
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Agendar inspecciones ITSE y registrar resultados
                </p>
                <Button
                  disabled
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Gestionar (Próximamente)
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Tarjeta 5: Emisión de Documentos */}
          {['EVALUADOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  Emitir Documentos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Generar licencias de funcionamiento con QR de verificación
                </p>
                <Button
                  disabled
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  Emitir (Próximamente)
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Tarjeta 6: Administración */}
          {['ADMINISTRADOR'].includes(usuario.rol) && (
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-6 h-6 text-red-600" />
                  Administración
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Gestionar usuarios, catálogos y parámetros del sistema
                </p>
                <Button
                  disabled
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                >
                  Configurar (Próximamente)
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Información del Sistema */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-semibold mb-2">Bienvenido al Panel Interno</p>
              <p>
                Este es tu espacio de trabajo como personal municipal. Los módulos mostrados dependen de tu rol 
                ({usuario.rol}). Si crees que debería ver más opciones, contacta al administrador del sistema.
              </p>
            </div>
          </div>
        </div>

        {/* Botón Volver */}
        <div className="mt-8">
          <Button
            onClick={() => router.push('/')}
            variant="outline"
            className="border-gray-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a Inicio
          </Button>
        </div>
      </div>
    </main>
  )
}
