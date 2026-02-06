import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

/**
 * POST /api/verificar-documento
 * 
 * Endpoint privado (requiere autenticación) para verificar documento por token
 * Backend utiliza esto para validar tokens QR antes de enviar respuesta pública
 * 
 * RB-QR-01: Valida que documento existe y está emitido
 * RB-QR-02: Valida estado de vigencia
 * RB-QR-04: Rate limiting por IP
 */

interface VerificacionRequest {
  token: string
}

// Mock de documentos para demo
const DOCUMENTOS_MOCK: Record<string, any> = {
  token_valido_1: {
    id: 'doc-001',
    tipo: 'LICENCIA_FUNCIONAMIENTO',
    numeroDocumento: 'LF-2024-000001',
    numeroExpediente: 'EXP-2024-000123',
    fechaEmision: new Date().toISOString(),
    fechaVencimiento: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    estadoVigencia: 'VIGENTE',
    titularNombres: 'Juan Pérez García',
    razonSocial: 'Mi Empresa SAC',
  },
  token_vencido_1: {
    id: 'doc-002',
    tipo: 'LICENCIA_FUNCIONAMIENTO',
    numeroDocumento: 'LF-2024-000002',
    numeroExpediente: 'EXP-2024-000124',
    fechaEmision: new Date(Date.now() - 730 * 24 * 60 * 60 * 1000).toISOString(),
    fechaVencimiento: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    estadoVigencia: 'VENCIDO',
    titularNombres: 'María González López',
  },
}

// Rate limiting simple (en producción usar Redis)
const rateLimitMap = new Map<string, { count: number; timestamp: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (!entry) {
    rateLimitMap.set(ip, { count: 1, timestamp: now })
    return true
  }

  // Reset después de 1 hora
  if (now - entry.timestamp > 3600000) {
    rateLimitMap.set(ip, { count: 1, timestamp: now })
    return true
  }

  // Máx 10 intentos por IP en 1 hora
  if (entry.count >= 10) {
    return false
  }

  entry.count++
  return true
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'

    // RB-QR-04: Rate limiting
    if (!checkRateLimit(ip)) {
      console.log('[API] Rate limit excedido para IP:', ip)
      return NextResponse.json(
        {
          valido: false,
          estado: 'RATE_LIMIT',
          mensajeEstado: 'Demasiados intentos. Por favor intenta más tarde.',
        },
        { status: 429 },
      )
    }

    const body = (await request.json()) as VerificacionRequest

    if (!body.token || typeof body.token !== 'string') {
      return NextResponse.json(
        {
          valido: false,
          estado: 'TOKEN_INVALIDO',
          mensajeEstado: 'Token no válido',
        },
        { status: 400 },
      )
    }

    // RB-QR-01: Buscar documento por token
    const documento = DOCUMENTOS_MOCK[body.token]

    if (!documento) {
      // Auditoría sin exponer detalles
      console.log('[API] Token no encontrado:', btoa(body.token).slice(0, 10) + '***')
      return NextResponse.json({
        valido: false,
        estado: 'INVALIDO',
        mensajeEstado: 'Documento no válido',
      })
    }

    // RB-QR-02: Validar vigencia
    const ahora = new Date()
    const vencimiento = new Date(documento.fechaVencimiento)
    const vigente = ahora < vencimiento

    if (!vigente) {
      return NextResponse.json({
        valido: false,
        estado: 'NO_VIGENTE',
        documento: {
          tipo: documento.tipo,
          numeroDocumento: documento.numeroDocumento,
          numeroExpediente: documento.numeroExpediente,
          fechaEmision: documento.fechaEmision,
          fechaVencimiento: documento.fechaVencimiento,
          estadoVigencia: documento.estadoVigencia,
          titularNombres: documento.titularNombres,
          razonSocial: documento.razonSocial,
        },
        mensajeEstado: 'Este documento no está vigente',
      })
    }

    // Documento válido y vigente
    return NextResponse.json({
      valido: true,
      estado: 'VALIDO',
      documento: {
        tipo: documento.tipo,
        numeroDocumento: documento.numeroDocumento,
        numeroExpediente: documento.numeroExpediente,
        fechaEmision: documento.fechaEmision,
        fechaVencimiento: documento.fechaVencimiento,
        estadoVigencia: documento.estadoVigencia,
        titularNombres: documento.titularNombres,
        razonSocial: documento.razonSocial,
      },
      mensajeEstado: 'Documento válido y vigente',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Error en verificación:', error)
    return NextResponse.json(
      {
        valido: false,
        estado: 'ERROR_SERVICIO',
        mensajeEstado: 'No se pudo verificar el documento',
      },
      { status: 500 },
    )
  }
}
