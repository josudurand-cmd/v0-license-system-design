/**
 * INSTRUCCIÓN 3: CÓDIGOS CIIU - Clasificación Industrial Internacional Uniforme
 * Mapeo entre actividades y códigos CIIU + determinación de autoridades sectoriales
 */

export interface CodigoCIIU {
  codigo: string
  seccion: string
  actividad_primaria: string
  actividad_secundaria: string[]
  autoridades_sectoriales: string[]
  regulacion_especial: boolean
  itse_obligatorio: boolean
  riesgo_base: 'bajo' | 'medio' | 'alto'
  referencias_normativas: string[]
}

/**
 * Catálogo de códigos CIIU relevantes para municipalidad
 */
export const CIIU_CATALOG: Record<string, CodigoCIIU> = {
  '4511': {
    codigo: '4511',
    seccion: 'G',
    actividad_primaria: 'Comercio al por mayor de productos textiles',
    actividad_secundaria: ['Telas', 'Ropa'],
    autoridades_sectoriales: [],
    regulacion_especial: false,
    itse_obligatorio: false,
    riesgo_base: 'bajo',
    referencias_normativas: [],
  },
  '4520': {
    codigo: '4520',
    seccion: 'G',
    actividad_primaria: 'Comercio al por mayor de alimentos, bebidas y tabaco',
    actividad_secundaria: ['Frutas', 'Bebidas', 'Lácteos'],
    autoridades_sectoriales: ['DIGESA'],
    regulacion_especial: true,
    itse_obligatorio: false,
    riesgo_base: 'medio',
    referencias_normativas: ['Ley 26842 - Ley General de Salud'],
  },
  '4530': {
    codigo: '4530',
    seccion: 'G',
    actividad_primaria: 'Comercio al por mayor de productos farmacéuticos',
    actividad_secundaria: ['Medicinas', 'Dispositivos médicos'],
    autoridades_sectoriales: ['DIGEMID'],
    regulacion_especial: true,
    itse_obligatorio: false,
    riesgo_base: 'alto',
    referencias_normativas: ['DS 014-2013-SA - Reglamento de Farmacias'],
  },
  '4620': {
    codigo: '4620',
    seccion: 'G',
    actividad_primaria: 'Comercio al por mayor de materiales de construcción',
    actividad_secundaria: ['Cemento', 'Acero', 'Vidrio'],
    autoridades_sectoriales: [],
    regulacion_especial: false,
    itse_obligatorio: false,
    riesgo_base: 'medio',
    referencias_normativas: [],
  },
  '4711': {
    codigo: '4711',
    seccion: 'G',
    actividad_primaria: 'Comercio al por menor en supermercados',
    actividad_secundaria: ['Alimentos', 'Bebidas', 'Artículos varios'],
    autoridades_sectoriales: ['DIGESA'],
    regulacion_especial: true,
    itse_obligatorio: true,
    riesgo_base: 'alto',
    referencias_normativas: ['Ley 26842 - Ley General de Salud'],
  },
  '4722': {
    codigo: '4722',
    seccion: 'G',
    actividad_primaria: 'Comercio al por menor de frutas y verduras',
    actividad_secundaria: ['Frutas', 'Verduras', 'Tubérculos'],
    autoridades_sectoriales: ['DIGESA'],
    regulacion_especial: true,
    itse_obligatorio: false,
    riesgo_base: 'medio',
    referencias_normativas: ['Ley 26842 - Ley General de Salud'],
  },
  '5610': {
    codigo: '5610',
    seccion: 'I',
    actividad_primaria: 'Restaurantes',
    actividad_secundaria: ['Comida rápida', 'Comida criolla', 'Buffet'],
    autoridades_sectoriales: ['DIGESA'],
    regulacion_especial: true,
    itse_obligatorio: true,
    riesgo_base: 'alto',
    referencias_normativas: ['Ley 26842 - Ley General de Salud', 'RM 363-2005-MINSA'],
  },
  '5621': {
    codigo: '5621',
    seccion: 'I',
    actividad_primaria: 'Servicio de comidas por encargo (catering)',
    actividad_secundaria: ['Eventos', 'Banquetes'],
    autoridades_sectoriales: ['DIGESA'],
    regulacion_especial: true,
    itse_obligatorio: false,
    riesgo_base: 'medio',
    referencias_normativas: ['Ley 26842 - Ley General de Salud'],
  },
  '6810': {
    codigo: '6810',
    seccion: 'L',
    actividad_primaria: 'Compraventa de bienes inmuebles',
    actividad_secundaria: ['Vivienda', 'Comercial', 'Industrial'],
    autoridades_sectoriales: [],
    regulacion_especial: false,
    itse_obligatorio: false,
    riesgo_base: 'bajo',
    referencias_normativas: [],
  },
  '7010': {
    codigo: '7010',
    seccion: 'M',
    actividad_primaria: 'Actividades de servicios administrativos',
    actividad_secundaria: ['Asesoría', 'Consultoría'],
    autoridades_sectoriales: [],
    regulacion_especial: false,
    itse_obligatorio: false,
    riesgo_base: 'bajo',
    referencias_normativas: [],
  },
}

/**
 * Obtener código CIIU por código
 */
export function obtenerCodigoCIIU(codigo: string): CodigoCIIU | null {
  return CIIU_CATALOG[codigo] || null
}

/**
 * Buscar CIIU por actividad (búsqueda parcial)
 */
export function buscarCIIUPorActividad(actividad: string): CodigoCIIU[] {
  const termino = actividad.toLowerCase()
  return Object.values(CIIU_CATALOG).filter(
    ciiu =>
      ciiu.actividad_primaria.toLowerCase().includes(termino) ||
      ciiu.actividad_secundaria.some(s => s.toLowerCase().includes(termino))
  )
}

/**
 * Obtener autoridades sectoriales requeridas
 */
export function obtenerAutoridadesSectoriales(codigo: string): string[] {
  const ciiu = obtenerCodigoCIIU(codigo)
  return ciiu?.autoridades_sectoriales || []
}

/**
 * Verificar si ITSE es obligatorio para este CIIU
 */
export function esITSEObligatorio(codigo: string): boolean {
  const ciiu = obtenerCodigoCIIU(codigo)
  return ciiu?.itse_obligatorio || false
}

/**
 * Obtener riesgo base según CIIU
 */
export function obtenerRiesgoBaseCIIU(codigo: string): 'bajo' | 'medio' | 'alto' {
  const ciiu = obtenerCodigoCIIU(codigo)
  return ciiu?.riesgo_base || 'bajo'
}

/**
 * Obtener normativas aplicables según CIIU
 */
export function obtenerNormativasAplicables(codigo: string): string[] {
  const ciiu = obtenerCodigoCIIU(codigo)
  return ciiu?.referencias_normativas || []
}

/**
 * Generar resumen de requisitos según CIIU
 */
export function generarRequisitosCIIU(codigo: string): {
  codigo_ciiu: string
  actividad: string
  autoridades: string[]
  itse_requerido: boolean
  riesgo: string
  normativas: string[]
  observaciones: string[]
} {
  const ciiu = obtenerCodigoCIIU(codigo)
  if (!ciiu) {
    return {
      codigo_ciiu: codigo,
      actividad: 'No encontrado',
      autoridades: [],
      itse_requerido: false,
      riesgo: 'bajo',
      normativas: [],
      observaciones: ['Código CIIU no identificado en el catálogo municipal'],
    }
  }

  const observaciones: string[] = []
  if (ciiu.regulacion_especial) {
    observaciones.push('Esta actividad requiere regulación especial y aprobación de autoridades sectoriales')
  }
  if (ciiu.itse_obligatorio) {
    observaciones.push('ITSE es OBLIGATORIO para esta actividad')
  }

  return {
    codigo_ciiu: ciiu.codigo,
    actividad: ciiu.actividad_primaria,
    autoridades: ciiu.autoridades_sectoriales,
    itse_requerido: ciiu.itse_obligatorio,
    riesgo: ciiu.riesgo_base,
    normativas: ciiu.referencias_normativas,
    observaciones,
  }
}
