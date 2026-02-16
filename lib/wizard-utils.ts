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
      if (!datos.paso3.direccion) errores.push('Ingresa dirección del establecimiento')
      if (!datos.paso3.area) errores.push('Ingresa área del establecimiento')
      if (!datos.paso3.aforo) errores.push('Ingresa aforo')
      if (!datos.paso3.noPisos) errores.push('Ingresa número de pisos')
      break

    case 4:
      if (!datos.paso4.giroActividad) errores.push('Selecciona giro o actividad principal')
      break

    case 5:
      if (datos.paso5.documentos.length === 0) errores.push('Adjunta al menos un documento')
      if (!datos.paso5.declaracionJuradaAceptada) errores.push('Debes aceptar la Declaración Jurada')
      break
  }

  return { valido: errores.length === 0, errores }
}

/**
 * MOTOR DE REQUISITOS - Encapsula toda la lógica de generación dinámica
 * 
 * Genera lista de requisitos en tiempo real basado en:
 * - Nivel de riesgo calculado
 * - Actividad relacionada con salud
 * - Autorización sectorial
 * - Modalidad ITSE requerida
 */
export function motorRequisitos(datosSolicitud: {
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  itseModalidad: 'tipo_a' | 'tipo_b' | 'tipo_c'
  requiereITSE: boolean
  relacionadoSalud?: boolean
  autorizacionSectorial?: boolean
  giroActividad?: string
}): string[] {
  const requisitos: string[] = []

  // ========== REQUISITOS GENERALES (SIEMPRE) ==========
  requisitos.push('Solicitud con carácter de Declaración Jurada')
  requisitos.push('Documento de identidad o RUC')
  requisitos.push('Recibo de pago correspondiente')

  // ========== REQUISITOS POR NIVEL DE RIESGO ==========
  if (datosSolicitud.nivelRiesgo === 'bajo') {
    requisitos.push('Certificado de operatividad de extintores')
    requisitos.push('Certificado de sistema puesta a tierra')
  }

  if (datosSolicitud.nivelRiesgo === 'medio') {
    requisitos.push('Plano de distribución del local (escala 1:100)')
    requisitos.push('Plano de ubicación de equipos de seguridad')
    requisitos.push('Certificado de puesta a tierra del sistema eléctrico')
    requisitos.push('Certificado de operatividad de extintores')
    requisitos.push('Procedimiento de evacuación básico')
  }

  if (datosSolicitud.nivelRiesgo === 'alto') {
    requisitos.push('Plano de arquitectura (escala 1:100)')
    requisitos.push('Plano de distribución de cargas eléctricas')
    requisitos.push('Plano de señalización de seguridad')
    requisitos.push('Plan de seguridad ocupacional')
    requisitos.push('Certificado de sistemas de ventilación (si aplica)')
    requisitos.push('Certificado de puesta a tierra')
    requisitos.push('Inspección de instalaciones internas')
  }

  if (datosSolicitud.nivelRiesgo === 'muy_alto') {
    requisitos.push('Proyecto ejecutivo de arquitectura')
    requisitos.push('Proyecto de instalaciones eléctricas')
    requisitos.push('Proyecto de sistemas de seguridad contra incendios')
    requisitos.push('Plan integral de seguridad ocupacional')
    requisitos.push('Estudio de impacto ambiental (si aplica)')
    requisitos.push('Permisos del sector correspondiente')
    requisitos.push('Certificaciones de especialistas técnicos')
  }

  // ========== REQUISITOS ITSE ==========
  if (datosSolicitud.requiereITSE) {
    if (datosSolicitud.itseModalidad === 'tipo_a') {
      requisitos.push('Inspección técnica de seguridad - Modalidad Tipo A')
      requisitos.push('Certificado de conformidad según NFPA')
      requisitos.push('Acta de inspección ITSE')
    } else if (datosSolicitud.itseModalidad === 'tipo_b') {
      requisitos.push('Inspección técnica de seguridad - Modalidad Tipo B')
      requisitos.push('Certificado de conformidad según NFPA')
      requisitos.push('Informe técnico detallado')
      requisitos.push('Acta de inspección ITSE con observaciones (si aplica)')
    } else if (datosSolicitud.itseModalidad === 'tipo_c') {
      requisitos.push('Inspección técnica de seguridad - Modalidad Tipo C')
      requisitos.push('Certificado de conformidad según NFPA')
      requisitos.push('Informe técnico especializado')
      requisitos.push('Acta de inspección ITSE con verificaciones adicionales')
      requisitos.push('Cronograma de subsanación de observaciones')
    }
  }

  // ========== REQUISITOS ESPECÍFICOS POR ACTIVIDAD ==========
  if (datosSolicitud.relacionadoSalud) {
    requisitos.push('Copia de título profesional vigente')
    requisitos.push('Certificado de registro en Colegio Profesional')
    requisitos.push('Protocolo de bioseguridad (si aplica)')
  }

  if (datosSolicitud.autorizacionSectorial) {
    requisitos.push('Copia de autorización sectorial previa')
    requisitos.push('Vigencia de autorización verificada')
  }

  // ========== REQUISITOS ADICIONALES POR GIRO ==========
  const giroNorm = (datosSolicitud.giroActividad || '').toLowerCase()
  
  if (giroNorm.includes('restaurante') || giroNorm.includes('comida') || giroNorm.includes('alimento')) {
    requisitos.push('Certificado de Manipulación de Alimentos (si es persona natural)')
    requisitos.push('Licencia sanitaria vigente')
  }

  if (giroNorm.includes('farmacia') || giroNorm.includes('botica')) {
    requisitos.push('Licencia de funcionamiento anterior (si la hubiera)')
    requisitos.push('Autorización de DIGEMID')
  }

  if (giroNorm.includes('gasolinera') || giroNorm.includes('combustible')) {
    requisitos.push('Certificado de almacenamiento de combustibles')
    requisitos.push('Autorizaci��n de OSINERGMIN')
  }

  // Retornar array sin duplicados (en caso de solapamientos)
  return [...new Set(requisitos)]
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
 * Calcula el nivel de riesgo del establecimiento usando matriz de puntaje
 * 
 * Matriz de puntaje (8 criterios):
 * 1. Área: 0-100=1, 101-300=2, 301-800=3, >800=4
 * 2. Aforo: 1-20=1, 21-100=2, 101-300=3, >300=4
 * 3. Pisos: 1=1, 2-3=2, 4+=3
 * 4. Sótano: No=0, Sí=2
 * 5. Galería: No=0, Sí=1
 * 6. Inflamables: No=0, Sí=3
 * 7. GLP: No=0, Sí=3
 * 8. Giro/Actividad: Clínica=4, Taller=3, Restaurante=2, Gimnasio=2, Comercio=1
 * 
 * Regla prioritaria:
 * Si categoria = "industrial_pesada" O inflamables masivos → Muy Alto automático
 * 
 * Total:
 * 0-6 = Bajo
 * 7-10 = Medio
 * 11-15 = Alto
 * 16+ = Muy Alto
 */
export function calcularNivelRiesgo(
  area: number | '',
  aforo: number | '',
  noPisos: number | '',
  utilizaGLP: boolean | '',
  almacenaMateriales: boolean | '',
  tieneSotano: boolean | '',
  estaDentroGaleria: boolean | '',
  categoriaActividad: string = ''
): {
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  itseModalidad: 'tipo_a' | 'tipo_b' | 'tipo_c'
  requiereITSE: boolean
  puntaje: number
  desglose: {
    areaPuntaje: number
    aforoPuntaje: number
    pisosPuntaje: number
    sotanoPuntaje: number
    galeriaPuntaje: number
    inflamablesPuntaje: number
    glpPuntaje: number
    giroPuntaje: number
  }
} {
  // Convertir valores vacíos a 0
  const areaCal = area && typeof area === 'number' ? area : 0
  const aforoCal = aforo && typeof aforo === 'number' ? aforo : 0
  const pisosCal = noPisos && typeof noPisos === 'number' ? noPisos : 1
  const tieneInflamables = almacenaMateriales === true

  // REGLA PRIORITARIA: Industrial pesada O inflamables masivos → Muy Alto
  const esIndustrialPesada = categoriaActividad.toLowerCase().includes('industrial') && categoriaActividad.toLowerCase().includes('pesada')
  const inflamablesMasivos = tieneInflamables && areaCal > 200

  // Calcular puntaje por Giro/Actividad (1-4)
  let giroPuntaje = 1
  const giroNormalizado = categoriaActividad.toLowerCase()
  if (giroNormalizado.includes('clínica') || giroNormalizado.includes('clinica') || giroNormalizado.includes('médico') || giroNormalizado.includes('medico')) {
    giroPuntaje = 4
  } else if (giroNormalizado.includes('taller') || giroNormalizado.includes('industrial')) {
    giroPuntaje = 3
  } else if (giroNormalizado.includes('restaurante') || giroNormalizado.includes('cafetería') || giroNormalizado.includes('cafeteria') || giroNormalizado.includes('comida') || giroNormalizado.includes('hotel') || giroNormalizado.includes('hospedaje')) {
    giroPuntaje = 2
  } else if (giroNormalizado.includes('gimnasio') || giroNormalizado.includes('fitness')) {
    giroPuntaje = 2
  } else {
    giroPuntaje = 1 // Comercio general y otros
  }

  // Calcular puntaje por Área (1-4)
  let areaPuntaje = 1
  if (areaCal > 800) areaPuntaje = 4
  else if (areaCal > 300) areaPuntaje = 3
  else if (areaCal > 100) areaPuntaje = 2
  else areaPuntaje = 1

  // Calcular puntaje por Aforo (1-4)
  let aforoPuntaje = 1
  if (aforoCal > 300) aforoPuntaje = 4
  else if (aforoCal > 100) aforoPuntaje = 3
  else if (aforoCal > 20) aforoPuntaje = 2
  else aforoPuntaje = 1

  // Calcular puntaje por Pisos (1-3)
  let pisosPuntaje = 1
  if (pisosCal >= 4) pisosPuntaje = 3
  else if (pisosCal >= 2) pisosPuntaje = 2
  else pisosPuntaje = 1

  // Calcular puntaje por Sótano (0 o 2)
  const sotanoPuntaje = tieneSotano === true ? 2 : 0

  // Calcular puntaje por Galería (0 o 1)
  const galeriaPuntaje = estaDentroGaleria === true ? 1 : 0

  // Calcular puntaje por Inflamables (0 o 3)
  const inflamablesPuntaje = tieneInflamables ? 3 : 0

  // Calcular puntaje por GLP (0 o 3)
  const glpPuntaje = utilizaGLP === true ? 3 : 0

  // Puntaje total = suma real de todos los puntajes (incluyendo giro)
  const puntajeTotal = giroPuntaje + areaPuntaje + aforoPuntaje + pisosPuntaje + sotanoPuntaje + galeriaPuntaje + inflamablesPuntaje + glpPuntaje

  // REGLA PRIORITARIA: Si industrial pesada o inflamables masivos, fuerza Muy Alto
  // pero respetando el cálculo real de puntaje
  let nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  let itseModalidad: 'tipo_a' | 'tipo_b' | 'tipo_c'
  let requiereITSE: boolean

  if (esIndustrialPesada || inflamablesMasivos) {
    // Aplicar regla prioritaria: fuerza a Muy Alto
    nivelRiesgo = 'muy_alto'
    itseModalidad = 'tipo_c'
    requiereITSE = true
  } else if (puntajeTotal >= 16) {
    nivelRiesgo = 'muy_alto'
    itseModalidad = 'tipo_c'
    requiereITSE = true
  } else if (puntajeTotal >= 11) {
    nivelRiesgo = 'alto'
    itseModalidad = 'tipo_b'
    requiereITSE = true
  } else if (puntajeTotal >= 7) {
    nivelRiesgo = 'medio'
    itseModalidad = 'tipo_a'
    requiereITSE = true
  } else {
    nivelRiesgo = 'bajo'
    itseModalidad = 'tipo_a'
    requiereITSE = false
  }

  return {
    nivelRiesgo,
    itseModalidad,
    requiereITSE,
    puntaje: puntajeTotal,
    desglose: {
      giroPuntaje,
      areaPuntaje,
      aforoPuntaje,
      pisosPuntaje,
      sotanoPuntaje,
      galeriaPuntaje,
      inflamablesPuntaje,
      glpPuntaje,
    },
  }
}

/**
 * Genera requisitos dinámicos autom��ticamente basado en el nivel de riesgo
 * Retorna requisitos específicos según la clasificación de riesgo
 */
export function generarRequisitosDinamicos(
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto',
  itseModalidad: 'tipo_a' | 'tipo_b' | 'tipo_c',
  requiereITSE: boolean
): {
  generales: string[]
  especiales: string[]
  itse: string[]
  proceduraTupaId: string
} {
  const requisitosGenerales: string[] = [
    'Cédula de identidad vigente del titular',
    'RUC o DNI según corresponda',
    'Comprobante de domicilio actual',
    'Declaración jurada de no antecedentes penales',
  ]

  const requisitosEspeciales: string[] = []
  const requisitosITSE: string[] = []
  let proceduraTupaId = 'LF-001' // Por defecto Licencia de Funcionamiento

  // Agregar requisitos según nivel de riesgo
  if (nivelRiesgo === 'bajo') {
    requisitosEspeciales.push(
      'Certificado de operatividad de extintores',
      'Certificado de puesta a tierra del sistema eléctrico'
    )
  } else if (nivelRiesgo === 'medio') {
    requisitosEspeciales.push(
      'Plano de distribución del local (escala 1:100)',
      'Plano de ubicación de equipos de seguridad',
      'Certificado de puesta a tierra del sistema eléctrico',
      'Certificado de operatividad de extintores',
      'Procedimiento de evacuación básico'
    )
  } else if (nivelRiesgo === 'alto') {
    requisitosEspeciales.push(
      'Plano de arquitectura (escala 1:100)',
      'Plano de distribución de cargas eléctricas',
      'Plano de señalización de seguridad',
      'Plan de seguridad ocupacional',
      'Certificado de sistemas de ventilación (si aplica)',
      'Certificado de puesta a tierra',
      'Inspección de instalaciones internas'
    )
    proceduraTupaId = 'ITSE-002-B'
  } else if (nivelRiesgo === 'muy_alto') {
    requisitosEspeciales.push(
      'Proyecto ejecutivo de arquitectura',
      'Proyecto de instalaciones eléctricas',
      'Proyecto de sistemas de seguridad contra incendios',
      'Plan integral de seguridad ocupacional',
      'Estudio de impacto ambiental (si aplica)',
      'Permisos del sector correspondiente',
      'Certificaciones de especialistas técnicos'
    )
    proceduraTupaId = 'ITSE-002-C'
  }

  // Agregar requisitos ITSE si es obligatorio
  if (requiereITSE) {
    if (itseModalidad === 'tipo_a') {
      requisitosITSE.push(
        'Inspección técnica de seguridad - Modalidad Tipo A',
        'Certificado de conformidad según NFPA',
        'Acta de inspección ITSE'
      )
    } else if (itseModalidad === 'tipo_b') {
      requisitosITSE.push(
        'Inspección técnica de seguridad - Modalidad Tipo B',
        'Certificado de conformidad según NFPA',
        'Informe técnico detallado',
        'Acta de inspección ITSE con observaciones (si aplica)'
      )
    } else if (itseModalidad === 'tipo_c') {
      requisitosITSE.push(
        'Inspección técnica de seguridad - Modalidad Tipo C',
        'Certificado de conformidad según NFPA',
        'Informe técnico especializado',
        'Acta de inspección ITSE con verificaciones adicionales',
        'Cronograma de subsanación de observaciones'
      )
    }
  }

  return {
    generales: requisitosGenerales,
    especiales: requisitosEspeciales,
    itse: requisitosITSE,
    proceduraTupaId,
  }
}
