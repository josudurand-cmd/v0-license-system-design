import { NextRequest, NextResponse } from 'next/server'
import { validarEmision } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { expedienteId, numeroExpediente, usuarioId } = await request.json()

    if (!expedienteId || !numeroExpediente || !usuarioId) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // Simulación: obtener expediente
    const mockExpediente = {
      id: expedienteId,
      numeroExpediente,
      estado: 'APROBADO',
      requesitoITSE: {
        requiereItsePreviaObl: true, // Suponer que requiere ITSE previa
      },
      inspectionTecnica: {
        resultadoITSE: null, // Aún no hay resultado
      },
    }

    // ARQ-004: Validar si se puede emitir
    const validacion = validarEmision(mockExpediente)

    if (!validacion.puedeEmitir) {
      console.log('[v0] Auditoría: INTENTO_EMISION_BLOQUEADO_POR_ITSE', {
        numeroExpediente,
        usuarioId,
        motivo: validacion.motivo,
        timestamp: new Date(),
      })

      return NextResponse.json(
        {
          success: false,
          error: 'No se puede emitir',
          motivo: validacion.motivo,
          advertencia: validacion.advertencia,
        },
        { status: 403 }
      )
    }

    // ARQ-004: Validación pasada, continuar con emisión
    const numeroDocumento = `LIC-${Date.now()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`

    console.log('[v0] Auditoría: DOCUMENTO_EMITIDO_EXITOSAMENTE', {
      numeroExpediente,
      numeroDocumento,
      usuarioId,
      timestamp: new Date(),
      itsePreviaObl: mockExpediente.requesitoITSE.requiereItsePreviaObl,
      itseResultado: mockExpediente.inspectionTecnica.resultadoITSE,
    })

    return NextResponse.json({
      success: true,
      numeroDocumento,
      numeroExpediente,
      mensaje: 'Licencia emitida exitosamente',
    })
  } catch (error) {
    console.error('Error al emitir documento:', error)
    return NextResponse.json({ error: 'Error al emitir' }, { status: 500 })
  }
}
