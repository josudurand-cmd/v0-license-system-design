import type { WizardFormData } from '@/lib/types'

/**
 * INSTRUCCIÓN 1: ANEXO 4 - Datos de Seguridad e Instalaciones
 * Gestiona información sobre seguridad del establecimiento
 */

export interface DatosAnexo4 {
  expediente_id: string
  numero_expediente: string
  
  // Instalaciones eléctricas
  instalaciones_electricas: boolean
  tiene_extintores: boolean
  tiene_senalizacion: boolean
  tiene_luces_emergencia: boolean
  sistema_puesta_tierra: boolean
  
  // Observaciones y validación
  observaciones: string
  validado_por?: string
  fecha_validacion?: string
}

/**
 * Crear registro Anexo 4 desde datos del formulario
 */
export function crearAnexo4(
  datosFormulario: WizardFormData,
  numeroExpediente: string,
  expedienteId: string
): DatosAnexo4 {
  return {
    expediente_id: expedienteId,
    numero_expediente: numeroExpediente,
    instalaciones_electricas: false, // Se rellenan desde Paso 5 o evaluador
    tiene_extintores: false,
    tiene_senalizacion: false,
    tiene_luces_emergencia: false,
    sistema_puesta_tierra: false,
    observaciones: '',
  }
}

/**
 * Validar completitud del Anexo 4
 */
export function validarAnexo4(datos: DatosAnexo4): {
  valido: boolean
  errores: string[]
} {
  const errores: string[] = []

  // Si se requiere ITSE, validar instalaciones mínimas
  if (!datos.instalaciones_electricas) errores.push('Debe indicar estado de instalaciones eléctricas')
  if (!datos.tiene_extintores) errores.push('Debe indicar disponibilidad de extintores')
  if (!datos.tiene_senalizacion) errores.push('Debe indicar disponibilidad de señalización')
  
  return {
    valido: errores.length === 0,
    errores,
  }
}

/**
 * Calcular puntaje de seguridad basado en Anexo 4
 */
export function calcularPuntajeSeguridad(datos: DatosAnexo4): {
  puntaje: number
  nivel: 'bajo' | 'medio' | 'alto'
  detalles: string[]
} {
  let puntaje = 0
  const detalles: string[] = []

  if (datos.instalaciones_electricas) {
    puntaje += 20
    detalles.push('✓ Instalaciones eléctricas adecuadas')
  } else {
    detalles.push('✗ Instalaciones eléctricas no adecuadas')
  }

  if (datos.tiene_extintores) {
    puntaje += 20
    detalles.push('✓ Extintores disponibles')
  } else {
    detalles.push('✗ Falta extintores')
  }

  if (datos.tiene_senalizacion) {
    puntaje += 15
    detalles.push('✓ Señalización presente')
  } else {
    detalles.push('✗ Falta señalización')
  }

  if (datos.tiene_luces_emergencia) {
    puntaje += 20
    detalles.push('✓ Luces de emergencia funcionales')
  } else {
    detalles.push('✗ Sin luces de emergencia')
  }

  if (datos.sistema_puesta_tierra) {
    puntaje += 25
    detalles.push('✓ Sistema de puesta a tierra presente')
  } else {
    detalles.push('✗ Sin sistema de puesta a tierra')
  }

  // Determinar nivel de seguridad
  let nivel: 'bajo' | 'medio' | 'alto' = 'bajo'
  if (puntaje >= 70) nivel = 'alto'
  else if (puntaje >= 50) nivel = 'medio'
  else nivel = 'bajo'

  return { puntaje, nivel, detalles }
}
