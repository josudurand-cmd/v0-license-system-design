import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { expedienteId, evaluaciones, accionFinal } = body

    console.log('[v0] API: Revisión de subsanación', {
      expedienteId,
      evaluaciones,
      accionFinal,
      timestamp: new Date(),
    })

    // Validaciones
    if (!expedienteId || !evaluaciones || !accionFinal) {
      return NextResponse.json({ error: 'Parámetros incompletos' }, { status: 400 })
    }

    // Mock: Todos los requisitos evaluados
    const requisitoEvaluados = Object.keys(evaluaciones).length
    const requisitoConformes = Object.values(evaluaciones).filter((e: any) => e.resultado === 'CONFORME').length

    // Determinar nuevo estado según decisión
    let nuevoEstado = 'EN_REVISIÓN'
    if (accionFinal === 'GENERAR_NUEVA_OBSERVACION') {
      nuevoEstado = 'OBSERVADO'
    } else if (accionFinal === 'ARCHIVAR') {
      nuevoEstado = 'ARCHIVADO'
    }

    // Mock respuesta
    return NextResponse.json(
      {
        exitoso: true,
        mensaje: 'Evaluación registrada correctamente',
        estadoNuevo: nuevoEstado,
        requisitoEvaluados,
        requisitoConformes,
        accionFinal,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Error en API revisar-subsanacion:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
