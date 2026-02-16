'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertCircle, CheckCircle, Clock, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react'
import { ExpedienteData, obtenerTrazabilidad, validarCambioRiesgo, calcularPlazoSubsanacion } from '@/lib/services/expedienteService'

interface DetalleExpedienteProps {
  expediente: ExpedienteData
  onCambiarEstado?: (nuevoEstado: string) => void
  onAgregarObservacion?: () => void
}

export default function DetalleExpediente({ expediente, onCambiarEstado, onAgregarObservacion }: DetalleExpedienteProps) {
  const [expandidaSecciones, setExpandidaSecciones] = useState<Record<string, boolean>>({
    titular: true,
    establecimiento: true,
    riesgo: true,
    documentos: true,
    trazabilidad: true,
  })

  const toggleSeccion = (seccion: string) => {
    setExpandidaSecciones(prev => ({
      ...prev,
      [seccion]: !prev[seccion],
    }))
  }

  const getColorEstado = (estado: string) => {
    const colores: Record<string, string> = {
      'ingresado': 'bg-blue-100 text-blue-800',
      'en_revision': 'bg-yellow-100 text-yellow-800',
      'observado': 'bg-red-100 text-red-800',
      'subsanado': 'bg-purple-100 text-purple-800',
      'aprobado': 'bg-green-100 text-green-800',
      'archivado': 'bg-gray-100 text-gray-800',
      'rechazado': 'bg-orange-100 text-orange-800',
    }
    return colores[estado] || 'bg-gray-100 text-gray-800'
  }

  const getIconoEstado = (estado: string) => {
    const iconos: Record<string, React.ReactNode> = {
      'ingresado': <Clock className="w-5 h-5" />,
      'en_revision': <Clock className="w-5 h-5" />,
      'observado': <AlertTriangle className="w-5 h-5" />,
      'subsanado': <CheckCircle className="w-5 h-5" />,
      'aprobado': <CheckCircle className="w-5 h-5" />,
      'archivado': <CheckCircle className="w-5 h-5" />,
      'rechazado': <AlertCircle className="w-5 h-5" />,
    }
    return iconos[estado] || null
  }

  const trazabilidad = obtenerTrazabilidad(expediente)
  const puedeChangiarRiesgo = validarCambioRiesgo(expediente)
  const plazoSubsanacion = calcularPlazoSubsanacion(expediente)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expediente {expediente.numeroExpediente}</h1>
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-2">
              {getIconoEstado(expediente.estado)}
              <span className={`px-4 py-2 rounded-full font-medium ${getColorEstado(expediente.estado)}`}>
                {expediente.estado.toUpperCase()}
              </span>
            </div>
            <span className="text-gray-600">
              Canal: <strong>{expediente.canalIngreso === 'web' ? 'Web' : 'Ventanilla'}</strong>
            </span>
            <span className="text-gray-600">
              Riesgo: <strong>{expediente.nivelRiesgo.toUpperCase()}</strong>
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          {onAgregarObservacion && expediente.estado === 'en_revision' && (
            <Button onClick={onAgregarObservacion} variant="outline">
              Agregar Observación
            </Button>
          )}
          {onCambiarEstado && (
            <Button onClick={() => onCambiarEstado(expediente.estado)}>
              Cambiar Estado
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="informacion" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="informacion">Información</TabsTrigger>
          <TabsTrigger value="documentos">Documentos ({expediente.documentosAdjuntados.length})</TabsTrigger>
          <TabsTrigger value="requisitos">Requisitos ({expediente.requisitosDinamicos.length})</TabsTrigger>
          <TabsTrigger value="trazabilidad">Trazabilidad ({trazabilidad.length})</TabsTrigger>
        </TabsList>

        {/* TAB: INFORMACIÓN */}
        <TabsContent value="informacion" className="space-y-4">
          {/* Titular */}
          <Card>
            <CardHeader 
              className="cursor-pointer hover:bg-gray-50"
              onClick={() => toggleSeccion('titular')}
            >
              <div className="flex justify-between items-center">
                <CardTitle>Datos del Titular</CardTitle>
                {expandidaSecciones['titular'] ? <ChevronUp /> : <ChevronDown />}
              </div>
            </CardHeader>
            {expandidaSecciones['titular'] && (
              <CardContent className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Tipo de Documento</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso2.titular.tipoDoc}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Número</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso2.titular.numero}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Nombres</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso2.titular.nombres}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Teléfono</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso2.titular.telefono}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-600">Correo</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso2.titular.correo}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-600">Domicilio</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso2.titular.domicilio}</p>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Establecimiento */}
          <Card>
            <CardHeader 
              className="cursor-pointer hover:bg-gray-50"
              onClick={() => toggleSeccion('establecimiento')}
            >
              <div className="flex justify-between items-center">
                <CardTitle>Datos del Establecimiento</CardTitle>
                {expandidaSecciones['establecimiento'] ? <ChevronUp /> : <ChevronDown />}
              </div>
            </CardHeader>
            {expandidaSecciones['establecimiento'] && (
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <p className="text-sm text-gray-600">Dirección</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso3.direccion}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Área (m²)</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso3.area}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Aforo</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso3.aforo}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pisos</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso3.noPisos}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Sótano</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso3.tieneSotano ? 'Sí' : 'No'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Centro Comercial</p>
                  <p className="font-semibold">{expediente.datosCompletos.paso3.estaDentroGaleria ? 'Sí' : 'No'}</p>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Riesgo y ITSE */}
          <Card>
            <CardHeader 
              className="cursor-pointer hover:bg-gray-50"
              onClick={() => toggleSeccion('riesgo')}
            >
              <div className="flex justify-between items-center">
                <CardTitle>Clasificación de Riesgo e ITSE</CardTitle>
                {expandidaSecciones['riesgo'] ? <ChevronUp /> : <ChevronDown />}
              </div>
            </CardHeader>
            {expandidaSecciones['riesgo'] && (
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Nivel de Riesgo</p>
                    <p className="font-semibold text-lg">{expediente.nivelRiesgo.toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Requiere ITSE</p>
                    <p className="font-semibold">{expediente.requiereITSE ? 'Sí' : 'No'}</p>
                  </div>
                </div>

                {!puedeChangiarRiesgo && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-900">
                    <strong>Nota:</strong> El nivel de riesgo no puede cambiar en estado "{expediente.estado}". 
                    Solo se permite en estado "ingresado".
                  </div>
                )}

                {plazoSubsanacion && (
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded text-sm text-orange-900">
                    <strong>Plazo de Subsanación:</strong> Vence el {plazoSubsanacion.toLocaleDateString('es-PE')}
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        </TabsContent>

        {/* TAB: DOCUMENTOS */}
        <TabsContent value="documentos">
          <Card>
            <CardContent className="pt-6">
              {expediente.documentosAdjuntados.length === 0 ? (
                <p className="text-center text-gray-600 py-8">No hay documentos adjuntados</p>
              ) : (
                <div className="space-y-3">
                  {expediente.documentosAdjuntados.map((doc) => (
                    <div key={doc.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex-1">
                        <p className="font-semibold">{doc.nombre}</p>
                        <p className="text-sm text-gray-600">{doc.tipo}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded text-xs font-medium ${
                          doc.estado === 'aprobado' ? 'bg-green-100 text-green-800' :
                          doc.estado === 'rechazado' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {doc.estado}
                        </span>
                        <Button variant="ghost" size="sm">Descargar</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB: REQUISITOS */}
        <TabsContent value="requisitos">
          <Card>
            <CardContent className="pt-6">
              {expediente.requisitosDinamicos.length === 0 ? (
                <p className="text-center text-gray-600 py-8">No hay requisitos</p>
              ) : (
                <div className="space-y-2">
                  {expediente.requisitosDinamicos.map((req) => (
                    <div key={req.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      {req.obligatorio ? (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-gray-400" />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold">{req.nombre}</p>
                        <p className="text-xs text-gray-600">Origen: {req.origen}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        req.obligatorio ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {req.obligatorio ? 'Obligatorio' : 'Opcional'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB: TRAZABILIDAD */}
        <TabsContent value="trazabilidad">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {trazabilidad.map((movimiento, idx) => (
                  <div key={movimiento.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-4 h-4 bg-blue-600 rounded-full" />
                      {idx < trazabilidad.length - 1 && (
                        <div className="w-0.5 h-12 bg-blue-200" />
                      )}
                    </div>
                    <div className="pb-4 flex-1">
                      <div className="bg-gray-50 p-4 rounded-lg border">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-semibold">{movimiento.descripcion}</p>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getColorEstado(movimiento.estado)}`}>
                            {movimiento.estado}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {new Date(movimiento.fecha).toLocaleString('es-PE')}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Por: <strong>{movimiento.usuario}</strong> ({movimiento.tipoUsuario})
                        </p>
                        {movimiento.observaciones && (
                          <p className="text-sm text-gray-700 mt-2 italic border-l-2 border-gray-300 pl-2">
                            "{movimiento.observaciones}"
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Validación: No permitir cambios sin documentos */}
      {expediente.documentosAdjuntados.length < expediente.requisitosDinamicos.filter(r => r.obligatorio).length && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-900 text-sm">
            <strong>INDICACIÓN 5:</strong> Faltan {expediente.requisitosDinamicos.filter(r => r.obligatorio).length - expediente.documentosAdjuntados.length} 
            documento(s) obligatorio(s). No se permite enviar ni cambiar estado hasta completar.
          </p>
        </div>
      )}
    </div>
  )
}
