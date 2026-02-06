'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, Users, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface AccessEvent {
  timestamp: string
  action: string
  accessType: 'CIUDADANO' | 'PERSONAL'
  result: 'SUCCESS' | 'PENDING_AUTH' | 'ERROR'
  ip?: string
  userAgent?: string
  message?: string
}

export default function LandingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [selectedAccess, setSelectedAccess] = useState<'ciudadano' | 'personal' | null>(null)

  useEffect(() => {
    // Log initial page load
    logAccessEvent('PAGE_LOAD', 'CIUDADANO', 'SUCCESS', 'Usuario ingresa a URL del sistema')
  }, [])

  const logAccessEvent = async (
    action: string,
    accessType: 'CIUDADANO' | 'PERSONAL',
    result: 'SUCCESS' | 'PENDING_AUTH' | 'ERROR',
    message?: string
  ) => {
    const event: AccessEvent = {
      timestamp: new Date().toISOString(),
      action,
      accessType,
      result,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      message,
    }

    try {
      // Enviar a endpoint de auditoría
      await fetch('/api/audit-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      })
    } catch (error) {
      console.error('[v0] Error logging access event:', error)
    }
  }

  const handleAccessSelection = async (type: 'ciudadano' | 'personal') => {
    setSelectedAccess(type)
    setLoading(true)

    if (type === 'ciudadano') {
      // Vecino → Portal de Trámites
      await logAccessEvent(
        'ACCESO_CIUDADANO',
        'CIUDADANO',
        'SUCCESS',
        'Usuario selecciona acceso como ciudadano'
      )
      router.push('/administrado')
    } else {
      // Personal Municipal → Login
      await logAccessEvent(
        'ACCESO_PERSONAL',
        'PERSONAL',
        'PENDING_AUTH',
        'Usuario selecciona acceso como personal municipal'
      )
      router.push('/personal-municipal/login')
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-950 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Header Institucional */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <img
              src="/images/municipalidad-castilla-logo.jpg"
              alt="Municipalidad de Castilla"
              className="w-20 h-20 rounded-full shadow-lg object-cover"
            />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            Municipalidad Distrital de Castilla
          </h1>
          <p className="text-xl text-green-100 mb-2">
            Sistema de Gestión de Solicitudes
          </p>
          <p className="text-green-200 text-sm">
            Licencias de Funcionamiento - Trámites en Línea
          </p>
        </div>

        {/* Contenedor Principal */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Opción Ciudadano */}
          <div
            className={`bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300 cursor-pointer ${
              selectedAccess === 'ciudadano' ? 'ring-4 ring-yellow-400 scale-105' : 'hover:shadow-3xl hover:scale-102'
            }`}
            onClick={() => !loading && handleAccessSelection('ciudadano')}
          >
            <div className="bg-gradient-to-r from-green-600 to-green-700 p-8 text-white">
              <Users className="w-12 h-12 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Acceso Ciudadano</h2>
              <p className="text-green-100 text-sm">
                Consultar y presentar solicitudes
              </p>
            </div>
            <div className="p-8">
              <ul className="space-y-3 mb-6">
                <li className="flex items-start">
                  <span className="text-green-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Consultar guía de requisitos</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Presentar solicitud de licencia</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Seguimiento de tu trámite</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Descargar documentos requeridos</span>
                </li>
              </ul>
              <Button
                onClick={() => !loading && handleAccessSelection('ciudadano')}
                disabled={loading && selectedAccess === 'ciudadano'}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition-all"
              >
                {loading && selectedAccess === 'ciudadano' ? 'Cargando...' : 'Ingresar'}
              </Button>
            </div>
          </div>

          {/* Opción Personal Municipal */}
          <div
            className={`bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300 cursor-pointer ${
              selectedAccess === 'personal' ? 'ring-4 ring-yellow-400 scale-105' : 'hover:shadow-3xl hover:scale-102'
            }`}
            onClick={() => !loading && handleAccessSelection('personal')}
          >
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-white">
              <Shield className="w-12 h-12 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Personal Municipal</h2>
              <p className="text-blue-100 text-sm">
                Administración y gestión de solicitudes
              </p>
            </div>
            <div className="p-8">
              <ul className="space-y-3 mb-6">
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Panel de control administrativo</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Revisar y procesar solicitudes</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Generar reportes y estadísticas</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span className="text-gray-700">Acceso restringido con autenticación</span>
                </li>
              </ul>
              <Button
                onClick={() => !loading && handleAccessSelection('personal')}
                disabled={loading && selectedAccess === 'personal'}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-all"
              >
                {loading && selectedAccess === 'personal' ? 'Cargando...' : 'Ingresar'}
              </Button>
            </div>
          </div>
        </div>

        {/* Información y Soporte */}
        <div className="bg-white bg-opacity-95 rounded-lg shadow-lg p-8 text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Información Importante
          </h3>
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">
                SEGURIDAD
              </p>
              <p className="text-gray-700 text-sm">
                Tus datos están protegidos con encriptación de nivel empresarial.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">
                SOPORTE
              </p>
              <p className="text-gray-700 text-sm">
                Para problemas de acceso, contacta a: soporte@municastilla.gob.pe
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">
                HORARIOS
              </p>
              <p className="text-gray-700 text-sm">
                Atención de lunes a viernes, de 8:00 a 17:00 horas.
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500">
            www.municastilla.gob.pe | Todos los accesos son registrados con fines de auditoría
          </p>
        </div>
      </div>
    </main>
  )
}
