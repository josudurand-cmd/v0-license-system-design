'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, FileDown, Eye } from 'lucide-react'
import type { UsuarioInterno, EvaluacionTecnicaExpediente, EvaluacionRequisitoTecnica, MotivoNoConforme, ExpedienteDetalle } from '@/lib/types'

export default function EvaluacionPage() {
  const router = useRouter()

  const [expedienteId, setExpedienteId] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expediente, setExpediente] = useState<ExpedienteDetalle | null>(null)
  const [evaluacion, setEvaluacion] = useState<EvaluacionTecnicaExpediente | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Estado de evaluación
  const [requisitoEvaluaciones, setRequisitoEvaluaciones] = useState<Record<string, { resultado: 'CONFORME' | 'NO_CONFORME'; motivo?: MotivoNoConforme; detalle?: string; comentario?: string }>>({})
  const [conclusionGlobal, setConclusionGlobal] = useState<'CONFORME' | 'NO_CONFORME' | 'APROBADO'>('CONFORME')
  const [comentarioGeneral, setComentarioGeneral] = useState('')
  const [expandedRequisitos, setExpandedRequisitos] = useState<Record<string, boolean>>({})
  const [guardando, setGuardando] = useState(false)
  const [confirmacionAccion, setConfirmacionAccion] = useState<{ accion: 'APROBAR' | 'OBSERVAR' | null; }>({ accion: null })

  useEffect(() => {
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

      if (!expedienteId) {
        setError('No se especificó expediente')
        setCargando(false)
        return
      }

      // Mock cargar expediente y evaluación
      const mockExpediente: ExpedienteDetalle = {
        id: expedienteId,
        numeroExpediente: 'EXP-2024-001234',
        estado: 'EN_EVALUACIÓN',
        tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
        fechaIngreso: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        horaIngreso: '09:30',
        canalIngreso: 'WEB',
        titular: {
          tipoPersona: 'NATURAL',
          nombres: 'Juan Pérez',
          apellidos: 'García López',
          documentoEnmascarado: '12345***',
          correo: 'juan@example.com',
          telefono: '987654321',
        },
        establecimiento: {
          direccion: 'Av. Principal 123',
          areaMts2: 150,
          numeroPisos: 2,
          requiereRevision: false,
        },
        actividad: {
          tipo: 'Comercio',
          giroPrincipal: 'Restaurante',
        },
        nivelRiesgo: {
          estado: 'ESTIMADO',
          valor: 'MEDIO',
        },
        requisitos: [
          { id: 'req1', nombre: 'Documento de identidad', obligatorio: true, estado: 'ADJUNTADO' },
          { id: 'req2', nombre: 'Plano del establecimiento', obligatorio: true, estado: 'ADJUNTADO' },
          { id: 'req3', nombre: 'Certificado de no antecedentes', obligatorio: true, estado: 'ADJUNTADO' },
          { id: 'req4', nombre: 'Permiso municipal previo', obligatorio: false, estado: 'ADJUNTADO' },
        ],
        documentos: [],
        historial: [],
        ultimaActualizacion: new Date().toISOString(),
      }

      const mockEvaluacion: EvaluacionTecnicaExpediente = {
        id: 'eval-1',
        expedienteId,
        numeroExpediente: 'EXP-2024-001234',
        estado: 'EN_EVALUACION',
        iniciadaEn: new Date().toISOString(),
        evaluacionRequisitos: mockExpediente.requisitos.map(r => ({
          requisitoId: r.id,
          requisitoNombre: r.nombre,
          documentosAdjuntos: [
            { id: 'd1', nombre: `${r.nombre}.pdf`, tipo: 'application/pdf', tamaño: 256000, fechaCarga: new Date().toISOString(), urlDescarga: '/files/doc1.pdf' },
          ],
          estadoPrevio: 'ADJUNTADO' as const,
          resultadoEvaluacion: 'CONFORME' as const,
        })),
        conclusionTecnicaGlobal: 'CONFORME',
        coherenciaValidada: true,
        evaluador: { id: usuarioData.usuarioId, nombre: usuarioData.usuarioNombre, apellido: '' },
        timestamp: new Date().toISOString(),
      }

      setExpediente(mockExpediente)
      setEvaluacion(mockEvaluacion)

      // Inicializar evaluaciones de requisitos
      const initEvals: Record<string, any> = {}
      mockEvaluacion.evaluacionRequisitos.forEach(e => {
        initEvals[e.requisitoId] = {
          resultado: e.resultadoEvaluacion,
          motivo: undefined,
          detalle: '',
          comentario: '',
        }
      })
      setRequisitoEvaluaciones(initEvals)
      setExpandedRequisitos(Object.fromEntries(mockEvaluacion.evaluacionRequisitos.map(e => [e.requisitoId, true])))

      console.log('[v0] Auditoria: EXPEDIENTE_DETALLE_EVALUACION_VISTA', {
        usuario: usuarioData.usuarioNombre,
        expedienteId,
        timestamp: new Date(),
      })

      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [expedienteId, router])

  if (cargando || !usuario || !expediente || !evaluacion) return null

  // Cálculos
  const requisitosTotales = evaluacion.evaluacionRequisitos.length
  const requisitosSinEvaluar = evaluacion.evaluacionRequisitos.filter(r => !requisitoEvaluaciones[r.requisitoId] || requisitoEvaluaciones[r.requisitoId].resultado === undefined).length
  const requisitosNoConformes = Object.values(requisitoEvaluaciones).filter(e => e.resultado === 'NO_CONFORME').length
  const puedeAprobar = requisitosSinEvaluar === 0 && requisitosNoConformes === 0
  const puedeObservar = requisitosSinEvaluar === 0

  // Validación de coherencia
  const incoherencia = puedeAprobar && conclusionGlobal !== 'APROBADO' ? true : requisitosNoConformes > 0 && conclusionGlobal === 'APROBADO' ? true : false

  const handleRegistrarResultado = async (accion: 'APROBAR' | 'OBSERVAR') => {
    if (requisitosSinEvaluar > 0) {
      alert('Debes evaluar todos los requisitos antes de continuar')
      return
    }

    if (accion === 'APROBAR' && requisitosNoConformes > 0) {
      alert('No puedes aprobar si hay requisitos no conformes')
      return
    }

    setConfirmacionAccion({ accion })
  }

  const handleConfirmarAccion = async () => {
    if (!confirmacionAccion.accion) return

    setGuardando(true)

    try {
      const response = await fetch('/api/expediente/evaluacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId,
          evaluaciones: requisitoEvaluaciones,
          conclusionGlobal: confirmacionAccion.accion === 'APROBAR' ? 'APROBADO' : 'NO_CONFORME',
          comentarioGeneral,
          accion: confirmacionAccion.accion,
        }),
      })

      if (response.ok) {
        console.log('[v0] Auditoria: EVALUACION_TECNICA_REGISTRADA', {
          expedienteId,
          accion: confirmacionAccion.accion,
          timestamp: new Date(),
        })
        // Ir a página de resultado
        router.push(`/interno/expediente/resultado-evaluacion?id=${expedienteId}`)
      } else {
        alert('Error al registrar evaluación')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al registrar evaluación')
    } finally {
      setGuardando(false)
      setConfirmacionAccion({ accion: null })
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.push('/interno/bandeja-evaluacion')} variant="ghost" className="text-white hover:bg-blue-500">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{expediente.numeroExpediente}</h1>
                <p className="text-blue-100 text-sm">Estado: EN_EVALUACIÓN</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm">{expediente.titular.nombres}</p>
              <p className="text-xs text-blue-100">{expediente.actividad.giroPrincipal}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sección 1: Información general */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 1: Información General</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Titular</p>
                <p className="font-medium text-gray-900">{expediente.titular.nombres} {expediente.titular.apellidos}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Tipo de Trámite</p>
                <p className="font-medium text-gray-900">Licencia de Funcionamiento</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Nivel de Riesgo</p>
                <span className="px-3 py-1 rounded text-xs font-semibold bg-yellow-100 text-yellow-800">MEDIO</span>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Actividad</p>
                <p className="font-medium text-gray-900">{expediente.actividad.giroPrincipal}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 2: Checklist de requisitos */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 2: Checklist de Requisitos Técnicos</CardTitle>
            <p className="text-xs text-gray-500 mt-2">Evaluados: {requisitosTotales - requisitosSinEvaluar}/{requisitosTotales}</p>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            {evaluacion.evaluacionRequisitos.map(req => (
              <div key={req.requisitoId} className="border rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedRequisitos(p => ({ ...p, [req.requisitoId]: !p[req.requisitoId] }))}
                  className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-3 text-left">
                    {requisitoEvaluaciones[req.requisitoId]?.resultado === 'CONFORME' ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    ) : requisitoEvaluaciones[req.requisitoId]?.resultado === 'NO_CONFORME' ? (
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-yellow-400 flex-shrink-0" />
                    )}
                    <div className="text-left">
                      <p className="font-medium text-gray-900">{req.requisitoNombre}</p>
                      <p className="text-xs text-gray-500 mt-1">{req.documentosAdjuntos.length} documento(s) adjunto(s)</p>
                    </div>
                  </div>
                  {expandedRequisitos[req.requisitoId] ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>

                {expandedRequisitos[req.requisitoId] && (
                  <div className="border-t p-4 bg-white space-y-4">
                    {/* Documentos */}
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Documentos adjuntos:</p>
                      <div className="space-y-1">
                        {req.documentosAdjuntos.map(doc => (
                          <div key={doc.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                            <span className="text-gray-700">{doc.nombre}</span>
                            <div className="flex gap-2">
                              <Button size="sm" variant="ghost" className="text-blue-600 hover:bg-blue-50">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="ghost" className="text-blue-600 hover:bg-blue-50">
                                <FileDown className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Evaluación */}
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Resultado de evaluación:</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setRequisitoEvaluaciones(p => ({
                              ...p,
                              [req.requisitoId]: { ...p[req.requisitoId], resultado: 'CONFORME', motivo: undefined, detalle: '', comentario: '' },
                            }))
                            console.log('[v0] Auditoria: REQUISITO_EVALUADO', {
                              expedienteId,
                              requisitoId: req.requisitoId,
                              resultado: 'CONFORME',
                              timestamp: new Date(),
                            })
                          }}
                          className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                            requisitoEvaluaciones[req.requisitoId]?.resultado === 'CONFORME'
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          Conforme
                        </button>
                        <button
                          onClick={() => {
                            setRequisitoEvaluaciones(p => ({
                              ...p,
                              [req.requisitoId]: { ...p[req.requisitoId], resultado: 'NO_CONFORME' },
                            }))
                            console.log('[v0] Auditoria: REQUISITO_EVALUADO', {
                              expedienteId,
                              requisitoId: req.requisitoId,
                              resultado: 'NO_CONFORME',
                              timestamp: new Date(),
                            })
                          }}
                          className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                            requisitoEvaluaciones[req.requisitoId]?.resultado === 'NO_CONFORME'
                              ? 'bg-red-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          No conforme
                        </button>
                      </div>
                    </div>

                    {/* Observación técnica (si NO_CONFORME) */}
                    {requisitoEvaluaciones[req.requisitoId]?.resultado === 'NO_CONFORME' && (
                      <div className="bg-red-50 border border-red-200 rounded p-3 space-y-3">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Motivo:</label>
                          <select
                            value={requisitoEvaluaciones[req.requisitoId]?.motivo || ''}
                            onChange={e =>
                              setRequisitoEvaluaciones(p => ({
                                ...p,
                                [req.requisitoId]: { ...p[req.requisitoId], motivo: e.target.value as MotivoNoConforme },
                              }))
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500"
                          >
                            <option value="">Selecciona motivo</option>
                            <option value="INCUMPLE_ESPECIFICACION">Incumple especificación</option>
                            <option value="DOCUMENTO_INVALIDO">Documento inválido</option>
                            <option value="DOCUMENTO_INCOMPLETO">Documento incompleto</option>
                            <option value="NO_CORRESPONDE_GIRO">No corresponde al giro</option>
                            <option value="OTRO">Otro</option>
                          </select>
                        </div>
                        {requisitoEvaluaciones[req.requisitoId]?.motivo === 'OTRO' && (
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Especifica:</label>
                            <input
                              type="text"
                              maxLength={100}
                              placeholder="Detalla el motivo"
                              value={requisitoEvaluaciones[req.requisitoId]?.detalle || ''}
                              onChange={e =>
                                setRequisitoEvaluaciones(p => ({
                                  ...p,
                                  [req.requisitoId]: { ...p[req.requisitoId], detalle: e.target.value.substring(0, 100) },
                                }))
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500"
                            />
                          </div>
                        )}
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Comentario técnico:</label>
                          <textarea
                            maxLength={500}
                            placeholder="Detalla la observación técnica..."
                            value={requisitoEvaluaciones[req.requisitoId]?.comentario || ''}
                            onChange={e =>
                              setRequisitoEvaluaciones(p => ({
                                ...p,
                                [req.requisitoId]: { ...p[req.requisitoId], comentario: e.target.value.substring(0, 500) },
                              }))
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 resize-none"
                            rows={3}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            {requisitoEvaluaciones[req.requisitoId]?.comentario?.length || 0}/500
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Sección 3: Conclusión técnica global */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 3: Conclusión Técnica Global</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {incoherencia && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">
                  {requisitosNoConformes > 0
                    ? 'No puedes aprobar si hay requisitos no conformes'
                    : 'Selecciona una conclusión coherente con la evaluación'}
                </p>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Resultado final:</label>
              <div className="flex flex-wrap gap-3">
                {(['CONFORME', 'NO_CONFORME', 'APROBADO'] as const).map(resultado => (
                  <button
                    key={resultado}
                    onClick={() => setConclusionGlobal(resultado)}
                    className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                      conclusionGlobal === resultado
                        ? resultado === 'APROBADO'
                          ? 'bg-green-600 text-white'
                          : resultado === 'NO_CONFORME'
                          ? 'bg-red-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {resultado === 'APROBADO' ? 'Aprobado' : resultado === 'NO_CONFORME' ? 'No Conforme' : 'Conforme'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Comentario técnico general (opcional):</label>
              <textarea
                maxLength={500}
                placeholder="Observations internas..."
                value={comentarioGeneral}
                onChange={e => setComentarioGeneral(e.target.value.substring(0, 500))}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 resize-none"
                rows={4}
              />
              <p className="text-xs text-gray-500 mt-1">{comentarioGeneral.length}/500</p>
            </div>
          </CardContent>
        </Card>

        {/* Modal de confirmación */}
        {confirmacionAccion.accion && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <Card className="border-0 shadow-xl max-w-sm w-full">
              <CardHeader className="pb-3 border-b">
                <CardTitle>Confirmar {confirmacionAccion.accion === 'APROBAR' ? 'Aprobación' : 'Generación de Observación'}</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <p className="text-gray-700">
                  {confirmacionAccion.accion === 'APROBAR'
                    ? 'Confirmas que el expediente está técnicamente conforme y aprobado para emisión?'
                    : 'Se generará un nuevo ciclo de observación. El administrado deberá subsanar. ¿Continuar?'}
                </p>
                <div className="flex gap-3 justify-end">
                  <Button onClick={() => setConfirmacionAccion({ accion: null })} variant="outline" disabled={guardando}>
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleConfirmarAccion}
                    disabled={guardando}
                    className={`${
                      confirmacionAccion.accion === 'APROBAR'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-orange-600 hover:bg-orange-700'
                    } text-white`}
                  >
                    {guardando ? 'Procesando...' : 'Confirmar'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex gap-3 justify-end sticky bottom-0 bg-white p-4 border-t rounded-t-lg shadow-lg">
          <Button onClick={() => router.back()} variant="outline" disabled={guardando} className="px-6">
            Cancelar
          </Button>
          <Button
            onClick={() => handleRegistrarResultado('OBSERVAR')}
            disabled={!puedeObservar || guardando || confirmacionAccion.accion !== null}
            className={`px-6 ${puedeObservar ? 'bg-orange-600 hover:bg-orange-700' : 'bg-gray-300'} text-white`}
          >
            {!puedeObservar ? `Evalúa todos (${requisitosSinEvaluar} faltan)` : 'Generar Observación'}
          </Button>
          <Button
            onClick={() => handleRegistrarResultado('APROBAR')}
            disabled={!puedeAprobar || guardando || confirmacionAccion.accion !== null}
            className={`px-6 ${puedeAprobar ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-300'} text-white`}
          >
            {!puedeAprobar
              ? requisitosNoConformes > 0
                ? 'Hay no conformes'
                : `Evalúa todos (${requisitosSinEvaluar} faltan)`
              : 'Aprobar Expediente'}
          </Button>
        </div>
      </div>
    </main>
  )
}
