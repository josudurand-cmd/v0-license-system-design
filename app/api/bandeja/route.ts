import { NextRequest, NextResponse } from 'next/server'
import type { ResultadoBandeja, FiltrosBandeja } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    // Validar token
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json(
        { error: 'Token requerido' },
        { status: 401 }
      )
    }

    // Obtener filtros desde query params
    const searchParams = request.nextUrl.searchParams
    const filtros: FiltrosBandeja = {
      numeroExpediente: searchParams.get('numeroExpediente') || undefined,
      tipoTramite: (searchParams.get('tipoTramite') as any) || undefined,
      canalIngreso: (searchParams.get('canalIngreso') as any) || undefined,
      fechaDesde: searchParams.get('fechaDesde') || undefined,
      fechaHasta: searchParams.get('fechaHasta') || undefined,
      estado: 'INGRESADO', // RB-INT-020: Solo expedientes INGRESADOS
    }

    // Mock de expedientes (en producción: BD)
    const mockExpedientes = [
      {
        id: 'exp-001',
        numeroExpediente: 'EXP-2025-001',
        fechaIngreso: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        titularRazonSocial: 'Comercial M***',
        tiularNombres: 'J. P. G.',
        actividad: 'Comercio al por mayor',
        giro: 'Almacén',
        tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
        canalIngreso: 'WEB',
        estado: 'INGRESADO',
        ultimaActualizacion: new Date().toISOString(),
      },
      {
        id: 'exp-002',
        numeroExpediente: 'EXP-2025-002',
        fechaIngreso: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        titularRazonSocial: 'Servicios X*** SAC',
        tiularNombres: 'M. R. L.',
        actividad: 'Consultoría empresarial',
        giro: 'Asesoría',
        tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
        canalIngreso: 'VENTANILLA',
        estado: 'INGRESADO',
        ultimaActualizacion: new Date().toISOString(),
      },
      {
        id: 'exp-003',
        numeroExpediente: 'EXP-2025-003',
        fechaIngreso: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        titularRazonSocial: 'Negocio Y***',
        tiularNombres: 'A. C. M.',
        actividad: 'Venta de alimentos',
        giro: 'Restaurante',
        tipoTramite: 'LICENCIA_ITSE',
        canalIngreso: 'WEB',
        estado: 'INGRESADO',
        ultimaActualizacion: new Date().toISOString(),
      },
    ]

    // Aplicar filtros (en producción: query BD)
    let resultado = mockExpedientes

    if (filtros.numeroExpediente) {
      resultado = resultado.filter((e) =>
        e.numeroExpediente
          .toLowerCase()
          .includes(filtros.numeroExpediente!.toLowerCase())
      )
    }

    if (filtros.tipoTramite) {
      resultado = resultado.filter((e) => e.tipoTramite === filtros.tipoTramite)
    }

    if (filtros.canalIngreso) {
      resultado = resultado.filter((e) => e.canalIngreso === filtros.canalIngreso)
    }

    if (filtros.fechaDesde) {
      resultado = resultado.filter(
        (e) => new Date(e.fechaIngreso) >= new Date(filtros.fechaDesde!)
      )
    }

    if (filtros.fechaHasta) {
      resultado = resultado.filter(
        (e) => new Date(e.fechaIngreso) <= new Date(filtros.fechaHasta!)
      )
    }

    // Ordenar por fecha descendente
    resultado.sort(
      (a, b) =>
        new Date(b.fechaIngreso).getTime() - new Date(a.fechaIngreso).getTime()
    )

    const response: ResultadoBandeja = {
      total: resultado.length,
      expedientes: resultado,
      filtrosAplicados: filtros,
    }

    // Auditoría: log de consulta
    console.log('[v0] API: GET /api/bandeja', {
      filtros,
      resultados: resultado.length,
      timestamp: new Date(),
    })

    return NextResponse.json(response)
  } catch (error) {
    console.error('[v0] Error en GET /api/bandeja:', error)
    return NextResponse.json(
      { error: 'Error al consultar bandeja' },
      { status: 500 }
    )
  }
}
