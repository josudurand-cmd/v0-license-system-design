'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, AlertCircle, Clock, Zap, TrendingUp } from 'lucide-react'
import type { UsuarioInterno, ExpedienteEnEvaluacion, FiltrosBandejaEvaluacion } from '@/lib/types'

export default function BandejaEvaluacionPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expedientes, setExpedientes] = useState<ExpedienteEnEvaluacion[]>([])
  const [cargando, setCargando] = useState(true)
  const [filtros, setFiltros] = useState<FiltrosBandejaEvaluacion>({})
  const [filtroPrioridad, setFiltroPrioridad] = useState<'todos' | 'NORMAL' | 'ALTA' | 'URGENTE'>('todos')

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

      const mockExpedientes: ExpedienteEnEvaluacion[] = [
        {
          id: 'exp-001',
          numeroExpediente: 'EXP-2024-001234',
          fechaPaseEvaluacion: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'Juan Pérez García',
          tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
          nivelRiesgo: 'MEDIO',
          prioridad: 'ALTA',
          areaTecnicaAsignada: 'DESARROLLO_URBANO',
          evaluadorAsignado: { id: 'ev1', nombre: 'Carlos', apellido: 'Mendez' },
          diasEnEvaluacion: 3,
          evaluacionIniciada: false,
          tiempoEstimado: 24,
        },
        {
          id: 'exp-002',
          numeroExpediente: 'EXP-2024-001235',
          fechaPaseEvaluacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'María López Comercial',
          tipoTramite: 'ITSE',
          nivelRiesgo: 'ALTO',
          prioridad: 'URGENTE',
          areaTecnicaAsignada: 'DEFENSA_CIVIL_ITSE',
          evaluadorAsignado: { id: 'ev2', nombre: 'María', apellido: 'Gonzalez' },
          diasEnEvaluacion: 7,
          evaluacionIniciada: true,
          tiempoEstimado: 48,
        },
        {
          id: 'exp-003',
          numeroExpediente: 'EXP-2024-001236',
          fechaPaseEvaluacion: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'Carlos Rodríguez',
          tipoTramite: 'LICENCIA_ITSE',
          nivelRiesgo: 'BAJO',
          prioridad: 'NORMAL',
          areaTecnicaAsignada: 'DESARROLLO_URBANO',
          evaluadorAsignado: undefined,
          diasEnEvaluacion: 1,
          evaluacionIniciada: false,
          tiempoEstimado: 16,
        },
      ]

      setExpedientes(mockExpedientes)
      console.log('[v0] Auditoria: BANDEJA_EVALUACION_VISTA', {
        usuario: usuarioData.usuarioNombre,
        timestamp: new Date(),
      })
      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [router])

  const expedientesFiltrados = expedientes.filter(exp => {
    if (filtroPrioridad !== 'todos' && exp.prioridad !== filtroPrioridad) return false
    if (filtros.numeroExpediente && !exp.numeroExpediente.includes(filtros.numeroExpediente)) return false
    if (filtros.titularNombre && !exp.titularNombres?.toLowerCase().includes(filtros.titularNombre.toLowerCase())) return false
    if (filtros.tipoTramite && exp.tipoTramite !== filtros.tipoTramite) return false
    if (filtros.nivelRiesgo && exp.nivelRiesgo !== filtros.nivelRiesgo) return false
    return true
  })

  const expedientesOrdenados = [...expedientesFiltrados].sort((a, b) => {
    const prioridades = { URGENTE: 0, ALTA: 1, NORMAL: 2 }
    const prioridadDiff = prioridades[a.prioridad] - prioridades[b.prioridad]
    if (prioridadDiff !== 0) return prioridadDiff
    const fechaA = new Date(a.fechaPaseEvaluacion).getTime()
    const fechaB = new Date(b.fechaPaseEvaluacion).getTime()
    return fechaA - fechaB
  })

  const limpiarFiltros = () => {
    setFiltros({})
    setFiltroPrioridad('todos')
  }

  const handleAccesoEvaluacion = (expedienteId: string) => {
    console.log('[v0] Auditoria: EXPEDIENTE_ACCESO_EVALUACION', {
      expedienteId,
      timestamp: new Date(),
    })
    router.push(`/interno/expediente?id=${expedienteId}&contexto=evaluacion`)
  }

  const conteoPorPrioridad = {
    todos: expedientes.length,
    NORMAL: expedientes.filter(e => e.prioridad === 'NORMAL').length,
    ALTA: expedientes.filter(e => e.prioridad === 'ALTA').length,
    URGENTE: expedientes.filter(e => e.prioridad === 'URGENTE').length,
  }

  if (cargando || !usuario) return null

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Button onClick={() => router.push('/interno/dashboard')} variant="ghost" className="text-white hover:bg-blue-500">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Bandeja de Expedientes en Evaluación</h1>
              <p className="text-blue-100 text-sm">Trámites pendientes de evaluación técnica ({expedientes.length})</p>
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">N° Expediente</label>
                <input
                  type="text"
                  placeholder="EXP-2024-..."
                  value={filtros.numeroExpediente || ''}
                  onChange={e => setFiltros({ ...filtros, numeroExpediente: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Titular</label>
                <input
                  type="text"
                  placeholder="Nombre"
                  value={filtros.titularNombre || ''}
                  onChange={e => setFiltros({ ...filtros, titularNombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de trámite</label>
                <select
                  value={filtros.tipoTramite || ''}
                  onChange={e => setFiltros({ ...filtros, tipoTramite: (e.target.value as any) || undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Todos</option>
                  <option value="LICENCIA_FUNCIONAMIENTO">Licencia</option>
                  <option value="ITSE">ITSE</option>
                  <option value="LICENCIA_ITSE">Licencia + ITSE</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nivel de riesgo</label>
                <select
                  value={filtros.nivelRiesgo || ''}
                  onChange={e => setFiltros({ ...filtros, nivelRiesgo: (e.target.value as any) || undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Todos</option>
                  <option value="BAJO">Bajo</option>
                  <option value="MEDIO">Medio</option>
                  <option value="ALTO">Alto</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                <Button onClick={() => {}} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                  Buscar
                </Button>
                <Button onClick={limpiarFiltros} variant="outline" className="px-4 bg-transparent">
                  Limpiar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filtros por Prioridad */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            onClick={() => setFiltroPrioridad('todos')}
            variant={filtroPrioridad === 'todos' ? 'default' : 'outline'}
            className={filtroPrioridad === 'todos' ? 'bg-blue-600 hover:bg-blue-700' : ''}
          >
            Todos ({conteoPorPrioridad.todos})
          </Button>
          <Button
            onClick={() => setFiltroPrioridad('NORMAL')}
            variant={filtroPrioridad === 'NORMAL' ? 'default' : 'outline'}
            className={filtroPrioridad === 'NORMAL' ? 'bg-green-600 hover:bg-green-700' : ''}
          >
            Normal ({conteoPorPrioridad.NORMAL})
          </Button>
          <Button
            onClick={() => setFiltroPrioridad('ALTA')}
            variant={filtroPrioridad === 'ALTA' ? 'default' : 'outline'}
            className={filtroPrioridad === 'ALTA' ? 'bg-orange-600 hover:bg-orange-700' : ''}
          >
            Alta ({conteoPorPrioridad.ALTA})
          </Button>
          <Button
            onClick={() => setFiltroPrioridad('URGENTE')}
            variant={filtroPrioridad === 'URGENTE' ? 'default' : 'outline'}
            className={filtroPrioridad === 'URGENTE' ? 'bg-red-600 hover:bg-red-700' : ''}
          >
            Urgente ({conteoPorPrioridad.URGENTE})
          </Button>
        </div>

        {/* Tabla de expedientes */}
        {expedientesOrdenados.length === 0 ? (
          <Card className="border-0 shadow-md text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">No hay expedientes en evaluación</p>
            <p className="text-sm text-gray-500 mt-1">Se mostrarán aquí los expedientes derivados para evaluación técnica</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {expedientesOrdenados.map(exp => (
              <Card key={exp.id} className="border-0 shadow-md hover:shadow-lg transition-all cursor-pointer" onClick={() => handleAccesoEvaluacion(exp.id)}>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Número y estado */}
                    <div className="lg:col-span-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Expediente</p>
                      <p className="text-lg font-mono font-semibold text-blue-600">{exp.numeroExpediente}</p>
                      <div className="flex gap-2 mt-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            exp.prioridad === 'URGENTE'
                              ? 'bg-red-100 text-red-800'
                              : exp.prioridad === 'ALTA'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {exp.prioridad}
                        </span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            exp.nivelRiesgo === 'ALTO'
                              ? 'bg-red-100 text-red-800'
                              : exp.nivelRiesgo === 'MEDIO'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          Riesgo {exp.nivelRiesgo}
                        </span>
                      </div>
                    </div>

                    {/* Datos generales */}
                    <div className="lg:col-span-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Titular / Razón Social</p>
                      <p className="font-medium text-gray-900">{exp.titularNombres}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {exp.tipoTramite === 'LICENCIA_FUNCIONAMIENTO' ? 'Licencia' : exp.tipoTramite === 'ITSE' ? 'ITSE' : 'Licencia + ITSE'}
                      </p>
                    </div>

                    {/* Evaluador */}
                    <div className="lg:col-span-2">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Evaluador</p>
                      {exp.evaluadorAsignado ? (
                        <p className="text-sm font-medium text-gray-900">
                          {exp.evaluadorAsignado.nombre} {exp.evaluadorAsignado.apellido}
                        </p>
                      ) : (
                        <p className="text-sm text-orange-600 font-medium">Sin asignar</p>
                      )}
                    </div>

                    {/* Tiempo */}
                    <div className="lg:col-span-2">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Tiempo</p>
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{exp.diasEnEvaluacion}d en evaluación</span>
                      </div>
                      {exp.tiempoEstimado && (
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-blue-400" />
                          <span className="text-xs text-blue-600">~{exp.tiempoEstimado}h estimado</span>
                        </div>
                      )}
                    </div>

                    {/* Acciones */}
                    <div className="lg:col-span-2 flex items-center justify-end">
                      <Button
                        onClick={e => {
                          e.stopPropagation()
                          handleAccesoEvaluacion(exp.id)
                        }}
                        className={`${
                          exp.evaluacionIniciada
                            ? 'bg-blue-600 hover:bg-blue-700'
                            : 'bg-purple-600 hover:bg-purple-700'
                        } text-white`}
                      >
                        {exp.evaluacionIniciada ? 'Continuar' : 'Evaluar'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
