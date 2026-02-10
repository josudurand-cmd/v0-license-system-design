import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token_interno')?.value
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Mock: Expedientes observados del registrador
    const mockExpedientes = [
      {
        id: 'exp-001',
        numeroExpediente: 'EXP-2024-001234',
        fechaObservacion: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        titularNombres: 'Juan Pérez G.',
        tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
        estado: 'OBSERVADO',
        diasTranscurridos: 5,
        plazoVencido: false,
        subsanaciones: [],
        requisitosPendientes: 2,
        requisitosSusbsanados: 1,
      },
      {
        id: 'exp-002',
        numeroExpediente: 'EXP-2024-001235',
        fechaObservacion: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        titularNombres: 'María López C.',
        tipoTramite: 'ITSE',
        estado: 'SUBSANADO',
        diasTranscurridos: 12,
        plazoVencido: true,
        subsanaciones: [{ id: 's1', expedienteId: 'exp-002', observacionId: 'obs1', requisitoId: 'req1', descripcion: 'Documento reemplazado', fechaEnvio: new Date().toISOString(), estado: 'SUBSANADO' }],
        requisitosPendientes: 0,
        requisitosSusbsanados: 3,
      },
    ]

    console.log('[v0] API: BANDEJA_OBSERVADOS_GET', {
      total: mockExpedientes.length,
      timestamp: new Date(),
    })

    return NextResponse.json({
      total: mockExpedientes.length,
      expedientes: mockExpedientes,
      filtrosAplicados: {},
    })
  } catch (error) {
    console.error('[v0] Error en bandeja observados API:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
