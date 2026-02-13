/**
 * Valida número de documento según tipo
 */
export function validarDocumento(tipo: string, numero: string): { valido: boolean; error?: string } {
  const soloNumeros = numero.replace(/\D/g, '')

  if (!soloNumeros) {
    return { valido: false, error: 'El número de documento es obligatorio' }
  }

  switch (tipo) {
    case 'DNI':
      if (soloNumeros.length !== 8) {
        return { valido: false, error: 'DNI debe tener exactamente 8 dígitos' }
      }
      break
    case 'CE':
      if (soloNumeros.length < 9 || soloNumeros.length > 12) {
        return { valido: false, error: 'Carnet de Extranjería debe tener 9-12 caracteres' }
      }
      break
    case 'RUC':
      if (soloNumeros.length !== 11) {
        return { valido: false, error: 'RUC debe tener exactamente 11 dígitos' }
      }
      break
  }

  return { valido: true }
}

/**
 * Determina el tipo de persona (Natural o Jurídica) basado en el tipo de documento
 * RUC = Persona Jurídica
 * DNI o CE = Persona Natural
 */
export function determinaTipoPersona(tipoDoc: string): 'natural' | 'juridica' | '' {
  if (tipoDoc === 'RUC') {
    return 'juridica'
  }
  if (tipoDoc === 'DNI' || tipoDoc === 'CE') {
    return 'natural'
  }
  return ''
}

/**
 * Valida razón social (para RUC)
 * Debe tener al menos 3 caracteres y puede contener números y caracteres especiales típicos de razones sociales
 */
export function validarRazonSocial(razonSocial: string): { valido: boolean; error?: string } {
  if (!razonSocial || razonSocial.trim().length === 0) {
    return { valido: false, error: 'Razón social es obligatoria' }
  }

  if (razonSocial.trim().length < 3) {
    return { valido: false, error: 'Razón social debe tener al menos 3 caracteres' }
  }

  // Validar que no sea un nombre personal simple (solo letras, máximo 2 palabras)
  const palabras = razonSocial.trim().split(/\s+/)
  const soloLetras = /^[a-záéíóúñ\s]+$/i.test(razonSocial)

  if (soloLetras && palabras.length <= 2) {
    return { valido: false, error: 'Para RUC, ingresa una razón social válida (Ej.: ABC S.A.C., XYZ LTDA., etc.)' }
  }

  return { valido: true }
}

/**
 * Valida nombres completos (para DNI/CE)
 * Debe contener al menos dos palabras (nombre y apellido)
 */
export function validarNombresCompletos(nombres: string): { valido: boolean; error?: string } {
  if (!nombres || nombres.trim().length === 0) {
    return { valido: false, error: 'Nombres completos son obligatorios' }
  }

  const palabras = nombres.trim().split(/\s+/)
  if (palabras.length < 2) {
    return { valido: false, error: 'Ingresa nombre y apellido' }
  }

  return { valido: true }
}
export function validarCelular(celular: string, obligatorio = false): { valido: boolean; error?: string } {
  if (!celular) {
    return obligatorio 
      ? { valido: false, error: 'Celular es obligatorio (9 dígitos)' }
      : { valido: true }
  }

  const soloNumeros = celular.replace(/\D/g, '')

  if (soloNumeros.length !== 9) {
    return { valido: false, error: 'Celular debe tener exactamente 9 dígitos' }
  }

  return { valido: true }
}

/**
 * Valida domicilio
 * Mínimo 5 caracteres, máximo 200 caracteres
 */
export function validarDomicilio(domicilio: string): { valido: boolean; error?: string } {
  if (!domicilio || domicilio.trim().length === 0) {
    return { valido: false, error: 'Domicilio es obligatorio' }
  }

  const trimmed = domicilio.trim()
  if (trimmed.length < 5) {
    return { valido: false, error: 'Domicilio debe tener al menos 5 caracteres' }
  }

  if (trimmed.length > 200) {
    return { valido: false, error: 'Domicilio no puede exceder 200 caracteres' }
  }

  return { valido: true }
}

/**
 * Valida Número de Partida Electrónica
 * Alfanumérico, máximo 20 caracteres
 */
export function validarNumeroPartida(numeroPartida: string): { valido: boolean; error?: string } {
  if (!numeroPartida || numeroPartida.trim().length === 0) {
    return { valido: false, error: 'Número de Partida Electrónica es obligatorio' }
  }

  const trimmed = numeroPartida.trim()
  if (trimmed.length > 20) {
    return { valido: false, error: 'Número de Partida no puede exceder 20 caracteres' }
  }

  // Validar que sea alfanumérico (letras y números)
  if (!/^[a-zA-Z0-9]+$/.test(trimmed)) {
    return { valido: false, error: 'Número de Partida solo puede contener letras y números' }
  }

  return { valido: true }
}

/**
 * Valida Asiento
 * Alfanumérico, máximo 20 caracteres
 */
export function validarAsiento(asiento: string): { valido: boolean; error?: string } {
  if (!asiento || asiento.trim().length === 0) {
    return { valido: false, error: 'Asiento es obligatorio' }
  }

  const trimmed = asiento.trim()
  if (trimmed.length > 20) {
    return { valido: false, error: 'Asiento no puede exceder 20 caracteres' }
  }

  // Validar que sea alfanumérico (letras y números)
  if (!/^[a-zA-Z0-9]+$/.test(trimmed)) {
    return { valido: false, error: 'Asiento solo puede contener letras y números' }
  }

  return { valido: true }
}

/**
 * Valida celular: solo números, exactamente 9 dígitos
 * Puede ser opcional o requerido según contexto
 */
export function validarCorreo(correo: string, obligatorio = false): { valido: boolean; error?: string } {
  if (!correo) {
    return obligatorio
      ? { valido: false, error: 'Correo electrónico es obligatorio' }
      : { valido: true }
  }

  const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!regexCorreo.test(correo)) {
    return { valido: false, error: 'Formato de correo inválido' }
  }

  return { valido: true }
}

/**
 * Valida que al menos uno de los contactos esté presente
 */
export function validarAlMenosUnContacto(correo: string, celular: string): { valido: boolean; error?: string } {
  if (!correo && !celular) {
    return { valido: false, error: 'Debes ingresar al menos correo o celular' }
  }
  return { valido: true }
}

// Import WizardFormData and RequisitosDinamicos
import { WizardFormData, RequisitosDinamicos } from './path-to-your-types';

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
      if (!datos.paso1.quienPresenta) errores.push('Indica quién presenta')
      break

    case 2:
      // Validar datos del titular (siempre obligatorios)
      if (!datos.paso2.titular.tipoDoc) errores.push('Selecciona tipo de documento del titular')
      if (!datos.paso2.titular.numero) errores.push('Ingresa número de documento del titular')
      if (!datos.paso2.titular.nombres) {
        const tipoPersona = datos.paso2.titular.tipoDoc === 'RUC' ? 'razón social' : 'nombres'
        errores.push(`Ingresa ${tipoPersona} del titular`)
      }
      if (!datos.paso2.titular.domicilio) errores.push('Ingresa domicilio del titular')
      if (!datos.paso2.titular.correo && !datos.paso2.titular.telefono) {
        errores.push('Ingresa al menos correo o teléfono del titular')
      }

      // Validar datos del solicitante si quienPresenta !== 'titular'
      if (datos.paso1.quienPresenta !== 'titular') {
        if (!datos.paso2.solicitante.tipoDoc) errores.push('Selecciona tipo de documento del representante/apoderado')
        if (!datos.paso2.solicitante.numero) errores.push('Ingresa número de documento del representante/apoderado')
        if (!datos.paso2.solicitante.nombres) errores.push('Ingresa nombres completos del representante/apoderado')
        if (!datos.paso2.solicitante.celular) errores.push('Ingresa celular del representante/apoderado (9 dígitos)')
        if (!datos.paso2.solicitante.correo) errores.push('Ingresa correo electrónico del representante/apoderado')
        
        // Si es representante legal y el titular es RUC, validar partida y asiento
        if (datos.paso1.quienPresenta === 'representante' && datos.paso2.titular.tipoDoc === 'RUC') {
          if (!datos.paso2.solicitante.numeroPartida) errores.push('Ingresa Número de Partida Electrónica')
          if (!datos.paso2.solicitante.asiento) errores.push('Ingresa Asiento')
        }
      }
      break

    case 3:
      if (!datos.paso3.direccion) errores.push('Ingresa dirección')
      if (!datos.paso3.area || datos.paso3.area <= 0) errores.push('Ingresa área mayor a 0')
      if (datos.paso3.tieneSotano === '') errores.push('Indica si cuenta con sótano')
      if (datos.paso3.estaDentroGaleria === '') errores.push('Indica si se encuentra dentro de galería o centro comercial')
      if (datos.paso3.almacenaMateriales === '') errores.push('Indica si almacena materiales inflamables')
      if (datos.paso3.utilizaGLP === '') errores.push('Indica si utiliza balón de gas o sistema GLP')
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

/**
 * Calcula el nivel de riesgo del establecimiento automáticamente
 * Retorna: { nivelRiesgo, itseModalidad, tipoProcedimiento }
 * 
 * Criterios de evaluación (en orden de prioridad):
 * - MUY ALTO: Salud, educación, industrial + área > 500 o aforo > 500
 * - ALTO: GLP + área > 300, o inflamables + área > 200, o combinaciones críticas
 * - MEDIO: Área 100-500, aforo 200-500, o múltiples pisos + GLP/inflamables
 * - BAJO: Resto de casos (área < 100, aforo < 200)
 */
export function calcularNivelRiesgo(
  area: number | '',
  aforo: number | '',
  noPisos: number | '',
  giroActividad: string,
  utilizaGLP: boolean | '',
  almacenaMateriales: boolean | '',
  relacionadoSalud: boolean,
  estaDentroGaleria: boolean | ''
): {
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  itseModalidad: 'tipo_a' | 'tipo_b' | 'tipo_c'
  requiereITSE: boolean
} {
  // Convertir valores vacíos a 0
  const areaCal = area && typeof area === 'number' ? area : 0
  const afos = aforo && typeof aforo === 'number' ? aforo : 0
  const pisos = noPisos && typeof noPisos === 'number' ? noPisos : 1

  // Normalizar valores booleanos
  const tieneGLP = utilizaGLP === true
  const tieneInflamables = almacenaMateriales === true
  const estaSalud = relacionadoSalud === true
  const enGaleria = estaDentroGaleria === true

  // Detectar tipo de actividad (simplificado - en producción esto vendría de un catálogo CIIU)
  const esEducacion = giroActividad.toLowerCase().includes('educación') || giroActividad.toLowerCase().includes('educacion')
  const esIndustrial = giroActividad.toLowerCase().includes('industrial') || giroActividad.toLowerCase().includes('manufactur')
  const esHospitality = giroActividad.toLowerCase().includes('comida') || giroActividad.toLowerCase().includes('restaurante') || giroActividad.toLowerCase().includes('hotel')

  // NIVEL MUY ALTO - Actividades críticas con factores de riesgo
  if (estaSalud || esEducacion || esIndustrial) {
    if (areaCal > 500 || afos > 500) {
      return { nivelRiesgo: 'muy_alto', itseModalidad: 'tipo_c', requiereITSE: true }
    }
    if ((tieneGLP || tieneInflamables) && (areaCal > 300 || afos > 300)) {
      return { nivelRiesgo: 'muy_alto', itseModalidad: 'tipo_c', requiereITSE: true }
    }
  }

  // NIVEL ALTO
  // - GLP + área significativa
  if (tieneGLP && areaCal > 300) {
    return { nivelRiesgo: 'alto', itseModalidad: 'tipo_b', requiereITSE: true }
  }
  // - Inflamables + área > 200
  if (tieneInflamables && areaCal > 200) {
    return { nivelRiesgo: 'alto', itseModalidad: 'tipo_b', requiereITSE: true }
  }
  // - Hospitality + aforo alto
  if (esHospitality && afos > 400) {
    return { nivelRiesgo: 'alto', itseModalidad: 'tipo_b', requiereITSE: true }
  }
  // - Múltiples pisos + riesgos
  if (pisos > 3 && (tieneGLP || tieneInflamables || estaSalud)) {
    return { nivelRiesgo: 'alto', itseModalidad: 'tipo_b', requiereITSE: true }
  }
  // - En galería + actividades riesgosas
  if (enGaleria && (tieneGLP || tieneInflamables || areaCal > 200)) {
    return { nivelRiesgo: 'alto', itseModalidad: 'tipo_b', requiereITSE: true }
  }

  // NIVEL MEDIO
  // - Área media (100-500)
  if (areaCal >= 100 && areaCal <= 500) {
    if (tieneGLP || tieneInflamables || estaSalud || esEducacion) {
      return { nivelRiesgo: 'medio', itseModalidad: 'tipo_a', requiereITSE: true }
    }
  }
  // - Aforo 200-500
  if (afos >= 200 && afos <= 500) {
    return { nivelRiesgo: 'medio', itseModalidad: 'tipo_a', requiereITSE: true }
  }
  // - Múltiples pisos
  if (pisos >= 2 && pisos <= 3) {
    if (tieneGLP || tieneInflamables) {
      return { nivelRiesgo: 'medio', itseModalidad: 'tipo_a', requiereITSE: true }
    }
  }

  // NIVEL BAJO - Casos simples
  return { nivelRiesgo: 'bajo', itseModalidad: 'tipo_a', requiereITSE: false }
}
