import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const expedienteId = searchParams.get('id')

    if (!expedienteId) {
      return NextResponse.json(
        { error: 'expediente_id requerido' },
        { status: 400 }
      )
    }

    // Mock: simular obtención de detalle
    const mockDetalle = {
      id: expedienteId,
      numeroExpediente: `EXP-2024-${Math.random().toString().slice(2, 8)}`,
      estado: 'INGRESADO',
      tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
      fechaIngreso: new Date().toISOString().split('T')[0],
      horaIngreso: new Date().toLocaleTimeString('es-PE'),
      canalIngreso: 'WEB',
      
      titular: {
        tipoPersona: 'NATURAL',
        nombres: 'Juan',
        apellidos: 'Pérez García',
        documentoEnmascarado: '12345***',
        correo: 'juan.perez@email.com',
        telefono: '+51 900123456',
      },
      
      establecimiento: {
        direccion: 'Calle Principal 123',
        areaMts2: 85,
        numeroPisos: 2,
        requiereRevision: false,
      },
      
      actividad: {
        tipo: 'Comercio General',
        giroPrincipal: 'Tienda de Ropa',
      },
      
      nivelRiesgo: {
        estado: 'ESTIMADO',
        valor: 'BAJO',
      },
      
      requisitos: 5,
      documentos: 3,
      
      ultimaActualizacion: new Date().toISOString(),
    }

    // Auditoría
    console.log('[v0] API: expediente detalle GET', {
      expedienteId,
      timestamp: new Date(),
    })

    return NextResponse.json(mockDetalle)
  } catch (error) {
    console.error('[v0] Error en API expediente detalle:', error)
    return NextResponse.json(
      { error: 'Error al obtener expediente' },
      { status: 500 }
    )
  }
}
