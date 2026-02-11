'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CheckCircle2, AlertCircle, History } from 'lucide-react'
import type { UsuarioInterno, ResultadoFinalExpediente, ExpedienteDetalle } from '@/lib/types'

export default function ResultadoEvaluacionPage() {
  const router = useRouter()

  const [expedienteId, setExpedienteId] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expediente, setExpediente] = useState<ExpedienteDetalle | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Datos de la evaluación
  const [requisitosTotales] = useState(4)
  const [requisitosConformes] = useState(4)
  const [requisitosNoConformes] = useState(0)
  const [evaluador] = useState({ id: 'ev1', nombre: 'Carlos', apellido: 'Mendez' })
  const [fechaEvaluacion] = useState(new Date().toISOString())

  // Formulario
  const [resultadoFinal, setResultadoFinal] = useState<ResultadoFinalExpediente>('APROBADO')
  const [sustentoDeCision, setSustentoDeCision] = useState('')
  const [confirmado, setConfirmado] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [confirmacionAccion, setConfirmacionAccion] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      setExpedienteId(params.get('id'))
    }
  }, [])

  useEffect(() => {
    const tokenInterno = sessionStorage.getItem('token_interno')
    const usuarioInterno = sessionStorage.getItem('usuario_interno')

    if (!tokenInterno || !usuarioInterno) {
      router.push('/personal-municipal/login')
      return
    }

    try {
      const usuarioData = JSON.parse(usuarioInterno) as UsuarioInterno
      setUsuario(usuarioData)

      if (!expedienteId) {
        setError('No se especificó expediente')
        setCargando(false)
        return
      }

      // Mock cargar expediente
      const mockExpediente: ExpedienteDetalle = {
        id: expedienteId,
        numeroExpediente: 'EXP-2024-001234',
        estado: 'EN_EVALUACIÓN',
        tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
        fechaIngreso: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        horaIngreso: '09:30',
        canalIngreso: 'WEB',
        titular: {
          tipoPersona: 'NATURAL',
          nombres: 'Juan Pérez',
          apellidos: 'García López',
          documentoEnmascarado: '12345***',
          correo: 'juan@example.com',
          telefono: '987654321',
        },
        establecimiento: {
          direccion: 'Av. Principal 123',
          areaMts2: 150,
          numeroPisos: 2,
          requiereRevision: false,
        },
        actividad: {
          tipo: 'Comercio',
          giroPrincipal: 'Restaurante',
        },
        nivelRiesgo: {
          estado: 'ESTIMADO',
          valor: 'MEDIO',
        },
        requisitos: [],
        documentos: [],
        historial: [],
        ultimaActualizacion: new Date().toISOString(),
      }

      setExpediente(mockExpediente)

      console.log('[v0] Auditoria: RESULTADO_EVALUACION_VISTA', {
        usuario: usuarioData.usuarioNombre,
        expedienteId,
        timestamp: new Date(),
      })

      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [expedienteId, router])

  const handleConfirmarResultado = async () => {
    if (!sustentoDeCision.trim()) {
      alert('El sustento de decisión es obligatorio')
      return
    }

    if (requisitosNoConformes > 0 && resultadoFinal === 'APROBADO') {
      alert('No puedes aprobar si hay requisitos no conformes')
      return
    }

    setConfirmacionAccion(true)
  }

  const handleConfirmarFinal = async () => {
    setGuardando(true)

    try {
      const response = await fetch('/api/expediente/resultado-evaluacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId,
          resultadoFinal,
          sustentoDeCision,
          requisitosTotales,
          requisitosConformes,
          requisitosNoConformes,
        }),
      })

      if (response.ok) {
        console.log('[v0] Auditoria: RESULTADO_EVALUACION_CONFIRMADO', {
          expedienteId,
          resultadoFinal,
          timestamp: new Date(),
        })
        // Ir a página de emisión
        router.push(`/interno/expediente/emision?id=${expedienteId}`)
      } else {
        alert('Error al registrar resultado')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al registrar resultado')
    } finally {
      setGuardando(false)
      setConfirmacionAccion(false)
    }
  }

  if (cargando || !usuario || !expediente) return null

  const puedeAprobar = requisitosNoConformes === 0 && resultadoFinal === 'APROBADO'
  const coherenciaValida = requisitosNoConformes === 0 ? resultadoFinal === 'APROBADO' : resultadoFinal !== 'APROBADO'

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.back()} variant="ghost" className="text-white hover:bg-emerald-500">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Resultado de Evaluación Técnica</h1>
                <p className="text-emerald-100 text-sm">{expediente.numeroExpediente}</p>
              </div>
            </div>
            <Button onClick={() => {}} variant="ghost" className="text-white hover:bg-emerald-500 gap-2">
              <History className="w-5 h-5" />
              Ver historial
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sección A: Encabezado del expediente */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Información General del Expediente</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Número</p>
                <p className="font-mono font-semibold text-emerald-600">{expediente.numeroExpediente}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Estado Actual</p>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">EN_EVALUACIÓN</span>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Tipo de Trámite</p>
                <p className="font-medium text-gray-900">Licencia de Funcionamiento</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Nivel de Riesgo</p>
                <span className="px-3 py-1 rounded text-xs font-semibold bg-yellow-100 text-yellow-800">MEDIO</span>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Titular</p>
                <p className="font-medium text-gray-900">{expediente.titular.nombres} {expediente.titular.apellidos}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Giro Principal</p>
                <p className="font-medium text-gray-900">{expediente.actividad.giroPrincipal}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección B: Resumen de evaluación técnica */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Resumen de Evaluación Técnica (Solo lectura)</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <span className="text-sm text-gray-700">Total de requisitos evaluados:</span>
                  <span className="text-lg font-bold text-gray-900">{requisitosTotales}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                  <span className="text-sm text-green-700 font-medium">Requisitos conformes:</span>
                  <span className="text-lg font-bold text-green-600">{requisitosConformes}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded border border-red-200">
                  <span className="text-sm text-red-700 font-medium">Requisitos no conformes:</span>
                  <span className="text-lg font-bold text-red-600">{requisitosNoConformes}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Evaluador</p>
                  <p className="font-medium text-gray-900">{evaluador.nombre} {evaluador.apellido}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Fecha de Evaluación</p>
                  <p className="font-medium text-gray-900">{new Date(fechaEvaluacion).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección C: Resultado de evaluación */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Resultado de Evaluación</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {!coherenciaValida && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-700">Incoherencia detectada</p>
                  <p className="text-sm text-red-600 mt-1">
                    {requisitosNoConformes > 0
                      ? 'No puedes seleccionar APROBADO si hay requisitos no conformes'
                      : 'El resultado debe ser coherente con la evaluación'}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Resultado final <span className="text-red-600">*</span></label>
              <div className="space-y-2">
                {(['APROBADO', 'OBSERVADO', 'NO_APROBADO'] as const).map(resultado => (
                  <label key={resultado} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type="radio"
                      name="resultado"
                      value={resultado}
                      checked={resultadoFinal === resultado}
                      onChange={e => setResultadoFinal(e.target.value as ResultadoFinalExpediente)}
                      className="w-4 h-4"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        {resultado === 'APROBADO' ? 'Aprobado' : resultado === 'OBSERVADO' ? 'Observado (Nuevo ciclo)' : 'No Aprobado'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {resultado === 'APROBADO'
                          ? 'El expediente cumple todos los requisitos'
                          : resultado === 'OBSERVADO'
                          ? 'Se generará un nuevo ciclo de subsanación'
                          : 'El expediente no cumple requisitos'}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección D: Sustento / Resolución interna */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sustento de Decisión</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Sustento técnico-administrativo <span className="text-red-600">*</span></label>
              <textarea
                maxLength={800}
                placeholder="Registra el sustento de la decisión adoptada. Ej: 'Luego de la evaluación técnica, se verifica el cumplimiento total de los requisitos exigidos para operación del establecimiento...'"
                value={sustentoDeCision}
                onChange={e => setSustentoDeCision(e.target.value.substring(0, 800))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                rows={5}
              />
              <p className="text-xs text-gray-500 mt-2">{sustentoDeCision.length}/800 caracteres</p>
              {sustentoDeCision.length < 20 && (
                <p className="text-xs text-amber-600 mt-1">El sustento debe tener al menos 20 caracteres</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Sección E: Confirmación de decisión */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Confirmación de Decisión</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="confirmacion"
                checked={confirmado}
                onChange={e => setConfirmado(e.target.checked)}
                className="w-5 h-5 mt-1 rounded border-gray-300 text-emerald-600 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              />
              <label htmlFor="confirmacion" className="text-sm text-gray-700 cursor-pointer">
                Confirmo que el resultado de la evaluación técnica es correcto y definitivo. Una vez confirmado, no podrá ser modificado.
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Modal de confirmación */}
        {confirmacionAccion && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <Card className="border-0 shadow-xl max-w-md w-full">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="flex items-center gap-2">
                  {resultadoFinal === 'APROBADO' ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                  )}
                  Confirmar Resultado
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Resultado</p>
                  <p className="font-semibold text-gray-900">
                    {resultadoFinal === 'APROBADO' ? '✓ APROBADO' : resultadoFinal === 'OBSERVADO' ? '⚠ OBSERVADO' : '✗ NO APROBADO'}
                  </p>
                </div>

                <p className="text-sm text-gray-700">
                  {resultadoFinal === 'APROBADO'
                    ? 'El expediente será aprobado y el documento (Licencia) estará disponible para emisión.'
                    : resultadoFinal === 'OBSERVADO'
                    ? 'Se generará un nuevo ciclo de observación. El administrado será notificado.'
                    : 'El expediente será marcado como no aprobado.'}
                </p>

                <div className="flex gap-3 justify-end pt-2">
                  <Button onClick={() => setConfirmacionAccion(false)} variant="outline" disabled={guardando}>
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleConfirmarFinal}
                    disabled={guardando}
                    className={`${
                      resultadoFinal === 'APROBADO'
                        ? 'bg-green-600 hover:bg-green-700'
                        : resultadoFinal === 'OBSERVADO'
                        ? 'bg-orange-600 hover:bg-orange-700'
                        : 'bg-red-600 hover:bg-red-700'
                    } text-white`}
                  >
                    {guardando ? 'Procesando...' : 'Confirmar Resultado'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex gap-3 justify-end sticky bottom-0 bg-white p-4 border-t rounded-t-lg shadow-lg">
          <Button onClick={() => router.back()} variant="outline" disabled={guardando || confirmacionAccion} className="px-6">
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmarResultado}
            disabled={!confirmado || !sustentoDeCision.trim() || sustentoDeCision.length < 20 || !coherenciaValida || guardando || confirmacionAccion}
            className={`px-6 ${
              confirmado && sustentoDeCision.trim() && sustentoDeCision.length >= 20 && coherenciaValida
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-gray-300'
            } text-white`}
          >
            Confirmar Resultado
          </Button>
        </div>
      </div>
    </main>
  )
}
