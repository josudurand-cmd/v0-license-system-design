'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, FileText, Eye, Download, AlertCircle, History, CheckCircle2, Clock, Lock, AlertTriangle } from 'lucide-react'
import { validarEmision } from '@/lib/utils'
import type { ExpedienteDetalle } from '@/lib/types'

export default function DetalleExpedientePage() {
  const router = useRouter()
  
  const [expedienteId, setExpedienteId] = useState<string | null>(null)
  
  const [expediente, setExpediente] = useState<ExpedienteDetalle | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [emitiendoDocumento, setEmitiendoDocumento] = useState(false)
  const tieneRequisitosPendientes = expediente ? expediente.requisitos.some(r => r.obligatorio && r.estado === 'PENDIENTE') : false;

  useEffect(() => {
    // Obtener ID desde URL
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      setExpedienteId(params.get('id'))
    }
  }, [])

  useEffect(() => {
    const cargarExpediente = async () => {
      if (!expedienteId) {
        setError('No se especificó expediente')
        setCargando(false)
        return
      }

      try {
        // Mock: simular carga de expediente
        await new Promise((resolve) => setTimeout(resolve, 1500))

        const mockExpediente: ExpedienteDetalle = {
          id: expedienteId,
          numeroExpediente: 'EXP-2024-0001234',
          estado: 'APROBADO',
          tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
          fechaIngreso: '2024-02-15',
          horaIngreso: '09:30',
          canalIngreso: 'WEB',
          
          titular: {
            tipoPersona: 'NATURAL',
            nombres: 'Juan',
            apellidos: 'Pérez García',
            documentoEnmascarado: '12345***',
            correo: 'juan.perez@email.com',
            telefono: '+51 900123456',
          },
          
          establecimiento: {
            direccion: 'Calle Principal 123, Mz A, Lote 5',
            referencia: 'Frente a la tienda de telas',
            areaMts2: 600,
            aforo: 150,
            numeroPisos: 3,
            requiereRevision: false,
          },
          
          actividad: {
            tipo: 'Comercio General',
            giroPrincipal: 'Restaurante',
            actividadesSecundarias: ['Bebidas', 'Entretenimiento'],
          },
          
          nivelRiesgo: {
            estado: 'CALCULADO',
            valor: 'ALTO',
          },

          requisitoITSE: {
            requiere: 'ITSE_PREVIA',
            requiereItsePreviaObl: true,
          },

          inspectionTecnica: {
            requiereItsePrevia: true,
            nivelRiesgo: 'ALTO',
            resultadoITSE: null, // Sin resultado aún - bloquearía emisión
            observacionesITSE: 'Pendiente de inspección técnica de seguridad',
          },
          
          requisitos: [
            {
              id: 'req-001',
              nombre: 'Registro Único de Contribuyente (RUC)',
              tipo: 'GENERAL',
              obligatorio: true,
              estado: 'ADJUNTADO',
              documentoId: 'doc-001',
            },
            {
              id: 'req-002',
              nombre: 'Copia del DNI del titular',
              tipo: 'GENERAL',
              obligatorio: true,
              estado: 'ADJUNTADO',
              documentoId: 'doc-002',
            },
            {
              id: 'req-004',
              nombre: 'Declaración de compatibilidad',
              tipo: 'ESPECIAL',
              obligatorio: true,
              estado: 'ADJUNTADO',
              documentoId: 'doc-003',
            },
            {
              id: 'req-005',
              nombre: 'Certificado de ITSE',
              tipo: 'ITSE',
              obligatorio: true,
              estado: 'PENDIENTE',
            },
          ],
          
          documentos: [
            {
              id: 'doc-001',
              nombre: 'RUC_20123456789.pdf',
              tipo: 'RUC',
              requisitoId: 'req-001',
              fechaCarga: '2024-02-15 09:30',
              usuarioCarga: 'administrado',
              urlDescarga: '/downloads/doc-001',
            },
            {
              id: 'doc-002',
              nombre: 'DNI_12345678.pdf',
              tipo: 'DNI',
              requisitoId: 'req-002',
              fechaCarga: '2024-02-15 09:32',
              usuarioCarga: 'administrado',
              urlDescarga: '/downloads/doc-002',
            },
            {
              id: 'doc-003',
              nombre: 'Declaracion_Compatibilidad.pdf',
              tipo: 'DECLARACION',
              requisitoId: 'req-004',
              fechaCarga: '2024-02-15 09:35',
              usuarioCarga: 'administrado',
              urlDescarga: '/downloads/doc-003',
            },
          ],
          
          historial: [
            {
              id: 'hist-001',
              evento: 'Expediente ingresado por WEB',
              usuario: 'sistema',
              timestamp: '2024-02-15 09:30',
            },
            {
              id: 'hist-002',
              evento: 'Documentos cargados',
              usuario: 'administrado',
              timestamp: '2024-02-15 09:35',
            },
            {
              id: 'hist-003',
              evento: 'Expediente Aprobado',
              usuario: 'evaluador',
              timestamp: '2024-02-15 14:00',
            },
          ],
          
          ultimaActualizacion: '2024-02-15 14:00',
        }

        setExpediente(mockExpediente)

        // Auditoría
        console.log('[v0] Auditoria: EXPEDIENTE_DETALLE_VISTA', {
          expedienteId,
          numeroExpediente: mockExpediente.numeroExpediente,
          nivelRiesgo: mockExpediente.nivelRiesgo.valor,
          requiereItsePreviaObl: mockExpediente.requisitoITSE?.requiereItsePreviaObl,
          timestamp: new Date(),
        })
      } catch (err) {
        setError('Error al cargar el expediente')
        console.error(err)
      } finally {
        setCargando(false)
      }
    }

    cargarExpediente()
  }, [expedienteId])

  const handleEmitir = async () => {
    if (!expediente) return

    setEmitiendoDocumento(true)

    try {
      const response = await fetch('/api/expediente/emitir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId: expediente.id,
          numeroExpediente: expediente.numeroExpediente,
          usuarioId: 'usuario-mock',
        }),
      })

      const data = await response.json()

      if (response.ok) {
        console.log('[v0] Documento emitido:', data)
        alert(`Licencia emitida: ${data.numeroDocumento}`)
        router.push('/interno/bandeja-emitidos')
      } else {
        alert(`Error: ${data.advertencia || data.error}`)
      }
    } catch (error) {
      console.error('Error al emitir:', error)
      alert('Error al emitir documento')
    } finally {
      setEmitiendoDocumento(false)
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full"></div>
          </div>
          <p className="text-gray-700">Cargando detalle del expediente…</p>
        </div>
      </div>
    )
  }

  if (error || !expediente) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Button onClick={() => router.back()} variant="outline" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-900">{error}</p>
              <p className="text-sm text-red-800 mt-1">Por favor, intenta nuevamente desde la bandeja.</p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  // ARQ-004: Validar si se puede emitir
  const validacion = validarEmision({
    estado: expediente.estado,
    requesitoITSE: expediente.requisitoITSE,
    inspectionTecnica: expediente.inspectionTecnica,
  })

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado Fijo */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.back()} variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{expediente.numeroExpediente}</h1>
                <div className="flex gap-2 mt-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    expediente.estado === 'INGRESADO' ? 'bg-blue-100 text-blue-800' :
                    expediente.estado === 'EN_REVISIÓN' ? 'bg-yellow-100 text-yellow-800' :
                    expediente.estado === 'APROBADO' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {expediente.estado}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                    {expediente.tipoTramite}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <History className="w-4 h-4 mr-2" />
                Historial
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sección: Inspección Técnica y ITSE Previa (ARQ-004) */}
        {expediente.estado === 'APROBADO' && (
          <Card className={`mb-6 border-0 shadow-md border-l-4 ${validacion.puedeEmitir ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'}`}>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center gap-3">
                {validacion.puedeEmitir ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <Lock className="w-5 h-5 text-red-600" />
                )}
                <CardTitle className={validacion.puedeEmitir ? 'text-green-900' : 'text-red-900'}>
                  Inspección Técnica de Seguridad
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Nivel de Riesgo</p>
                  <p className="text-lg font-bold text-gray-900">{expediente.inspectionTecnica?.nivelRiesgo}</p>
                </div>
                <div className="p-4 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600 uppercase font-semibold mb-2">ITSE Previa Obligatoria</p>
                  <p className="text-lg font-bold text-gray-900">
                    {expediente.inspectionTecnica?.requiereItsePrevia ? 'Sí' : 'No'}
                  </p>
                </div>
                <div className={`p-4 rounded border ${!expediente.inspectionTecnica?.resultadoITSE ? 'bg-yellow-50 border-yellow-200' : expediente.inspectionTecnica.resultadoITSE === 'conforme' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Resultado ITSE</p>
                  <p className={`text-lg font-bold ${!expediente.inspectionTecnica?.resultadoITSE ? 'text-yellow-700' : expediente.inspectionTecnica.resultadoITSE === 'conforme' ? 'text-green-700' : 'text-red-700'}`}>
                    {expediente.inspectionTecnica?.resultadoITSE ? (expediente.inspectionTecnica.resultadoITSE === 'conforme' ? 'Conforme' : 'No Conforme') : 'Pendiente'}
                  </p>
                </div>
              </div>

              {expediente.inspectionTecnica?.observacionesITSE && (
                <div className="p-4 bg-white rounded border-l-4 border-blue-600 flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-900">{expediente.inspectionTecnica.observacionesITSE}</p>
                </div>
              )}

              {!validacion.puedeEmitir && validacion.advertencia && (
                <div className="p-4 bg-white rounded border-l-4 border-red-600 flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-red-900">{validacion.advertencia}</p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                {validacion.puedeEmitir && expediente.estado === 'APROBADO' && (
                  <Button
                    onClick={handleEmitir}
                    disabled={emitiendoDocumento}
                    className="bg-green-600 hover:bg-green-700 text-white gap-2"
                  >
                    <Download className="w-4 h-4" />
                    {emitiendoDocumento ? 'Emitiendo...' : 'Emitir Licencia'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sección 2: Titular */}
        <Card className="mb-6 border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Datos del Titular</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600">Tipo de Persona</p>
              <p className="font-semibold">{expediente.titular.tipoPersona}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Documento (Enmascarado)</p>
              <p className="font-mono text-sm font-semibold">{expediente.titular.documentoEnmascarado}</p>
            </div>
            {expediente.titular.nombres && (
              <div className="col-span-2">
                <p className="text-sm text-gray-600">Nombres y Apellidos</p>
                <p className="font-semibold">{expediente.titular.nombres} {expediente.titular.apellidos}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Correo</p>
              <p className="text-sm">{expediente.titular.correo}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Teléfono</p>
              <p className="text-sm">{expediente.titular.telefono}</p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 3: Establecimiento */}
        <Card className="mb-6 border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Datos del Establecimiento</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <p className="text-sm text-gray-600">Dirección</p>
              <p className="font-semibold">{expediente.establecimiento.direccion}</p>
            </div>
            {expediente.establecimiento.referencia && (
              <div className="col-span-2">
                <p className="text-sm text-gray-600">Referencia</p>
                <p className="text-sm">{expediente.establecimiento.referencia}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Área (m²)</p>
              <p className="font-semibold">{expediente.establecimiento.areaMts2}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Aforo</p>
              <p className="font-semibold">{expediente.establecimiento.aforo || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Número de Pisos</p>
              <p className="font-semibold">{expediente.establecimiento.numeroPisos}</p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 4: Actividad/Giro */}
        <Card className="mb-6 border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Actividad / Giro</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600">Tipo de Actividad</p>
              <p className="font-semibold">{expediente.actividad.tipo}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Giro Principal</p>
              <p className="font-semibold">{expediente.actividad.giroPrincipal}</p>
            </div>
            {expediente.actividad.actividadesSecundarias && expediente.actividad.actividadesSecundarias.length > 0 && (
              <div className="col-span-2">
                <p className="text-sm text-gray-600">Actividades Secundarias</p>
                <p className="text-sm">{expediente.actividad.actividadesSecundarias.join(', ')}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sección 5: Nivel de Riesgo */}
        <Card className="mb-6 border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Nivel de Riesgo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Estado</p>
                <p className="font-semibold">{expediente.nivelRiesgo.estado}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Nivel</p>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold inline-block ${
                  expediente.nivelRiesgo.valor === 'BAJO' ? 'bg-green-100 text-green-800' :
                  expediente.nivelRiesgo.valor === 'MEDIO' ? 'bg-yellow-100 text-yellow-800' :
                  expediente.nivelRiesgo.valor === 'ALTO' ? 'bg-orange-100 text-orange-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {expediente.nivelRiesgo.valor}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 6: Checklist de Requisitos */}
        <Card className="mb-6 border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Checklist de Requisitos
              {tieneRequisitosPendientes && (
                <span className="ml-auto text-xs font-semibold px-2 py-1 bg-red-100 text-red-800 rounded">
                  {expediente.requisitos.filter(r => r.obligatorio && r.estado === 'PENDIENTE').length} pendientes
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {['GENERAL', 'ESPECIAL', 'ITSE'].map((tipo) => {
              const requisitosTipo = expediente.requisitos.filter(r => r.tipo === tipo)
              if (requisitosTipo.length === 0) return null

              return (
                <div key={tipo} className="space-y-2">
                  <p className="font-semibold text-gray-700 text-sm uppercase">{tipo}</p>
                  <div className="space-y-2 pl-4 border-l-2 border-gray-200">
                    {requisitosTipo.map((req) => (
                      <div key={req.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                        <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 ${
                          req.estado === 'ADJUNTADO' ? 'bg-green-100' :
                          req.estado === 'PENDIENTE' ? 'bg-red-100' :
                          req.estado === 'OBSERVADO' ? 'bg-yellow-100' :
                          'bg-gray-100'
                        }`}>
                          {req.estado === 'ADJUNTADO' && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                          {req.estado === 'PENDIENTE' && <Clock className="w-4 h-4 text-red-600" />}
                        </div>
                        <div className="flex-grow">
                          <p className="text-sm font-semibold">{req.nombre}</p>
                          <p className={`text-xs ${
                            req.estado === 'ADJUNTADO' ? 'text-green-700' :
                            req.estado === 'PENDIENTE' ? 'text-red-700' :
                            'text-gray-600'
                          }`}>
                            {req.estado}
                          </p>
                        </div>
                        {req.documentoId && (
                          <Button variant="outline" size="sm">
                            <Eye className="w-3 h-3" />
                          </Button>
                        )}
                        {req.obligatorio && !req.documentoId && (
                          <span className="text-xs font-bold text-red-600">*</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Sección 7: Documentos */}
        <Card className="mb-6 border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Documentos Adjuntos</CardTitle>
          </CardHeader>
          <CardContent>
            {expediente.documentos.length === 0 ? (
              <p className="text-sm text-gray-600">No hay documentos adjuntos</p>
            ) : (
              <div className="space-y-2">
                {expediente.documentos.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <p className="text-sm font-semibold">{doc.nombre}</p>
                      <p className="text-xs text-gray-600">{doc.fechaCarga}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sección 8: Acciones */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Acciones Disponibles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                disabled={tieneRequisitosPendientes}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                ➜ Pasar a Revisión
              </Button>
              <Button
                onClick={() => {
                  console.log('[v0] Auditoria: EXPEDIENTE_ABRIR_OBSERVACION', {
                    expedienteId,
                    numeroExpediente: expediente?.numeroExpediente,
                    timestamp: new Date(),
                  })
                  router.push(`/interno/expediente/observar?id=${expedienteId}`)
                }}
                className="bg-yellow-600 hover:bg-yellow-700 text-white"
              >
                ⚠️ Observar Expediente
              </Button>
              <Button
                onClick={() => {
                  console.log('[v0] Auditoria: EXPEDIENTE_ABRIR_DERIVACION', {
                    expedienteId,
                    numeroExpediente: expediente?.numeroExpediente,
                    timestamp: new Date(),
                  })
                  router.push(`/interno/expediente/derivar?id=${expedienteId}`)
                }}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                🔄 Derivar a Evaluación
              </Button>
              <Button variant="outline">Cancelar / Volver</Button>
            </div>
            {tieneRequisitosPendientes && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                <p className="font-semibold">No se puede pasar a revisión</p>
                <p>Existen requisitos obligatorios pendientes. Complételos primero.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
