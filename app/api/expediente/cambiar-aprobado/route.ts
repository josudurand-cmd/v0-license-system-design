import { NextRequest, NextResponse } from 'next/server'
import { validarTransicionAprobado } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { expedienteId, numeroExpediente, expediente, usuarioId } = await request.json()

    if (!expedienteId || !expediente) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // ARQ-005: Validar transición a APROBADO
    const validacion = validarTransicionAprobado({
      estado: expediente.estado,
      evaluacionTecnica: expediente.evaluacionTecnica,
      requesitoITSE: expediente.requesitoITSE,
      inspectionTecnica: expediente.inspectionTecnica,
      requisitos: expediente.requisitos,
    })

    if (!validacion.puedeAprobar) {
      console.log('[v0] Auditoria: CAMBIO_ESTADO_BLOQUEADO', {
        numeroExpediente,
        razon: validacion.razon,
        motivo: validacion.motivo,
        usuarioId,
        timestamp: new Date(),
      })

      return NextResponse.json(
        {
          success: false,
          error: 'No se puede cambiar estado a APROBADO',
          motivo: validacion.motivo,
          razon: validacion.razon,
          tipo: validacion.tipo,
        },
        { status: 400 }
      )
    }

    // Actualizar estado a APROBADO
    const expedienteActualizado = {
      ...expediente,
      estado: 'APROBADO',
      ultimaActualizacion: new Date().toISOString(),
    }

    // Agregar evento al historial
    if (!expedienteActualizado.historialEventos) {
      expedienteActualizado.historialEventos = []
    }

    expedienteActualizado.historialEventos.push({
      id: `EV-${Date.now()}`,
      evento: 'EXPEDIENTE_APROBADO',
      timestamp: new Date().toISOString(),
      usuarioId,
      rol: 'EVALUADOR',
      accion: 'Expediente cambió a estado APROBADO',
      detalles: {
        numeroExpediente,
        motivoAprobacion: 'Evaluación conforme' + (expediente.inspectionTecnica?.resultadoITSE === 'conforme' ? ' + ITSE conforme' : ''),
        requiereItsePrevia: expediente.requesitoITSE?.requiereItsePreviaObl || false,
      },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      sessionId: usuarioId,
    })

    console.log('[v0] Auditoria: EXPEDIENTE_CAMBIO_APROBADO', {
      numeroExpediente,
      evaluacionConforme: expediente.evaluacionTecnica?.estadoEvaluacion === 'CONFORME',
      itseConforme: expediente.inspectionTecnica?.resultadoITSE === 'conforme',
      usuarioId,
      timestamp: new Date(),
    })

    // Mock: guardar en sessionStorage
    const existentes = sessionStorage.getItem('expedientes_aprobados') || '[]'
    const lista = JSON.parse(existentes)
    lista.push(expedienteActualizado)
    sessionStorage.setItem('expedientes_aprobados', JSON.stringify(lista))

    return NextResponse.json({
      success: true,
      numeroExpediente,
      estado: 'APROBADO',
      mensaje: 'Expediente aprobado exitosamente',
    })
  } catch (error) {
    console.error('Error al cambiar estado a aprobado:', error)
    return NextResponse.json({ error: 'Error al procesar solicitud' }, { status: 500 })
  }
}
