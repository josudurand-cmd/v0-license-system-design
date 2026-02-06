'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import ConfirmacionSubsanacion from '@/components/confirmacion-subsanacion'
import { SubsanacionData, ItemSubsanado } from '@/lib/types'
import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

function ConfirmacionSubsanacionContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [subsanacion, setSubsanacion] = useState<SubsanacionData | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Simular carga de datos de subsanación
    const subsanacionId = searchParams.get('subsanacion_id')
    const expedienteId = searchParams.get('expediente_id')

    if (!subsanacionId || !expedienteId) {
      setError('Parámetros inválidos. Por favor vuelve a intentar.')
      setCargando(false)
      return
    }

    // Simular obtención de datos del backend
    setTimeout(() => {
      const mockSubsanacion: SubsanacionData = {
        id: subsanacionId,
        expedienteId,
        numeroExpediente: 'EXP-2024-' + Math.floor(Math.random() * 10000),
        items: [
          {
            id: 'item-001',
            observacionId: 'obs-001',
            nombreRequisito: 'Documento de Identidad',
            accion: 'REEMPLAZADO',
            archivos: [
              {
                id: 'file-001',
                nombre: 'DNI_frente.pdf',
                tamaño: 245000,
                tipo: 'application/pdf',
                url: '#',
                timestamp: new Date().toISOString(),
              },
              {
                id: 'file-002',
                nombre: 'DNI_reverso.pdf',
                tamaño: 238000,
                tipo: 'application/pdf',
                url: '#',
                timestamp: new Date().toISOString(),
              },
            ],
            comentarioAdministrado: 'Archivos en mejor calidad como fue solicitado.',
            timestamp: new Date().toISOString(),
          },
          {
            id: 'item-002',
            observacionId: 'obs-002',
            nombreRequisito: 'Comprobante de Domicilio',
            accion: 'ADJUNTADO',
            archivos: [
              {
                id: 'file-003',
                nombre: 'recibo_servicio.pdf',
                tamaño: 156000,
                tipo: 'application/pdf',
                url: '#',
                timestamp: new Date().toISOString(),
              },
            ],
            comentario: 'Recibo de servicio de agua como comprobante.',
            timestamp: new Date().toISOString(),
          },
        ],
        comentarioGeneral: 'Se adjuntan todos los documentos solicitados en buena calidad.',
        fechaEnvio: new Date().toLocaleDateString('es-PE'),
        horaEnvio: new Date().toLocaleTimeString('es-PE'),
        estado: 'LISTO',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      setSubsanacion(mockSubsanacion)
      setCargando(false)

      // Auditoría: SUBSANACION_CONFIRMACION_VISTA
      console.log('[v0] Auditoria: SUBSANACION_CONFIRMACION_VISTA', {
        subsanacionId,
        expedienteId,
        timestamp: new Date(),
      })
    }, 500)
  }, [searchParams])

  if (cargando) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin inline-block mb-4">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full"></div>
          </div>
          <p className="text-gray-700 font-medium">Cargando confirmación de subsanación...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50">
        <header className="bg-gradient-to-r from-red-700 to-red-800 text-white shadow-lg">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold">Error en Confirmación</h1>
          </div>
        </header>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="p-6 bg-white rounded-lg shadow-lg border-l-4 border-red-500">
            <div className="flex gap-4">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-red-900 mb-2">Errort al confirmar la subsanación</p>
                <p className="text-sm text-red-800 mb-4">{error}</p>
                <Button onClick={() => router.push('/ciudadano')} className="bg-red-600 hover:bg-red-700">
                  Volver al Portal
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (!subsanacion) {
    return (
      <main className="min-h-screen bg-gray-50">
        <header className="bg-gradient-to-r from-red-700 to-red-800 text-white shadow-lg">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold">Subsanación No Encontrada</h1>
          </div>
        </header>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="p-6 bg-white rounded-lg shadow-lg border-l-4 border-red-500">
            <div className="flex gap-4">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-red-900 mb-2">No se encontró la subsanación</p>
                <p className="text-sm text-red-800 mb-4">
                  Por favor verifica que hayas accedido desde el link correcto.
                </p>
                <Button onClick={() => router.push('/ciudadano')} className="bg-red-600 hover:bg-red-700">
                  Volver al Portal
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return <ConfirmacionSubsanacion subsanacion={subsanacion} numeroExpediente={subsanacion.numeroExpediente} />
}

export default function ConfirmacionSubsanacionPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <ConfirmacionSubsanacionContent />
    </Suspense>
  )
}
