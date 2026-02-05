import { NextRequest, NextResponse } from 'next/server'

interface AuditLogEntry {
  timestamp: string
  action: string
  accessType: 'CIUDADANO' | 'PERSONAL'
  result: 'SUCCESS' | 'PENDING_AUTH' | 'ERROR'
  ip?: string
  userAgent?: string
  message?: string
  userId?: string
  status?: number
}

// Simular base de datos de logs (en producción usar Supabase)
const auditLogs: AuditLogEntry[] = []

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'

    const logEntry: AuditLogEntry = {
      timestamp: new Date().toISOString(),
      action: body.action,
      accessType: body.accessType,
      result: body.result,
      ip,
      userAgent: body.userAgent,
      message: body.message,
    }

    // Guardar en logs
    auditLogs.push(logEntry)

    console.log('[v0] Audit Log:', {
      evento: logEntry.action,
      tipo_acceso: logEntry.accessType,
      resultado: logEntry.result,
      timestamp: logEntry.timestamp,
      ip: logEntry.ip,
      mensaje: logEntry.message,
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Evento registrado correctamente',
        logId: `LOG_${Date.now()}`,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[v0] Error in audit log:', error)
    return NextResponse.json(
      { success: false, error: 'Error registrando evento' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Opcional: endpoint para obtener logs (solo para admins en producción)
    const limit = request.nextUrl.searchParams.get('limit') || '50'
    const offset = request.nextUrl.searchParams.get('offset') || '0'

    const startIndex = parseInt(offset)
    const endIndex = startIndex + parseInt(limit)

    const paginatedLogs = auditLogs.slice(startIndex, endIndex)

    return NextResponse.json({
      success: true,
      total: auditLogs.length,
      limit: parseInt(limit),
      offset: startIndex,
      logs: paginatedLogs,
    })
  } catch (error) {
    console.error('[v0] Error retrieving audit logs:', error)
    return NextResponse.json(
      { success: false, error: 'Error obteniendo logs' },
      { status: 500 }
    )
  }
}
