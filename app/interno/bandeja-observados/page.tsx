'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, AlertCircle, CheckCircle2, Clock, FileText, AlertTriangle } from 'lucide-react'
import type { UsuarioInterno, ExpedienteObservadoBandeja, FiltrosObservados } from '@/lib/types'

export default function BandejaObservadosPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expedientes, setExpedientes] = useState<ExpedienteObservadoBandeja[]>([])
  const [cargando, setCargando] = useState(true)
  
  // Filtros
  const [filtros, setFiltros] = useState<FiltrosObservados>({})
  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'OBSERVADO' | 'SUBSANADO' | 'EN_REEVALUACION'>('todos')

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

      // Mock data con más expedientes realistas
      const mockExpedientes: ExpedienteObservadoBandeja[] = [
        {
          id: 'exp-001',
          numeroExpediente: 'EXP-2024-001234',
          fechaObservacion: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'Juan Pérez García',
          tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
          estado: 'OBSERVADO',
          diasTranscurridos: 5,
          plazoVencido: false,
          subsanaciones: [],
          requisitosPendientes: 2,
          requisitosSusbsanados: 1,
        },
        {
          id: 'exp-002',
          numeroExpediente: 'EXP-2024-001235',
          fechaObservacion: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'María López Comercial',
          tipoTramite: 'ITSE',
          estado: 'SUBSANADO',
          diasTranscurridos: 12,
          plazoVencido: true,
          subsanaciones: [{ id: 's1', expedienteId: 'exp-002', observacionId: 'obs1', requisitoId: 'req1', descripcion: 'Documento de identidad reemplazado correctamente', fechaEnvio: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), estado: 'SUBSANADO' }],
          requisitosPendientes: 0,
          requisitosSusbsanados: 3,
        },
        {
          id: 'exp-003',
          numeroExpediente: 'EXP-2024-001236',
          fechaObservacion: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'Carlos Rodríguez Pérez',
          tipoTramite: 'LICENCIA_ITSE',
          estado: 'EN_REEVALUACION',
          diasTranscurridos: 8,
          plazoVencido: false,
          subsanaciones: [{ id: 's2', expedienteId: 'exp-003', observacionId: 'obs2', requisitoId: 'req2', descripcion: 'Adjuntó nuevo plano de planta', fechaEnvio: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), estado: 'SUBSANADO' }],
          requisitosPendientes: 1,
          requisitosSusbsanados: 2,
        },
      ]

      setExpedientes(mockExpedientes)
      console.log('[v0] Auditoria: BANDEJA_OBSERVADOS_VISTA', {
        usuario: usuarioData.usuarioNombre,
        timestamp: new Date(),
      })
      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [router])

  // Aplicar filtros
  const expedientesFiltrados = expedientes.filter(exp => {
    if (filtroEstado !== 'todos' && exp.estado !== filtroEstado) return false
    if (filtros.numeroExpediente && !exp.numeroExpediente.includes(filtros.numeroExpediente)) return false
    if (filtros.titularNombre && !exp.titularNombres?.toLowerCase().includes(filtros.titularNombre.toLowerCase())) return false
    if (filtros.tipoTramite && exp.tipoTramite !== filtros.tipoTramite) return false
    return true
  })

  // Ordenar por fecha (más antiguos primero)
  const expedientesOrdenados = [...expedientesFiltrados].sort((a, b) => {
    const fechaA = new Date(a.fechaObservacion).getTime()
    const fechaB = new Date(b.fechaObservacion).getTime()
    return fechaA - fechaB
  })

  const limpiarFiltros = () => {
    setFiltros({})
    setFiltroEstado('todos')
  }

  const handleReobservar = (expedienteId: string) => {
    console.log('[v0] Auditoria: EXPEDIENTE_REOBSERVADO_INICIADO', {
      expedienteId,
      timestamp: new Date(),
    })
    router.push(`/interno/expediente/observar?id=${expedienteId}&reobservacion=true`)
  }

  const handlePasarRevision = (expedienteId: string) => {
    console.log('[v0] Auditoria: EXPEDIENTE_PASO_REVISION_DESDE_OBSERVADO', {
      expedienteId,
      timestamp: new Date(),
    })
    router.push(`/interno/expediente?id=${expedienteId}&accion=pasar_revision`)
  }

  const conteoPorEstado = {
    todos: expedientes.length,
    OBSERVADO: expedientes.filter(e => e.estado === 'OBSERVADO').length,
    SUBSANADO: expedientes.filter(e => e.estado === 'SUBSANADO').length,
    EN_REEVALUACION: expedientes.filter(e => e.estado === 'EN_REEVALUACION').length,
  }

  if (cargando || !usuario) return null

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Button onClick={() => router.push('/interno/dashboard')} variant="ghost" className="text-white hover:bg-yellow-500">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Bandeja de Expedientes Observados</h1>
              <p className="text-yellow-100 text-sm">Trámites pendientes de subsanación por el administrado</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-4 border-b">
            <CardTitle className="text-lg">Filtrar expedientes</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">N° Expediente</label>
                <input
                  type="text"
                  placeholder="EXP-2024-..."
                  value={filtros.numeroExpediente || ''}
                  onChange={e => setFiltros({ ...filtros, numeroExpediente: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Titular / Razón Social</label>
                <input
                  type="text"
                  placeholder="Buscar por nombre"
                  value={filtros.titularNombre || ''}
                  onChange={e => setFiltros({ ...filtros, titularNombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de trámite</label>
                <select
                  value={filtros.tipoTramite || ''}
                  onChange={e => setFiltros({ ...filtros, tipoTramite: (e.target.value as any) || undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                >
                  <option value="">Todos</option>
                  <option value="LICENCIA_FUNCIONAMIENTO">Licencia</option>
                  <option value="ITSE">ITSE</option>
                  <option value="LICENCIA_ITSE">Licencia + ITSE</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                <Button onClick={() => {}} className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white">
                  Buscar
                </Button>
                <Button onClick={limpiarFiltros} variant="outline" className="px-4 bg-transparent">
                  Limpiar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filtros por Estado */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            onClick={() => setFiltroEstado('todos')}
            variant={filtroEstado === 'todos' ? 'default' : 'outline'}
            className={filtroEstado === 'todos' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
          >
            Todos ({conteoPorEstado.todos})
          </Button>
          <Button
            onClick={() => setFiltroEstado('OBSERVADO')}
            variant={filtroEstado === 'OBSERVADO' ? 'default' : 'outline'}
            className={filtroEstado === 'OBSERVADO' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
          >
            Pendientes ({conteoPorEstado.OBSERVADO})
          </Button>
          <Button
            onClick={() => setFiltroEstado('SUBSANADO')}
            variant={filtroEstado === 'SUBSANADO' ? 'default' : 'outline'}
            className={filtroEstado === 'SUBSANADO' ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            Subsanados ({conteoPorEstado.SUBSANADO})
          </Button>
          <Button
            onClick={() => setFiltroEstado('EN_REEVALUACION')}
            variant={filtroEstado === 'EN_REEVALUACION' ? 'default' : 'outline'}
            className={filtroEstado === 'EN_REEVALUACION' ? 'bg-blue-600 hover:bg-blue-700' : ''}
          >
            En reevaluación ({conteoPorEstado.EN_REEVALUACION})
          </Button>
        </div>

        {/* Tabla de expedientes */}
        {expedientesOrdenados.length === 0 ? (
          <Card className="border-0 shadow-md text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">No hay expedientes observados</p>
            <p className="text-sm text-gray-500 mt-1">Se mostrarán aquí los expedientes que requieren subsanación</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {expedientesOrdenados.map(exp => (
              <Card key={exp.id} className={`border-0 shadow-md hover:shadow-lg transition-all ${exp.plazoVencido ? 'border-l-4 border-l-red-600' : ''}`}>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Número y estado */}
                    <div className="lg:col-span-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Expediente</p>
                      <p className="text-lg font-mono font-semibold text-blue-600">{exp.numeroExpediente}</p>
                      <div className="flex gap-2 mt-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            exp.estado === 'OBSERVADO'
                              ? 'bg-yellow-100 text-yellow-800'
                              : exp.estado === 'SUBSANADO'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {exp.estado === 'OBSERVADO'
                            ? 'Pendiente'
                            : exp.estado === 'SUBSANADO'
                            ? 'Subsanado'
                            : 'En reevaluación'}
                        </span>
                        {exp.plazoVencido && (
                          <span className="px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-800 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Plazo vencido
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Datos generales */}
                    <div className="lg:col-span-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Titular</p>
                      <p className="font-medium text-gray-900">{exp.titularNombres}</p>
                      <p className="text-xs text-gray-500 mt-1">Tipo: {exp.tipoTramite === 'LICENCIA_FUNCIONAMIENTO' ? 'Licencia' : exp.tipoTramite === 'ITSE' ? 'ITSE' : 'Licencia + ITSE'}</p>
                    </div>

                    {/* Progreso */}
                    <div className="lg:col-span-2">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Progreso subsanación</p>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <span className="text-sm">{exp.requisitosSusbsanados} subsanados</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-yellow-600" />
                          <span className="text-sm">{exp.requisitosPendientes} pendientes</span>
                        </div>
                      </div>
                    </div>

                    {/* Tiempo y acciones */}
                    <div className="lg:col-span-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Información</p>
                      <div className="flex items-center gap-2 mb-3">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{exp.diasTranscurridos} días desde observación</span>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          onClick={() => router.push(`/interno/expediente?id=${exp.id}`)}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                        >
                          Ver detalle
                        </Button>
                        {exp.estado === 'SUBSANADO' && (
                          <>
                            <Button
                              onClick={() => handlePasarRevision(exp.id)}
                              className="bg-green-600 hover:bg-green-700 text-white"
                              size="sm"
                              className="text-xs"
                            >
                              Pasar a revisión
                            </Button>
                            <Button
                              onClick={() => handleReobservar(exp.id)}
                              variant="outline"
                              size="sm"
                              className="text-xs text-yellow-600 border-yellow-300 hover:bg-yellow-50"
                            >
                              Re-observar
                            </Button>
                          </>
                        )}
                        {exp.estado === 'EN_REEVALUACION' && (
                          <Button
                            onClick={() => router.push(`/interno/expediente?id=${exp.id}`)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            size="sm"
                            className="text-xs"
                          >
                            Revisar respuesta
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Subsanaciones presentadas */}
                  {exp.subsanaciones && exp.subsanaciones.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs font-semibold text-gray-700 uppercase mb-2">Subsanaciones presentadas</p>
                      <div className="space-y-1">
                        {exp.subsanaciones.map(sub => (
                          <p key={sub.id} className="text-xs text-gray-600">
                            • {sub.descripcion} ({new Date(sub.fechaEnvio).toLocaleDateString('es-PE')})
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
