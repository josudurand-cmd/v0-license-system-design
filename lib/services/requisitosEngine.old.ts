/**
 * MOTOR CENTRALIZADO DE REQUISITOS
 * Genera dinámicamente los requisitos según:
 * - Tipo de trámite (Licencia / ITSE)
 * - Tipo de persona (Natural / Jurídica)
 * - Forma de presentación (Titular / Representante / Apoderado)
 * - Nivel de riesgo calculado
 * - Características del establecimiento
 * - Actividades especiales (Salud, Autorización Sectorial, etc.)
 */

export interface Requisito {
  id: string
  nombre: string
  descripcion?: string
  obligatorio: boolean
  origen: 'general' | 'riesgo' | 'representacion' | 'actividad' | 'itse' | 'salud' | 'sectorial'
  nivelRiesgoRequerido?: 'bajo' | 'medio' | 'alto' | 'muy_alto'
}

export interface ExpedienteInput {
  tipoTramite: 'licencia_funcionamiento' | 'itse'
  tipoPersona: 'natural' | 'juridica'
  presentaComo: 'titular' | 'representante' | 'apoderado'
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'muy_alto'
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

/**
 * FUNCIÓN PRINCIPAL: Genera requisitos dinámicamente
 * Retorna array de requisitos sin duplicados
 */
export function generarRequisitosDinamicos(expediente: ExpedienteInput): Requisito[] {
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
    requisitos.push(
      {
        id: 'CERTIFICADO_EXTINTORES_BAJO',
        nombre: 'Certificado de operatividad de extintores',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'bajo',
      },
      {
        id: 'CERTIFICADO_PUESTA_TIERRA_BAJO',
        nombre: 'Certificado de puesta a tierra del sistema eléctrico',
        obligatorio: true,
        origen: 'riesgo',
        nivelRiesgoRequerido: 'bajo',
      }
    )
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

  // ========== REQUISITOS POR ACTIVIDAD SALUD ==========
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
        nombre: 'Certificado de Manipulación de Alimentos',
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

  // Eliminar duplicados por ID
  const mapRequisitos = new Map<string, Requisito>()
  requisitos.forEach((req) => {
    if (!mapRequisitos.has(req.id)) {
      mapRequisitos.set(req.id, req)
    }
  })

  return Array.from(mapRequisitos.values())
}

/**
 * Función auxiliar para actualizar requisitos dinámicamente
 */
export function actualizarRequisitos(
  expediente: ExpedienteInput,
  callback: (requisitos: Requisito[]) => void
): void {
  const requisitosActualizados = generarRequisitosDinamicos(expediente)
  callback(requisitosActualizados)
}
