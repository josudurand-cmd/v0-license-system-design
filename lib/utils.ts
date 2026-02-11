import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ===== CÁLCULO AUTOMÁTICO DE NIVEL DE RIESGO (ARQ-002) =====

export type NivelRiesgoValor = 'BAJO' | 'MEDIO' | 'ALTO' | 'MUY ALTO'

export interface DatosParaCalculoRiesgo {
  areaMts2?: number
  numeroPisos?: number
  tieneGLP?: boolean
  tieneCaldero?: boolean
  tieneUsuariosNoAutosuficientes?: boolean
  categoria?: string
}

/**
 * Calcula el nivel de riesgo basado en:
 * - Área total
 * - Número de pisos
 * - Factores adicionales (GLP, Caldero, Usuarios no autosuficientes)
 *
 * Regla lógica (ARQ-002):
 * 1. Si hay factor adicional (GLP, Caldero, Usuarios no autosuficientes) → MUY ALTO
 * 2. Si área > 500m² y pisos > 2 → ALTO
 * 3. Si área entre 200-500m² → MEDIO
 * 4. Si área < 200m² y sin factores → BAJO
 */
export function calcularNivelRiesgo(datos: DatosParaCalculoRiesgo): NivelRiesgoValor {
  // Regla 1: Factores críticos (GLP, Caldero, Usuarios no autosuficientes)
  if (datos.tieneGLP || datos.tieneCaldero || datos.tieneUsuariosNoAutosuficientes) {
    return 'MUY ALTO'
  }

  const area = datos.areaMts2 || 0
  const pisos = datos.numeroPisos || 1

  // Regla 2: Área grande con múltiples pisos
  if (area > 500 && pisos > 2) {
    return 'ALTO'
  }

  // Regla 3: Área media
  if (area >= 200 && area <= 500) {
    return 'MEDIO'
  }

  // Regla 4: Área pequeña sin factores (default)
  return 'BAJO'
}

/**
 * Formatea el valor de riesgo para presentación
 */
export function formatearNivelRiesgo(nivel: NivelRiesgoValor): {
  label: string
  color: string
  orden: number
} {
  const mapeo = {
    BAJO: { label: 'Bajo', color: 'green', orden: 1 },
    MEDIO: { label: 'Medio', color: 'yellow', orden: 2 },
    ALTO: { label: 'Alto', color: 'orange', orden: 3 },
    'MUY ALTO': { label: 'Muy Alto', color: 'red', orden: 4 },
  }
  return mapeo[nivel]
}

// ===== DETERMINACIÓN AUTOMÁTICA DE ITSE PREVIA (ARQ-003) =====

export type RequisitoITSE = 'NO_REQUIERE' | 'ITSE_POSTERIOR' | 'ITSE_PREVIA'

export interface ResultadoITSE {
  requiere: RequisitoITSE
  requiereItsePreviaoObl: boolean
  mensaje: string
  titulo: string
  icono: string
  color: string
  tieneAdvertencia: boolean
  advertencia?: string
}

/**
 * Determina automáticamente si el expediente requiere ITSE previa, posterior o no requiere
 * basado en el nivel de riesgo calculado (ARQ-003)
 *
 * Regla lógica:
 * - BAJO: No requiere ITSE (o posterior simplificada)
 * - MEDIO: ITSE Posterior obligatoria
 * - ALTO / MUY ALTO: ITSE PREVIA obligatoria
 */
export function determinarRequisitoITSE(nivelRiesgo: NivelRiesgoValor): ResultadoITSE {
  switch (nivelRiesgo) {
    case 'BAJO':
      return {
        requiere: 'NO_REQUIERE',
        requiereItsePreviaoObl: false,
        titulo: 'Sin requisito de ITSE',
        mensaje:
          'Su establecimiento no requiere inspección técnica previa. La verificación podrá realizarse posteriormente si es necesario.',
        icono: '🟢',
        color: 'green',
        tieneAdvertencia: false,
      }

    case 'MEDIO':
      return {
        requiere: 'ITSE_POSTERIOR',
        requiereItsePreviaoObl: false,
        titulo: 'ITSE Posterior Obligatoria',
        mensaje:
          'Su establecimiento estará sujeto a Inspección Técnica de Seguridad en Edificaciones (ITSE) posterior al otorgamiento de la licencia.',
        icono: '🟡',
        color: 'yellow',
        tieneAdvertencia: false,
      }

    case 'ALTO':
    case 'MUY ALTO':
      return {
        requiere: 'ITSE_PREVIA',
        requiereItsePreviaoObl: true,
        titulo: 'ITSE Previa Obligatoria',
        mensaje:
          'Su establecimiento requiere ITSE previa obligatoria antes del otorgamiento de la licencia de funcionamiento.',
        icono: '🔴',
        color: 'red',
        tieneAdvertencia: true,
        advertencia:
          'La licencia será emitida únicamente después de obtener un resultado favorable de la inspección técnica de seguridad en edificaciones.',
      }

    default:
      return {
        requiere: 'NO_REQUIERE',
        requiereItsePreviaoObl: false,
        titulo: 'Información no disponible',
        mensaje: 'No se pudo determinar el requisito de ITSE.',
        icono: '❓',
        color: 'gray',
        tieneAdvertencia: false,
      }
  }
}

// ===== VALIDACIÓN DE EMISIÓN CONDICIONADA (ARQ-004) =====

export interface ValidacionEmision {
  puedeEmitir: boolean
  motivo?: string
  advertencia?: string
  tipo?: 'exito' | 'advertencia' | 'error'
}

/**
 * Valida si un expediente APROBADO puede ser emitido
 * Controla que si requiere ITSE previa, haya resultado favorable
 *
 * ARQ-004: Control de Emisión Condicionada por ITSE Previa
 */
export function validarEmision(expediente: {
  estado: string
  requesitoITSE?: { requiereItsePreviaObl?: boolean }
  inspectionTecnica?: { resultadoITSE: null | 'conforme' | 'no_conforme' }
}): ValidacionEmision {
  // Caso 1: No requiere ITSE previa → OK
  if (!expediente.requesitoITSE?.requiereItsePreviaObl) {
    return {
      puedeEmitir: true,
      tipo: 'exito',
    }
  }

  // Caso 2: Requiere ITSE previa pero no hay resultado
  if (!expediente.inspectionTecnica?.resultadoITSE) {
    return {
      puedeEmitir: false,
      motivo: 'ITSE_PREVIA_PENDIENTE',
      advertencia:
        'Este expediente requiere ITSE previa obligatoria. No es posible emitir la licencia hasta contar con resultado favorable de inspección.',
      tipo: 'error',
    }
  }

  // Caso 3: Requiere ITSE previa pero resultado es NO CONFORME
  if (expediente.inspectionTecnica.resultadoITSE === 'no_conforme') {
    return {
      puedeEmitir: false,
      motivo: 'ITSE_NO_CONFORME',
      advertencia: 'Inspección con resultado desfavorable. Debe subsanarse antes de continuar.',
      tipo: 'error',
    }
  }

  // Caso 4: Requiere ITSE previa y resultado es CONFORME → OK
  if (expediente.inspectionTecnica.resultadoITSE === 'conforme') {
    return {
      puedeEmitir: true,
      tipo: 'exito',
    }
  }

  // Default: bloquear por seguridad
  return {
    puedeEmitir: false,
    motivo: 'ESTADO_ITSE_DESCONOCIDO',
    tipo: 'error',
  }
}

// ===== VALIDACIÓN DE TRANSICIÓN A APROBADO (ARQ-005) =====

export interface ValidacionTransicionAprobado {
  puedeAprobar: boolean
  motivo?: string
  razon?: string
  tipo?: 'listo' | 'pendiente_evaluacion' | 'pendiente_itse' | 'error'
}

/**
 * Valida si un expediente en EN_EVALUACIÓN puede pasar a APROBADO
 * Implementa ARQ-005: Ajuste del Cambio de Estado a APROBADO
 *
 * Solo puede pasar a APROBADO si:
 * Caso A (no requiere ITSE): evaluacion_tecnica = conforme
 * Caso B (requiere ITSE): evaluacion_tecnica = conforme + resultado_itse = conforme
 *
 * RB-ARQ-500: No puede estar APROBADO si existe requisito pendiente
 * RB-ARQ-501: Si requiere ITSE previa, forma parte de requisitos para aprobar
 * RB-ARQ-502: APROBADO significa completamente listo para emisión
 */
export function validarTransicionAprobado(expediente: {
  estado: string
  evaluacionTecnica?: { estadoEvaluacion: 'PENDIENTE' | 'CONFORME' | 'NO_CONFORME' }
  requesitoITSE?: { requiereItsePreviaObl?: boolean }
  inspectionTecnica?: { resultadoITSE: null | 'conforme' | 'no_conforme' }
  requisitos?: Array<{ obligatorio: boolean; estado: string }>
}): ValidacionTransicionAprobado {
  // Caso 0: Estado debe ser EN_EVALUACIÓN
  if (expediente.estado !== 'EN_EVALUACIÓN') {
    return {
      puedeAprobar: false,
      motivo: 'ESTADO_INCORRECTO',
      razon: 'Solo se puede aprobar desde estado EN_EVALUACIÓN',
      tipo: 'error',
    }
  }

  // Caso 1: Evaluación no iniciada
  if (!expediente.evaluacionTecnica?.estadoEvaluacion) {
    return {
      puedeAprobar: false,
      motivo: 'EVALUACION_PENDIENTE',
      razon: 'Evaluación técnica municipal aún no realizada',
      tipo: 'pendiente_evaluacion',
    }
  }

  // Caso 2: Evaluación NO CONFORME → no puede aprobar
  if (expediente.evaluacionTecnica.estadoEvaluacion === 'NO_CONFORME') {
    return {
      puedeAprobar: false,
      motivo: 'EVALUACION_NO_CONFORME',
      razon: 'Evaluación técnica con resultado desfavorable',
      tipo: 'error',
    }
  }

  // Caso 3: Evaluación CONFORME pero requiere ITSE previa
  if (expediente.requesitoITSE?.requiereItsePreviaObl) {
    if (!expediente.inspectionTecnica?.resultadoITSE) {
      return {
        puedeAprobar: false,
        motivo: 'ITSE_PREVIA_PENDIENTE',
        razon: 'Evaluación municipal conforme. Pendiente resultado de ITSE previa obligatoria.',
        tipo: 'pendiente_itse',
      }
    }

    // ITSE sin resultado favorable
    if (expediente.inspectionTecnica.resultadoITSE !== 'conforme') {
      return {
        puedeAprobar: false,
        motivo: 'ITSE_NO_CONFORME',
        razon: 'ITSE previa con resultado desfavorable. Debe subsanarse antes de aprobar.',
        tipo: 'error',
      }
    }
  }

  // Caso 4: Evaluación CONFORME + (sin ITSE O ITSE CONFORME) → OK
  return {
    puedeAprobar: true,
    motivo: 'LISTO_PARA_APROBAR',
    razon: 'Evaluación conforme. ITSE conforme si corresponde.',
    tipo: 'listo',
  }
}

// ===== MANEJO DE ITSE NO CONFORME (ARQ-006) =====

export interface GenerarObservacionITSEResult {
  observacion: {
    id: string
    tipoObservacion: 'RESULTADO_ITSE_NO_CONFORME'
    descripcion: string
    accionRequerida: 'REGISTRAR_NUEVA_INSPECCION'
    estado: 'PENDIENTE_SUBSANACION'
  }
  cambioEstado: {
    estadoAnterior: string
    estadoNuevo: 'OBSERVADO'
    motivo: string
  }
}

/**
 * Genera una observación técnica automática cuando ITSE es NO CONFORME
 * Implementa ARQ-006 + RB-ARQ-600
 *
 * No crea estado nuevo, reutiliza sistema de observaciones existente
 * El expediente cambia a OBSERVADO automáticamente
 */
export function generarObservacionITSENoConforme(expediente: {
  id: string
  numeroExpediente: string
  inspectionTecnica?: { observacionesITSE?: string }
}): GenerarObservacionITSEResult {
  const observacionId = `OBS-ITSE-${Date.now()}`

  return {
    observacion: {
      id: observacionId,
      tipoObservacion: 'RESULTADO_ITSE_NO_CONFORME' as any,
      descripcion: `Inspección Técnica de Seguridad con resultado desfavorable. ${expediente.inspectionTecnica?.observacionesITSE ? `Observaciones: ${expediente.inspectionTecnica.observacionesITSE}` : 'Se requiere subsanación de deficiencias detectadas.'}`,
      accionRequerida: 'REGISTRAR_NUEVA_INSPECCION' as any,
      estado: 'PENDIENTE_SUBSANACION',
    },
    cambioEstado: {
      estadoAnterior: 'EN_EVALUACIÓN',
      estadoNuevo: 'OBSERVADO',
      motivo: 'Resultado ITSE desfavorable genera observación técnica automática (RB-ARQ-600)',
    },
  }
}

/**
 * Valida si un resultado ITSE NO CONFORME puede ser reemplazado por una nueva inspección
 * Implementa RB-ARQ-602 (nueva inspección reemplaza resultado anterior)
 */
export function puedeRegistrarNuevaInspeccion(expediente: {
  estado: string
  inspectionTecnica?: { resultadoITSE: null | 'conforme' | 'no_conforme' }
}): boolean {
  // Solo si está OBSERVADO y tiene resultado ITSE no conforme
  return expediente.estado === 'OBSERVADO' && expediente.inspectionTecnica?.resultadoITSE === 'no_conforme'
}

// ===== ARQ-007: Gestión Simplificada del Resultado ITSE (Solo Último Resultado) =====

/**
 * Valida coherencia del modelo simplificado ARQ-007
 * RB-ARQ-700: Solo se mantiene el último resultado ITSE
 * RB-ARQ-701: Registrar nueva inspección reemplaza anterior
 * RB-ARQ-702: Solo resultado conforme habilita aprobación
 * RB-ARQ-703: No se gestionan múltiples inspecciones en demo
 *
 * El sistema mantiene SOLO:
 * - resultado_itse: null | 'conforme' | 'no_conforme'
 * - fecha_itse: date
 * - observacion_itse: string
 *
 * Sin historial de inspecciones.
 */
export function validarCoherenciaARQ007(expediente: {
  inspectionTecnica?: { resultadoITSE: null | 'conforme' | 'no_conforme' }
  estado: string
  requesitoITSE?: { requiereItsePreviaObl?: boolean }
}): { valido: boolean; motivo?: string } {
  // Si requiere ITSE previa, debe tener resultado definido para aprobación
  if (expediente.requesitoITSE?.requiereItsePreviaObl) {
    if (expediente.estado === 'APROBADO' && !expediente.inspectionTecnica?.resultadoITSE) {
      return {
        valido: false,
        motivo: 'ITSE previa requerida pero sin resultado. Viola RB-ARQ-702.',
      }
    }

    if (expediente.estado === 'APROBADO' && expediente.inspectionTecnica?.resultadoITSE === 'no_conforme') {
      return {
        valido: false,
        motivo: 'ITSE no conforme no puede estar APROBADO. Viola RB-ARQ-702.',
      }
    }
  }

  // ARQ-007 coherencia: solo último resultado es mantenido
  return { valido: true }
}
