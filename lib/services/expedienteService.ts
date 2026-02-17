/**
 * SERVICIO CENTRALIZADO DE EXPEDIENTE
 * 
 * Modelo único para ciudadano e interno
 * - Unifica estructura de datos
 * - Controla estados del expediente
 * - Registra trazabilidad de cambios
 * - Simula workflow real municipal
 */

import { WizardFormData } from '@/lib/types'

export type EstadoExpediente = 
  | 'ingresado'
  | 'en_revision'
  | 'observado'
  | 'subsanado'
  | 'aprobado'
  | 'archivado'
  | 'rechazado'

export interface MovimientoExpediente {
  id: string
  fecha: Date
  estado: EstadoExpediente
  usuario: string
  tipoUsuario: 'ciudadano' | 'interno' | 'sistema'
  accion: string
  descripcion: string
  observaciones?: string
  documentosRevisados?: string[]
}

export interface ExpedienteData {
  // Identificación
  numeroExpediente: string
  canalIngreso: 'web' | 'ventanilla'
  
  // Datos del procedimiento
  tipoProcedimiento: 'licencia_funcionamiento' | 'itse'
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  requiereITSE: boolean
  
  // Datos del solicitante (WizardFormData)
  datosCompletos: WizardFormData
  
  // Documentos adjuntados
  documentosAdjuntados: {
    id: string
    nombre: string
    tipo: string
    url: string
    fechaCarga: Date
    estado: 'pendiente' | 'aprobado' | 'rechazado'
    observaciones?: string
  }[]
  
  // Requisitos dinámicos generados
  requisitosDinamicos: {
    id: string
    nombre: string
    obligatorio: boolean
    origen: string
  }[]
  
  // Estado del expediente
  estado: EstadoExpediente
  movimientos: MovimientoExpediente[]
  
  // Auditoría
  fechaCreacion: Date
  fechaModificacion: Date
  creadoPor: string
  modificadoPor: string
  
  // Información adicional
  observacionesActuales?: string
  plazoVencimiento?: Date
  numeroSubsanaciones: number
}

/**
 * Crear expediente nuevo
 */
export function crearExpediente(
  datosFormulario: WizardFormData,
  numeroExpediente: string,
  canalIngreso: 'web' | 'ventanilla' = 'web',
  nivelRiesgo: string = 'bajo',
  requiereITSE: boolean = false,
  requisitosDinamicos: any[] = []
): ExpedienteData {
  // Importar función de cálculo de modalidad ITSE
  const { calcularModalidadITSE } = require('./itseModalidadService')
  
  // Calcular modalidad ITSE automáticamente
  let itseModalidad = undefined
  if (requiereITSE) {
    const resultado = calcularModalidadITSE(datosFormulario)
    itseModalidad = resultado.modalidad
  }

  return {
    numeroExpediente,
    canalIngreso,
    tipoProcedimiento: datosFormulario.paso1.tipoProcedimiento as 'licencia_funcionamiento' | 'itse' || 'licencia_funcionamiento',
    nivelRiesgo: nivelRiesgo as any,
    itseModalidad, // ← AGREGADO: Guardar modalidad calculada
    requiereITSE,
    datosCompletos: datosFormulario,
    documentosAdjuntados: [],
    requisitosDinamicos: requisitosDinamicos.map(r => ({
      id: r.id,
      nombre: r.nombre,
      obligatorio: r.obligatorio,
      origen: r.origen,
    })),
    estado: 'ingresado',
    movimientos: [
      {
        id: `MOV_${Date.now()}_1`,
        fecha: new Date(),
        estado: 'ingresado',
        usuario: 'sistema',
        tipoUsuario: 'sistema',
        accion: 'crear_expediente',
        descripcion: `Expediente creado por ${canalIngreso === 'web' ? 'web' : 'ventanilla'}${itseModalidad ? ` - Modalidad ITSE: ${itseModalidad}` : ''}`,
      }
    ],
    fechaCreacion: new Date(),
    fechaModificacion: new Date(),
    creadoPor: 'sistema',
    modificadoPor: 'sistema',
    numeroSubsanaciones: 0,
  }
}

/**
 * Cambiar estado del expediente
 */
export function cambiarEstadoExpediente(
  expediente: ExpedienteData,
  nuevoEstado: EstadoExpediente,
  usuario: string,
  tipoUsuario: 'ciudadano' | 'interno' | 'sistema',
  descripcion: string,
  observaciones?: string
): ExpedienteData {
  // Validación: no permitir ciertos cambios manuales
  if (nuevoEstado === expediente.estado) {
    return expediente
  }

  const estadoAnterior = expediente.estado
  
  const nuevoMovimiento: MovimientoExpediente = {
    id: `MOV_${Date.now()}_${expediente.movimientos.length + 1}`,
    fecha: new Date(),
    estado: nuevoEstado,
    usuario,
    tipoUsuario,
    accion: `transicion_${estadoAnterior}_a_${nuevoEstado}`,
    descripcion,
    observaciones,
  }

  return {
    ...expediente,
    estado: nuevoEstado,
    observacionesActuales: observaciones || expediente.observacionesActuales,
    movimientos: [...expediente.movimientos, nuevoMovimiento],
    fechaModificacion: new Date(),
    modificadoPor: usuario,
  }
}

/**
 * Agregar observación al expediente
 */
export function agregarObservacionExpediente(
  expediente: ExpedienteData,
  usuario: string,
  tipoUsuario: 'interno',
  observacion: string,
  documentosRevisados?: string[]
): ExpedienteData {
  const nuevoMovimiento: MovimientoExpediente = {
    id: `MOV_${Date.now()}_${expediente.movimientos.length + 1}`,
    fecha: new Date(),
    estado: 'observado',
    usuario,
    tipoUsuario,
    accion: 'agregar_observacion',
    descripcion: `Observaciones agregadas por ${usuario}`,
    observaciones: observacion,
    documentosRevisados,
  }

  return {
    ...expediente,
    estado: 'observado',
    observacionesActuales: observacion,
    movimientos: [...expediente.movimientos, nuevoMovimiento],
    fechaModificacion: new Date(),
    modificadoPor: usuario,
  }
}

/**
 * Registrar documento adjuntado
 */
export function adjuntarDocumento(
  expediente: ExpedienteData,
  nombre: string,
  tipo: string,
  url: string,
  usuario: string
): ExpedienteData {
  const nuevoDocumento = {
    id: `DOC_${Date.now()}`,
    nombre,
    tipo,
    url,
    fechaCarga: new Date(),
    estado: 'pendiente' as const,
  }

  const nuevoMovimiento: MovimientoExpediente = {
    id: `MOV_${Date.now()}_${expediente.movimientos.length + 1}`,
    fecha: new Date(),
    estado: expediente.estado,
    usuario,
    tipoUsuario: usuario === 'sistema' ? 'sistema' : 'ciudadano',
    accion: 'adjuntar_documento',
    descripcion: `Documento "${nombre}" adjuntado`,
  }

  return {
    ...expediente,
    documentosAdjuntados: [...expediente.documentosAdjuntados, nuevoDocumento],
    movimientos: [...expediente.movimientos, nuevoMovimiento],
    fechaModificacion: new Date(),
    modificadoPor: usuario,
  }
}

/**
 * Validar si expediente puede enviarse
 */
export function validarExpedienteParaEnvio(expediente: ExpedienteData): { valido: boolean; errores: string[] } {
  const errores: string[] = []

  // Validar documentos obligatorios
  const requisitosObligatorios = expediente.requisitosDinamicos.filter(r => r.obligatorio)
  if (requisitosObligatorios.length > expediente.documentosAdjuntados.length) {
    errores.push(`Faltan ${requisitosObligatorios.length - expediente.documentosAdjuntados.length} documento(s) obligatorio(s)`)
  }

  // Validar datos completos
  if (!expediente.datosCompletos.paso1.tipoProcedimiento) {
    errores.push('Tipo de procedimiento no especificado')
  }
  if (!expediente.datosCompletos.paso2.titular.numero) {
    errores.push('Datos del titular incompletos')
  }
  if (!expediente.datosCompletos.paso3.direccion) {
    errores.push('Dirección del establecimiento no especificada')
  }

  return {
    valido: errores.length === 0,
    errores,
  }
}

/**
 * Obtener trazabilidad del expediente
 */
export function obtenerTrazabilidad(expediente: ExpedienteData): MovimientoExpediente[] {
  return [...expediente.movimientos].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
}

/**
 * Determinar si el riesgo puede cambiarse manualmente
 */
export function validarCambioRiesgo(expediente: ExpedienteData): boolean {
  // Solo permitir cambio de riesgo si está en estado 'ingresado'
  return expediente.estado === 'ingresado'
}

/**
 * Calcular plazo de subsanación (ej: 10 días desde observación)
 */
export function calcularPlazoSubsanacion(expediente: ExpedienteData): Date | null {
  const ultimaObservacion = expediente.movimientos
    .filter(m => m.estado === 'observado')
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0]

  if (ultimaObservacion) {
    const plazo = new Date(ultimaObservacion.fecha)
    plazo.setDate(plazo.getDate() + 10) // 10 días
    return plazo
  }

  return null
}
