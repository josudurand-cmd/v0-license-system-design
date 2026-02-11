import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const numero = searchParams.get('numero')

    if (!numero) {
      return NextResponse.json(
        { error: 'Número de documento requerido' },
        { status: 400 }
      )
    }

    // Log de verificación pública
    console.log('[v0] Auditoria: VERIFICACION_QR_GENERADA', {
      numeroDocumento: numero,
      accion: 'VERIFICACION_PUBLICA',
      timestamp: new Date(),
      ip: request.headers.get('x-forwarded-for') || 'unknown',
    })

    // Mock: Buscar documento
    if (numero.startsWith('LIC-') || numero.startsWith('ITSE-')) {
      const mockDocumento = {
        numeroDocumento: numero,
        tipoDocumento: numero.startsWith('LIC-') ? 'Licencia de Funcionamiento' : 'Certificado ITSE',
        titular: 'Juan Pérez García',
        direccion: 'Av. Principal 123, Lima',
        actividad: 'Restaurante',
        fechaEmision: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        fechaVigencia: new Date(Date.now() + 355 * 24 * 60 * 60 * 1000).toISOString(),
        estado: 'VÁLIDO',
      }

      return NextResponse.json(mockDocumento, { status: 200 })
    } else {
      console.log('[v0] Documento no encontrado:', numero)
      return NextResponse.json(
        { error: 'Documento no encontrado' },
        { status: 404 }
      )
    }
  } catch (error) {
    console.error('Error en verificación de documento:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
