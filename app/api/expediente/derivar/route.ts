import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { expedienteId, areaTecnica, evaluadorId, prioridad, motivo } = body

    if (!expedienteId || !areaTecnica || !motivo) {
      return NextResponse.json({ error: 'Faltan datos obligatorios' }, { status: 400 })
    }

    console.log('[v0] Auditoria: EXPEDIENTE_DERIVADO_EVALUACION', {
      expedienteId,
      areaTecnica,
      evaluadorId,
      prioridad,
      timestamp: new Date(),
    })

    // Mock: Simular derivación
    const resultado = {
      id: `deriv-${expedienteId}`,
      expedienteId,
      areaTecnica,
      evaluadorId,
      prioridad,
      motivo,
      estado: 'EN_EVALUACION',
      timestamp: new Date(),
    }

    return NextResponse.json(resultado, { status: 201 })
  } catch (error) {
    console.error('Error en derivación:', error)
    return NextResponse.json({ error: 'Error al derivar expediente' }, { status: 500 })
  }
}
