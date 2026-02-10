'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react'
import type { UsuarioInterno, AreaTecnica, PrioridadDerivacion, Evaluador, ExpedienteDetalle } from '@/lib/types'

export default function DerivacionPage() {
  const router = useRouter()

  const [expedienteId, setExpedienteId] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expediente, setExpediente] = useState<ExpedienteDetalle | null>(null)
  const [cargando, setCargando] = useState(true)

  // Formulario
  const [areaTecnica, setAreaTecnica] = useState<AreaTecnica>('DESARROLLO_URBANO')
  const [evaluadores, setEvaluadores] = useState<Evaluador[]>([])
  const [evaluadorSeleccionado, setEvaluadorSeleccionado] = useState<string>('')
  const [prioridad, setPrioridad] = useState<PrioridadDerivacion>('NORMAL')
  const [motivo, setMotivo] = useState('')
  const [confirmado, setConfirmado] = useState(false)
  const [derivando, setDerivando] = useState(false)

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
        setCargando(false)
        return
      }

      // Mock cargar expediente
      const mockExpediente: ExpedienteDetalle = {
        id: expedienteId,
        numeroExpediente: 'EXP-2024-001234',
        estado: 'EN_REVISIÓN',
        tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
        fechaIngreso: new Date().toISOString(),
        horaIngreso: new Date().toLocaleTimeString(),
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

      // Mock evaluadores
      const mockEvaluadores: Evaluador[] = [
        { id: 'ev1', nombre: 'Carlos', apellido: 'Mendez', cargo: 'Inspector', areaTecnica: 'DESARROLLO_URBANO', estado: 'ACTIVO', cargaLaboral: 5 },
        { id: 'ev2', nombre: 'María', apellido: 'Gonzalez', cargo: 'Evaluador', areaTecnica: 'DEFENSA_CIVIL_ITSE', estado: 'ACTIVO', cargaLaboral: 3 },
        { id: 'ev3', nombre: 'Pedro', apellido: 'López', cargo: 'Inspector', areaTecnica: 'DESARROLLO_URBANO', estado: 'ACTIVO', cargaLaboral: 7 },
        { id: 'ev4', nombre: 'Laura', apellido: 'Ruiz', cargo: 'Evaluador', areaTecnica: 'SALUD', estado: 'ACTIVO', cargaLaboral: 2 },
      ]

      setEvaluadores(mockEvaluadores)
      setCargando(false)

      console.log('[v0] Auditoria: DERIVACION_VISTA', {
        usuario: usuarioData.usuarioNombre,
        expedienteId,
        timestamp: new Date(),
      })
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [expedienteId, router])

  const evaluadoresFiltrados = evaluadores.filter(e => e.areaTecnica === areaTecnica)

  const handleDerivacion = async () => {
    if (!expedienteId || !areaTecnica || !motivo.trim() || !confirmado) {
      alert('Por favor completa todos los campos obligatorios')
      return
    }

    setDerivando(true)

    try {
      const response = await fetch('/api/expediente/derivar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId,
          areaTecnica,
          evaluadorId: evaluadorSeleccionado || null,
          prioridad,
          motivo,
        }),
      })

      if (response.ok) {
        console.log('[v0] Auditoria: EXPEDIENTE_DERIVADO_EVALUACION', {
          expedienteId,
          areaTecnica,
          evaluadorId: evaluadorSeleccionado,
          timestamp: new Date(),
        })
        router.push('/interno/bandeja')
      } else {
        alert('Error al derivar expediente')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al derivar expediente')
    } finally {
      setDerivando(false)
    }
  }

  if (cargando || !usuario || !expediente) return null

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Button onClick={() => router.back()} variant="ghost" className="text-white hover:bg-blue-500">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Derivación de Expediente</h1>
              <p className="text-blue-100 text-sm">Asignación a área técnica para evaluación</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Información del expediente */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Información del Expediente</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">N° Expediente</p>
                <p className="font-mono font-semibold text-blue-600">{expediente.numeroExpediente}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Estado</p>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">EN_REVISIÓN</span>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Tipo de Trámite</p>
                <p className="font-medium text-gray-900">Licencia de Funcionamiento</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Titular</p>
                <p className="font-medium text-gray-900">{expediente.titular.nombres}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 1: Área Técnica */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 1: Selección de Área Técnica</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Área Técnica Destino <span className="text-red-600">*</span>
              </label>
              <select
                value={areaTecnica}
                onChange={e => {
                  setAreaTecnica(e.target.value as AreaTecnica)
                  setEvaluadorSeleccionado('')
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="DESARROLLO_URBANO">Desarrollo Urbano</option>
                <option value="DEFENSA_CIVIL_ITSE">Defensa Civil / ITSE</option>
                <option value="SALUD">Salud</option>
                <option value="COMERCIALIZACION">Comercialización</option>
                <option value="OTRA">Otra</option>
              </select>
              <p className="text-xs text-gray-500 mt-2">Selecciona el área técnica responsable de la evaluación</p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 2: Asignación de Evaluador */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 2: Asignación de Evaluador</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Evaluador Responsable <span className="text-gray-400">(Opcional)</span>
              </label>
              {evaluadoresFiltrados.length > 0 ? (
                <select
                  value={evaluadorSeleccionado}
                  onChange={e => setEvaluadorSeleccionado(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">--- Sin asignación específica ---</option>
                  {evaluadoresFiltrados.map(ev => (
                    <option key={ev.id} value={ev.id}>
                      {ev.nombre} {ev.apellido} - {ev.cargo} (Carga: {ev.cargaLaboral})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <p className="text-sm text-yellow-800">No hay evaluadores disponibles en esta área</p>
                </div>
              )}
              <p className="text-xs text-gray-500 mt-2">Si no asignas evaluador, el área será responsable de hacerlo</p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 3: Prioridad */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 3: Prioridad</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Prioridad <span className="text-gray-400">(Opcional)</span>
              </label>
              <div className="flex gap-3">
                {(['NORMAL', 'ALTA', 'URGENTE'] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setPrioridad(p)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      prioridad === p
                        ? p === 'URGENTE'
                          ? 'bg-red-600 text-white'
                          : p === 'ALTA'
                          ? 'bg-orange-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">Solo informativo para el evaluador</p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 4: Motivo de Derivación */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 4: Motivo de Derivación</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Comentario de derivación <span className="text-red-600">*</span>
              </label>
              <textarea
                value={motivo}
                onChange={e => setMotivo(e.target.value.substring(0, 500))}
                placeholder="Ej: Expediente completo, requiere evaluación técnica de seguridad..."
                maxLength={500}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={5}
              />
              <p className="text-xs text-gray-500 mt-2">
                {motivo.length}/500 caracteres
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 5: Confirmación */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 5: Confirmación</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="confirmacion"
                checked={confirmado}
                onChange={e => setConfirmado(e.target.checked)}
                className="w-5 h-5 mt-1 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="confirmacion" className="text-sm text-gray-700 cursor-pointer">
                Confirmo que esta derivación del expediente al área indicada es correcta y que el expediente dejará de ser responsabilidad del Registrador.
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Botones de acción */}
        <div className="flex gap-3 justify-end">
          <Button onClick={() => router.back()} variant="outline" className="px-6">
            Cancelar
          </Button>
          <Button
            onClick={handleDerivacion}
            disabled={!confirmado || !areaTecnica || !motivo.trim() || derivando}
            className={`px-6 ${
              confirmado && areaTecnica && motivo.trim()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {derivando ? 'Derivando...' : 'Derivar Expediente'}
          </Button>
        </div>
      </div>
    </main>
  )
}
