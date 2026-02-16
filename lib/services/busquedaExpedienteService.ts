/**
 * SERVICIO DE BÚSQUEDA Y FILTRADO DE EXPEDIENTES
 * 
 * Permite al admin buscar expedientes con:
 * - Filtro por estado
 * - Filtro por fecha
 * - Filtro por tipo de procedimiento
 * - Búsqueda por número de expediente
 * - Búsqueda por DNI/RUC solicitante
 */

import { ExpedienteData } from './expedienteService'

export interface FiltrosBusqueda {
  estados?: ('ingresado' | 'en_revision' | 'observado' | 'subsanado' | 'aprobado' | 'archivado' | 'rechazado')[]
  fechaDesde?: Date
  fechaHasta?: Date
  tipoProcedimiento?: 'licencia_funcionamiento' | 'itse'
  nivelRiesgo?: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  canalIngreso?: 'web' | 'ventanilla'
  numeroExpediente?: string
  documentoSolicitante?: string
}

export interface ResultadoBusqueda {
  expedientes: ExpedienteData[]
  total: number
  pagina: number
  totalPaginas: number
}

/**
 * Buscar expedientes con filtros
 */
export function buscarExpedientes(
  expedientes: ExpedienteData[],
  filtros: FiltrosBusqueda,
  pagina: number = 1,
  porPagina: number = 20
): ResultadoBusqueda {
  let resultados = [...expedientes]

  // Filtro por estado
  if (filtros.estados && filtros.estados.length > 0) {
    resultados = resultados.filter(e => filtros.estados!.includes(e.estado))
  }

  // Filtro por fecha
  if (filtros.fechaDesde) {
    resultados = resultados.filter(e => new Date(e.fechaCreacion) >= filtros.fechaDesde!)
  }
  if (filtros.fechaHasta) {
    const fechaHasta = new Date(filtros.fechaHasta)
    fechaHasta.setHours(23, 59, 59, 999)
    resultados = resultados.filter(e => new Date(e.fechaCreacion) <= fechaHasta)
  }

  // Filtro por tipo de procedimiento
  if (filtros.tipoProcedimiento) {
    resultados = resultados.filter(e => e.tipoProcedimiento === filtros.tipoProcedimiento)
  }

  // Filtro por nivel de riesgo
  if (filtros.nivelRiesgo) {
    resultados = resultados.filter(e => e.nivelRiesgo === filtros.nivelRiesgo)
  }

  // Filtro por canal
  if (filtros.canalIngreso) {
    resultados = resultados.filter(e => e.canalIngreso === filtros.canalIngreso)
  }

  // Búsqueda por número de expediente
  if (filtros.numeroExpediente) {
    resultados = resultados.filter(e => 
      e.numeroExpediente.toLowerCase().includes(filtros.numeroExpediente!.toLowerCase())
    )
  }

  // Búsqueda por documento solicitante
  if (filtros.documentoSolicitante) {
    resultados = resultados.filter(e => 
      e.datosCompletos.paso2.titular.numero.includes(filtros.documentoSolicitante!) ||
      (e.datosCompletos.paso2.solicitante?.numero?.includes(filtros.documentoSolicitante!) || false)
    )
  }

  // Ordenar por fecha descending (más recientes primero)
  resultados.sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime())

  // Paginación
  const totalPaginas = Math.ceil(resultados.length / porPagina)
  const inicio = (pagina - 1) * porPagina
  const fin = inicio + porPagina

  return {
    expedientes: resultados.slice(inicio, fin),
    total: resultados.length,
    pagina,
    totalPaginas,
  }
}

/**
 * Obtener estadísticas de expedientes
 */
export function obtenerEstadisticas(expedientes: ExpedienteData[]) {
  return {
    total: expedientes.length,
    porEstado: {
      ingresado: expedientes.filter(e => e.estado === 'ingresado').length,
      en_revision: expedientes.filter(e => e.estado === 'en_revision').length,
      observado: expedientes.filter(e => e.estado === 'observado').length,
      subsanado: expedientes.filter(e => e.estado === 'subsanado').length,
      aprobado: expedientes.filter(e => e.estado === 'aprobado').length,
      archivado: expedientes.filter(e => e.estado === 'archivado').length,
      rechazado: expedientes.filter(e => e.estado === 'rechazado').length,
    },
    porRiesgo: {
      bajo: expedientes.filter(e => e.nivelRiesgo === 'bajo').length,
      medio: expedientes.filter(e => e.nivelRiesgo === 'medio').length,
      alto: expedientes.filter(e => e.nivelRiesgo === 'alto').length,
      muy_alto: expedientes.filter(e => e.nivelRiesgo === 'muy_alto').length,
    },
    requierenITSE: expedientes.filter(e => e.requiereITSE).length,
    pendientesRevision: expedientes.filter(e => e.estado === 'ingresado' || e.estado === 'subsanado').length,
    observados: expedientes.filter(e => e.estado === 'observado').length,
  }
}

/**
 * Exportar expedientes a CSV
 */
export function exportarExpedientesCSV(expedientes: ExpedienteData[]): string {
  const headers = [
    'Número Expediente',
    'Estado',
    'Riesgo',
    'Procedimiento',
    'Canal Ingreso',
    'Titular',
    'Documento',
    'Establecimiento',
    'Fecha Creación',
    'Días en Sistema',
  ]

  const rows = expedientes.map(e => {
    const diasEnSistema = Math.floor(
      (new Date().getTime() - new Date(e.fechaCreacion).getTime()) / (1000 * 60 * 60 * 24)
    )

    return [
      e.numeroExpediente,
      e.estado,
      e.nivelRiesgo,
      e.tipoProcedimiento,
      e.canalIngreso,
      e.datosCompletos.paso2.titular.nombres || '',
      e.datosCompletos.paso2.titular.numero || '',
      e.datosCompletos.paso3.direccion || '',
      new Date(e.fechaCreacion).toLocaleDateString('es-PE'),
      diasEnSistema,
    ]
  })

  const csv = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n')

  return csv
}
