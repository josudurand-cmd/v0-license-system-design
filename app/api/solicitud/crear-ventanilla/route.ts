import { NextRequest, NextResponse } from 'next/server'
import { calcularNivelRiesgo, determinarRequisitoITSE } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { formData, usuarioId } = await request.json()

    if (!formData || !usuarioId) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // RB-INT-160: Igualdad de flujo - mismo flujo que web pero con canal VENTANILLA
    // RB-INT-161: Simulación obligatoria - generar expediente automáticamente
    // RB-INT-162: Redirección obligatoria - devolver datos para ir a detalle
    // ARQ-002: Cálculo automático del nivel de riesgo
    // ARQ-003: Determinación automática de requisito ITSE

    // Generar número de expediente
    const timestamp = Date.now()
    const numeroExpediente = `EXP-2025-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`

    // ARQ-002: Calcular nivel de riesgo basado en datos del establecimiento
    const nivelRiesgoCalculado = calcularNivelRiesgo({
      areaMts2: formData.establecimiento?.areaMts2 || 0,
      numeroPisos: formData.establecimiento?.numeroPisos || 1,
      tieneGLP: formData.establecimiento?.tieneGLP || false,
      tieneCaldero: formData.establecimiento?.tieneCaldero || false,
      tieneUsuariosNoAutosuficientes: formData.establecimiento?.tieneUsuariosNoAutosuficientes || false,
      categoria: formData.actividad?.tipo || '',
    })

    // ARQ-003: Determinar requisito ITSE automáticamente
    const requisitoITSE = determinarRequisitoITSE(nivelRiesgoCalculado)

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
      nivelRiesgo: {
        estado: 'CALCULADO',
        valor: nivelRiesgoCalculado,
      },
      requisitoITSE: {
        requiere: requisitoITSE.requiere,
        requiereItsePreviaObl: requisitoITSE.requiereItsePreviaoObl,
      },
      fechaIngreso: new Date().toISOString(),
      horaIngreso: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      requisitos: {
        generales: [],
        especiales: [],
        itse: [],
        proceduraTupaId: '',
        nivelRiesgoITSE: nivelRiesgoCalculado === 'BAJO' ? 'bajo' : nivelRiesgoCalculado === 'MEDIO' ? 'medio' : nivelRiesgoCalculado === 'ALTO' ? 'alto' : 'muy_alto',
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
            nivelRiesgo: nivelRiesgoCalculado,
            requisitoITSE: requisitoITSE.requiere,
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
      nivelRiesgoCalculado,
      requisitoITSE: requisitoITSE.requiere,
      timestamp: new Date(),
    })

    console.log('[v0] ARQ-002 & ARQ-003: Determinación de riesgo e ITSE', {
      numeroExpediente,
      areaMts2: formData.establecimiento?.areaMts2,
      numeroPisos: formData.establecimiento?.numeroPisos,
      nivelRiesgo: nivelRiesgoCalculado,
      requisitoITSE: requisitoITSE.requiere,
    })

    // Agregar a mock global para que aparezca en bandeja
    const existentes = sessionStorage.getItem('expedientes_ventanilla') || '[]'
    const lista = JSON.parse(existentes)
    lista.push(expediente)
    sessionStorage.setItem('expedientes_ventanilla', JSON.stringify(lista))

    return NextResponse.json({
      success: true,
      numeroExpediente,
      expedienteId: expediente.id,
      nivelRiesgo: nivelRiesgoCalculado,
      requisitoITSE: requisitoITSE.requiere,
      mensaje: `Solicitud creada exitosamente. Expediente: ${numeroExpediente}`,
    })
  } catch (error) {
    console.error('Error al crear solicitud de ventanilla:', error)
    return NextResponse.json({ error: 'Error al crear la solicitud' }, { status: 500 })
  }
}
