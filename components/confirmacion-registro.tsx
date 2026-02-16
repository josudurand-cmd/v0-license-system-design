'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Download, ArrowRight, Copy, AlertCircle, Loader2 } from 'lucide-react'
import { WizardFormData, UsuarioInterno } from '@/lib/types'

interface ConfirmacionRegistroProps {
  numeroExpediente: string
  formData?: WizardFormData
  tiempoCreacion?: string
  canal?: 'web' | 'ventanilla'
  usuario?: UsuarioInterno
}

type EstadoConstancia = 'generando' | 'listo' | 'error'

export default function ConfirmacionRegistro({
  numeroExpediente,
  formData,
  tiempoCreacion = new Date().toLocaleString('es-PE'),
  canal = 'web',
  usuario,
}: ConfirmacionRegistroProps) {
  const router = useRouter()
  const [copiado, setCopiado] = useState(false)
  const [estadoConstancia, setEstadoConstancia] = useState<EstadoConstancia>('generando')
  const [descargando, setDescargando] = useState(false)

  // Simular generación de constancia
  useEffect(() => {
    const timer = setTimeout(() => {
      // 90% de probabilidad de éxito para simular escenarios reales
      if (Math.random() < 0.9) {
        setEstadoConstancia('listo')
      } else {
        setEstadoConstancia('error')
      }
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  // Validación RB-CONF-01: Solo mostrar si existe numero_expediente
  if (!numeroExpediente) {
    return (
      <main className="min-h-screen bg-gray-50">
        <header className="bg-gradient-to-r from-red-700 to-red-800 text-white shadow-lg">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold">Error en el Registro</h1>
          </div>
        </header>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-0 shadow-lg border-l-4 border-red-500">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-900 mb-2">No se confirmó el envío de tu solicitud</p>
                  <p className="text-sm text-red-800 mb-4">
                    Por favor verifica tu conexión e intenta nuevamente. Si el problema persiste, contacta con soporte.
                  </p>
                  <Button onClick={() => router.push('/ciudadano/solicitud/nuevo')} className="bg-red-600 hover:bg-red-700">
                    Volver al Registro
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
    console.log('[v0] Auditoria: COPIAR_NUMERO_EXPEDIENTE', { numeroExpediente, timestamp: new Date() })
  }

  const handleDescargarConstancia = async () => {
    if (estadoConstancia !== 'listo') return

    setDescargando(true)

    // Simular generación de PDF
    setTimeout(() => {
      const constancia = generarConstancia()
      const element = document.createElement('a')
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(constancia))
      element.setAttribute('download', `constancia-${numeroExpediente}.txt`)
      element.style.display = 'none'
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)

      setDescargando(false)

      // Auditoría: CONSTANCIA_DESCARGADA
      console.log('[v0] Auditoria: CONSTANCIA_DESCARGADA', { numeroExpediente, timestamp: new Date() })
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
    // RB-CONF-05: Precargar numero_expediente en consulta
    router.push(`/ciudadano/consultar-expediente?codigo=${numeroExpediente}`)

    // Auditoría: IR_A_CONSULTA_CLICK
    console.log('[v0] Auditoria: IR_A_CONSULTA_CLICK', { numeroExpediente, timestamp: new Date() })
  }

  const generarConstancia = (): string => {
    return `
══════════════════════════════════════════════════════════════════
  MUNICIPALIDAD DISTRITAL DE CASTILLA
  CONSTANCIA DE PRESENTACIÓN DE SOLICITUD
══════════════════════════════════════════════════════════════════

DATOS DEL EXPEDIENTE:
  Número de Expediente: ${numeroExpediente}
  Fecha de Presentación: ${tiempoCreacion}
  Canal de Ingreso: ${canal === 'ventanilla' ? 'VENTANILLA' : 'WEB'}
  Estado: PRESENTADO
  Tipo de Trámite: Licencia de Funcionamiento

DATOS DEL TITULAR:
  Nombre/Razón Social: ${formData?.paso2.titular.nombres || 'N/A'}
  Tipo Documento: ${formData?.paso2.titular.tipoDoc || 'N/A'}
  Número Documento: ${formData?.paso2.titular.numero || 'N/A'}
  Contacto: ${formData?.paso2.titular.correo || 'N/A'}

DATOS DEL ESTABLECIMIENTO:
  Dirección: ${formData?.paso3.direccion || 'N/A'}
  Área (m²): ${formData?.paso3.area || 'N/A'}
  Actividad: ${formData?.paso4.giroActividad || 'N/A'}

ESTADO DEL TRÁMITE:
  ✓ Solicitud presentada exitosamente
  → Está en proceso de revisión interna
  → Se evaluarán los documentos adjuntos
  → Recibirás notificación sobre observaciones (si aplica)
  → Plazo estimado: 3-5 días hábiles

IMPORTANTE:
  • Conserva este número de expediente para seguimiento
  • Consulta el estado en: https://www.municastilla.gob.pe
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
          <div className="flex items-center gap-4">
            <img
              src="/images/municipalidad-castilla-logo.jpg"
              alt="Municipalidad de Castilla"
              className="w-16 h-16 rounded-full shadow-md"
            />
            <div>
              <p className="text-sm text-green-100">Municipalidad Distrital de Castilla</p>
              <h1 className="text-3xl font-bold">Solicitud Presentada Correctamente</h1>
              <p className="text-green-100 text-sm mt-1">Guarda tu número de expediente para seguimiento</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Banner de éxito */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-600">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-green-900 mb-1">¡Solicitud registrada exitosamente!</h2>
                <p className="text-sm text-green-700">
                  Tu expediente ha sido presentado a evaluación interna. Se realizará una revisión exhaustiva de los documentos.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bloque Principal: Datos del Expediente (RB-CONF-01, RB-CONF-04) */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-t-lg">
            <CardTitle>Datos de tu Expediente</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Número de Expediente (destacado) */}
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

            {/* Información de presentación (read-only) */}
            <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Fecha/Hora Presentación</p>
                <p className="text-sm text-gray-900 font-medium mt-1">{tiempoCreacion}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Canal de Ingreso</p>
                <p className="text-sm text-gray-900 font-medium mt-1">{canal === 'ventanilla' ? 'VENTANILLA' : 'WEB'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Estado del Expediente</p>
                <p className="text-sm text-gray-900 font-medium mt-1">
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold">PRESENTADO</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resumen de la Solicitud (RB-CONF-03: mostrar solicitante solo si es distinto) */}
        {formData && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Resumen de tu Solicitud</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Titular</p>
                  <p className="text-gray-900 font-medium">{formData.paso2.titular.nombres}</p>
                </div>

                {formData.paso2.solicitante.esDistinto && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Solicitante</p>
                    <p className="text-gray-900 font-medium">{formData.paso2.solicitante.nombres}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Establecimiento</p>
                  <p className="text-gray-900 font-medium">{formData.paso3.direccion}</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Actividad Principal</p>
                  <p className="text-gray-900 font-medium">{formData.paso4.giroActividad}</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Área del Local</p>
                  <p className="text-gray-900 font-medium">{formData.paso3.area} m²</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Nivel de Riesgo</p>
                  <p className="text-gray-900 font-medium">Riesgo estimado (sujeto a validación)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Descarga de Constancia (RB-CONF-02) */}
        <Card className={`border-0 shadow-lg ${estadoConstancia === 'error' ? 'border-l-4 border-red-500' : ''}`}>
          <CardHeader className={estadoConstancia === 'error' ? 'bg-red-50' : 'bg-blue-50'}>
            <CardTitle className={estadoConstancia === 'error' ? 'text-red-900' : 'text-blue-900'}>
              Descargar Constancia de Presentación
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
                <li>✓ Se enviará un correo a {formData?.paso2.titular.correo || 'tu correo'}</li>
                <li>✓ Revisión de documentos: 3-5 días hábiles</li>
                <li>✓ Recibirás notificación sobre observaciones (si aplica)</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg border-l-4 border-red-500">
            <CardContent className="pt-4">
              <p className="text-sm font-semibold text-red-900 mb-2">Importante</p>
              <ul className="text-xs text-red-800 space-y-1">
                <li>• No puedes modificar la solicitud desde aquí</li>
                <li>• Conserva tu número de expediente</li>
                <li>• Revisa tu correo regularmente</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Acciones (Botones) */}
        <div className="flex flex-col md:flex-row gap-3 pt-4">
          <Button 
            onClick={() => router.push(canal === 'ventanilla' ? '/interno/dashboard' : '/ciudadano')} 
            variant="outline" 
            className="border-gray-300 text-gray-700 flex-1"
          >
            Volver al {canal === 'ventanilla' ? 'Dashboard' : 'Portal'}
          </Button>

          <Button onClick={handleIrAConsultar} className="bg-blue-600 hover:bg-blue-700 text-white flex-1 flex items-center justify-center gap-2">
            Consultar Estado del Expediente
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Footer informativo */}
        <div className="text-center text-xs text-gray-500 pt-4 border-t">
          <p>Auditoría: CONFIRMACION_VISTA registrada | Puedes consultar el estado en cualquier momento desde el portal</p>
        </div>
      </div>
    </main>
  )
}
