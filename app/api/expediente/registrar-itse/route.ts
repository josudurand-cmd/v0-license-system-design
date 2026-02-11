import { NextRequest, NextResponse } from 'next/server'
import { generarObservacionITSENoConforme } from '@/lib/utils'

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
    // ARQ-006: Manejo de ITSE No Conforme
    // ARQ-007: Solo último resultado (RB-ARQ-701: Registrar nueva inspección reemplaza anterior)

    console.log('[v0] Auditoria: RESULTADO_ITSE_REGISTRADO', {
      expedienteId,
      resultado,
      fechaInspeccion,
      numeroActa,
      usuarioId,
      timestamp: new Date(),
    })

    // Caso 1: Resultado CONFORME - permite aprobar
    if (resultado === 'conforme') {
      return NextResponse.json({
        success: true,
        expedienteId,
        resultadoITSE: resultado,
        mensaje: 'Resultado conforme registrado. Se habilita aprobación de expediente.',
        cambioEstado: null, // No cambia estado automáticamente, espera aprobación manual
        puedeAprobar: true,
      })
    }

    // Caso 2: Resultado NO CONFORME - genera observación automática (ARQ-006)
    const observacionGenerada = generarObservacionITSENoConforme({
      id: expedienteId,
      numeroExpediente: 'EXP-TEMP', // Se completa en contexto real
      inspectionTecnica: { observacionesITSE },
    })

    console.log('[v0] ARQ-006: ITSE NO CONFORME - Observación automática generada', {
      expedienteId,
      observacionId: observacionGenerada.observacion.id,
      cambioEstado: observacionGenerada.cambioEstado,
      timestamp: new Date(),
    })

    return NextResponse.json({
      success: true,
      expedienteId,
      resultadoITSE: resultado,
      mensaje: 'Resultado no conforme registrado. Se genera observación técnica automática.',
      cambioEstado: observacionGenerada.cambioEstado,
      observacion: observacionGenerada.observacion,
      puedeAprobar: false,
      requiereNuevaInspeccion: true,
      accionSiguiente: {
        titulo: 'Esperando subsanación',
        descripcion: 'El ciudadano debe subsanar las deficiencias y solicitar nueva inspección.',
        plazo: '15 días hábiles',
      },
    })
  } catch (error) {
    console.error('Error al registrar resultado ITSE:', error)
    return NextResponse.json({ error: 'Error al registrar resultado ITSE' }, { status: 500 })
  }
}
