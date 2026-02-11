import { NextRequest, NextResponse } from 'next/server'
import { calcularNivelRiesgo, determinarRequisitoITSE } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { formData, usuarioId } = await request.json()

    if (!formData) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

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

    // Mock expediente con estado PRESENTADO y canal WEB
    const expediente = {
      id: `EXP-${timestamp}-${usuarioId || 'ciudadano'}`,
      numeroExpediente,
      estado: 'PRESENTADO',
      etapa: 'INGRESO',
      canalIngreso: 'WEB',
      creadoPorTipo: 'CIUDADANO',
      creadoPorSesionId: usuarioId || 'anonimo',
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
          evento: 'EXPEDIENTE_CREADO_WEB',
          timestamp: new Date().toISOString(),
          usuarioId: usuarioId || 'anonimo',
          rol: 'CIUDADANO',
          accion: 'Expediente creado por portal web',
          detalles: {
            numeroExpediente,
            canal: 'WEB',
            nivelRiesgo: nivelRiesgoCalculado,
          },
          ip: request.headers.get('x-forwarded-for') || 'unknown',
          sessionId: usuarioId || 'anonimo',
        },
      ],
    }

    // Log de auditoría
    console.log('[v0] Auditoria: EXPEDIENTE_CREADO_WEB', {
      numeroExpediente,
      usuarioId: usuarioId || 'anonimo',
      channel: 'WEB',
      nivelRiesgoCalculado,
      timestamp: new Date(),
    })

    console.log('[v0] ARQ-002: Nivel de riesgo calculado', {
      numeroExpediente,
      areaMts2: formData.establecimiento?.areaMts2,
      numeroPisos: formData.establecimiento?.numeroPisos,
      tieneGLP: formData.establecimiento?.tieneGLP,
      tieneCaldero: formData.establecimiento?.tieneCaldero,
      tieneUsuariosNoAutosuficientes: formData.establecimiento?.tieneUsuariosNoAutosuficientes,
      nivelRiesgo: nivelRiesgoCalculado,
    })

    return NextResponse.json({
      success: true,
      numeroExpediente,
      expedienteId: expediente.id,
      nivelRiesgo: nivelRiesgoCalculado,
      mensaje: `Solicitud presentada exitosamente. Expediente: ${numeroExpediente}`,
    })
  } catch (error) {
    console.error('Error al crear solicitud web:', error)
    return NextResponse.json({ error: 'Error al crear la solicitud' }, { status: 500 })
  }
}
