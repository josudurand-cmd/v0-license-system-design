import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { formData, usuarioId } = await request.json()

    if (!formData || !usuarioId) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // RB-INT-160: Igualdad de flujo - mismo flujo que web pero con canal VENTANILLA
    // RB-INT-161: Simulación obligatoria - generar expediente automáticamente
    // RB-INT-162: Redirección obligatoria - devolver datos para ir a detalle

    // Generar número de expediente
    const timestamp = Date.now()
    const numeroExpediente = `EXP-2025-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`

    // Mock expediente con estado INGRESADO y canal VENTANILLA
    const expediente = {
      id: `EXP-${timestamp}-${usuarioId}`,
      numeroExpediente,
      estado: 'INGRESADO',
      etapa: 'INGRESO',
      canalIngreso: 'VENTANILLA', // Diferencia clave con web
      creadoPorTipo: 'PERSONAL',
      creadoPorSesionId: usuarioId,
      datos: formData,
      fechaIngreso: new Date().toISOString(),
      horaIngreso: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      requisitos: {
        generales: [],
        especiales: [],
        itse: [],
        proceduraTupaId: '',
        nivelRiesgoITSE: 'medio' as const,
      },
      historialEventos: [
        {
          id: `EV-${timestamp}`,
          evento: 'EXPEDIENTE_CREADO_VENTANILLA',
          timestamp: new Date().toISOString(),
          usuarioId,
          rol: 'ENCARGADO_MUNICIPAL',
          accion: 'Expediente creado por ventanilla',
          detalles: {
            numeroExpediente,
            canal: 'VENTANILLA',
          },
          ip: request.headers.get('x-forwarded-for') || 'unknown',
          sessionId: usuarioId,
        },
      ],
    }

    // Log de auditoría
    console.log('[v0] Auditoria: EXPEDIENTE_CREADO_VENTANILLA', {
      numeroExpediente,
      usuarioId,
      channel: 'VENTANILLA',
      timestamp: new Date(),
    })

    // Agregar a mock global para que aparezca en bandeja
    // En v0, esto se simulará con sessionStorage
    const existentes = sessionStorage.getItem('expedientes_ventanilla') || '[]'
    const lista = JSON.parse(existentes)
    lista.push(expediente)
    sessionStorage.setItem('expedientes_ventanilla', JSON.stringify(lista))

    return NextResponse.json({
      success: true,
      numeroExpediente,
      expedienteId: expediente.id,
      mensaje: `Solicitud creada exitosamente. Expediente: ${numeroExpediente}`,
    })
  } catch (error) {
    console.error('Error al crear solicitud de ventanilla:', error)
    return NextResponse.json({ error: 'Error al crear la solicitud' }, { status: 500 })
  }
}
