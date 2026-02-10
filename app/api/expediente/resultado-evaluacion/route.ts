import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { expedienteId, resultadoFinal, sustentoDeCision, requisitosTotales, requisitosConformes, requisitosNoConformes } = body

    // Validaciones
    if (!expedienteId || !resultadoFinal || !sustentoDeCision) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    // Validación de coherencia
    if (requisitosNoConformes > 0 && resultadoFinal === 'APROBADO') {
      return NextResponse.json(
        { error: 'No puedes aprobar si hay requisitos no conformes' },
        { status: 400 }
      )
    }

    // Simulamos guardar en BD
    console.log('[API] Resultado de evaluación registrado:', {
      expedienteId,
      resultadoFinal,
      sustentoDeCision,
      requisitosTotales,
      requisitosConformes,
      requisitosNoConformes,
      timestamp: new Date().toISOString(),
    })

    // Registrar auditoría
    const eventoTipo =
      resultadoFinal === 'APROBADO'
        ? 'EXPEDIENTE_CAMBIO_ESTADO_APROBADO'
        : resultadoFinal === 'OBSERVADO'
        ? 'EXPEDIENTE_CAMBIO_ESTADO_OBSERVADO'
        : 'EXPEDIENTE_CAMBIO_ESTADO_NO_APROBADO'

    console.log('[API] Evento de auditoría:', {
      tipo: eventoTipo,
      expedienteId,
      timestamp: new Date().toISOString(),
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Resultado de evaluación registrado correctamente',
        expedienteId,
        resultadoFinal,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[API] Error al registrar resultado:', error)
    return NextResponse.json(
      { error: 'Error al registrar resultado de evaluación' },
      { status: 500 }
    )
  }
}
