/**
 * MOTOR DE REQUISITOS - Engine centralizado
 * Genera requisitos dinámicamente basado en modalidad, riesgo y ITSE
 */

export interface Requisito {
  id: string
  nombre: string
  descripcion?: string
  obligatorio: boolean
  origen: 'general' | 'riesgo' | 'representacion' | 'actividad' | 'itse' | 'salud' | 'sectorial' | 'modalidad'
  nivelRiesgoRequerido?: 'bajo' | 'medio' | 'alto' | 'muy_alto'
}

// Tipos para las 8 modalidades
export type ModalidadTramite = 
  | 'nueva_licencia'
  | 'cambio_denominacion'
  | 'cese_actividades'
  | 'licencia_temporal'
  | 'cesionario'
  | 'transferencia'
  | 'anuncio_publicitario'
  | 'mercado_galeria_comercial'

export type TipoITSE = 'previa' | 'posterior' | 'renovacion' | 'ninguno'

export interface ExpedienteInput {
  tipoTramite: 'licencia_funcionamiento' | 'itse'
  tipoPersona: 'natural' | 'juridica'
  presentaComo: 'titular' | 'representante' | 'apoderado'
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  modalidad?: ModalidadTramite
  tipoITSE?: TipoITSE
  requiereITSE?: boolean
  flagsActividad: {
    relacionadoSalud?: boolean
    requiereAutorizacionSectorial?: boolean
    esRestaurante?: boolean
    esFarmacia?: boolean
    esGasolinera?: boolean
    esAlmacen?: boolean
  }
  flagsEstablecimiento: {
    tieneSotano?: boolean
    tienePlantaBaja?: boolean
    tieneGaleria?: boolean
  }
}

// Requisitos por modalidad
const REQUISITOS_MODALIDAD: Record<ModalidadTramite, Requisito[]> = {
  nueva_licencia: [
    { id: 'SOLICITUD_DJ', nombre: 'Solicitud con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'CROQUIS_UBICACION', nombre: 'Croquis de ubicación del establecimiento', obligatorio: true, origen: 'modalidad' },
  ],
  cambio_denominacion: [
    { id: 'SOLICITUD_DJ', nombre: 'Solicitud con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'LICENCIA_ANTERIOR', nombre: 'Copia de licencia anterior vigente', obligatorio: true, origen: 'modalidad' },
    { id: 'NUEVOS_DATOS', nombre: 'Datos del nuevo nombre/denominación', obligatorio: true, origen: 'modalidad' },
  ],
  cese_actividades: [
    { id: 'SOLICITUD_DJ', nombre: 'Solicitud de cese con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'LICENCIA_ANTERIOR', nombre: 'Copia de licencia vigente', obligatorio: true, origen: 'modalidad' },
  ],
  licencia_temporal: [
    { id: 'SOLICITUD_DJ', nombre: 'Solicitud con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'JUSTIFICACION_TEMPORAL', nombre: 'Justificación del carácter temporal (máximo 6 meses)', obligatorio: true, origen: 'modalidad' },
  ],
  cesionario: [
    { id: 'SOLICITUD_DJ_CESIONARIO', nombre: 'Solicitud del cesionario con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'LICENCIA_ORIGINAL', nombre: 'Copia de licencia original a transferir', obligatorio: true, origen: 'modalidad' },
    { id: 'ACUERDO_CESION', nombre: 'Acuerdo o documento de cesión firmado', obligatorio: true, origen: 'modalidad' },
  ],
  transferencia: [
    { id: 'SOLICITUD_DJ', nombre: 'Solicitud de transferencia con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'LICENCIA_ANTERIOR', nombre: 'Copia de licencia vigente a transferir', obligatorio: true, origen: 'modalidad' },
    { id: 'ACUERDO_TRANSFERENCIA', nombre: 'Acuerdo de transferencia', obligatorio: true, origen: 'modalidad' },
  ],
  anuncio_publicitario: [
    { id: 'SOLICITUD_DJ', nombre: 'Solicitud con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'LICENCIA_FUNCIONAMIENTO', nombre: 'Copia de licencia de funcionamiento vigente', obligatorio: true, origen: 'modalidad' },
    { id: 'PLANO_UBICACION_ANUNCIO', nombre: 'Plano de ubicación del anuncio publicitario', obligatorio: true, origen: 'modalidad' },
  ],
  mercado_galeria_comercial: [
    { id: 'SOLICITUD_DJ', nombre: 'Solicitud con Declaración Jurada', obligatorio: true, origen: 'modalidad' },
    { id: 'CROQUIS_UBICACION', nombre: 'Croquis de ubicación en el mercado/galería', obligatorio: true, origen: 'modalidad' },
    { id: 'AUTORIZACION_ADMINISTRADOR', nombre: 'Autorización del administrador del mercado/galería', obligatorio: true, origen: 'modalidad' },
  ],
}

// Requisitos por tipo ITSE
const REQUISITOS_ITSE: Record<TipoITSE, Requisito[]> = {
  ninguno: [],
  previa: [
    { id: 'RECIBO_PAGO_ITSE', nombre: 'Recibo de pago ITSE', obligatorio: true, origen: 'itse' },
    { id: 'PLANO_DISTRIBUCION', nombre: 'Plano de distribución de tableros eléctricos', obligatorio: true, origen: 'itse' },
    { id: 'PLANO_UBICACION_ITSE', nombre: 'Plano de ubicación', obligatorio: true, origen: 'itse' },
    { id: 'PLANO_SEÑALIZACION', nombre: 'Plano de señalización y evacuación', obligatorio: true, origen: 'itse' },
    { id: 'PLAN_SEGURIDAD', nombre: 'Plan de seguridad del establecimiento', obligatorio: true, origen: 'itse' },
    { id: 'PROTOCOLO_PUESTA_TIERRA', nombre: 'Protocolo de medición de puesta a tierra', obligatorio: true, origen: 'itse' },
    { id: 'CERTIFICADO_EXTINTORES', nombre: 'Constancia de operatividad de extintores', obligatorio: true, origen: 'itse' },
  ],
  posterior: [
    { id: 'RECIBO_PAGO_ITSE', nombre: 'Recibo de pago ITSE', obligatorio: true, origen: 'itse' },
    { id: 'PLANO_ARQUITECTURA', nombre: 'Plano de arquitectura y cálculo de aforo', obligatorio: true, origen: 'itse' },
    { id: 'PLAN_SEGURIDAD_POST', nombre: 'Plan de seguridad del establecimiento', obligatorio: true, origen: 'itse' },
  ],
  renovacion: [
    { id: 'RECIBO_PAGO_RENOVACION', nombre: 'Recibo de pago renovación ITSE', obligatorio: true, origen: 'itse' },
    { id: 'DECLARACION_MANTENIMIENTO', nombre: 'Declaración Jurada de mantenimiento de condiciones', obligatorio: true, origen: 'itse' },
  ],
}

export function generarRequisitos(expediente: ExpedienteInput): Requisito[] {
  const requisitos: Requisito[] = []

  // ========== REQUISITOS GENERALES (SIEMPRE) ==========
  requisitos.push({
    id: 'DOCUMENTO_IDENTIDAD',
    nombre: expediente.tipoPersona === 'juridica' ? 'RUC' : 'Documento de identidad',
    obligatorio: true,
    origen: 'general',
  })

  requisitos.push({
    id: 'RECIBO_PAGO',
    nombre: 'Recibo de pago de derechos correspondiente',
    obligatorio: true,
    origen: 'general',
  })

  // ========== REQUISITOS POR MODALIDAD ==========
  if (expediente.modalidad && REQUISITOS_MODALIDAD[expediente.modalidad]) {
    requisitos.push(...REQUISITOS_MODALIDAD[expediente.modalidad])
  }

  // ========== REQUISITOS POR TIPO DE PERSONA ==========
  if (expediente.tipoPersona === 'juridica') {
    requisitos.push({
      id: 'PODER_REPRESENTANTE',
      nombre: 'Poder otorgado al representante vigente',
      obligatorio: expediente.presentaComo !== 'titular',
      origen: 'representacion',
    })
    requisitos.push({
      id: 'PARTIDA_SUNARP',
      nombre: 'N° de partida electrónica SUNARP',
      obligatorio: true,
      origen: 'representacion',
    })
  }

  // ========== REQUISITOS POR AUTORIZACIÓN SECTORIAL ==========
  if (expediente.flagsActividad.requiereAutorizacionSectorial) {
    requisitos.push({
      id: 'AUTORIZACION_SECTORIAL',
      nombre: 'Copia de autorización sectorial vigente',
      obligatorio: true,
      origen: 'sectorial',
    })
  }

  // ========== REQUISITOS POR SALUD ==========
  if (expediente.flagsActividad.relacionadoSalud) {
    requisitos.push({
      id: 'TITULO_PROFESIONAL',
      nombre: 'Copia simple título profesional vigente',
      obligatorio: true,
      origen: 'salud',
    })
  }

  // ========== REQUISITOS ITSE ==========
  if (expediente.requiereITSE && expediente.tipoITSE && REQUISITOS_ITSE[expediente.tipoITSE]) {
    requisitos.push(...REQUISITOS_ITSE[expediente.tipoITSE])
  }

  // ========== REQUISITOS POR RIESGO ==========
  if (expediente.nivelRiesgo === 'alto' || expediente.nivelRiesgo === 'muy_alto') {
    requisitos.push({
      id: 'INSPECCION_PREVIA_REQUERIDA',
      nombre: 'Inspección previa obligatoria antes de funcionamiento',
      obligatorio: true,
      origen: 'riesgo',
    })
  }

  return requisitos
}

export function generarRequisitos(expediente: ExpedienteInput): Requisito[] {
  const requisitos: Requisito[] = []

  // ========== REQUISITOS GENERALES (SIEMPRE) ==========
  requisitos.push({
    id: 'SOLICITUD_DJ',
    nombre: 'Solicitud con carácter de Declaración Jurada',
    obligatorio: true,
    origen: 'general',
  })

  requisitos.push({
    id: 'DOCUMENTO_IDENTIDAD',
    nombre: expediente.tipoPersona === 'juridica' ? 'RUC' : 'Documento de identidad',
    obligatorio: true,
    origen: 'general',
  })

  requisitos.push({
    id: 'RECIBO_PAGO',
    nombre: 'Recibo de pago correspondiente',
    obligatorio: true,
    origen: 'general',
  })

  // ========== REQUISITOS POR TIPO DE PERSONA ==========
  if (expediente.tipoPersona === 'juridica') {
    requisitos.push({
      id: 'PODER_REPRESENTANTE',
      nombre: 'Poder otorgado al representante (si aplica)',
      obligatorio: expediente.presentaComo !== 'titular',
      origen: 'representacion',
    })

    requisitos.push({
      id: 'ESTATUTOS_VIGENTES',
      nombre: 'Estatutos vigentes de la empresa',
      obligatorio: true,
      origen: 'general',
    })

    requisitos.push({
      id: 'VIGENCIA_PODER',
      nombre: 'Vigencia de poderes (SUNARP)',
      obligatorio: expediente.presentaComo !== 'titular',
      origen: 'representacion',
    })
  }

  // ========== REQUISITOS POR PRESENTACIÓN ==========
  if (expediente.presentaComo === 'representante' || expediente.presentaComo === 'apoderado') {
    requisitos.push({
      id: 'PODER_VIGENTE',
      nombre: 'Poder vigente notarizado',
      obligatorio: true,
      origen: 'representacion',
    })
  }

  // ========== REQUISITOS POR NIVEL DE RIESGO ==========
  if (expediente.nivelRiesgo === 'bajo') {
    requisitos.push({
      id: 'CERTIFICADO_EXTINTORES_BAJO',
      nombre: 'Certificado de operatividad de extintores',
      obligatorio: true,
      origen: 'riesgo',
      nivelRiesgoRequerido: 'bajo',
    })

    requisitos.push({
      id: 'CERTIFICADO_PUESTA_TIERRA_BAJO',
      nombre: 'Certificado de puesta a tierra del sistema eléctrico',
      obligatorio: true,
      origen: 'riesgo',
      nivelRiesgoRequerido: 'bajo',
    })
  } else if (expediente.nivelRiesgo === 'medio') {
    requisitos.push(
      {
        id: 'PLANO_DISTRIBUCION_MEDIO',
        nombre: 'Plano de distribución del local (escala 1:100)',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'medio',
      },
      {
        id: 'PLANO_EQUIPOS_SEGURIDAD',
        nombre: 'Plano de ubicación de equipos de seguridad',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'medio',
      },
      {
        id: 'CERTIFICADO_PUESTA_TIERRA_MEDIO',
        nombre: 'Certificado de puesta a tierra del sistema eléctrico',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'medio',
      },
      {
        id: 'CERTIFICADO_EXTINTORES_MEDIO',
        nombre: 'Certificado de operatividad de extintores',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'medio',
      },
      {
        id: 'PROCEDIMIENTO_EVACUACION',
        nombre: 'Procedimiento de evacuación básico',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'medio',
      }
    )
  } else if (expediente.nivelRiesgo === 'alto') {
    requisitos.push(
      {
        id: 'PLANO_ARQUITECTURA_ALTO',
        nombre: 'Plano de arquitectura (escala 1:100)',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'alto',
      },
      {
        id: 'PLANO_CARGAS_ELECTRICAS',
        nombre: 'Plano de distribución de cargas eléctricas',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'alto',
      },
      {
        id: 'PLANO_SENALIZACION_SEGURIDAD',
        nombre: 'Plano de señalización de seguridad',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'alto',
      },
      {
        id: 'PLAN_SEGURIDAD_OCUPACIONAL',
        nombre: 'Plan de seguridad ocupacional',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'alto',
      },
      {
        id: 'CERTIFICADO_VENTILACION_ALTO',
        nombre: 'Certificado de sistemas de ventilación (si aplica)',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'alto',
      },
      {
        id: 'CERTIFICADO_PUESTA_TIERRA_ALTO',
        nombre: 'Certificado de puesta a tierra',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'alto',
      },
      {
        id: 'INSPECCION_INSTALACIONES',
        nombre: 'Inspección de instalaciones internas',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'alto',
      }
    )
  } else if (expediente.nivelRiesgo === 'muy_alto') {
    requisitos.push(
      {
        id: 'PROYECTO_EJECUTIVO_ARQUITECTURA',
        nombre: 'Proyecto ejecutivo de arquitectura',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'muy_alto',
      },
      {
        id: 'PROYECTO_INSTALACIONES_ELECTRICAS',
        nombre: 'Proyecto de instalaciones eléctricas',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'muy_alto',
      },
      {
        id: 'PROYECTO_SEGURIDAD_INCENDIOS',
        nombre: 'Proyecto de sistemas de seguridad contra incendios',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'muy_alto',
      },
      {
        id: 'PLAN_INTEGRAL_SEGURIDAD',
        nombre: 'Plan integral de seguridad ocupacional',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'muy_alto',
      },
      {
        id: 'ESTUDIO_IMPACTO_AMBIENTAL',
        nombre: 'Estudio de impacto ambiental (si aplica)',
        obligatorio: false,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'muy_alto',
      },
      {
        id: 'PERMISOS_SECTOR',
        nombre: 'Permisos del sector correspondiente',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'muy_alto',
      },
      {
        id: 'CERTIFICACIONES_ESPECIALISTAS',
        nombre: 'Certificaciones de especialistas técnicos',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'muy_alto',
      }
    )
  }

  // ========== REQUISITOS POR ACTIVIDAD RELACIONADA CON SALUD ==========
  if (expediente.flagsActividad.relacionadoSalud) {
    requisitos.push(
      {
        id: 'TITULO_PROFESIONAL',
        nombre: 'Copia de título profesional vigente',
        obligatorio: true,
        origen: 'salud',
      },
      {
        id: 'REGISTRO_COLEGIO_PROFESIONAL',
        nombre: 'Certificado de registro en Colegio Profesional',
        obligatorio: true,
        origen: 'salud',
      },
      {
        id: 'PROTOCOLO_BIOSEGURIDAD',
        nombre: 'Protocolo de bioseguridad (si aplica)',
        obligatorio: false,
        origen: 'salud',
      }
    )
  }

  // ========== REQUISITOS POR AUTORIZACIÓN SECTORIAL ==========
  if (expediente.flagsActividad.requiereAutorizacionSectorial) {
    requisitos.push(
      {
        id: 'AUTORIZACION_SECTORIAL_PREVIA',
        nombre: 'Copia de autorización sectorial previa',
        obligatorio: true,
        origen: 'sectorial',
      },
      {
        id: 'VIGENCIA_AUTORIZACION',
        nombre: 'Vigencia de autorización verificada',
        obligatorio: true,
        origen: 'sectorial',
      }
    )
  }

  // ========== REQUISITOS ESPECÍFICOS POR TIPO DE ACTIVIDAD ==========
  if (expediente.flagsActividad.esRestaurante) {
    requisitos.push(
      {
        id: 'CERTIFICADO_MANIPULACION_ALIMENTOS',
        nombre: 'Certificado de Manipulación de Alimentos (si es persona natural)',
        obligatorio: expediente.tipoPersona === 'natural',
        origen: 'actividad',
      },
      {
        id: 'LICENCIA_SANITARIA_VIGENTE',
        nombre: 'Licencia sanitaria vigente',
        obligatorio: true,
        origen: 'actividad',
      }
    )
  }

  if (expediente.flagsActividad.esFarmacia) {
    requisitos.push(
      {
        id: 'AUTORIZACION_DIGEMID',
        nombre: 'Autorización de DIGEMID',
        obligatorio: true,
        origen: 'actividad',
      },
      {
        id: 'LICENCIA_ANTERIOR',
        nombre: 'Licencia de funcionamiento anterior (si la hubiera)',
        obligatorio: false,
        origen: 'actividad',
      }
    )
  }

  if (expediente.flagsActividad.esGasolinera) {
    requisitos.push(
      {
        id: 'CERTIFICADO_ALMACENAMIENTO_COMBUSTIBLES',
        nombre: 'Certificado de almacenamiento de combustibles',
        obligatorio: true,
        origen: 'actividad',
      },
      {
        id: 'AUTORIZACION_OSINERGMIN',
        nombre: 'Autorización de OSINERGMIN',
        obligatorio: true,
        origen: 'actividad',
      }
    )
  }

  // ========== REQUISITOS ITSE ==========
  if (expediente.tipoTramite === 'itse') {
    requisitos.push({
      id: 'INSPECCION_ITSE',
      nombre: 'Inspección Técnica de Seguridad en Edificaciones (ITSE)',
      obligatorio: true,
      origen: 'itse',
    })
  }

  // Retornar sin duplicados por ID
  const mapRequisitos = new Map<string, Requisito>()
  requisitos.forEach((req) => {
    if (!mapRequisitos.has(req.id)) {
      mapRequisitos.set(req.id, req)
    }
  })

  return Array.from(mapRequisitos.values())
}

/**
 * Función auxiliar para recalcular requisitos cuando cambien valores
 */
export function actualizarRequisitos(
  expediente: ExpedienteInput,
  callback: (requisitos: Requisito[]) => void
): void {
  const requisitosActualizados = generarRequisitos(expediente)
  callback(requisitosActualizados)
}
