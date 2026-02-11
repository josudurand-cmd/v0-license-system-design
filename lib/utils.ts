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
