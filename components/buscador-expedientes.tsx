'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Search, Download, Eye, AlertCircle } from 'lucide-react'
import { buscarExpedientes, obtenerEstadisticas, exportarExpedientesCSV, FiltrosBusqueda, ResultadoBusqueda } from '@/lib/services/busquedaExpedienteService'
import { ExpedienteData } from '@/lib/services/expedienteService'

export default function BuscadorExpedientes() {
  const [expedientes, setExpedientes] = useState<ExpedienteData[]>([])
  const [resultados, setResultados] = useState<ResultadoBusqueda | null>(null)
  const [filtros, setFiltros] = useState<FiltrosBusqueda>({})
  const [buscando, setBuscando] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [estadisticas, setEstadisticas] = useState<any>(null)

  // Cargar expedientes al montar
  React.useEffect(() => {
    const expedientesGuardados = JSON.parse(localStorage.getItem('expedientes') || '[]')
    setExpedientes(expedientesGuardados)
    setEstadisticas(obtenerEstadisticas(expedientesGuardados))
  }, [])

  const handleBuscar = (nuevosFiltros: FiltrosBusqueda, nuevaPagina = 1) => {
    setBuscando(true)
    setTimeout(() => {
      const resultado = buscarExpedientes(expedientes, nuevosFiltros, nuevaPagina, 20)
      setResultados(resultado)
      setFiltros(nuevosFiltros)
      setPagina(nuevaPagina)
      setBuscando(false)
    }, 500)
  }

  const handleExportar = () => {
    if (!resultados) return

    const csv = exportarExpedientesCSV(resultados.expedientes)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `expedientes_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const getColorEstado = (estado: string) => {
    const colores: Record<string, string> = {
      'ingresado': 'bg-blue-100 text-blue-800',
      'en_revision': 'bg-yellow-100 text-yellow-800',
      'observado': 'bg-red-100 text-red-800',
      'subsanado': 'bg-purple-100 text-purple-800',
      'aprobado': 'bg-green-100 text-green-800',
      'archivado': 'bg-gray-100 text-gray-800',
      'rechazado': 'bg-orange-100 text-orange-800',
    }
    return colores[estado] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Panel de Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Buscar Expedientes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Búsqueda por número */}
            <div>
              <label className="block text-sm font-medium mb-2">Número de Expediente</label>
              <Input
                placeholder="Ej: 2024-00001"
                onChange={(e) =>
                  handleBuscar({ ...filtros, numeroExpediente: e.target.value }, 1)
                }
              />
            </div>

            {/* Búsqueda por documento */}
            <div>
              <label className="block text-sm font-medium mb-2">DNI/RUC Solicitante</label>
              <Input
                placeholder="Ej: 12345678"
                onChange={(e) =>
                  handleBuscar({ ...filtros, documentoSolicitante: e.target.value }, 1)
                }
              />
            </div>

            {/* Filtro por estado */}
            <div>
              <label className="block text-sm font-medium mb-2">Estado</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                onChange={(e) => {
                  const estados = e.target.value ? [e.target.value as any] : undefined
                  handleBuscar({ ...filtros, estados }, 1)
                }}
              >
                <option value="">Todos los estados</option>
                <option value="ingresado">Ingresado</option>
                <option value="en_revision">En Revisión</option>
                <option value="observado">Observado</option>
                <option value="subsanado">Subsanado</option>
                <option value="aprobado">Aprobado</option>
                <option value="archivado">Archivado</option>
                <option value="rechazado">Rechazado</option>
              </select>
            </div>

            {/* Filtro por tipo de procedimiento */}
            <div>
              <label className="block text-sm font-medium mb-2">Tipo de Procedimiento</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                onChange={(e) => {
                  const tipo = e.target.value ? (e.target.value as any) : undefined
                  handleBuscar({ ...filtros, tipoProcedimiento: tipo }, 1)
                }}
              >
                <option value="">Todos</option>
                <option value="licencia_funcionamiento">Licencia de Funcionamiento</option>
                <option value="itse">ITSE</option>
              </select>
            </div>

            {/* Filtro por nivel de riesgo */}
            <div>
              <label className="block text-sm font-medium mb-2">Nivel de Riesgo</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                onChange={(e) => {
                  const riesgo = e.target.value ? (e.target.value as any) : undefined
                  handleBuscar({ ...filtros, nivelRiesgo: riesgo }, 1)
                }}
              >
                <option value="">Todos</option>
                <option value="bajo">Bajo</option>
                <option value="medio">Medio</option>
                <option value="alto">Alto</option>
                <option value="muy_alto">Muy Alto</option>
              </select>
            </div>

            {/* Filtro por canal */}
            <div>
              <label className="block text-sm font-medium mb-2">Canal de Ingreso</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                onChange={(e) => {
                  const canal = e.target.value ? (e.target.value as any) : undefined
                  handleBuscar({ ...filtros, canalIngreso: canal }, 1)
                }}
              >
                <option value="">Todos</option>
                <option value="web">Web</option>
                <option value="ventanilla">Ventanilla</option>
              </select>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setFiltros({})
                handleBuscar({}, 1)
              }}
            >
              Limpiar filtros
            </Button>
            <Button
              onClick={handleExportar}
              disabled={!resultados || resultados.expedientes.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Panel de Estadísticas */}
      {estadisticas && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Total de Expedientes</p>
              <p className="text-3xl font-bold text-blue-600">{estadisticas.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Pendientes Revisión</p>
              <p className="text-3xl font-bold text-yellow-600">{estadisticas.pendientesRevision}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Observados</p>
              <p className="text-3xl font-bold text-red-600">{estadisticas.observados}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Requieren ITSE</p>
              <p className="text-3xl font-bold text-purple-600">{estadisticas.requierenITSE}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Resultados */}
      <Card>
        <CardHeader>
          <CardTitle>
            Resultados
            {resultados && (
              <span className="text-sm text-gray-600 font-normal ml-2">
                ({resultados.expedientes.length} de {resultados.total})
              </span>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent>
          {buscando && (
            <div className="flex justify-center py-8">
              <p className="text-gray-600">Buscando...</p>
            </div>
          )}

          {!resultados && !buscando && (
            <div className="flex justify-center py-8 text-gray-600">
              Realiza una búsqueda para ver resultados
            </div>
          )}

          {resultados && resultados.expedientes.length === 0 && (
            <div className="flex justify-center py-8">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No se encontraron expedientes con los filtros aplicados</p>
              </div>
            </div>
          )}

          {resultados && resultados.expedientes.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold">Nº Expediente</th>
                    <th className="text-left py-3 px-4 font-semibold">Titular</th>
                    <th className="text-left py-3 px-4 font-semibold">Estado</th>
                    <th className="text-left py-3 px-4 font-semibold">Riesgo</th>
                    <th className="text-left py-3 px-4 font-semibold">Procedimiento</th>
                    <th className="text-left py-3 px-4 font-semibold">Fecha Ingreso</th>
                    <th className="text-center py-3 px-4 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {resultados.expedientes.map((exp) => (
                    <tr key={exp.numeroExpediente} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-semibold text-blue-600">{exp.numeroExpediente}</td>
                      <td className="py-3 px-4">{exp.datosCompletos.paso2.titular.nombres}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getColorEstado(exp.estado)}`}>
                          {exp.estado}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold">{exp.nivelRiesgo}</span>
                      </td>
                      <td className="py-3 px-4 text-xs">{exp.tipoProcedimiento}</td>
                      <td className="py-3 px-4 text-xs">
                        {new Date(exp.fechaCreacion).toLocaleDateString('es-PE')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Paginación */}
          {resultados && resultados.totalPaginas > 1 && (
            <div className="flex gap-2 justify-center mt-6">
              <Button
                variant="outline"
                onClick={() => handleBuscar(filtros, pagina - 1)}
                disabled={pagina === 1}
              >
                Anterior
              </Button>
              <span className="flex items-center px-4">
                Página {pagina} de {resultados.totalPaginas}
              </span>
              <Button
                variant="outline"
                onClick={() => handleBuscar(filtros, pagina + 1)}
                disabled={pagina === resultados.totalPaginas}
              >
                Siguiente
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
