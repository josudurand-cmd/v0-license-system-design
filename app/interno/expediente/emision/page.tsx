'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, AlertCircle, CheckCircle2, QrCode, History, FileText } from 'lucide-react'
import type { UsuarioInterno, TipoDocumentoEmision, PlantillaDocumento, ExpedienteDetalle } from '@/lib/types'

export default function EmisionPage() {
  const router = useRouter()

  const [expedienteId, setExpedienteId] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expediente, setExpediente] = useState<ExpedienteDetalle | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Formulario
  const [tipoDocumento, setTipoDocumento] = useState<TipoDocumentoEmision | ''>('')
  const [plantilla, setPlantilla] = useState<PlantillaDocumento>('PLANTILLA_ESTANDAR')
  const [confirmado, setConfirmado] = useState(false)
  const [emitiendo, setEmitiendo] = useState(false)
  const [confirmacionAccion, setConfirmacionAccion] = useState(false)

  // Opciones disponibles
  const [tiposDocumentoDisponibles, setTiposDocumentoDisponibles] = useState<TipoDocumentoEmision[]>([])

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
        estado: 'APROBADO',
        tipoTramite: 'LICENCIA_ITSE',
        fechaIngreso: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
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
          direccion: 'Av. Principal 123, Lima',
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

      // Determinar documentos disponibles según tipo de trámite
      if (mockExpediente.tipoTramite === 'LICENCIA_FUNCIONAMIENTO') {
        setTiposDocumentoDisponibles(['LICENCIA_FUNCIONAMIENTO'])
        setTipoDocumento('LICENCIA_FUNCIONAMIENTO')
      } else if (mockExpediente.tipoTramite === 'ITSE') {
        setTiposDocumentoDisponibles(['ITSE'])
        setTipoDocumento('ITSE')
      } else {
        setTiposDocumentoDisponibles(['LICENCIA_FUNCIONAMIENTO', 'ITSE', 'LICENCIA_ITSE'])
        setTipoDocumento('LICENCIA_ITSE')
      }

      console.log('[v0] Auditoria: EMISION_DOCUMENTO_VISTA', {
        usuario: usuarioData.usuarioNombre,
        expedienteId,
        timestamp: new Date(),
      })

      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [expedienteId, router])

  const handleEmitirDocumento = async () => {
    if (!tipoDocumento) {
      alert('Debes seleccionar el tipo de documento a emitir')
      return
    }

    if (!confirmado) {
      alert('Debes confirmar la emisión del documento')
      return
    }

    setConfirmacionAccion(true)
  }

  const handleConfirmarEmision = async () => {
    setEmitiendo(true)

    try {
      const response = await fetch('/api/expediente/emision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId,
          tipoDocumento,
          plantilla,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        console.log('[v0] Auditoria: DOCUMENTO_GENERADO', {
          expedienteId,
          tipoDocumento,
          numeroDocumento: data.numeroDocumento,
          timestamp: new Date(),
        })
        router.push(`/interno/expediente/confirmacion-emision?id=${expedienteId}&doc=${data.numeroDocumento}`)
      } else {
        alert('Error al emitir documento')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al emitir documento')
    } finally {
      setEmitiendo(false)
      setConfirmacionAccion(false)
    }
  }

  if (cargando || !usuario || !expediente) return null

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.back()} variant="ghost" className="text-white hover:bg-purple-500">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Emisión de Documento Oficial</h1>
                <p className="text-purple-100 text-sm">{expediente.numeroExpediente}</p>
              </div>
            </div>
            <Button onClick={() => {}} variant="ghost" className="text-white hover:bg-purple-500 gap-2">
              <History className="w-5 h-5" />
              Ver historial
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Card className="border-0 shadow-md mb-6 bg-red-50 border-l-4 border-red-600">
            <CardContent className="p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Sección A: Encabezado del expediente */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Información General del Expediente</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Número</p>
                <p className="font-mono font-semibold text-purple-600">{expediente.numeroExpediente}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Estado</p>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">APROBADO</span>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Tipo Trámite</p>
                <p className="font-medium text-gray-900">
                  {expediente.tipoTramite === 'LICENCIA_FUNCIONAMIENTO'
                    ? 'Licencia'
                    : expediente.tipoTramite === 'ITSE'
                    ? 'ITSE'
                    : 'Licencia + ITSE'}
                </p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Nivel Riesgo</p>
                <span className="px-3 py-1 rounded text-xs font-semibold bg-yellow-100 text-yellow-800">{expediente.nivelRiesgo.valor}</span>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Titular</p>
                <p className="font-medium text-gray-900">{expediente.titular.nombres} {expediente.titular.apellidos}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Dirección</p>
                <p className="font-medium text-gray-900">{expediente.establecimiento.direccion}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 1: Tipo de documento a emitir */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 1: Documento a Emitir</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Selecciona el documento <span className="text-red-600">*</span></label>
              <div className="space-y-2">
                {tiposDocumentoDisponibles.map(tipo => (
                  <label key={tipo} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type="radio"
                      name="tipoDocumento"
                      value={tipo}
                      checked={tipoDocumento === tipo}
                      onChange={e => setTipoDocumento(e.target.value as TipoDocumentoEmision)}
                      className="w-4 h-4"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        {tipo === 'LICENCIA_FUNCIONAMIENTO' ? 'Licencia de Funcionamiento' : tipo === 'ITSE' ? 'Certificado ITSE' : 'Licencia + Certificado ITSE'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {tipo === 'LICENCIA_FUNCIONAMIENTO'
                          ? 'Autorización para operar el establecimiento'
                          : tipo === 'ITSE'
                          ? 'Inspección Técnica de Seguridad en Edificaciones'
                          : 'Ambos documentos en uno'}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 2: Datos del documento (prellenados) */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 2: Datos del Documento (Solo lectura)</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-sm bg-gray-50 p-4 rounded">
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Nombre / Razón Social</p>
                <p className="font-medium text-gray-900">{expediente.titular.nombres} {expediente.titular.apellidos}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Dirección</p>
                <p className="font-medium text-gray-900">{expediente.establecimiento.direccion}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Actividad / Giro</p>
                <p className="font-medium text-gray-900">{expediente.actividad.giroPrincipal}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Nivel Riesgo</p>
                <p className="font-medium text-gray-900">{expediente.nivelRiesgo.valor}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Área (m²)</p>
                <p className="font-medium text-gray-900">{expediente.establecimiento.areaMts2}</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase text-xs font-semibold tracking-wide mb-1">Vigencia</p>
                <p className="font-medium text-gray-900">1 año</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 3: Plantilla */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 3: Plantilla de Documento</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Plantilla:</label>
              <select
                value={plantilla}
                onChange={e => setPlantilla(e.target.value as PlantillaDocumento)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="PLANTILLA_ESTANDAR">Plantilla Estándar Municipal</option>
                <option value="PLANTILLA_ESPECIAL">Plantilla Especial (Si aplica)</option>
              </select>
              <p className="text-xs text-gray-500 mt-2">Selecciona la plantilla de documento a usar</p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 4: Información del QR */}
        <Card className="border-0 shadow-md mb-6 bg-white border-l-4 border-purple-600">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              Sección 4: Código QR de Verificación
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-purple-900">QR Generado Automáticamente</p>
                  <p className="text-sm text-purple-700 mt-1">
                    El código QR será generado automáticamente al emitir el documento. Contendrá un identificador único y URL de verificación pública.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 5: Confirmación */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Sección 5: Confirmación de Emisión</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="confirmacion"
                checked={confirmado}
                onChange={e => setConfirmado(e.target.checked)}
                className="w-5 h-5 mt-1 rounded border-gray-300 text-purple-600 focus:ring-2 focus:ring-purple-500 cursor-pointer"
              />
              <label htmlFor="confirmacion" className="text-sm text-gray-700 cursor-pointer">
                Confirmo la emisión del documento oficial. Una vez emitido, el documento será inmutable y estará disponible para descarga por el administrado.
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
                  <FileText className="w-5 h-5 text-purple-600" />
                  Confirmar Emisión
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="bg-purple-50 p-3 rounded">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Documento a emitir</p>
                  <p className="font-semibold text-gray-900">
                    {tipoDocumento === 'LICENCIA_FUNCIONAMIENTO'
                      ? 'Licencia de Funcionamiento'
                      : tipoDocumento === 'ITSE'
                      ? 'Certificado ITSE'
                      : 'Licencia + Certificado ITSE'}
                  </p>
                </div>

                <p className="text-sm text-gray-700">
                  Se generará el documento oficial con QR de verificación. El expediente cambiará a estado EMITIDO y estará disponible para descarga.
                </p>

                <div className="flex gap-3 justify-end pt-2">
                  <Button onClick={() => setConfirmacionAccion(false)} variant="outline" disabled={emitiendo}>
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleConfirmarEmision}
                    disabled={emitiendo}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    {emitiendo ? 'Emitiendo...' : 'Emitir Documento'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex gap-3 justify-end sticky bottom-0 bg-white p-4 border-t rounded-t-lg shadow-lg">
          <Button onClick={() => router.back()} variant="outline" disabled={emitiendo || confirmacionAccion} className="px-6">
            Cancelar
          </Button>
          <Button
            onClick={handleEmitirDocumento}
            disabled={!tipoDocumento || !confirmado || emitiendo || confirmacionAccion}
            className={`px-6 ${
              tipoDocumento && confirmado ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-300'
            } text-white`}
          >
            Emitir Documento
          </Button>
        </div>
      </div>
    </main>
  )
}
