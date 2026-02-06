'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { ResultadoVerificacionQR } from '@/lib/types'
import VerificacionQRResultado from '@/components/verificacion-qr-resultado'
import { AlertCircle } from 'lucide-react'

function VerificarQRContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [resultado, setResultado] = useState<ResultadoVerificacionQR | null>(null)
  const [cargando, setCargando] = useState(true)
  const [errorToken, setErrorToken] = useState(false)

  useEffect(() => {
    // RB-QR-03: No permitir acceso sin token válido
    if (!token) {
      setErrorToken(true)
      setCargando(false)
      return
    }

    // Simular validación del token y búsqueda de documento
    const verificarToken = async () => {
      try {
        // Auditoría: QR_VERIFICACION_INTENTO
        console.log('[v0] Auditoria: QR_VERIFICACION_INTENTO', {
          tokenHash: btoa(token).slice(0, 10) + '***',
          timestamp: new Date(),
          ip: 'obtener-de-servidor',
          userAgent: navigator.userAgent,
        })

        // Simular búsqueda de backend
        await new Promise((resolve) => setTimeout(resolve, 1500))

        // Mock: 75% de éxito (para probar flujos)
        const random = Math.random()

        if (random < 0.75) {
          // Documento válido
          const mockResultado: ResultadoVerificacionQR = {
            valido: true,
            estado: 'VALIDO',
            documento: {
              tipo: 'LICENCIA_FUNCIONAMIENTO',
              numeroDocumento: 'LF-2024-000001',
              numeroExpediente: 'EXP-2024-000123',
              fechaEmision: new Date().toISOString(),
              fechaVencimiento: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
              estadoVigencia: 'VIGENTE',
              titularNombres: 'Juan Pérez García',
              razonSocial: 'Mi Empresa SAC',
            },
            mensajeEstado: 'El documento es auténtico y válido según nuestros registros.',
            timestamp: new Date().toISOString(),
            tokenHash: btoa(token).slice(0, 10) + '***',
          }

          setResultado(mockResultado)

          // Auditoría: QR_VERIFICACION_VALIDA
          console.log('[v0] Auditoria: QR_VERIFICACION_VALIDA', {
            documentoId: mockResultado.documento?.numeroDocumento,
            resultado: 'VALIDO',
            timestamp: new Date(),
          })
        } else if (random < 0.85) {
          // Documento no vigente
          const mockResultado: ResultadoVerificacionQR = {
            valido: false,
            estado: 'NO_VIGENTE',
            documento: {
              tipo: 'LICENCIA_FUNCIONAMIENTO',
              numeroDocumento: 'LF-2024-000002',
              numeroExpediente: 'EXP-2024-000124',
              fechaEmision: new Date(Date.now() - 730 * 24 * 60 * 60 * 1000).toISOString(),
              fechaVencimiento: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
              estadoVigencia: 'VENCIDO',
              titularNombres: 'María González López',
            },
            mensajeEstado:
              'Este documento existe pero no está vigente. Fue emitido y ya venció su validez.',
            timestamp: new Date().toISOString(),
          }

          setResultado(mockResultado)

          // Auditoría: QR_VERIFICACION_NO_VIGENTE
          console.log('[v0] Auditoria: QR_VERIFICACION_NO_VIGENTE', {
            documentoId: mockResultado.documento?.numeroDocumento,
            resultado: 'NO_VIGENTE',
            timestamp: new Date(),
          })
        } else {
          // Documento inválido
          const mockResultado: ResultadoVerificacionQR = {
            valido: false,
            estado: 'INVALIDO',
            mensajeEstado:
              'Este documento no coincide con nuestros registros. Por favor, verifica que el código QR sea correcto.',
            timestamp: new Date().toISOString(),
          }

          setResultado(mockResultado)

          // Auditoría: QR_VERIFICACION_INVALIDA
          console.log('[v0] Auditoria: QR_VERIFICACION_INVALIDA', {
            resultado: 'INVALIDO',
            timestamp: new Date(),
          })
        }
      } catch (error) {
        // Auditoría: QR_VERIFICACION_ERROR
        console.log('[v0] Auditoria: QR_VERIFICACION_ERROR', {
          error: error instanceof Error ? error.message : 'Error desconocido',
          timestamp: new Date(),
        })

        setResultado({
          valido: false,
          estado: 'ERROR_SERVICIO',
          mensajeEstado:
            'No se pudo verificar el documento en este momento. Por favor, intenta más tarde.',
          timestamp: new Date().toISOString(),
        })
      } finally {
        setCargando(false)
      }
    }

    verificarToken()
  }, [token])

  const handleVolver = () => {
    window.location.href = '/'
  }

  const handleReportar = () => {
    console.log('[v0] Reporte de falsificación iniciado para token:', token)
    alert(
      'Reporte registrado. Por favor contacta a: denuncias@municastilla.gob.pe con los detalles del documento.',
    )
  }

  // Error: sin token
  if (errorToken) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-red-900 mb-2">Parámetros Inválidos</h1>
          <p className="text-gray-700 mb-6">
            El código QR no contiene la información correcta para la verificación. Por favor, escanea 
            un código QR válido de un documento emitido.
          </p>
          <button
            onClick={handleVolver}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
          >
            Volver al Inicio
          </button>
        </div>
      </main>
    )
  }

  // Cargando
  if (cargando) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="inline-flex flex-col items-center">
            <div className="animate-spin mb-4">
              <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full"></div>
            </div>
            <p className="text-gray-700 font-medium text-lg">Verificando documento…</p>
            <p className="text-sm text-gray-500 mt-2">Por favor espera mientras validamos la autenticidad</p>
          </div>
        </div>
      </main>
    )
  }

  // Resultado cargado
  if (resultado) {
    return (
      <VerificacionQRResultado
        resultado={resultado}
        onVolver={handleVolver}
        onReportar={resultado.estado === 'INVALIDO' ? handleReportar : undefined}
      />
    )
  }

  return null
}

export default function VerificarQRPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin mb-4">
              <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full mx-auto"></div>
            </div>
            <p className="text-gray-700 font-medium">Cargando…</p>
          </div>
        </main>
      }
    >
      <VerificarQRContent />
    </Suspense>
  )
}
