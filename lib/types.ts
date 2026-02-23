// Tipos y estructura para el sistema de solicitudes

export interface BusinessType {
  id: string
  name: string
  riskLevel: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  description: string
}

export interface AccessEvent {
  timestamp: string
  action: string
  accessType: 'CIUDADANO' | 'PERSONAL'
  result: 'SUCCESS' | 'PENDING_AUTH' | 'ERROR'
  ip?: string
  userAgent?: string
  message?: string
  userId?: string
}

export interface Application {
  id: string
  userId: string
  businessName: string
  businessType: string
  riskLevel: string
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected'
  documents: Document[]
  createdAt: string
  updatedAt: string
}

export interface Document {
  id: string
  name: string
  type: string
  size: number
  uploadedAt: string
  status: 'pending' | 'verified' | 'rejected'
  url: string
}

// ===== WIZARD TIPOS =====

// Tipo modalidad - 8 opciones reales
export type ModalidadTramite = 
  | 'nueva_licencia'
  | 'cambio_denominacion'
  | 'cese_actividades'
  | 'licencia_temporal'
  | 'cesionario'
  | 'transferencia'
  | 'anuncio_publicitario'
  | 'mercado_galeria_comercial'

// Función del establecimiento (Matriz oficial)
export type FuncionEstablecimiento = 
  | 'salud'
  | 'encuentro'
  | 'hospedaje'
  | 'educacion'
  | 'industrial'
  | 'oficinas'
  | 'comercio'
  | 'almacen'

// Subcategoría de función
export type SubcategoriaFuncion = string // Ej: 'I-1', 'I-2', '2.1', '7.3', etc

// Tipo ITSE
export type TipoITSE = 'previa' | 'posterior' | 'renovacion' | 'ninguno'

export interface WizardFormData {
  // Paso 1: Modalidad de trámite
  paso1: {
    modalidad: ModalidadTramite | ''
    quienPresenta: 'titular' | 'representante' | 'apoderado' | ''
  }

  // Paso 2: Datos del Titular y Solicitante
  paso2: {
    titular: {
      tipoDoc: 'DNI' | 'CE' | 'RUC' | ''
      numero: string
      nombres: string
      apellidos?: string
      telefono: string
      correo: string
      domicilio: string
    }
    solicitante: {
      tipoDoc: 'DNI' | 'CE' | 'RUC' | ''
      numero: string
      nombres: string
      apellidos?: string
      celular: string
      correo: string
      relacion: 'representante' | 'apoderado' | ''
      // Solo si persona jurídica
      numeroPartidaSUNARP?: string
      asientoSUNARP?: string
      vigenciaPoderFecha?: string
    }
  }

  // Paso 3: Datos del establecimiento
  paso3: {
    nombreComercial: string
    direccion: string
    referencia: string
    zonificacion: 'comercial' | 'residencial' | 'industrial' | 'mixta' | ''
    area: number | ''
    aforo: number | ''
    noPisos: number | ''
    pisoUbicacion: number | ''
    horarioAtencionInicio?: string
    horarioAtencionFin?: string
    tieneSotano: boolean | ''
    areaSotano?: number | ''
    estaDentroGaleria: boolean | ''
    tieneGaleria?: boolean
    almacenaMateriales: boolean | ''
    tipoMateriales?: string
    utilizaGLP: boolean | ''
    volumenGLP?: number // m³
    usaCaldero: boolean | ''
  }

  // Paso 4: Función del establecimiento (Matriz oficial)
  paso4: {
    funcion: FuncionEstablecimiento | ''
    subcategoria: SubcategoriaFuncion | ''
  }

  // Paso 5: Matriz de riesgos (Llenada por municipalidad en revisión)
  paso5: {
    riesgoIncendio: 'bajo' | 'medio' | 'alto' | 'muy_alto' | ''
    riesgoColapso: 'bajo' | 'medio' | 'alto' | 'muy_alto' | ''
    nivelRiesgoFinal: 'bajo' | 'medio' | 'alto' | 'muy_alto' | ''
    factorAplicable: boolean // GLP o combustibles
    factorBplicable: boolean // Caldero
  }

  // Paso 6: Tipo de ITSE
  paso6: {
    requiereITSE: boolean
    tipoITSE: TipoITSE
  }

  // Paso 7: Autorización sectorial
  paso7: {
    requiereAutorizacionSectorial: boolean
    entidadSectorial?: 'DIGESA' | 'DIGEMID' | 'otra' | ''
    denominacionAutorizacion?: string
    numeroAutorizacion?: string
    fechaAutorizacion?: string
  }

  // Paso 8: Declaración Jurada
  paso8: {
    declaraPropiedad: boolean
    declaraCumpleSeguridad: boolean
    declaraSujetoInspeccion: boolean
    tieneTituloProfesional?: boolean
    numeroTituloProfesional?: string
    colegioColegio?: string
  }

  // Paso 9: Documentos y confirmación final
  paso9: {
    documentos: UploadedDocument[]
    reciboPagoAdjunto: boolean
    documentosCompletos: boolean
  }

  // Metadatos de tramite (para unified flow admin + ciudadano)
  _metadata?: {
    canalIngreso?: 'web' | 'ventanilla'
    numeroExpediente?: string
    usuario?: string
  }
}

export interface UploadedDocument {
  id: string
  tipo: string
  nombre: string
  archivo: File | null
  estado: 'pendiente' | 'adjuntado' | 'verificado' | 'rechazado'
  hash?: string
}

export interface RequisitosDinamicos {
  generales: string[]
  especiales: string[]
  itse: string[]
  proceduraTupaId: string
  nivelRiesgoITSE: 'bajo' | 'medio' | 'alto' | 'muy_alto'
}

export interface ExpedienteData {
  id: string
  numeroExpediente: string
  estado: 'BORRADOR' | 'PRESENTADO' | 'EN_REVISION' | 'OBSERVADO' | 'EN_REEVALUACION' | 'APROBADO' | 'EMITIDO' | 'DENEGADO' | 'ARCHIVADO'
  etapa: string
  canalIngreso: 'WEB' | 'PRESENCIAL'
  creadoPorTipo: 'ADMINISTRADO' | 'PERSONAL'
  creadoPorSesionId?: string
  datos: WizardFormData
  requisitos: RequisitosDinamicos
  nivelRiesgo?: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  nivelRiesgoPreliminar?: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  puntajeTotalRiesgo?: number
  itseModalidad?: 'tipo_a' | 'tipo_b' | 'tipo_c'
  tipoProcedimiento?: 'licencia_funcionamiento' | 'itse'
  fechaPresentacion?: string
  horaPresentacion?: string
  constanciaPresentacionUrl?: string
  observaciones?: Observacion[]
  historialEventos?: EventoHistorial[]
  documentoEmitido?: DocumentoEmitido
  createdAt: string
  updatedAt: string
}

export interface Observacion {
  id: string
  tipo: 'REQUISITO_FALTANTE' | 'INFORMACION_INCOMPLETA' | 'DOCUMENTO_RECHAZADO' | 'ACLARACION_REQUERIDA'
  titulo: string
  descripcion: string
  requisitoId?: string
  documentoId?: string
  accionRequerida: 'ADJUNTAR' | 'REEMPLAZAR' | 'ACLARAR' | 'SUBSANAR'
  plazoResolucion?: string
  fechaRegistro: string
  estado: 'PENDIENTE' | 'SUBSANADO'
}

export interface EventoHistorial {
  id: string
  evento: 'CREADO' | 'PRESENTADO' | 'EN_REVISION' | 'OBSERVACION_EMITIDA' | 'SUBSANACION_RECIBIDA' | 'OBSERVACION_SUBSANADA' | 'APROBADO' | 'DOCUMENTO_EMITIDO' | 'DENEGADO' | 'ARCHIVADO' | 'RIESGO_PRELIMINAR_CALCULADO' | 'MODALIDAD_ITSE_MODIFICADA' | 'MODALIDAD_ITSE_RECALCULADA'
  descripcion: string
  etapa: string
  timestamp: string
  usuario?: string
  notas?: string
}

export interface DocumentoEmitido {
  id: string
  tipo: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE'
  numeroDocumento: string
  fechaEmision: string
  codigoVerificacion: string
  qrUrl?: string
  qrData?: string  // Datos del QR para verificación
  url: string
  firmaUrl?: string
  tamaño?: number
  estado: 'EMITIDO' | 'REVOCADO' | 'VENCIDO'  // Más estados posibles
}

// ===== DESCARGA DE DOCUMENTO TIPOS =====

export interface ResultadoBusquedaDescarga {
  expedienteEncontrado: boolean
  numeroExpediente?: string
  estado?: string
  documentos: DocumentoEmitido[]  // Puede haber múltiples (Licencia + ITSE)
  titularNombres?: string
  establecimientoDireccion?: string
  mencionError?: string  // Si no encontrado
}

// ===== SUBSANACION TIPOS =====

export interface ItemSubsanado {
  id: string
  observacionId: string
  nombreRequisito: string
  accion: 'ADJUNTADO' | 'REEMPLAZADO' | 'ACLARADO'
  archivos: ArchivoSubsanacion[]
  comentarioAdministrado?: string
  timestamp: string
}

export interface ArchivoSubsanacion {
  id: string
  nombre: string
  tamaño: number // en bytes
  tipo: string // mime type
  url: string
  timestamp: string
}

export interface SubsanacionData {
  id: string
  expedienteId: string
  numeroExpediente: string
  items: ItemSubsanado[]
  comentarioGeneral?: string
  fechaEnvio: string
  horaEnvio: string
  constanciaSubsanacionUrl?: string
  constanciaSubsanacionId?: string
  estado: 'EN_GENERACION_CONSTANCIA' | 'LISTO' | 'ERROR'
  createdAt: string
  updatedAt: string
}

// Estados disponibles en flujo
export const ESTADOS_EXPEDIENTE = {
  BORRADOR: {
    label: 'Borrador',
    color: 'gray',
    icono: 'FileText',
    descripcion: 'Tu solicitud está incompleta',
  },
  PRESENTADO: {
    label: 'Presentado',
    color: 'blue',
    icono: 'Send',
    descripcion: 'Solicitud recibida y registrada',
  },
  EN_REVISION: {
    label: 'En Revisión',
    color: 'yellow',
    icono: 'Eye',
    descripcion: 'En evaluación por la municipalidad',
  },
  OBSERVADO: {
    label: 'Observado',
    color: 'red',
    icono: 'AlertCircle',
    descripcion: 'Requiere subsanación de documentos',
  },
  EN_REEVALUACION: {
    label: 'En Reevaluación',
    color: 'yellow',
    icono: 'RefreshCw',
    descripcion: 'Tu subsanación está en evaluación',
  },
  APROBADO: {
    label: 'Aprobado',
    color: 'green',
    icono: 'CheckCircle',
    descripcion: 'Aprobado, en proceso de emisión',
  },
  EMITIDO: {
    label: 'Emitido',
    color: 'green',
    icono: 'Award',
    descripcion: 'Documento emitido',
  },
  DENEGADO: {
    label: 'Denegado',
    color: 'red',
    icono: 'XCircle',
    descripcion: 'Solicitud denegada',
  },
  ARCHIVADO: {
    label: 'Archivado',
    color: 'gray',
    icono: 'Archive',
    descripcion: 'Expediente archivado',
  },
}

// ===== VERIFICACION QR TIPOS =====

export interface ResultadoVerificacionQR {
  valido: boolean
  estado: 'VALIDO' | 'INVALIDO' | 'NO_VIGENTE' | 'ANULADO' | 'ERROR_SERVICIO'
  documento?: {
    tipo: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE'
    numeroDocumento: string
    numeroExpediente: string
    fechaEmision: string
    fechaVencimiento?: string
    estadoVigencia: 'VIGENTE' | 'VENCIDO' | 'ANULADO'
    titularNombres?: string  // Enmascarado: "J. P. G." o "*** SAC"
    razonSocial?: string     // Enmascarado
  }
  mensajeEstado: string
  timestamp: string
  tokenHash?: string  // Para auditoría sin exponer token
}

export interface EventoVerificacionQR {
  id: string
  evento: 'QR_VERIFICACION_INTENTO' | 'QR_VERIFICACION_VALIDA' | 'QR_VERIFICACION_INVALIDA' | 'QR_VERIFICACION_NO_VIGENTE' | 'QR_VERIFICACION_ERROR'
  timestamp: string
  ip: string
  userAgent: string
  tokenHash: string
  documentoId?: string
  resultado: 'VALIDO' | 'INVALIDO' | 'NO_VIGENTE' | 'ERROR'
  notas?: string
}

// ===== AUTENTICACION PERSONAL MUNICIPAL TIPOS =====

export type RoleInterno = 'REGISTRADOR' | 'ADMINISTRADOR'

export interface UsuarioInterno {
  id: string
  usuarioNombre: string  // nombre de usuario (username)
  correoInstitucional: string
  rol: RoleInterno
  nombres: string
  apellidos: string
  activo: boolean
  passwordExpirado?: boolean
  debeChangiarPassword?: boolean
  ultimoLogin?: string
  createdAt: string
  updatedAt: string
}

export interface SesionInterno {
  id: string
  usuarioId: string
  token: string
  expiresAt: string
  ipOrigen: string
  userAgent: string
  activa: boolean
  createdAt: string
}

export interface EventoLoginInterno {
  id: string
  evento: 'LOGIN_INTENTO' | 'LOGIN_EXITOSO' | 'LOGIN_FALLIDO' | 'LOGIN_BLOQUEADO' | 'LOGOUT'
  timestamp: string
  ip: string
  userAgent: string
  usuarioNombre?: string
  resultado: 'OK' | 'FAIL' | 'BLOQUEADO'
  motivo?: string  // sin información sensible
}

export interface ResultadoLoginInterno {
  exitoso: boolean
  mensaje: string
  token?: string
  usuario?: Omit<UsuarioInterno, 'passwordHash'>
  debeChangiarPassword?: boolean
  sesionId?: string
}

// ===== DASHBOARD INTERNO TIPOS =====

export interface KPIDashboard {
  expedientesHoy: number
  expedientesIngreso: number
  expedientesObservados: number
  expedientesVencerSLA: number
  expedientesAsignados: number
}

export interface AlertaOperativa {
  id: string
  tipo: 'VENCIMIENTO_SLA' | 'SIN_MOVIMIENTO' | 'SIN_ASIGNACION' | 'OBSERVACION_PENDIENTE'
  titulo: string
  descripcion: string
  cantidad: number
  nivel: 'warning' | 'critical'
  accion?: {
    label: string
    href: string
  }
}

export interface EventoDashboard {
  id: string
  evento: 'DASHBOARD_VISTA' | 'DASHBOARD_CLICK_REGISTRAR' | 'DASHBOARD_CLICK_BANDEJA' | 'DASHBOARD_CLICK_BUSCAR' | 'DASHBOARD_CLICK_KPI'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  accion?: string
  ip: string
  sessionId: string
}

// ===== BANDEJA INGRESO EXPEDIENTES TIPOS =====

export type EstadoExpediente = 'INGRESADO' | 'EN_REVISIÓN' | 'OBSERVADO' | 'DERIVADO' | 'APROBADO' | 'ARCHIVADO'

export interface FiltrosBandeja {
  numeroExpediente?: string
  tipoTramite?: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'
  canalIngreso?: 'WEB' | 'VENTANILLA'
  fechaDesde?: string
  fechaHasta?: string
  estado?: EstadoExpediente
}

export interface ExpedienteBandeja {
  id: string
  numeroExpediente: string
  fechaIngreso: string
  tiularNombres?: string  // Enmascarado para privacidad
  titularRazonSocial?: string  // Enmascarado
  actividad: string
  giro: string
  giroOtroespecificacion?: string
  tipoTramite: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'
  canalIngreso: 'WEB' | 'VENTANILLA'
  estado: EstadoExpediente
  usuarioAsignado?: string
  ultimaActualizacion: string
}

export interface ResultadoBandeja {
  total: number
  expedientes: ExpedienteBandeja[]
  filtrosAplicados: FiltrosBandeja
}

export interface EventoBandeja {
  id: string
  evento: 'BANDEJA_INGRESO_VISTA' | 'EXPEDIENTE_SELECCIONADO' | 'EXPEDIENTE_EN_REVISION' | 'EXPEDIENTE_OBSERVADO' | 'EXPEDIENTE_DERIVADO' | 'EXPEDIENTE_ARCHIVADO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  ip: string
  sessionId: string
  notas?: string
}

// ===== DETALLE EXPEDIENTE TIPOS =====

export type EstadoRequisito = 'PENDIENTE' | 'ADJUNTADO' | 'OBSERVADO' | 'NO_APLICA'
export type NivelRiesgo = 'BAJO' | 'MEDIO' | 'ALTO' | 'MUY_ALTO'

export interface Requisito {
  id: string
  nombre: string
  tipo: 'GENERAL' | 'ESPECIAL' | 'ITSE'
  obligatorio: boolean
  estado: EstadoRequisito
  documentoId?: string
  observaciones?: string
}

export interface Documento {
  id: string
  nombre: string
  tipo: string
  requisitoId: string
  fechaCarga: string
  usuarioCarga: string
  urlDescarga: string
}

export interface EventoHistorialExpediente {
  id: string
  evento: string
  usuario: string
  timestamp: string
  comentario?: string
  cambioEstado?: {
    anterior: EstadoExpediente
    nuevo: EstadoExpediente
  }
}

export interface ExpedienteDetalle {
  id: string
  numeroExpediente: string
  estado: EstadoExpediente
  tipoTramite: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'
  fechaIngreso: string
  horaIngreso: string
  canalIngreso: 'WEB' | 'VENTANILLA'
  
  // Sección 2: Titular y solicitante
  titular: {
    tipoPersona: 'NATURAL' | 'JURIDICA'
    nombres?: string
    apellidos?: string
    razonSocial?: string
    documentoEnmascarado: string  // DNI o RUC parcialmente visible
    correo: string
    telefono: string
  }
  
  solicitante?: {
    nombre: string
    rol: 'REPRESENTANTE' | 'APODERADO'
    correo: string
    telefono: string
  }
  
  // Sección 3: Establecimiento
  establecimiento: {
    direccion: string
    referencia?: string
    areaMts2: number
    aforo?: number
    numeroPisos: number
    observacionesAdministrado?: string
    requiereRevision: boolean
  }
  
  // Sección 4: Actividad/Giro
  actividad: {
    tipo: string  // Macro categoría
    giroPrincipal: string
    actividadesSecundarias?: string[]
    otraEspecificacion?: string
  }
  
  // Sección 5: Nivel de riesgo
  nivelRiesgo: {
    estado: 'ESTIMADO' | 'CALCULADO'
    valor: NivelRiesgo
  }

  // Sección 5b: ITSE Previa Obligatoria (ARQ-004)
  requisitoITSE?: {
    requiere: 'NO_REQUIERE' | 'ITSE_POSTERIOR' | 'ITSE_PREVIA'
    requiereItsePreviaObl: boolean
  }

  inspectionTecnica?: {
    requiereItsePrevia: boolean
    nivelRiesgo: NivelRiesgo
    resultadoITSE: null | 'conforme' | 'no_conforme'
    fechaResultado?: string
    observacionesITSE?: string
    // ARQ-007: Solo mantiene el último resultado (RB-ARQ-700)
    // Registrar nueva inspección sobrescribe anterior (RB-ARQ-701)
    // No se gestionan múltiples inspecciones en el demo
  }

  // Sección 5c: Evaluación Técnica Municipal (ARQ-005)
  evaluacionTecnica?: {
    estadoEvaluacion: 'PENDIENTE' | 'CONFORME' | 'NO_CONFORME'
    fechaEvaluacion?: string
    evaluadorId?: string
    observacionesTecnicas?: string
  }
  
  // Sección 6: Checklist
  requisitos: Requisito[]
  
  // Sección 7: Documentos
  documentos: Documento[]
  
  // Sección 8: Historial
  historial: EventoHistorialExpediente[]
  
  // Metadata
  usuarioAsignado?: string
  bloqueadoPor?: string
  ultimaActualizacion: string
}

export interface EventoDetalleExpediente {
  id: string
  evento: 'EXPEDIENTE_DETALLE_VISTA' | 'EXPEDIENTE_PASO_REVISION' | 'EXPEDIENTE_OBSERVADO' | 'EXPEDIENTE_DERIVADO' | 'EXPEDIENTE_ARCHIVADO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  detalles?: Record<string, any>
  ip: string
  sessionId: string
}

// ===== OBSERVACION EXPEDIENTE TIPOS =====

export type TipoObservacion = 'DOCUMENTO_INCOMPLETO' | 'DOCUMENTO_INCORRECTO' | 'DOCUMENTO_ILEGIBLE' | 'INFORMACION_INCONSISTENTE' | 'OTRO'

export type AccionRequerida = 'ADJUNTAR_DOCUMENTO' | 'REEMPLAZAR_DOCUMENTO' | 'ACLARAR_INFORMACION'

export interface ObservacionRequisito {
  id: string
  requisitoId: string
  requisitNombre: string
  tipoObservacion: TipoObservacion
  otraEspecificacion?: string
  descripcion: string
  accionRequerida: AccionRequerida
  estado: 'PENDIENTE_SUBSANACION' | 'SUBSANADA' | 'RECHAZADA'
  createdAt: string
}

export interface RegistroObservaciones {
  id: string
  expedienteId: string
  numeroExpediente: string
  requisitosObservados: ObservacionRequisito[]
  comentarioGeneral?: string
  usuarioRegistrador: string
  timestamp: string
  estadoAnterior: EstadoExpediente
  estadoNuevo: 'OBSERVADO'
}

export interface EventoObservacion {
  id: string
  evento: 'OBSERVACION_VISTA' | 'OBSERVACION_REQUISITO_SELECCIONADO' | 'OBSERVACION_REGISTRADA' | 'EXPEDIENTE_CAMBIO_ESTADO_OBSERVADO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  requisitoId?: string
  accion: string
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  ip: string
  sessionId: string
}

// ===== BANDEJA OBSERVADOS TIPOS =====

export type EstadoSubsanacion = 'OBSERVADO' | 'SUBSANADO' | 'EN_REEVALUACION' | 'RECHAZADO'

export interface SubsanacionExpediente {
  id: string
  expedienteId: string
  observacionId: string
  requisitoId: string
  documentoAdjunto?: string
  descripcion: string
  fechaEnvio: string
  estado: EstadoSubsanacion
}

export interface ExpedienteObservadoBandeja {
  id: string
  numeroExpediente: string
  fechaObservacion: string
  titularNombres?: string
  titularRazonSocial?: string
  tipoTramite: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'
  estado: EstadoSubsanacion
  diasTranscurridos: number
  plazoVencido: boolean
  subsanaciones: SubsanacionExpediente[]
  requisitosPendientes: number
  requisitosSusbsanados: number
}

export interface FiltrosObservados {
  numeroExpediente?: string
  titularNombre?: string
  tipoTramite?: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'
  estadoSubsanacion?: EstadoSubsanacion
  fechaDesde?: string
  fechaHasta?: string
}

export interface ResultadoBandejaObservados {
  total: number
  expedientes: ExpedienteObservadoBandeja[]
  filtrosAplicados: FiltrosObservados
}

export interface EventoBandejaObservados {
  id: string
  evento: 'BANDEJA_OBSERVADOS_VISTA' | 'SUBSANACION_DETECTADA' | 'SUBSANACION_REVISADA' | 'EXPEDIENTE_REOBSERVADO' | 'EXPEDIENTE_PASO_REVISION_DESDE_OBSERVADO' | 'EXPEDIENTE_ARCHIVADO_OBSERVADO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  ip: string
  sessionId: string
  detalles?: Record<string, any>
}

// ===== REVISION SUBSANACION TIPOS =====

export type ResultadoEvaluacion = 'CONFORME' | 'NO_CONFORME'

export interface EvaluacionRequisito {
  requisitoId: string
  requisitoNombre: string
  resultado: ResultadoEvaluacion
  comentarioInterno?: string
}

export interface RevisionSubsanacion {
  id: string
  expedienteId: string
  observacionId: string
  numeroExpediente: string
  estado: 'PENDIENTE' | 'EVALUADA' | 'APROBADA' | 'RECHAZADA'
  
  // Observaciones originales
  observacionesOriginales: {
    requisitoId: string
    requisitoNombre: string
    tipoObservacion: TipoObservacion
    descripcion: string
    accionRequerida: AccionRequerida
    fechaObservacion: string
    usuarioRegistrador: string
  }[]
  
  // Subsanaciones recibidas
  subsanacionesRecibidas: {
    requisitoId: string
    tipoAccion: 'ADJUNTADO' | 'REEMPLAZADO' | 'ACLARADO'
    documentos: {
      id: string
      nombre: string
      tipo: string
      tamaño: number
      fechaCarga: string
      urlDescarga: string
    }[]
    comentarioAdministrado?: string
    fechaEnvio: string
  }[]
  
  // Evaluación del registrador
  evaluacion: {
    requisitos: EvaluacionRequisito[]
    fechaEvaluacion?: string
    usuarioEvaluo?: string
    accionFinal?: 'ACEPTAR_SUBSANACION' | 'GENERAR_NUEVA_OBSERVACION' | 'ARCHIVAR'
  }
  
  // Comparación
  comparacion: {
    requisitoId: string
    observacionResumen: string
    subsanacionRecibida: string
    indicadorCumplimiento: 'CUMPLE' | 'NO_CUMPLE' | 'PARCIAL'
  }[]
  
  // Metadata
  timestampCreacion: string
  timestampUltimaActualizacion: string
}

export interface EventoRevisionSubsanacion {
  id: string
  evento: 'SUBSANACION_REVISION_VISTA' | 'SUBSANACION_EVALUADA' | 'SUBSANACION_APROBADA' | 'SUBSANACION_RECHAZADA' | 'EXPEDIENTE_CAMBIO_ESTADO_POST_SUBSANACION'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  detalles?: {
    requisitosTotales?: number
    requisitosConformes?: number
    accionFinal?: string
  }
  ip: string
  sessionId: string
}

// ===== DERIVACION AREA TECNICA TIPOS =====

export type AreaTecnica = 'DESARROLLO_URBANO' | 'DEFENSA_CIVIL_ITSE' | 'SALUD' | 'COMERCIALIZACION' | 'OTRA'

export type PrioridadDerivacion = 'NORMAL' | 'ALTA' | 'URGENTE'

export interface Evaluador {
  id: string
  nombre: string
  apellido: string
  cargo: string
  areaTecnica: AreaTecnica
  estado: 'ACTIVO' | 'INACTIVO'
  cargaLaboral: number // Expedientes asignados
}

export interface DerivacionExpediente {
  id: string
  expedienteId: string
  numeroExpediente: string
  
  // Derivación
  areaTecnicaDestino: AreaTecnica
  evaluadorAsignado?: Evaluador
  prioridad: PrioridadDerivacion
  motivoDerivacion: string
  
  // Control
  estado: 'EN_REVISION' | 'EN_EVALUACION'
  fechaDerivacion: string
  usuarioDeriva: string
  usuarioRecibe?: string
  
  // Metadata
  timestamp: string
}

export interface EventoDerivacion {
  id: string
  evento: 'DERIVACION_VISTA' | 'AREA_TECNICA_SELECCIONADA' | 'EXPEDIENTE_DERIVADO_EVALUACION' | 'EXPEDIENTE_CAMBIO_ESTADO_EN_EVALUACION'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  areaTecnica?: AreaTecnica
  evaluadorId?: string
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  ip: string
  sessionId: string
}

// ===== BANDEJA EVALUACION TIPOS =====

export interface ExpedienteEnEvaluacion {
  id: string
  numeroExpediente: string
  fechaPaseEvaluacion: string
  titularNombres?: string
  titularRazonSocial?: string
  tipoTramite: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'
  nivelRiesgo: 'BAJO' | 'MEDIO' | 'ALTO'
  prioridad: PrioridadDerivacion
  areaTecnicaAsignada: AreaTecnica
  evaluadorAsignado?: {
    id: string
    nombre: string
    apellido: string
  }
  diasEnEvaluacion: number
  evaluacionIniciada: boolean
  tiempoEstimado?: number // en horas
}

export interface BandejaEvaluacionResultado {
  total: number
  expedientes: ExpedienteEnEvaluacion[]
  filtrosAplicados: FiltrosBandejaEvaluacion
  estadisticas: {
    normal: number
    alta: number
    urgente: number
  }
}

export interface FiltrosBandejaEvaluacion {
  numeroExpediente?: string
  titularNombre?: string
  tipoTramite?: 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'
  nivelRiesgo?: 'BAJO' | 'MEDIO' | 'ALTO'
  prioridad?: PrioridadDerivacion
  fechaDesde?: string
  fechaHasta?: string
}

// ===== EVALUACION TECNICA TIPOS =====

export type ResultadoEvaluacionTecnica = 'CONFORME' | 'NO_CONFORME' | 'APROBADO'

export type MotivoNoConforme = 'INCUMPLE_ESPECIFICACION' | 'DOCUMENTO_INVALIDO' | 'DOCUMENTO_INCOMPLETO' | 'NO_CORRESPONDE_GIRO' | 'OTRO'

export interface EvaluacionRequisitoTecnica {
  requisitoId: string
  requisitoNombre: string
  documentosAdjuntos: {
    id: string
    nombre: string
    tipo: string
    tamaño: number
    fechaCarga: string
    urlDescarga: string
  }[]
  estadoPrevio: 'ADJUNTADO' | 'SUBSANADO'
  resultadoEvaluacion: 'CONFORME' | 'NO_CONFORME'
  
  // Observación t��cnica (solo si NO_CONFORME)
  motivoNoConforme?: MotivoNoConforme
  detalleMotivo?: string // Si OTRO
  comentarioTecnico?: string
  
  // Metadata
  evaluadoPor?: string
  fechaEvaluacion?: string
}

export interface EvaluacionTecnicaExpediente {
  id: string
  expedienteId: string
  numeroExpediente: string
  
  // Información del expediente
  estado: 'EN_EVALUACION' | 'EVALUADA' | 'APROBADA' | 'OBSERVADA'
  iniciadaEn: string
  finalizadaEn?: string
  
  // Evaluación
  evaluacionRequisitos: EvaluacionRequisitoTecnica[]
  conclusionTecnicaGlobal: ResultadoEvaluacionTecnica
  comentarioTecnicoGeneral?: string
  
  // Validación de coherencia
  coherenciaValidada: boolean
  requisitosSinEvaluar?: number
  
  // Metadata
  evaluador: {
    id: string
    nombre: string
    apellido: string
  }
  timestamp: string
}

export interface EventoEvaluacionTecnica {
  id: string
  evento: 'EXPEDIENTE_DETALLE_EVALUACION_VISTA' | 'REQUISITO_EVALUADO' | 'EVALUACION_TECNICA_REGISTRADA' | 'EXPEDIENTE_CAMBIO_ESTADO_APROBADO' | 'EXPEDIENTE_CAMBIO_ESTADO_OBSERVADO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  requisitoId?: string
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  detalles?: {
    requisitosTotales?: number
    requisitosConformes?: number
    requisitosNoConformes?: number
    resultadoFinal?: ResultadoEvaluacionTecnica
  }
  ip: string
  sessionId: string
}

// ===== RESULTADO EVALUACION TECNICA TIPOS =====

export type ResultadoFinalExpediente = 'APROBADO' | 'OBSERVADO' | 'NO_APROBADO'

export interface ResultadoEvaluacionTecnicaFinal {
  id: string
  expedienteId: string
  numeroExpediente: string
  
  // Resumen (solo lectura)
  requisitosTotales: number
  requisitosConformes: number
  requisitosNoConformes: number
  evaluador: {
    id: string
    nombre: string
    apellido: string
  }
  fechaEvaluacion: string
  
  // Resultado y decisión
  resultadoFinal: ResultadoFinalExpediente
  sustentoDeCision: string
  observacionesGeneradas?: string
  
  // Control
  estado: 'PENDIENTE_FORMALIZACION' | 'FORMALIZADO'
  confirmadaEn?: string
  confirmadoPor?: string
  
  // Metadata
  timestamp: string
}

export interface EventoResultadoEvaluacion {
  id: string
  evento: 'RESULTADO_EVALUACION_VISTA' | 'RESULTADO_EVALUACION_CONFIRMADO' | 'EXPEDIENTE_CAMBIO_ESTADO_APROBADO' | 'EXPEDIENTE_CAMBIO_ESTADO_OBSERVADO' | 'EXPEDIENTE_CAMBIO_ESTADO_NO_APROBADO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  resultadoFinal?: ResultadoFinalExpediente
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  detalles?: {
    requisitosTotales?: number
    requisitosConformes?: number
    requisitosSinEvaluar?: number
  }
  ip: string
  sessionId: string
}

// ===== EMISION DE DOCUMENTO TIPOS =====

export type TipoDocumentoEmision = 'LICENCIA_FUNCIONAMIENTO' | 'ITSE' | 'LICENCIA_ITSE'

export type PlantillaDocumento = 'PLANTILLA_ESTANDAR' | 'PLANTILLA_ESPECIAL'

export interface DocumentoEmitido {
  id: string
  expedienteId: string
  numeroExpediente: string
  
  // Documento
  numeroDocumento: string
  tipoDocumento: TipoDocumentoEmision
  plantillaUtilizada: PlantillaDocumento
  
  // Contenido (solo lectura)
  titular: {
    nombre: string
    razonSocial?: string
    ruc: string
  }
  direccion: string
  actividad: string
  nivelRiesgo: string
  area?: number
  aforo?: number
  
  // QR y verificación
  codigoQR: string
  urlVerificacion: string
  
  // Vigencia
  fechaEmision: string
  fechaVigencia?: string
  
  // Control
  estado: 'GENERADO' | 'DESCARGADO' | 'VENCIDO'
  emitidoPor: {
    id: string
    nombre: string
    apellido: string
  }
  urlDescarga: string
  
  // Metadata
  timestamp: string
}

export interface EventoEmisionDocumento {
  id: string
  evento: 'EMISION_DOCUMENTO_VISTA' | 'DOCUMENTO_GENERADO' | 'DOCUMENTO_QR_GENERADO' | 'EXPEDIENTE_CAMBIO_ESTADO_EMITIDO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  numeroDocumento?: string
  tipoDocumento?: TipoDocumentoEmision
  estadoAnterior?: EstadoExpediente
  estadoNuevo?: EstadoExpediente
  accion: string
  detalles?: {
    plantilla?: PlantillaDocumento
    qrGenerado?: boolean
    urlVerificacion?: string
  }
  ip: string
  sessionId: string
}

// ===== CONFIRMACION EMISION DOCUMENTO TIPOS =====

export interface ConfirmacionEmisionDocumento {
  id: string
  expedienteId: string
  numeroExpediente: string
  numeroDocumento: string
  
  // Documento
  tipoDocumento: TipoDocumentoEmision
  estado: 'EMITIDO'
  
  // Datos consolidados (solo lectura)
  titular: {
    nombre: string
    razonSocial?: string
  }
  actividad: string
  direccion: string
  nivelRiesgo: string
  fechaEmision: string
  fechaVigencia: string
  
  // QR
  codigoQR: string
  urlVerificacion: string
  
  // Notificaciones
  notificacionEnviada: boolean
  correoDestinatario?: string
  ultimoReenvio?: string
  
  // Control
  descargasInternas: number
  emitidoPor: {
    id: string
    nombre: string
    apellido: string
  }
  
  // Metadata
  timestamp: string
}

export interface EventoConfirmacionEmision {
  id: string
  evento: 'CONFIRMACION_EMISION_VISTA' | 'DOCUMENTO_DESCARGADO_INTERNO' | 'NOTIFICACION_REENVIADA' | 'VERIFICACION_QR_GENERADA'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  expedienteId: string
  numeroDocumento: string
  accion: string
  detalles?: {
    correoDestinatario?: string
    estadoNotificacion?: 'EXITOSA' | 'FALLIDA'
    razonFalla?: string
  }
  ip: string
  sessionId: string
}

// ===== BANDEJA EMITIDOS TIPOS =====

export interface FiltrosBandejaEmitidos {
  numeroExpediente?: string
  numeroDocumento?: string
  titularNombre?: string
  tipoDocumento?: TipoDocumentoEmision
  fechaDesde?: string
  fechaHasta?: string
  canal?: 'WEB' | 'VENTANILLA'
}

export interface ItemBandejaEmitidos {
  expedienteId: string
  numeroExpediente: string
  numeroDocumento: string
  titular: string
  tipoDocumento: TipoDocumentoEmision
  fechaEmision: string
  canal: 'WEB' | 'VENTANILLA'
  estado: 'EMITIDO'
  correoDestinatario: string
  descargasInternas: number
  urlDescarga: string
}

export interface EventoBandejaEmitidos {
  id: string
  evento: 'BANDEJA_EMITIDOS_VISTA' | 'LISTADO_FILTRADO' | 'DOCUMENTO_EMITIDO_VISUALIZADO'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  accion: string
  detalles?: {
    totalRegistros?: number
    filtrosAplicados?: FiltrosBandejaEmitidos
    cantidadResultados?: number
  }
  ip: string
  sessionId: string
}

// ===== REGISTRO SOLICITUD VENTANILLA TIPOS =====

export interface EventoRegistroVentanilla {
  id: string
  evento: 'REGISTRO_SOLICITUD_VENTANILLA_ABIERTO' | 'SOLICITUD_VENTANILLA_CREADA' | 'EXPEDIENTE_CREADO_VENTANILLA'
  timestamp: string
  usuarioId: string
  rol: RoleInterno
  numeroExpediente?: string
  expedienteId?: string
  accion: string
  detalles?: {
    canal: 'VENTANILLA'
    tipoProcedimiento?: string
    tipoPersona?: string
  }
  ip: string
  sessionId: string
}

// Tipos de negocio disponibles
export const BUSINESS_TYPES: BusinessType[] = [
  {
    id: '1',
    name: 'Farmacia',
    riskLevel: 'bajo',
    description: 'Farmacias y boticas',
  },
  {
    id: '2',
    name: 'Comercio General',
    riskLevel: 'bajo',
    description: 'Tiendas de ropa, accesorios, electrónica, etc.',
  },
  {
    id: '3',
    name: 'Restaurante/Cafetería',
    riskLevel: 'medio',
    description: 'Establecimientos de comida y bebida',
  },
  {
    id: '4',
    name: 'Salón de Belleza',
    riskLevel: 'bajo',
    description: 'Peluquería y servicios de belleza',
  },
  {
    id: '5',
    name: 'Taller Mecánico',
    riskLevel: 'alto',
    description: 'Talleres de reparación de vehículos',
  },
  {
    id: '6',
    name: 'Clínica/Centro Médico',
    riskLevel: 'muy_alto',
    description: 'Establecimientos de salud',
  },
  {
    id: '7',
    name: 'Gimnasio',
    riskLevel: 'medio',
    description: 'Centro de fitness y actividades deportivas',
  },
  {
    id: '8',
    name: 'Hotel/Hospedaje',
    riskLevel: 'alto',
    description: 'Establecimiento de hospedaje',
  },
]

// Requisitos por nivel de riesgo
export const REQUIREMENTS_BY_RISK = {
  bajo: [
    'Solicitud con car��cter de Declaración Jurada (RUC, DNI o carnet de extranjería)',
    'Vigencia de Poder de representante legal (Persona Jurídica)',
    'Carta Poder si es representante del titular',
    'Recibo de pago',
  ],
  medio: [
    'Copia simple título profesional vigente (para servicios relacionados con la salud)',
    'Informar número de estacionamiento según norma vigente',
    'Copia de autorización sectorial',
    'Certificado de conformidad OSINERMING (cuando corresponda)',
    'Todos los requisitos del nivel bajo',
  ],
  alto: [
    'Plan de seguridad del establecimiento',
    'Plano de ubicación',
    'Plano de distribución',
    'Plano de instalaciones eléctricas',
    'Plano de señalización y evacuación',
    'Certificado de sistema de puesta tierra profesional',
    'Certificado de operatividad de extintores',
    'Todos los requisitos de nivel bajo',
  ],
  muy_alto: [
    'Plan de seguridad del establecimiento',
    'Plano de ubicación',
    'Plano de distribución',
    'Plano de instalaciones eléctricas',
    'Plano de señalización y evacuación',
    'Certificado de sistema de puesta tierra profesional',
    'Certificado de operatividad de extintores',
    'Autorización de MINSA o sector correspondiente',
    'Estudios de impacto ambiental si corresponde',
    'Todos los requisitos de nivel bajo',
  ],
}
