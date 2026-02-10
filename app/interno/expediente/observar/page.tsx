'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'
import type { ExpedienteDetalle, Requisito, ObservacionRequisito, TipoObservacion, AccionRequerida } from '@/lib/types'

export default function ObservarExpedientePage() {
  const router = useRouter()
  
  const [expedienteId, setExpedienteId] = useState<string | null>(null)

  const [expediente, setExpediente] = useState<ExpedienteDetalle | null>(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  // Requisitos seleccionados
  const [requisitosSeleccionados, setRequisitosSeleccionados] = useState<Set<string>>(new Set())

  // Observaciones por requisito
  const [observaciones, setObservaciones] = useState<Record<string, {
    tipo: TipoObservacion | ''
    otraEspecificacion: string
    descripcion: string
    accion: AccionRequerida | ''
  }>>({})

  // Comentario general
  const [comentarioGeneral, setComentarioGeneral] = useState('')

  // Confirmación
  const [confirmar, setConfirmar] = useState(false)

  useEffect(() => {
    // Obtener ID desde URL
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      setExpedienteId(params.get('id'))
    }
  }, [])

  useEffect(() => {
    if (!expedienteId) {
      router.push('/interno/bandeja')
      return
    }

    // Cargar datos del expediente (mock)
    const cargarExpediente = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))

        // Mock expediente
        const mockExpediente: ExpedienteDetalle = {
          id: expedienteId,
          numeroExpediente: 'EXP-2024-001234',
          estado: 'INGRESADO',
          tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
          fechaIngreso: '2024-02-01',
          horaIngreso: '14:30',
          canalIngreso: 'WEB',
          titular: {
            tipoPersona: 'NATURAL',
            nombres: 'Juan',
            apellidos: 'Pérez García',
            documentoEnmascarado: '12345***',
            correo: 'juan@example.com',
            telefono: '999999999',
          },
          establecimiento: {
            direccion: 'Calle Principal 123, Castilla',
            areaMts2: 150,
            numeroPisos: 2,
            requiereRevision: false,
          },
          actividad: {
            tipo: 'Comercio',
            giroPrincipal: 'Tienda de abarrotes',
          },
          nivelRiesgo: {
            estado: 'ESTIMADO',
            valor: 'BAJO',
          },
          requisitos: [
            { id: 'req-001', nombre: 'DNI o RUC', tipo: 'GENERAL', obligatorio: true, estado: 'ADJUNTADO' },
            { id: 'req-002', nombre: 'Título de propiedad', tipo: 'GENERAL', obligatorio: true, estado: 'PENDIENTE' },
            { id: 'req-003', nombre: 'Plano de ubicación', tipo: 'GENERAL', obligatorio: true, estado: 'ADJUNTADO' },
            { id: 'req-004', nombre: 'Certificado de compatibilidad', tipo: 'ESPECIAL', obligatorio: false, estado: 'ADJUNTADO' },
          ],
          documentos: [],
          historial: [],
          ultimaActualizacion: new Date().toISOString(),
        }

        setExpediente(mockExpediente)

        // Inicializar observaciones vacías
        const obsInicial: Record<string, any> = {}
        mockExpediente.requisitos.forEach(req => {
          obsInicial[req.id] = {
            tipo: '',
            otraEspecificacion: '',
            descripcion: '',
            accion: '',
          }
        })
        setObservaciones(obsInicial)

        console.log('[v0] Expediente cargado:', mockExpediente.numeroExpediente)
      } catch (err) {
        setError('Error al cargar el expediente')
        console.error('[v0] Error:', err)
      } finally {
        setCargando(false)
      }
    }

    cargarExpediente()
  }, [expedienteId, router])

  const toggleRequisito = (requisitoId: string) => {
    const nuevos = new Set(requisitosSeleccionados)
    if (nuevos.has(requisitoId)) {
      nuevos.delete(requisitoId)
    } else {
      nuevos.add(requisitoId)
    }
    setRequisitosSeleccionados(nuevos)
  }

  const actualizarObservacion = (requisitoId: string, campo: string, valor: any) => {
    setObservaciones(prev => ({
      ...prev,
      [requisitoId]: {
        ...prev[requisitoId],
        [campo]: valor,
      },
    }))
  }

  const validarFormulario = (): boolean => {
    if (requisitosSeleccionados.size === 0) {
      setError('Debe seleccionar al menos un requisito a observar')
      return false
    }

    for (const reqId of requisitosSeleccionados) {
      const obs = observaciones[reqId]
      if (!obs.tipo || !obs.descripcion || !obs.accion) {
        setError('Cada requisito seleccionado debe tener observación completa')
        return false
      }
      if (obs.tipo === 'OTRO' && !obs.otraEspecificacion) {
        setError('Debe especificar el tipo de observación "Otro"')
        return false
      }
      if (obs.descripcion.length > 500) {
        setError('La descripción no puede exceder 500 caracteres')
        return false
      }
    }

    if (!confirmar) {
      setError('Debe confirmar que las observaciones son correctas')
      return false
    }

    return true
  }

  const registrarObservaciones = async () => {
    if (!validarFormulario()) {
      return
    }

    setGuardando(true)
    setError('')

    try {
      // Simular envío a API
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Construir lista de observaciones
      const obsParaRegistrar: ObservacionRequisito[] = []
      for (const reqId of requisitosSeleccionados) {
        const req = expediente!.requisitos.find(r => r.id === reqId)!
        const obs = observaciones[reqId]
        obsParaRegistrar.push({
          id: `obs-${reqId}-${Date.now()}`,
          requisitoId: reqId,
          requisitNombre: req.nombre,
          tipoObservacion: obs.tipo as TipoObservacion,
          otraEspecificacion: obs.tipo === 'OTRO' ? obs.otraEspecificacion : undefined,
          descripcion: obs.descripcion,
          accionRequerida: obs.accion as AccionRequerida,
          estado: 'PENDIENTE_SUBSANACION',
          createdAt: new Date().toISOString(),
        })
      }

      console.log('[v0] Auditoria: OBSERVACION_REGISTRADA', {
        expedienteId,
        requisitosObservados: obsParaRegistrar.length,
        timestamp: new Date(),
      })

      // Redirigir a bandeja de observados
      router.push('/interno/bandeja?filtro=observados')
    } catch (err) {
      setError('Error al registrar observaciones')
      console.error('[v0] Error:', err)
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full"></div>
          </div>
          <p className="text-gray-700">Cargando expediente…</p>
        </div>
      </div>
    )
  }

  if (!expediente) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado Fijo */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="text-gray-600"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Volver al detalle
              </Button>
              <div className="border-l border-gray-300 pl-4">
                <p className="font-mono text-lg font-bold text-orange-600">
                  {expediente.numeroExpediente}
                </p>
                <p className="text-xs text-gray-600">
                  Registrar observaciones
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Bloque Informativo */}
        <Card className="mb-8 border-l-4 border-l-orange-500 bg-orange-50">
          <CardContent className="p-6">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-orange-900">
                <p className="font-semibold mb-1">Importante</p>
                <p>
                  Las observaciones que registres serán notificadas al administrado y deberán ser subsanadas para continuar el trámite.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Card className="mb-6 border-l-4 border-l-red-500 bg-red-50">
            <CardContent className="p-4">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-900">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sección 1: Selección de Requisitos */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">1. Seleccionar requisitos a observar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {['GENERAL', 'ESPECIAL', 'ITSE'].map(tipo => {
                const reqsTipo = expediente.requisitos.filter(r => r.tipo === tipo)
                if (reqsTipo.length === 0) return null

                return (
                  <div key={tipo}>
                    <h4 className="font-semibold text-sm text-gray-700 mb-3">
                      Requisitos {tipo}
                    </h4>
                    <div className="space-y-2">
                      {reqsTipo.map(req => {
                        const puedeObservar = req.estado === 'PENDIENTE' || req.estado === 'ADJUNTADO'
                        return (
                          <label key={req.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={requisitosSeleccionados.has(req.id)}
                              onChange={() => toggleRequisito(req.id)}
                              disabled={!puedeObservar}
                              className="w-5 h-5 text-orange-600 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{req.nombre}</p>
                              <p className="text-xs text-gray-600">
                                Estado: <span className={`font-semibold ${req.estado === 'ADJUNTADO' ? 'text-green-600' : 'text-red-600'}`}>
                                  {req.estado === 'ADJUNTADO' ? 'Adjuntado' : 'Pendiente'}
                                </span>
                              </p>
                            </div>
                            {!puedeObservar && (
                              <span className="text-xs text-gray-500">No aplica</span>
                            )}
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Sección 2: Formulario de Observaciones */}
        {requisitosSeleccionados.size > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-lg">2. Detalles de las observaciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                {Array.from(requisitosSeleccionados).map(reqId => {
                  const req = expediente.requisitos.find(r => r.id === reqId)!
                  const obs = observaciones[reqId]

                  return (
                    <div key={reqId} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-sm mb-4 text-gray-900">
                        {req.nombre}
                      </h4>

                      {/* Tipo de Observación */}
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tipo de observación *
                        </label>
                        <select
                          value={obs.tipo}
                          onChange={(e) => actualizarObservacion(reqId, 'tipo', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">-- Seleccionar --</option>
                          <option value="DOCUMENTO_INCOMPLETO">Documento incompleto</option>
                          <option value="DOCUMENTO_INCORRECTO">Documento incorrecto</option>
                          <option value="DOCUMENTO_ILEGIBLE">Documento ilegible</option>
                          <option value="INFORMACION_INCONSISTENTE">Información inconsistente</option>
                          <option value="OTRO">Otro</option>
                        </select>
                      </div>

                      {/* Otra Especificación */}
                      {obs.tipo === 'OTRO' && (
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Especificar tipo *
                          </label>
                          <input
                            type="text"
                            value={obs.otraEspecificacion}
                            onChange={(e) => actualizarObservacion(reqId, 'otraEspecificacion', e.target.value)}
                            placeholder="Describe el tipo de observación"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            maxLength={100}
                          />
                        </div>
                      )}

                      {/* Descripción */}
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Descripción de la observación * <span className="text-xs text-gray-600">({obs.descripcion.length}/500)</span>
                        </label>
                        <textarea
                          value={obs.descripcion}
                          onChange={(e) => actualizarObservacion(reqId, 'descripcion', e.target.value)}
                          placeholder="Explica claramente qué debe corregir el administrado..."
                          maxLength={500}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                        />
                      </div>

                      {/* Acción Requerida */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Acción requerida *
                        </label>
                        <select
                          value={obs.accion}
                          onChange={(e) => actualizarObservacion(reqId, 'accion', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">-- Seleccionar --</option>
                          <option value="ADJUNTAR_DOCUMENTO">Adjuntar documento</option>
                          <option value="REEMPLAZAR_DOCUMENTO">Reemplazar documento</option>
                          <option value="ACLARAR_INFORMACION">Aclarar información</option>
                        </select>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sección 3: Comentario General */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">3. Comentario general (opcional)</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={comentarioGeneral}
              onChange={(e) => setComentarioGeneral(e.target.value)}
              placeholder="Escribe aclaraciones generales al administrado..."
              maxLength={500}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
            <p className="text-xs text-gray-600 mt-2">{comentarioGeneral.length}/500 caracteres</p>
          </CardContent>
        </Card>

        {/* Sección 4: Confirmación */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">4. Confirmación</CardTitle>
          </CardHeader>
          <CardContent>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={confirmar}
                onChange={(e) => setConfirmar(e.target.checked)}
                className="w-5 h-5 text-orange-600 rounded mt-1 cursor-pointer"
              />
              <span className="text-sm text-gray-700">
                Confirmo que las observaciones registradas son correctas y han sido formuladas de acuerdo a las normas internas
              </span>
            </label>
          </CardContent>
        </Card>

        {/* Botones de Acción */}
        <div className="flex gap-4 mb-8">
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="border-gray-300"
          >
            Cancelar
          </Button>
          <Button
            onClick={registrarObservaciones}
            disabled={guardando}
            className="bg-orange-600 hover:bg-orange-700 text-white"
          >
            {guardando ? 'Registrando...' : 'Registrar observaciones'}
          </Button>
        </div>
      </div>
    </main>
  )
}
