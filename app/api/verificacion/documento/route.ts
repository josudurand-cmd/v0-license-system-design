import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const numero = searchParams.get('numero')

    if (!numero) {
      return NextResponse.json({ error: 'Número de documento requerido' }, { status: 400 })
    }

    // Validación: formato del código
    if (numero.length < 5 || numero.length > 50) {
      return NextResponse.json({ error: 'Formato de documento inválido' }, { status: 400 })
    }

    // Log de verificación pública (auditoría sin datos sensibles)
    console.log('[v0] Auditoria: VERIFICACION_QR_GENERADA', {
      numeroDocumento: numero.substring(0, 10) + '***', // Enmascarado para auditoría
      accion: 'VERIFICACION_PUBLICA',
      timestamp: new Date(),
      ip: request.headers.get('x-forwarded-for') || 'unknown',
    })

    // RB-PUB-010: Solo documentos EMITIDOS
    // RB-PUB-011: No exponer datos sensibles (no mostrar DNI completo)
    // Mock: Validar que sea un documento emitido
    if (numero.startsWith('LIC-') || numero.startsWith('ITSE-')) {
      const mockDocumento = {
        numeroDocumento: numero,
        numeroExpediente: 'EXP-2024-' + numero.substring(numero.length - 6),
        tipoDocumento:
          numero.startsWith('LIC-') ? 'Licencia de Funcionamiento' : numero.startsWith('ITSE-') ? 'Certificado ITSE' : 'Licencia + ITSE',
        titular: 'Juan Pérez García', // Nombre completo está permitido (es público)
        direccion: 'Av. Principal 123, Lima', // Dirección del establecimiento (pública)
        actividad: 'Restaurante',
        nivelRiesgo: 'MEDIO',
        fechaEmision: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        fechaVigencia: new Date(Date.now() + 355 * 24 * 60 * 60 * 1000).toISOString(),
        estado: 'EMITIDO',
      }

      return NextResponse.json(mockDocumento, { status: 200 })
    } else {
      // RB-PUB-012: Verificación inmutable - no permite edición
      console.log('[v0] Verificacion publica fallida:', numero)
      return NextResponse.json({ error: 'Documento no encontrado en registro de emitidos' }, { status: 404 })
    }
  } catch (error) {
    console.error('Error en verificación pública de documento:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

