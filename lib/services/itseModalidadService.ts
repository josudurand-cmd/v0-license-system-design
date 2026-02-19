import { WizardFormData, ExpedienteData } from '@/lib/types'

/**
 * SERVICIO DE MODALIDAD ITSE
 * 
 * Calcula, valida y registra cambios en la modalidad ITSE:
 * - Tipo A: Bajo riesgo, pocos requisitos
 * - Tipo B: Riesgo medio, requisitos moderados
 * - Tipo C: Alto riesgo, muchos requisitos
 */

export type ITSEModalidad = 'tipo_a' | 'tipo_b' | 'tipo_c'

export interface ResultadoModalidadITSE {
  modalidad: ITSEModalidad
  razonamiento: string
  factores: {
    area: { valor: number; clasificacion: string }
    aforo: { valor: number; clasificacion: string }
    actividad: { giro: string; nivelRiesgo: string }
    condiciones: string[]
  }
}

export interface CambioModalidadITSE {
  modalidadAnterior: ITSEModalidad | null
  modalidadNueva: ITSEModalidad
  usuario: string
  fecha: string
  razonCambio: string
  esAutomatico: boolean
}

/**
 * Calcula la modalidad ITSE basada en datos del expediente
 * 
 * CRITERIOS:
 * TIPO A: Bajo riesgo
 *   - Área < 100 m²
 *   - Aforo < 50 personas
 *   - Actividad de bajo riesgo (comercio, oficinas)
 *   - Sin materiales peligrosos
 * 
 * TIPO B: Riesgo medio
 *   - Área 100-500 m²
 *   - Aforo 50-200 personas
 *   - Actividad de riesgo medio (taller, pequeño almacén)
 *   - Puede tener algunos materiales controlados
 * 
 * TIPO C: Alto riesgo
 *   - Área > 500 m²
 *   - Aforo > 200 personas
 *   - Actividad de alto riesgo (restaurante, industria)
 *   - Materiales peligrosos, uso de GLP, sótanos, galerías
 */
export function calcularModalidadITSE(formData: WizardFormData): ResultadoModalidadITSE {
  const paso3 = formData.paso3
  const paso4 = formData.paso4

  const area = parseFloat(paso3.area as string) || 0
  const aforo = parseFloat(paso3.aforo as string) || 0
  const tieneSotano = paso3.tieneSotano === true || paso3.tieneSotano === 'true'
  const estaDentroGaleria = paso3.estaDentroGaleria === true || paso3.estaDentroGaleria === 'true'
  const almacenaMateriales = paso3.almacenaMateriales === true || paso3.almacenaMateriales === 'true'
  const utilizaGLP = paso3.utilizaGLP === true || paso3.utilizaGLP === 'true'
  const giro = paso4.giroActividad || ''
  const relacionadoSalud = paso4.relacionadoSalud || false
  const requiereAutorizacionSectorial = paso4.requiereAutorizacionSectorial || false

  const factores = {
    area: { valor: area, clasificacion: '' },
    aforo: { valor: aforo, clasificacion: '' },
    actividad: { giro, nivelRiesgo: '' },
    condiciones: [] as string[],
  }

  let puntaje = 0
  const condiciones: string[] = []

  // Factor 1: Área
  if (area < 100) {
    factores.area.clasificacion = 'Muy pequeña'
    puntaje += 1
  } else if (area < 500) {
    factores.area.clasificacion = 'Mediana'
    puntaje += 2
  } else {
    factores.area.clasificacion = 'Grande'
    puntaje += 3
    condiciones.push('Área mayor a 500 m²')
  }

  // Factor 2: Aforo
  if (aforo < 50) {
    factores.aforo.clasificacion = 'Bajo'
    puntaje += 1
  } else if (aforo < 200) {
    factores.aforo.clasificacion = 'Medio'
    puntaje += 2
  } else {
    factores.aforo.clasificacion = 'Alto'
    puntaje += 3
    condiciones.push('Aforo mayor a 200 personas')
  }

  // Factor 3: Riesgo por actividad
  const actividadesAltaRiesgo = ['restaurante', 'bar', 'discoteca', 'industria', 'fabrica', 'taller', 'gasolinera']
  const actividadesMedioRiesgo = ['hotel', 'gimnasio', 'piscina', 'almacen', 'deposito']

  if (actividadesAltaRiesgo.some(a => giro.toLowerCase().includes(a))) {
    factores.actividad.nivelRiesgo = 'Alto'
    puntaje += 3
    condiciones.push(`Actividad de alto riesgo: ${giro}`)
  } else if (actividadesMedioRiesgo.some(a => giro.toLowerCase().includes(a))) {
    factores.actividad.nivelRiesgo = 'Medio'
    puntaje += 2
  } else {
    factores.actividad.nivelRiesgo = 'Bajo'
    puntaje += 1
  }

  // Factor 4: Condiciones especiales
  if (utilizaGLP) {
    puntaje += 2
    condiciones.push('Utiliza sistema GLP o balón de gas')
  }

  if (tieneSotano) {
    puntaje += 2
    condiciones.push('Cuenta con sótano')
  }

  if (estaDentroGaleria) {
    puntaje += 1
    condiciones.push('Se encuentra dentro de galería o centro comercial')
  }

  if (almacenaMateriales) {
    puntaje += 2
    condiciones.push('Almacena materiales inflamables o controlados')
  }

  if (relacionadoSalud) {
    puntaje += 3
    condiciones.push('Actividad relacionada con salud - requiere más escrutinio')
  }

  if (requiereAutorizacionSectorial) {
    puntaje += 2
    condiciones.push('Requiere autorización sectorial especial')
  }

  factores.condiciones = condiciones

  // Determinar modalidad basada en puntaje
  let modalidad: ITSEModalidad
  let razonamiento = ''

  if (puntaje <= 5) {
    modalidad = 'tipo_a'
    razonamiento = 'Bajo riesgo: Área pequeña, aforo bajo, actividad de bajo riesgo, sin condiciones especiales.'
  } else if (puntaje <= 10) {
    modalidad = 'tipo_b'
    razonamiento = 'Riesgo medio: Establecimientos de tamaño y aforo moderados con algunos factores de riesgo controlable.'
  } else {
    modalidad = 'tipo_c'
    razonamiento = 'Alto riesgo: Establecimiento grande, aforo considerable, actividades peligrosas o múltiples factores de riesgo.'
  }

  return {
    modalidad,
    razonamiento,
    factores,
  }
}

/**
 * Valida si se puede cambiar manualmente la modalidad
 * 
 * Reglas:
 * - Solo EVALUADOR, SUPERVISOR, ADMIN pueden cambiar
 * - Si cambia, debe registrarse la razón
 * - Se puede bajar a modalidad más baja si se subsanan condiciones
 * - Se puede subir si hay nuevas evidencias de riesgo
 */
export function validarCambioModalidadITSE(
  modalidadActual: ITSEModalida | null,
  modalidadNueva: ITSEModalidad,
  rolUsuario: string,
  razonCambio?: string
): { valido: boolean; error?: string } {
  // Validar rol
  const rolesPermitidos = ['EVALUADOR', 'SUPERVISOR', 'ADMIN', 'administrador', 'evaluador']
  if (!rolesPermitidos.includes(rolUsuario)) {
    return { valido: false, error: `Solo ${rolesPermitidos.join(', ')} pueden modificar la modalidad ITSE` }
  }

  // Validar razón si hay cambio
  if (modalidadActual && modalidadActual !== modalidadNueva) {
    if (!razonCambio || razonCambio.trim().length < 10) {
      return { valido: false, error: 'Debes proporcionar una razón clara para el cambio de modalidad (mín. 10 caracteres)' }
    }
  }

  return { valido: true }
}

/**
 * Registra un cambio de modalidad para auditoría
 */
export function registrarCambioModalidadITSE(
  expedienteId: string,
  cambio: CambioModalidadITSE
): void {
  // En producción, esto iría a la BD
  // Por ahora, guardamos en una estructura local para auditoría
  const cambios = JSON.parse(localStorage.getItem(`modalidad_cambios_${expedienteId}`) || '[]')
  cambios.push({
    ...cambio,
    timestamp: new Date().toISOString(),
  })
  localStorage.setItem(`modalidad_cambios_${expedienteId}`, JSON.stringify(cambios))
}

/**
 * Obtiene el historial de cambios de modalidad
 */
export function obtenerHistorialModalidadITSE(expedienteId: string): CambioModalidadITSE[] {
  return JSON.parse(localStorage.getItem(`modalidad_cambios_${expedienteId}`) || '[]')
}

/**
 * Detecta si datos críticos cambiaron y si se debe recalcular modalidad
 */
export function detectarCambiosCriticosITSE(
  datosAnterior: WizardFormData,
  datosNuevo: WizardFormData
): boolean {
  const campos_criticos = [
    'paso3.area',
    'paso3.aforo',
    'paso3.noPisos',
    'paso3.tieneSotano',
    'paso3.estaDentroGaleria',
    'paso3.almacenaMateriales',
    'paso3.utilizaGLP',
    'paso4.giroActividad',
    'paso4.relacionadoSalud',
    'paso4.requiereAutorizacionSectorial',
  ]

  for (const campo of campos_criticos) {
    const [paso, key] = campo.split('.')
    const valorAnterior = datosAnterior[paso as keyof WizardFormData]?.[key]
    const valorNuevo = datosNuevo[paso as keyof WizardFormData]?.[key]

    if (valorAnterior !== valorNuevo) {
      return true
    }
  }

  return false
}
