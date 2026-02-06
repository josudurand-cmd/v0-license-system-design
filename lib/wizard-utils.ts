import { RequisitosDinamicos, WizardFormData, REQUIREMENTS_BY_RISK } from './types'

/**
 * Calcula los requisitos dinámicos según los datos del paso 3 y 4
 */
export function calcularRequisitos(
  paso3: WizardFormData['paso3'],
  paso4: WizardFormData['paso4'],
  tipoPersona: string
): RequisitosDinamicos {
  const requisitos: RequisitosDinamicos = {
    generales: [],
    especiales: [],
    itse: [],
    proceduraTupaId: 'LF-001',
    nivelRiesgoITSE: 'bajo',
  }

  // Requisitos generales (siempre)
  requisitos.generales = [
    'Solicitud con carácter de Declaración Jurada',
    'RUC, DNI o carnet de extranjería',
    'Recibo de pago correspondiente',
  ]

  // Persona jurídica requiere vigencia de poder
  if (tipoPersona === 'juridica') {
    requisitos.generales.push('Vigencia de Poder de representante legal')
  }

  // Requisitos especiales según actividad
  if (paso4.relacionadoSalud) {
    requisitos.especiales.push('Copia simple título profesional vigente')
  }

  if (paso4.requiereAutorizacionSectorial) {
    requisitos.especiales.push('Copia de autorización sectorial')
  }

  // Determinar nivel de riesgo ITSE según área y giro
  const area = typeof paso3.area === 'number' ? paso3.area : 0
  const riesgo = determinarNivelRiesgo(paso4.giroActividad, area)
  requisitos.nivelRiesgoITSE = riesgo

  // Requisitos ITSE según nivel de riesgo
  if (riesgo === 'bajo' || riesgo === 'medio') {
    requisitos.itse = [
      'Certificado de sistema puesto tierra y habilidad profesional',
      'Certificado de operatividad de extintores',
    ]
  } else if (riesgo === 'alto' || riesgo === 'muy_alto') {
    requisitos.itse = [
      'Plan de seguridad del establecimiento',
      'Plano de ubicación',
      'Plano de distribución',
      'Plano de instalaciones eléctricas',
      'Plano de señalización y evacuación',
      'Certificado de sistema puesto tierra y habilidad profesional',
      'Certificado de operatividad de extintores',
    ]
  }

  return requisitos
}

/**
 * Determina el nivel de riesgo según giro y área
 */
function determinarNivelRiesgo(
  giro: string,
  area: number
): 'bajo' | 'medio' | 'alto' | 'muy_alto' {
  const giroLower = giro.toLowerCase()

  // Actividades de muy alto riesgo
  if (
    giroLower.includes('clínica') ||
    giroLower.includes('hospital') ||
    giroLower.includes('salud') ||
    giroLower.includes('médico')
  ) {
    return 'muy_alto'
  }

  // Actividades de alto riesgo
  if (
    giroLower.includes('taller') ||
    giroLower.includes('hotel') ||
    giroLower.includes('hospedaje') ||
    giroLower.includes('almacén')
  ) {
    return 'alto'
  }

  // Actividades de riesgo medio
  if (
    giroLower.includes('restaurante') ||
    giroLower.includes('cafetería') ||
    giroLower.includes('gimnasio') ||
    giroLower.includes('discoteca')
  ) {
    return 'medio'
  }

  // Por defecto: bajo
  return 'bajo'
}

/**
 * Valida los datos de cada paso
 */
export function validarPaso(pasoNum: number, datos: WizardFormData): { valido: boolean; errores: string[] } {
  const errores: string[] = []

  switch (pasoNum) {
    case 1:
      if (!datos.paso1.tipoProcedimiento) errores.push('Selecciona tipo de procedimiento')
      if (!datos.paso1.tipoPersona) errores.push('Selecciona tipo de persona')
      if (!datos.paso1.quienPresenta) errores.push('Indica quién presenta')
      break

    case 2:
      if (!datos.paso2.titular.tipoDoc) errores.push('Selecciona tipo de documento del titular')
      if (!datos.paso2.titular.numero) errores.push('Ingresa número de documento')
      if (!datos.paso2.titular.nombres) errores.push('Ingresa nombres del titular')
      if (!datos.paso2.titular.correo && !datos.paso2.titular.telefono) {
        errores.push('Ingresa al menos correo o teléfono')
      }
      if (datos.paso2.solicitante.esDistinto) {
        if (!datos.paso2.solicitante.tipoDoc) errores.push('Selecciona tipo de documento del solicitante')
        if (!datos.paso2.solicitante.numero) errores.push('Ingresa número de documento del solicitante')
        if (!datos.paso2.solicitante.nombres) errores.push('Ingresa nombres del solicitante')
      }
      break

    case 3:
      if (!datos.paso3.direccion) errores.push('Ingresa dirección')
      if (!datos.paso3.area || datos.paso3.area <= 0) errores.push('Ingresa área mayor a 0')
      break

    case 4:
      if (!datos.paso4.giroActividad) errores.push('Selecciona giro/actividad')
      break

    case 5:
      if (!datos.paso5.declaracionJuradaAceptada) {
        errores.push('Debes aceptar la declaración jurada')
      }
      // Validar que no falten documentos obligatorios
      break
  }

  return {
    valido: errores.length === 0,
    errores,
  }
}

/**
 * Genera un número de expediente único
 */
export function generarNumeroExpediente(): string {
  const fecha = new Date()
  const año = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const aleatorio = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `EXP-${año}-${mes}-${aleatorio}`
}

/**
 * Genera hash simple para archivos
 */
export async function generarHashArchivo(archivo: File): Promise<string> {
  const buffer = await archivo.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Valida archivo (tamaño, tipo)
 */
export function validarArchivo(archivo: File, maxSizeMB: number = 10): { valido: boolean; error?: string } {
  const maxBytes = maxSizeMB * 1024 * 1024
  const tiposPermitidos = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

  if (archivo.size > maxBytes) {
    return { valido: false, error: `Archivo muy grande (máx. ${maxSizeMB}MB)` }
  }

  if (!tiposPermitidos.includes(archivo.type)) {
    return { valido: false, error: 'Tipo de archivo no permitido (PDF, JPG, PNG, DOC, DOCX)' }
  }

  return { valido: true }
}
