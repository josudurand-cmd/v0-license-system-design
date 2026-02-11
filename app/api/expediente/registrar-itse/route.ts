import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { expedienteId, resultado, fechaInspeccion, observacionesITSE, numeroActa, usuarioId } = await request.json()

    if (!expedienteId || !resultado) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // Validación de resultado
    if (!['conforme', 'no_conforme'].includes(resultado)) {
      return NextResponse.json({ error: 'Resultado ITSE inválido' }, { status: 400 })
    }

    // RB-ITSE-400: Registro obligatorio
    // RB-ITSE-401: Inmutabilidad - una vez registrado no se puede cambiar
    // RB-ITSE-402: Coherencia con riesgo (solo aplica si ALTO o MUY ALTO)

    console.log('[v0] Auditoria: RESULTADO_ITSE_REGISTRADO', {
      expedienteId,
      resultado,
      fechaInspeccion,
      numeroActa,
      usuarioId,
      timestamp: new Date(),
    })

    // Mock: simular guardado
    const respuesta = {
      success: true,
      expedienteId,
      resultadoITSE: resultado,
      mensaje:
        resultado === 'conforme'
          ? 'Resultado conforme registrado. Se habilita emisión de licencia.'
          : 'Resultado no conforme registrado. Se requiere subsanación.',
      etapa:
        resultado === 'conforme'
          ? 'APROBADO' // Ahora puede emitirse
          : 'OBSERVADO', // Bloquea emisión
    }

    return NextResponse.json(respuesta, { status: 200 })
  } catch (error) {
    console.error('Error al registrar resultado ITSE:', error)
    return NextResponse.json({ error: 'Error al registrar resultado ITSE' }, { status: 500 })
  }
}
