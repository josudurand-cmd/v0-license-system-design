import { type NextRequest, NextResponse } from 'next/server'
import type { ItemBandejaEmitidos, FiltrosBandejaEmitidos } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const { numeroExpediente, numeroDocumento, titularNombre, tipoDocumento, canal } = (await req.json()) as FiltrosBandejaEmitidos

    // Mock: Listar expedientes emitidos
    const allExpedientes: ItemBandejaEmitidos[] = [
      {
        expedienteId: 'exp1',
        numeroExpediente: 'EXP-2024-001234',
        numeroDocumento: 'LIC-1706234567-ABC123',
        titular: 'Juan Pérez García',
        tipoDocumento: 'LICENCIA_FUNCIONAMIENTO',
        fechaEmision: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        canal: 'WEB',
        estado: 'EMITIDO',
        correoDestinatario: 'juan@example.com',
        descargasInternas: 2,
        urlDescarga: '/documentos/LIC-1706234567-ABC123.pdf',
      },
      {
        expedienteId: 'exp2',
        numeroExpediente: 'EXP-2024-001235',
        numeroDocumento: 'ITSE-1706234568-DEF456',
        titular: 'María Rodriguez López',
        tipoDocumento: 'ITSE',
        fechaEmision: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        canal: 'VENTANILLA',
        estado: 'EMITIDO',
        correoDestinatario: 'maria@example.com',
        descargasInternas: 1,
        urlDescarga: '/documentos/ITSE-1706234568-DEF456.pdf',
      },
      {
        expedienteId: 'exp3',
        numeroExpediente: 'EXP-2024-001236',
        numeroDocumento: 'LIC-ITSE-1706234569-GHI789',
        titular: 'Carlos Mendez Flores',
        tipoDocumento: 'LICENCIA_ITSE',
        fechaEmision: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        canal: 'WEB',
        estado: 'EMITIDO',
        correoDestinatario: 'carlos@example.com',
        descargasInternas: 0,
        urlDescarga: '/documentos/LIC-ITSE-1706234569-GHI789.pdf',
      },
    ]

    // Aplicar filtros
    let filtered = allExpedientes

    if (numeroExpediente) {
      filtered = filtered.filter(e => e.numeroExpediente.includes(numeroExpediente))
    }
    if (numeroDocumento) {
      filtered = filtered.filter(e => e.numeroDocumento.includes(numeroDocumento))
    }
    if (titularNombre) {
      filtered = filtered.filter(e => e.titular.toLowerCase().includes(titularNombre.toLowerCase()))
    }
    if (tipoDocumento) {
      filtered = filtered.filter(e => e.tipoDocumento === tipoDocumento)
    }
    if (canal) {
      filtered = filtered.filter(e => e.canal === canal)
    }

    return NextResponse.json({
      expedientes: filtered,
      total: filtered.length,
    })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Error al listar expedientes emitidos' }, { status: 500 })
  }
}
