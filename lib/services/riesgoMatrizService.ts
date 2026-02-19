import type { WizardFormData } from '@/lib/types'
import type { DatosAnexo4 } from './anexo4Service'

/**
 * INSTRUCCIÓN 2: MATRIZ DE RIESGOS - Evaluación de Riesgos de Incendio y Colapso
 * Sistema de matriz para evaluación automática y ajustes manuales
 */

export interface ReglaMatrizRiesgo {
  id: string
  funcion: 'EVALUACION_AREA' | 'EVALUACION_PISOS' | 'EVALUACION_ACTIVIDAD' | 'EVALUACION_GLP' | 'EVALUACION_SOTANO' | 'EVALUACION_EXPLOSIVOS' | 'EVALUACION_CIIU'
  condicion: string
  riesgo_incendio: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  riesgo_colapso: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  riesgo_final: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  descripcion: string
  activa: boolean
}

export interface ResultadoMatrizRiesgo {
  riesgo_incendio: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  riesgo_colapso: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  riesgo_final: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  puntaje_total: number
  reglas_aplicadas: string[]
  recomendaciones: string[]
  es_automatico: boolean
}

/**
 * Matriz de reglas predefinidas
 */
const MATRIZ_REGLAS: ReglaMatrizRiesgo[] = [
  // Evaluación por área
  { id: '1', funcion: 'EVALUACION_AREA', condicion: 'area_total < 100', riesgo_incendio: 'bajo', riesgo_colapso: 'bajo', riesgo_final: 'bajo', descripcion: 'Área pequeña (< 100 m²)', activa: true },
  { id: '2', funcion: 'EVALUACION_AREA', condicion: 'area_total >= 100 AND area_total < 500', riesgo_incendio: 'medio', riesgo_colapso: 'bajo', riesgo_final: 'medio', descripcion: 'Área mediana (100-500 m²)', activa: true },
  { id: '3', funcion: 'EVALUACION_AREA', condicion: 'area_total >= 500', riesgo_incendio: 'alto', riesgo_colapso: 'medio', riesgo_final: 'alto', descripcion: 'Área grande (> 500 m²)', activa: true },

  // Evaluación por pisos
  { id: '4', funcion: 'EVALUACION_PISOS', condicion: 'numero_pisos <= 2', riesgo_incendio: 'bajo', riesgo_colapso: 'bajo', riesgo_final: 'bajo', descripcion: 'Pocas plantas (<= 2)', activa: true },
  { id: '5', funcion: 'EVALUACION_PISOS', condicion: 'numero_pisos > 2 AND numero_pisos <= 5', riesgo_incendio: 'medio', riesgo_colapso: 'medio', riesgo_final: 'medio', descripcion: 'Edificio mediano (3-5 pisos)', activa: true },
  { id: '6', funcion: 'EVALUACION_PISOS', condicion: 'numero_pisos > 5', riesgo_incendio: 'alto', riesgo_colapso: 'alto', riesgo_final: 'muy_alto', descripcion: 'Edificio alto (> 5 pisos)', activa: true },

  // Evaluación por factores de riesgo específicos
  { id: '7', funcion: 'EVALUACION_GLP', condicion: 'usa_glp = true', riesgo_incendio: 'muy_alto', riesgo_colapso: 'medio', riesgo_final: 'muy_alto', descripcion: 'Uso de GLP/Gas', activa: true },
  { id: '8', funcion: 'EVALUACION_SOTANO', condicion: 'tiene_sotano = true', riesgo_incendio: 'medio', riesgo_colapso: 'alto', riesgo_final: 'alto', descripcion: 'Presencia de sótano', activa: true },
  { id: '9', funcion: 'EVALUACION_EXPLOSIVOS', condicion: 'usa_explosivos = true', riesgo_incendio: 'muy_alto', riesgo_colapso: 'muy_alto', riesgo_final: 'muy_alto', descripcion: 'Uso de explosivos', activa: true },
]

/**
 * Evaluar riesgos automáticamente basado en datos del formulario
 */
export function evaluarRiesgosMatriz(
  datosFormulario: WizardFormData,
  anexo4?: DatosAnexo4
): ResultadoMatrizRiesgo {
  const reglas_aplicadas: string[] = []
  let puntaje_incendio = 0
  let puntaje_colapso = 0
  const recomendaciones: string[] = []

  const area = parseFloat(datosFormulario.paso3.area as string) || 0
  const pisos = parseInt(datosFormulario.paso3.noPisos as string) || 1
  const tieneGlp = datosFormulario.paso3.utilizaGLP === true
  const tieneSotano = datosFormulario.paso3.tieneSotano === true
  const usaExplosivos = datosFormulario.paso3.almacenaMateriales === true

  // Aplicar reglas de área
  if (area < 100) {
    puntaje_incendio += 1
    puntaje_colapso += 1
    reglas_aplicadas.push('Área pequeña (< 100 m²)')
  } else if (area < 500) {
    puntaje_incendio += 2
    puntaje_colapso += 1
    reglas_aplicadas.push('Área mediana (100-500 m²)')
    recomendaciones.push('⚠ Requiere revisión adicional por tamaño moderado')
  } else {
    puntaje_incendio += 3
    puntaje_colapso += 2
    reglas_aplicadas.push('Área grande (> 500 m²)')
    recomendaciones.push('⚠ Requiere análisis estructural completo')
  }

  // Aplicar reglas de pisos
  if (pisos <= 2) {
    puntaje_colapso += 1
    reglas_aplicadas.push('Pocas plantas')
  } else if (pisos <= 5) {
    puntaje_incendio += 1
    puntaje_colapso += 2
    reglas_aplicadas.push('Edificio mediano')
  } else {
    puntaje_incendio += 2
    puntaje_colapso += 3
    reglas_aplicadas.push('Edificio alto - Requiere ITSE')
    recomendaciones.push('⚠ OBLIGATORIO: Evaluación ITSE completa')
  }

  // Aplicar reglas por factores especiales
  if (tieneGlp) {
    puntaje_incendio += 3
    recomendaciones.push('⚠ Alto riesgo: Uso de GLP/Gas detectado')
    reglas_aplicadas.push('Uso de GLP')
  }

  if (tieneSotano) {
    puntaje_colapso += 2
    recomendaciones.push('⚠ Sótano detectado - Requiere evaluación de cimientos')
    reglas_aplicadas.push('Presencia de sótano')
  }

  if (usaExplosivos) {
    puntaje_incendio += 3
    puntaje_colapso += 3
    recomendaciones.push('🔴 CRÍTICO: Almacenamiento de materiales inflamables')
    reglas_aplicadas.push('Uso de explosivos/inflamables')
  }

  // Validar con Anexo 4 si existe
  if (anexo4) {
    if (!anexo4.tiene_extintores) {
      puntaje_incendio += 1
      recomendaciones.push('⚠ FALTA: Extintores no disponibles')
    }
    if (!anexo4.instalaciones_electricas) {
      puntaje_incendio += 1
      recomendaciones.push('⚠ FALTA: Instalaciones eléctricas incompletas')
    }
  }

  // Convertir puntajes a niveles de riesgo
  const riesgo_incendio = convertirPuntajeARiesgo(puntaje_incendio)
  const riesgo_colapso = convertirPuntajeARiesgo(puntaje_colapso)

  // Riesgo final es el máximo entre los dos
  const puntaje_total = Math.max(puntaje_incendio, puntaje_colapso)
  const riesgo_final = convertirPuntajeARiesgo(puntaje_total)

  return {
    riesgo_incendio,
    riesgo_colapso,
    riesgo_final,
    puntaje_total,
    reglas_aplicadas,
    recomendaciones,
    es_automatico: true,
  }
}

/**
 * Convertir puntaje numérico a nivel de riesgo
 */
function convertirPuntajeARiesgo(puntaje: number): 'bajo' | 'medio' | 'alto' | 'muy_alto' {
  if (puntaje <= 2) return 'bajo'
  if (puntaje <= 4) return 'medio'
  if (puntaje <= 6) return 'alto'
  return 'muy_alto'
}

/**
 * Permitir evaluador modificar riesgo con auditoría
 */
export function modificarRiesgoManual(
  riesgo_anterior: ResultadoMatrizRiesgo,
  riesgo_nuevo: 'bajo' | 'medio' | 'alto' | 'muy_alto',
  tipo_riesgo: 'incendio' | 'colapso' | 'final',
  usuario_evaluador: string,
  razon: string
): {
  riesgo_modificado: ResultadoMatrizRiesgo
  auditoria: {
    timestamp: string
    usuario: string
    tipo_riesgo: string
    valor_anterior: string
    valor_nuevo: string
    razon: string
  }
} {
  const riesgo_modificado = { ...riesgo_anterior, es_automatico: false }

  if (tipo_riesgo === 'incendio') {
    riesgo_modificado.riesgo_incendio = riesgo_nuevo
  } else if (tipo_riesgo === 'colapso') {
    riesgo_modificado.riesgo_colapso = riesgo_nuevo
  } else {
    riesgo_modificado.riesgo_final = riesgo_nuevo
  }

  const auditoria = {
    timestamp: new Date().toISOString(),
    usuario: usuario_evaluador,
    tipo_riesgo,
    valor_anterior: tipo_riesgo === 'incendio' ? riesgo_anterior.riesgo_incendio : tipo_riesgo === 'colapso' ? riesgo_anterior.riesgo_colapso : riesgo_anterior.riesgo_final,
    valor_nuevo: riesgo_nuevo,
    razon,
  }

  return { riesgo_modificado, auditoria }
}

/**
 * Obtener reglas activas
 */
export function obtenerReglasActivas(): ReglaMatrizRiesgo[] {
  return MATRIZ_REGLAS.filter(r => r.activa)
}
