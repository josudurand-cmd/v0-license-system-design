import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { expedienteId, tipoDocumento, plantilla } = await request.json()

    if (!expedienteId || !tipoDocumento) {
      return NextResponse.json(
        { error: 'Parámetros requeridos faltantes' },
        { status: 400 }
      )
    }

    // Mock: Generar número de documento
    const numeroDocumento = `LIC-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`
    
    // Mock: Generar QR
    const codigoQR = `QR-${numeroDocumento}`
    const urlVerificacion = `https://verificacion.local/documento/${numeroDocumento}`

    // Log auditoría
    console.log('[v0] Auditoria: DOCUMENTO_GENERADO', {
      expedienteId,
      tipoDocumento,
      numeroDocumento,
      plantilla,
      timestamp: new Date(),
    })

    console.log('[v0] Auditoria: DOCUMENTO_QR_GENERADO', {
      expedienteId,
      numeroDocumento,
      codigoQR,
      urlVerificacion,
      timestamp: new Date(),
    })

    return NextResponse.json(
      {
        numeroDocumento,
        codigoQR,
        urlVerificacion,
        fechaEmision: new Date().toISOString(),
        estado: 'GENERADO',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error en emisión:', error)
    return NextResponse.json(
      { error: 'Error al emitir documento' },
      { status: 500 }
    )
  }
}
