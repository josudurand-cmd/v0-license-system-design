'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowLeft, AlertCircle } from 'lucide-react'
import DescargaForm from '@/components/descarga-form'
import DescargaResultado from '@/components/descarga-resultado'
import { ResultadoBusquedaDescarga, DocumentoEmitido } from '@/lib/types'

export default function DescargarDocumentoPage() {
  const router = useRouter()
  const [resultado, setResultado] = useState<ResultadoBusquedaDescarga | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string>('')
  const [intentosFallidos, setIntentosFallidos] = useState(0)

  const handleBuscar = async (tipoDoc: string, numeroDoc: string, numeroExpediente: string) => {
    setCargando(true)
    setError('')
    setResultado(null)

    try {
      // Auditoría: DESCARGA_INTENTO
      console.log('[v0] Auditoria: DESCARGA_INTENTO', {
        tipoDoc,
        numeroDoc: numeroDoc.slice(0, 3) + '****',  // Enmascarar
        numeroExpediente,
        timestamp: new Date(),
        ip: 'obtener-de-servidor',
      })

      // Simular búsqueda (en producción, ir al backend)
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // A3: Exceso de intentos
      if (intentosFallidos >= 5) {
        setError('Demasiados intentos. Intenta más tarde.')
        console.log('[v0] Auditoria: INTENTOS_EXCEDIDOS', {
          tipoDoc,
          numeroExpediente,
          intentos: intentosFallidos + 1,
          timestamp: new Date(),
        })
        return
      }

      // Mock: 80% de éxito (para probar flujos)
      if (Math.random() < 0.8) {
        const mockResultado: ResultadoBusquedaDescarga = {
          expedienteEncontrado: true,
          numeroExpediente,
          estado: 'EMITIDO',
          titularNombres: 'Juan Pérez García',
          establecimientoDireccion: 'Av. Principal 123, Castilla',
          documentos: [
            {
              id: 'doc-001',
              tipo: 'LICENCIA_FUNCIONAMIENTO',
              numeroDocumento: 'LF-2024-000001',
              fechaEmision: new Date().toISOString(),
              codigoVerificacion: 'VER-ABC123XYZ',
              qrData: `https://verify.municastilla.gob.pe/doc/VER-ABC123XYZ`,
              url: '/docs/licencia-001.pdf',
              estado: 'EMITIDO',
            },
            // Mostrar ITSE solo 50% de las veces (RB-DESC-02)
            ...(Math.random() < 0.5
              ? [
                  {
                    id: 'doc-002',
                    tipo: 'ITSE' as const,
                    numeroDocumento: 'ITSE-2024-000001',
                    fechaEmision: new Date().toISOString(),
                    codigoVerificacion: 'VER-DEF456UVW',
                    qrData: `https://verify.municastilla.gob.pe/doc/VER-DEF456UVW`,
                    url: '/docs/itse-001.pdf',
                    estado: 'EMITIDO' as const,
                  },
                ]
              : []),
          ],
        }

        setResultado(mockResultado)
        setIntentosFallidos(0)

        // Auditoría: DESCARGA_ENCONTRADA
        console.log('[v0] Auditoria: DESCARGA_ENCONTRADA', {
          numeroExpediente,
          cantidadDocumentos: mockResultado.documentos.length,
          timestamp: new Date(),
        })
      } else {
        // No encontrado
        setResultado({
          expedienteEncontrado: false,
          mencionError: 'No se encontró documento con los datos ingresados',
          documentos: [],
        })
        setIntentosFallidos((prev) => prev + 1)

        // Auditoría: DESCARGA_NO_ENCONTRADA
        console.log('[v0] Auditoria: DESCARGA_NO_ENCONTRADA', {
          numeroExpediente,
          intentos: intentosFallidos + 1,
          timestamp: new Date(),
        })
      }
    } catch (err) {
      // A4: Error al servir
      setError('Servicio no disponible. Intenta más tarde.')
      console.error('[v0] Error en búsqueda:', err)

      // Auditoría: DESCARGA_ERROR_SERVICIO
      console.log('[v0] Auditoria: DESCARGA_ERROR_SERVICIO', {
        error: err instanceof Error ? err.message : 'Error desconocido',
        timestamp: new Date(),
      })
    } finally {
      setCargando(false)
    }
  }

  const handleDescargar = async (documentoId: string, tipo: string) => {
    try {
      // Simular descarga
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // En producción: llamar a endpoint autenticado para obtener URL temporal
      // const urlTemporal = await fetch(`/api/documentos/${documentoId}/download`, ...)

      // Mock: Simular descarga
      const link = document.createElement('a')
      link.href = '#'
      link.download = `documento-${documentoId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      console.log('[v0] Documento descargado:', { documentoId, tipo })
    } catch (err) {
      console.error('Error en descarga:', err)
      setError('No se pudo descargar el documento. Intenta nuevamente.')
    }
  }

  const handleConsultar = () => {
    if (resultado?.numeroExpediente) {
      router.push(`/ciudadano/consultar-expediente?codigo=${resultado.numeroExpediente}`)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/municipalidad-castilla-logo.jpg"
              alt="Municipalidad de Castilla"
              className="w-16 h-16 rounded-full shadow-md"
            />
            <div className="flex-1">
              <p className="text-sm text-green-100">Municipalidad Distrital de Castilla</p>
              <h1 className="text-3xl font-bold">Descargar Documento Oficial</h1>
              <p className="text-green-100 text-sm mt-1">
                Licencia de Funcionamiento e ITSE con QR de verificación
              </p>
            </div>
            <button
              onClick={() => router.back()}
              className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
              title="Volver"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Formulario de búsqueda */}
        {!resultado && <DescargaForm onBuscar={handleBuscar} cargando={cargando} error={error} />}

        {/* Cargando */}
        {cargando && (
          <div className="text-center py-12">
            <div className="inline-flex flex-col items-center">
              <div className="animate-spin mb-4">
                <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full"></div>
              </div>
              <p className="text-gray-700 font-medium">Buscando tu documento…</p>
              <p className="text-sm text-gray-500 mt-2">Por favor espera mientras validamos tus datos</p>
            </div>
          </div>
        )}

        {/* No encontrado */}
        {resultado && !resultado.expedienteEncontrado && !cargando && (
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-500">
            <div className="flex gap-4">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-red-900 mb-2">No se encontró documento</p>
                <p className="text-sm text-red-800 mb-4">
                  No se encontró un documento con los datos ingresados. Verifica que el número de expediente y documento
                  sean correctos.
                </p>
                <Button
                  onClick={() => {
                    setResultado(null)
                    setError('')
                  }}
                  variant="outline"
                  className="border-red-600 text-red-600 hover:bg-red-50"
                >
                  Intentar nuevamente
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Resultado */}
        {resultado && resultado.expedienteEncontrado && !cargando && (
          <div>
            <DescargaResultado
              resultado={resultado}
              onDescargar={handleDescargar}
              onConsultar={handleConsultar}
            />

            {/* Botón volver a buscar */}
            <div className="mt-6 flex gap-3">
              <Button
                onClick={() => {
                  setResultado(null)
                  setError('')
                }}
                variant="outline"
                className="flex-1 border-gray-300"
              >
                ← Nueva Búsqueda
              </Button>
              <Button
                onClick={() => router.push('/ciudadano')}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                Volver al Portal
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
