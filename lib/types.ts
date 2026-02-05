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
    'Solicitud con carácter de Declaración Jurada (RUC, DNI o carnet de extranjería)',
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
