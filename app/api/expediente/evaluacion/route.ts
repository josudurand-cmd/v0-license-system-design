import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { expedienteId, evaluaciones, conclusionGlobal, comentarioGeneral, accion } = await request.json()

    console.log('[v0] Registrando evaluación técnica', {
      expedienteId,
      accion,
      timestamp: new Date(),
    })

    // Validaciones
    if (!expedienteId || !accion) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // Validación de coherencia
    const requisitosSinEvaluar = Object.values(evaluaciones).filter((e: any) => !e.resultado).length
    const requisitosNoConformes = Object.values(evaluaciones).filter((e: any) => e.resultado === 'NO_CONFORME').length

    if (requisitosSinEvaluar > 0) {
      return NextResponse.json({ error: 'Existen requisitos sin evaluar' }, { status: 400 })
    }

    if (accion === 'APROBAR' && requisitosNoConformes > 0) {
      return NextResponse.json({ error: 'No se puede aprobar con requisitos no conformes' }, { status: 400 })
    }

    // Registrar evaluación (aquí iría la lógica de BD)
    const resultado = {
      id: `eval-${Date.now()}`,
      expedienteId,
      evaluaciones,
      conclusionGlobal,
      comentarioGeneral,
      accion,
      timestamp: new Date().toISOString(),
    }

    // Auditoría
    console.log('[v0] EVALUACION_TECNICA_REGISTRADA', resultado)

    return NextResponse.json(resultado, { status: 201 })
  } catch (error) {
    console.error('Error en evaluación:', error)
    return NextResponse.json({ error: 'Error al registrar evaluación' }, { status: 500 })
  }
}
