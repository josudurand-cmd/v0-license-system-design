'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Download, ArrowRight, Copy, AlertCircle, Loader2, FileText } from 'lucide-react'
import { SubsanacionData, ItemSubsanado } from '@/lib/types'

interface ConfirmacionSubsanacionProps {
  subsanacion: SubsanacionData
  numeroExpediente: string
  expedienteEstado?: string
}

type EstadoConstancia = 'generando' | 'listo' | 'error'

export default function ConfirmacionSubsanacion({
  subsanacion,
  numeroExpediente,
  expedienteEstado = 'EN_REEVALUACION',
}: ConfirmacionSubsanacionProps) {
  const router = useRouter()
  const [copiado, setCopiado] = useState(false)
  const [estadoConstancia, setEstadoConstancia] = useState<EstadoConstancia>('generando')
  const [descargando, setDescargando] = useState(false)

  // Simular generación de constancia
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Math.random() < 0.9) {
        setEstadoConstancia('listo')
      } else {
        setEstadoConstancia('error')
      }
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  // Validación RB-SUBCONF-01: Solo mostrar si existe subsanacion válida
  if (!subsanacion?.id || !numeroExpediente) {
    return (
      <main className="min-h-screen bg-gray-50">
        <header className="bg-gradient-to-r from-red-700 to-red-800 text-white shadow-lg">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold">Error en la Subsanación</h1>
          </div>
        </header>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-0 shadow-lg border-l-4 border-red-500">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-900 mb-2">No se confirmó el envío de tu subsanación</p>
                  <p className="text-sm text-red-800 mb-4">
                    Por favor verifica tu conexión e intenta nuevamente. Si el problema persiste, contacta con soporte.
                  </p>
                  <Button onClick={() => router.push('/ciudadano/consultar-expediente')} className="bg-red-600 hover:bg-red-700">
                    Volver a Consulta
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  const handleCopiarNumero = async () => {
    await navigator.clipboard.writeText(numeroExpediente)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)

    // Auditoría: COPIAR_NUMERO_EXPEDIENTE
    console.log('[v0] Auditoria: COPIAR_NUMERO_EXPEDIENTE', {
      numeroExpediente,
      subsanacionId: subsanacion.id,
      timestamp: new Date(),
    })
  }

  const handleDescargarConstancia = async () => {
    if (estadoConstancia !== 'listo') return

    setDescargando(true)

    setTimeout(() => {
      const constancia = generarConstancia()
      const element = document.createElement('a')
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(constancia))
      element.setAttribute('download', `constancia-subsanacion-${numeroExpediente}.txt`)
      element.style.display = 'none'
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)

      setDescargando(false)

      // Auditoría: CONSTANCIA_SUBSANACION_DESCARGADA
      console.log('[v0] Auditoria: CONSTANCIA_SUBSANACION_DESCARGADA', {
        numeroExpediente,
        subsanacionId: subsanacion.id,
        timestamp: new Date(),
      })
    }, 500)
  }

  const handleReintentar = () => {
    setEstadoConstancia('generando')
    setTimeout(() => {
      if (Math.random() < 0.9) {
        setEstadoConstancia('listo')
      } else {
        setEstadoConstancia('error')
      }
    }, 2000)
  }

  const handleIrAConsultar = () => {
    router.push(`/ciudadano/consultar-expediente?codigo=${numeroExpediente}`)

    // Auditoría: IR_A_CONSULTA_CLICK
    console.log('[v0] Auditoria: IR_A_CONSULTA_CLICK', {
      numeroExpediente,
      subsanacionId: subsanacion.id,
      timestamp: new Date(),
    })
  }

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const generarConstancia = (): string => {
    const itemsTexto = subsanacion.items
      .map(
        (item) =>
          `
  • ${item.nombreRequisito}
    Acción: ${item.accion === 'ADJUNTADO' ? 'Adjuntado' : item.accion === 'REEMPLAZADO' ? 'Reemplazado' : 'Aclarado'}
    Archivos: ${item.archivos.map((a) => `${a.nombre} (${formatBytes(a.tamaño)})`).join(', ')}
    ${item.comentarioAdministrado ? `Comentario: ${item.comentarioAdministrado}` : ''}
  `,
      )
      .join('')

    return `
══════════════════════════════════════════════════════════════════
  MUNICIPALIDAD DISTRITAL DE CASTILLA
  CONSTANCIA DE SUBSANACIÓN DE OBSERVACIONES
══════════════════════════════════════════════════════════════════

DATOS DEL EXPEDIENTE:
  Número de Expediente: ${numeroExpediente}
  ID Subsanación: ${subsanacion.id}
  Fecha de Subsanación: ${subsanacion.fechaEnvio}
  Hora de Subsanación: ${subsanacion.horaEnvio}
  Estado Actual: ${expedienteEstado}

ITEMS SUBSANADOS:
${itemsTexto}

OBSERVACIONES GENERALES:
${subsanacion.comentarioGeneral || '  Ninguna observación adicional'}

PRÓXIMOS PASOS:
  ✓ Tu subsanación ha sido recibida
  → Se procederá con la reevaluación de tu expediente
  → El proceso tomará entre 3 a 5 días hábiles
  → Recibirás notificación sobre el resultado

IMPORTANTE:
  • Conserva esta constancia como comprobante de envío
  • Puedes consultar el estado del expediente en línea
  • Si tienes dudas, contacta: tramites@municastilla.gob.pe

══════════════════════════════════════════════════════════════════
  Esta constancia fue emitida automáticamente por el sistema
  Fecha de emisión: ${new Date().toLocaleDateString('es-PE')} ${new Date().toLocaleTimeString('es-PE')}
══════════════════════════════════════════════════════════════════
    `.trim()
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold">Subsanación Enviada Correctamente</h1>
          <p className="text-green-100 text-sm mt-1">Tu expediente volverá a evaluación</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Banner de éxito */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-600">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-green-900 mb-1">¡Subsanación registrada exitosamente!</h2>
                <p className="text-sm text-green-700">
                  Tu expediente está en proceso de reevaluación. Se revisarán los documentos y cambios que compartiste.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bloque Principal: Datos de Subsanación (RB-SUBCONF-01) */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-t-lg">
            <CardTitle>Datos de tu Subsanación</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Número de Expediente */}
            <div>
              <p className="text-sm text-gray-600 mb-2">Número de Expediente</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-green-50 border-2 border-green-200 rounded-lg p-4">
                  <p className="text-3xl font-bold text-green-700 font-mono tracking-wider">{numeroExpediente}</p>
                </div>
                <Button
                  onClick={handleCopiarNumero}
                  size="sm"
                  className={`${copiado ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'} text-white`}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              {copiado && <p className="text-xs text-green-600 mt-2">✓ Copiado al portapapeles</p>}
            </div>

            {/* Información de subsanación */}
            <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Fecha Subsanación</p>
                <p className="text-sm text-gray-900 font-medium mt-1">{subsanacion.fechaEnvio}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Hora Subsanación</p>
                <p className="text-sm text-gray-900 font-medium mt-1">{subsanacion.horaEnvio}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Estado Expediente</p>
                <p className="text-sm text-gray-900 font-medium mt-1">
                  <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-bold">
                    {expedienteEstado}
                  </span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resumen de Subsanación (RB-SUBCONF-02) */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Items Subsanados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {subsanacion.items.length === 0 ? (
              <p className="text-sm text-gray-500">No hay items en esta subsanación</p>
            ) : (
              subsanacion.items.map((item: ItemSubsanado) => (
                <div key={item.id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">{item.nombreRequisito}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Acción:{' '}
                        <span className="font-medium text-gray-700">
                          {item.accion === 'ADJUNTADO' ? 'Adjuntado' : item.accion === 'REEMPLAZADO' ? 'Reemplazado' : 'Aclarado'}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Archivos enviados */}
                  {item.archivos.length > 0 && (
                    <div className="space-y-2 mb-3">
                      <p className="text-xs font-semibold text-gray-600 uppercase">Archivos enviados:</p>
                      {item.archivos.map((archivo) => (
                        <div key={archivo.id} className="flex items-center gap-2 text-xs text-gray-700 bg-white p-2 rounded">
                          <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="font-medium">{archivo.nombre}</p>
                            <p className="text-gray-500">{formatBytes(archivo.tamaño)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comentario del administrado */}
                  {item.comentarioAdministrado && (
                    <div className="bg-white p-3 rounded border border-gray-200">
                      <p className="text-xs font-semibold text-gray-600 mb-1">Tu comentario:</p>
                      <p className="text-sm text-gray-700">{item.comentarioAdministrado}</p>
                    </div>
                  )}
                </div>
              ))
            )}

            {/* Comentario general */}
            {subsanacion.comentarioGeneral && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-xs font-semibold text-blue-900 mb-2">Observaciones generales:</p>
                <p className="text-sm text-blue-800">{subsanacion.comentarioGeneral}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Descarga de Constancia */}
        <Card className={`border-0 shadow-lg ${estadoConstancia === 'error' ? 'border-l-4 border-red-500' : ''}`}>
          <CardHeader className={estadoConstancia === 'error' ? 'bg-red-50' : 'bg-blue-50'}>
            <CardTitle className={estadoConstancia === 'error' ? 'text-red-900' : 'text-blue-900'}>
              Descargar Constancia de Subsanación
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {estadoConstancia === 'generando' && (
              <div className="flex items-center gap-3 text-blue-700">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generando constancia...</span>
              </div>
            )}

            {estadoConstancia === 'listo' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-700">Tu constancia está lista para descargar.</p>
                <Button
                  onClick={handleDescargarConstancia}
                  disabled={descargando}
                  className="bg-blue-600 hover:bg-blue-700 text-white w-full md:w-auto"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {descargando ? 'Descargando...' : 'Descargar Constancia'}
                </Button>
              </div>
            )}

            {estadoConstancia === 'error' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-900">No se pudo generar la constancia en este momento</p>
                    <p className="text-sm text-red-700 mt-1">Por favor intenta nuevamente o consulta con soporte.</p>
                  </div>
                </div>
                <Button onClick={handleReintentar} variant="outline" className="border-red-600 text-red-600 hover:bg-red-50 w-full md:w-auto bg-transparent">
                  Reintentar Generar Constancia
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Avisos Informativos */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="border-0 shadow-lg border-l-4 border-yellow-500">
            <CardContent className="pt-4">
              <p className="text-sm font-semibold text-yellow-900 mb-2">Próximos Pasos</p>
              <ul className="text-xs text-yellow-800 space-y-1">
                <li>✓ Tu subsanación ha sido recibida</li>
                <li>✓ En reevaluación (3-5 días hábiles)</li>
                <li>✓ Recibirás notificación del resultado</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg border-l-4 border-green-500">
            <CardContent className="pt-4">
              <p className="text-sm font-semibold text-green-900 mb-2">Importante</p>
              <ul className="text-xs text-green-800 space-y-1">
                <li>• No puedes editar esta subsanación</li>
                <li>• Conserva esta constancia como comprobante</li>
                <li>• Consulta el estado regularmente</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Acciones (Botones) */}
        <div className="flex flex-col md:flex-row gap-3 pt-4">
          <Button onClick={() => router.push('/ciudadano')} variant="outline" className="border-gray-300 text-gray-700 flex-1">
            Volver al Portal
          </Button>

          <Button onClick={handleIrAConsultar} className="bg-blue-600 hover:bg-blue-700 text-white flex-1 flex items-center justify-center gap-2">
            Consultar Estado del Expediente
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Footer informativo */}
        <div className="text-center text-xs text-gray-500 pt-4 border-t">
          <p>Auditoría: SUBSANACION_CONFIRMACION_VISTA registrada | Puedes consultar el estado en cualquier momento</p>
        </div>
      </div>
    </main>
  )
}
