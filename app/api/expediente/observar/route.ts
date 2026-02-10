import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { expedienteId, requisitosObservados, comentarioGeneral } = body

    // RB-INT-040: Validar que haya requisitos observados
    if (!requisitosObservados || requisitosObservados.length === 0) {
      return NextResponse.json(
        { error: 'Debe especificar al menos un requisito observado' },
        { status: 400 }
      )
    }

    // Validar cada observación
    for (const obs of requisitosObservados) {
      if (!obs.requisitoId || !obs.tipoObservacion || !obs.descripcion || !obs.accionRequerida) {
        return NextResponse.json(
          { error: 'Observaciones incompletas' },
          { status: 400 }
        )
      }

      if (obs.descripcion.length > 500) {
        return NextResponse.json(
          { error: 'Descripción excede 500 caracteres' },
          { status: 400 }
        )
      }

      if (obs.tipoObservacion === 'OTRO' && !obs.otraEspecificacion) {
        return NextResponse.json(
          { error: 'Debe especificar tipo de observación "Otro"' },
          { status: 400 }
        )
      }
    }

    console.log('[v0] API: Observaciones registradas', {
      expedienteId,
      cantidadRequisitos: requisitosObservados.length,
      timestamp: new Date(),
    })

    // RB-INT-041: Registrar evento de cambio de estado
    console.log('[v0] Auditoria: EXPEDIENTE_CAMBIO_ESTADO_OBSERVADO', {
      expedienteId,
      estadoAnterior: 'INGRESADO',
      estadoNuevo: 'OBSERVADO',
      timestamp: new Date(),
    })

    // RB-INT-042: Notificación al administrado (opcional en mock)
    console.log('[v0] Notificación enviada al administrado para expediente:', expedienteId)

    return NextResponse.json({
      exitoso: true,
      mensaje: 'Observaciones registradas correctamente',
      expedienteId,
      estadoNuevo: 'OBSERVADO',
      registroId: `obs-${Date.now()}`,
    })
  } catch (error) {
    console.error('[v0] Error en API de observaciones:', error)
    return NextResponse.json(
      { error: 'Error al registrar observaciones' },
      { status: 500 }
    )
  }
}
