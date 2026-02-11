import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { expedienteId, numeroDocumento, correo } = body

    // Validaciones
    if (!expedienteId || !numeroDocumento || !correo) {
      return NextResponse.json(
        { error: 'Faltan parámetros requeridos' },
        { status: 400 }
      )
    }

    // Mock: Enviar notificación
    console.log('[v0] Enviando notificación:', {
      expedienteId,
      numeroDocumento,
      correo,
      timestamp: new Date(),
    })

    // Simular envío de correo (90% éxito)
    const success = Math.random() < 0.9

    if (success) {
      // Registrar evento
      console.log('[v0] Auditoria: NOTIFICACION_REENVIADA', {
        expedienteId,
        numeroDocumento,
        correo,
        estado: 'EXITOSA',
        timestamp: new Date(),
      })

      return NextResponse.json(
        { 
          success: true, 
          message: 'Notificación reenviada exitosamente',
          correo,
        },
        { status: 200 }
      )
    } else {
      console.log('[v0] Auditoria: NOTIFICACION_REENVIADA', {
        expedienteId,
        numeroDocumento,
        correo,
        estado: 'FALLIDA',
        razon: 'Error temporal en servicio de correo',
        timestamp: new Date(),
      })

      return NextResponse.json(
        { 
          success: false, 
          message: 'Error temporal al enviar notificación. Por favor, intenta más tarde.',
        },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error en reenviar-notificacion:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
