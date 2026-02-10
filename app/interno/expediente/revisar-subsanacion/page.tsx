'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CheckCircle2, AlertCircle, FileDown, Eye, ChevronDown, ChevronUp } from 'lucide-react'
import type { UsuarioInterno, RevisionSubsanacion, ResultadoEvaluacion } from '@/lib/types'

export default function RevisarSubsanacionPage() {
  const router = useRouter()
  
  const [expedienteId, setExpedienteId] = useState<string | null>(null)
  
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [revision, setRevision] = useState<RevisionSubsanacion | null>(null)
  const [evaluaciones, setEvaluaciones] = useState<Record<string, { resultado: ResultadoEvaluacion; comentario: string }>>({})
  const [seccionesAbiertas, setSeccionesAbiertas] = useState<Record<number, boolean>>({})
  const [accionFinal, setAccionFinal] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    // Obtener ID desde URL
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      setExpedienteId(params.get('id'))
    }
  }, [])

  useEffect(() => {
    const tokenInterno = sessionStorage.getItem('token_interno')
    const usuarioInterno = sessionStorage.getItem('usuario_interno')

    if (!tokenInterno || !usuarioInterno) {
      router.push('/personal-municipal/login')
      return
    }

    try {
      const usuarioData = JSON.parse(usuarioInterno) as UsuarioInterno
      setUsuario(usuarioData)

      // Mock data
      const mockRevision: RevisionSubsanacion = {
        id: 'rev-001',
        expedienteId: expedienteId || 'exp-001',
        observacionId: 'obs-001',
        numeroExpediente: 'EXP-2024-001234',
        estado: 'EVALUADA',
        observacionesOriginales: [
          {
            requisitoId: 'req-001',
            requisitoNombre: 'Documento de identidad del solicitante',
            tipoObservacion: 'DOCUMENTO_INCOMPLETO',
            descripcion: 'DNI ilegible, falta fotocopia de reverso',
            accionRequerida: 'ADJUNTAR_DOCUMENTO',
            fechaObservacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            usuarioRegistrador: 'Juan García',
          },
          {
            requisitoId: 'req-002',
            requisitoNombre: 'Plano de distribución',
            tipoObservacion: 'DOCUMENTO_INCORRECTO',
            descripcion: 'Plano sin escala ni medidas de los ambientes',
            accionRequerida: 'REEMPLAZAR_DOCUMENTO',
            fechaObservacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            usuarioRegistrador: 'Juan García',
          },
        ],
        subsanacionesRecibidas: [
          {
            requisitoId: 'req-001',
            tipoAccion: 'ADJUNTADO',
            documentos: [
              {
                id: 'doc-001',
                nombre: 'DNI_Reverso.pdf',
                tipo: 'application/pdf',
                tamaño: 245000,
                fechaCarga: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                urlDescarga: '#',
              },
            ],
            comentarioAdministrado: 'Se adjunta fotocopia de reverso como se solicitó',
            fechaEnvio: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            requisitoId: 'req-002',
            tipoAccion: 'REEMPLAZADO',
            documentos: [
              {
                id: 'doc-002',
                nombre: 'Plano_Distribucion_v2.pdf',
                tipo: 'application/pdf',
                tamaño: 512000,
                fechaCarga: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                urlDescarga: '#',
              },
            ],
            comentarioAdministrado: 'Nuevo plano con todas las medidas requeridas',
            fechaEnvio: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ],
        evaluacion: {
          requisitos: [],
        },
        comparacion: [
          {
            requisitoId: 'req-001',
            observacionResumen: 'DNI ilegible, falta reverso',
            subsanacionRecibida: 'Fotocopia de reverso adjuntada',
            indicadorCumplimiento: 'CUMPLE',
          },
          {
            requisitoId: 'req-002',
            observacionResumen: 'Plano sin escala ni medidas',
            subsanacionRecibida: 'Plano con todas las medidas',
            indicadorCumplimiento: 'CUMPLE',
          },
        ],
        timestampCreacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        timestampUltimaActualizacion: new Date().toISOString(),
      }

      setRevision(mockRevision)
      
      // Inicializar evaluaciones vacías
      const initEvaluaciones: Record<string, { resultado: ResultadoEvaluacion; comentario: string }> = {}
      mockRevision.observacionesOriginales.forEach(obs => {
        initEvaluaciones[obs.requisitoId] = { resultado: 'CONFORME', comentario: '' }
      })
      setEvaluaciones(initEvaluaciones)
      
      // Todas las secciones abiertas
      const seccionesInit: Record<number, boolean> = {}
      mockRevision.observacionesOriginales.forEach((_, idx) => {
        seccionesInit[idx] = true
      })
      setSeccionesAbiertas(seccionesInit)

      console.log('[v0] Auditoria: SUBSANACION_REVISION_VISTA', {
        expedienteId,
        usuario: usuarioData.usuarioNombre,
        timestamp: new Date(),
      })

      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [router, expedienteId])

  const todosEvaluados = revision && Object.keys(evaluaciones).length === revision.observacionesOriginales.length && Object.values(evaluaciones).every(e => e.resultado)

  const handleGuardarDecision = async (accion: 'ACEPTAR_SUBSANACION' | 'GENERAR_NUEVA_OBSERVACION' | 'ARCHIVAR') => {
    if (!todosEvaluados) {
      alert('Debe evaluar todos los requisitos antes de continuar')
      return
    }

    console.log('[v0] Auditoria: SUBSANACION_EVALUADA', {
      expedienteId,
      evaluaciones,
      accion,
      timestamp: new Date(),
    })

    alert(`Decisión registrada: ${accion}`)
    router.push('/interno/bandeja-observados')
  }

  if (cargando || !usuario || !revision) return null

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Button onClick={() => router.push('/interno/bandeja-observados')} variant="ghost" className="text-white hover:bg-blue-500">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Revisión de Subsanación</h1>
              <p className="text-blue-100 text-sm">{revision.numeroExpediente} • {revision.estado}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Sección 1: Observaciones Originales */}
        <Card className="border-0 shadow-md">
          <CardHeader className="bg-gray-100 border-b">
            <CardTitle className="text-lg">Observaciones Originales</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {revision.observacionesOriginales.map(obs => (
              <div key={obs.requisitoId} className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">{obs.requisitoNombre}</h4>
                <div className="space-y-2 text-sm text-gray-700">
                  <p><strong>Tipo:</strong> {obs.tipoObservacion}</p>
                  <p><strong>Descripción:</strong> {obs.descripcion}</p>
                  <p><strong>Acción requerida:</strong> {obs.accionRequerida}</p>
                  <p><strong>Registrado por:</strong> {obs.usuarioRegistrador} el {new Date(obs.fechaObservacion).toLocaleDateString('es-PE')}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Sección 2 + 3 + 4: Subsanaciones y Comparación */}
        {revision.subsanacionesRecibidas.map((subsanacion, idx) => {
          const obs = revision.observacionesOriginales.find(o => o.requisitoId === subsanacion.requisitoId)
          const comparacion = revision.comparacion.find(c => c.requisitoId === subsanacion.requisitoId)
          const isOpen = seccionesAbiertas[idx] ?? true

          return (
            <Card key={subsanacion.requisitoId} className="border-0 shadow-md">
              <CardHeader
                onClick={() => setSeccionesAbiertas({ ...seccionesAbiertas, [idx]: !isOpen })}
                className="bg-gradient-to-r from-blue-50 to-blue-100 border-b cursor-pointer hover:bg-blue-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-3 flex-1">
                  {comparacion?.indicadorCumplimiento === 'CUMPLE' ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  )}
                  <CardTitle className="text-base">{obs?.requisitoNombre}</CardTitle>
                </div>
                {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </CardHeader>

              {isOpen && (
                <CardContent className="p-6 space-y-6">
                  {/* Comparación */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-xs text-yellow-700 font-semibold uppercase mb-2">Observación Original</p>
                      <p className="text-sm text-gray-900">{comparacion?.observacionResumen}</p>
                    </div>
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-xs text-green-700 font-semibold uppercase mb-2">Subsanación Recibida</p>
                      <p className="text-sm text-gray-900">{comparacion?.subsanacionRecibida}</p>
                    </div>
                  </div>

                  {/* Documentos */}
                  {subsanacion.documentos.length > 0 && (
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-3">Documentos adjuntos:</h5>
                      <div className="space-y-2">
                        {subsanacion.documentos.map(doc => (
                          <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <FileDown className="w-4 h-4 text-gray-400" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{doc.nombre}</p>
                              <p className="text-xs text-gray-500">{(doc.tamaño / 1024).toFixed(0)} KB • {new Date(doc.fechaCarga).toLocaleDateString('es-PE')}</p>
                            </div>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4 mr-1" />
                              Ver
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Comentario administrado */}
                  {subsanacion.comentarioAdministrado && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs text-blue-700 font-semibold uppercase mb-2">Comentario del Administrado</p>
                      <p className="text-sm text-gray-900">{subsanacion.comentarioAdministrado}</p>
                    </div>
                  )}

                  {/* Evaluación */}
                  <div className="pt-4 border-t">
                    <h5 className="font-semibold text-gray-900 mb-3">Mi Evaluación</h5>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Resultado</label>
                        <div className="flex gap-3">
                          <button
                            onClick={() => setEvaluaciones({ ...evaluaciones, [subsanacion.requisitoId]: { ...evaluaciones[subsanacion.requisitoId], resultado: 'CONFORME' } })}
                            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                              evaluaciones[subsanacion.requisitoId]?.resultado === 'CONFORME'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            ✓ Conforme
                          </button>
                          <button
                            onClick={() => setEvaluaciones({ ...evaluaciones, [subsanacion.requisitoId]: { ...evaluaciones[subsanacion.requisitoId], resultado: 'NO_CONFORME' } })}
                            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                              evaluaciones[subsanacion.requisitoId]?.resultado === 'NO_CONFORME'
                                ? 'bg-red-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            ✗ No conforme
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Comentario interno (opcional)</label>
                        <textarea
                          value={evaluaciones[subsanacion.requisitoId]?.comentario || ''}
                          onChange={e => setEvaluaciones({ ...evaluaciones, [subsanacion.requisitoId]: { ...evaluaciones[subsanacion.requisitoId], comentario: e.target.value } })}
                          placeholder="Anotaciones internas sobre la evaluación..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}

        {/* Decisión Final */}
        <Card className="border-0 shadow-md border-l-4 border-l-blue-600">
          <CardHeader className="bg-blue-50 border-b">
            <CardTitle className="text-lg">Decisión Final</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {todosEvaluados ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-700 font-medium">Seleccione la acción a realizar:</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Button
                    onClick={() => handleGuardarDecision('ACEPTAR_SUBSANACION')}
                    className="bg-green-600 hover:bg-green-700 text-white h-20 flex flex-col items-center justify-center"
                  >
                    <CheckCircle2 className="w-6 h-6 mb-2" />
                    Aceptar subsanación y pasar a revisión
                  </Button>
                  <Button
                    onClick={() => handleGuardarDecision('GENERAR_NUEVA_OBSERVACION')}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white h-20 flex flex-col items-center justify-center"
                  >
                    <AlertCircle className="w-6 h-6 mb-2" />
                    Generar nueva observación
                  </Button>
                  <Button
                    onClick={() => handleGuardarDecision('ARCHIVAR')}
                    className="bg-gray-600 hover:bg-gray-700 text-white h-20 flex flex-col items-center justify-center"
                  >
                    Archivar expediente
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800 font-medium">
                  Debe evaluar todos los requisitos antes de proceder con la decisión final.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
