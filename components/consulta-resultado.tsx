'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ExpedienteData, ESTADOS_EXPEDIENTE, Observacion, EventoHistorial } from '@/lib/types'
import { Download, AlertCircle, CheckCircle, FileUp, ArrowRight, Clock } from 'lucide-react'

interface ConsultaResultadoProps {
  expediente: ExpedienteData
  onSubsanar?: () => void
  onDescargar?: () => void
}

export default function ConsultaResultado({ expediente, onSubsanar, onDescargar }: ConsultaResultadoProps) {
  const router = useRouter()
  const estadoInfo = ESTADOS_EXPEDIENTE[expediente.estado as keyof typeof ESTADOS_EXPEDIENTE]
  const colorBadge = {
    gray: 'bg-gray-100 text-gray-800',
    blue: 'bg-blue-100 text-blue-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
    green: 'bg-green-100 text-green-800',
  }

  // RB-CONS-03: Mostrar "Otra + especificación"
  const mostrarActividad = () => {
    const giro = expediente.datos.paso4.giroActividad
    if (giro === 'otra' && (expediente.datos.paso4.otrosFlags as any)?.especifiqueRubro) {
      return `Otra — ${(expediente.datos.paso4.otrosFlags as any).especifiqueRubroTexto || 'N/A'}`
    }
    return giro
  }

  return (
    <div className="space-y-6">
      {/* Resumen del Expediente */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-t-lg">
          <CardTitle>Resumen de tu Expediente</CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* Encabezado con número y estado */}
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-gray-600 uppercase font-semibold">Número de Expediente</p>
              <p className="text-2xl font-bold text-gray-900 font-mono mt-1">{expediente.numeroExpediente}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-600 uppercase font-semibold">Estado Actual</p>
              <Badge className={`mt-2 px-3 py-1 ${colorBadge[estadoInfo.color as keyof typeof colorBadge]}`}>
                {estadoInfo.label}
              </Badge>
            </div>
          </div>

          {/* Grid de información */}
          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t">
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Titular</p>
              <p className="text-gray-900 font-medium mt-2">{expediente.datos.paso2.titular.nombres}</p>
              <p className="text-sm text-gray-600">
                {expediente.datos.paso2.titular.tipoDoc}: {expediente.datos.paso2.titular.numero}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Establecimiento</p>
              <p className="text-gray-900 font-medium mt-2">{expediente.datos.paso3.direccion}</p>
              <p className="text-sm text-gray-600">Área: {expediente.datos.paso3.area} m²</p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Actividad</p>
              <p className="text-gray-900 font-medium mt-2">{mostrarActividad()}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Fecha de Presentación</p>
              <p className="text-gray-900 font-medium mt-2">{expediente.fechaPresentacion || 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bloque de Observaciones (solo si aplica) */}
      {expediente.estado === 'OBSERVADO' && expediente.observaciones && expediente.observaciones.length > 0 && (
        <Card className="border-l-4 border-red-500 shadow-lg">
          <CardHeader className="bg-red-50">
            <CardTitle className="text-red-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Observaciones y Pendientes
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {expediente.observaciones.map((obs) => (
              <div key={obs.id} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-red-900">{obs.titulo}</p>
                    <p className="text-sm text-red-800 mt-1">{obs.descripcion}</p>
                    {obs.plazoResolucion && (
                      <p className="text-xs text-red-700 mt-2 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Plazo: {obs.plazoResolucion}
                      </p>
                    )}
                  </div>
                  <Badge className="bg-red-200 text-red-800 ml-2">{obs.accionRequerida}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Línea de Tiempo / Historial */}
      {expediente.historialEventos && expediente.historialEventos.length > 0 && (
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Historial del Trámite</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              {expediente.historialEventos.map((evento, idx) => (
                <div key={evento.id} className="flex gap-4">
                  {/* Línea vertical */}
                  {idx < expediente.historialEventos!.length - 1 && (
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-green-600 rounded-full mt-1.5"></div>
                      <div className="w-0.5 h-12 bg-green-200"></div>
                    </div>
                  )}
                  {idx === expediente.historialEventos!.length - 1 && (
                    <div className="w-3 h-3 bg-green-600 rounded-full mt-1.5"></div>
                  )}

                  {/* Contenido */}
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{evento.evento.replace(/_/g, ' ')}</p>
                    <p className="text-sm text-gray-700 mt-1">{evento.descripcion}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <p className="text-xs text-gray-500">{evento.etapa}</p>
                      <p className="text-xs text-gray-600 font-mono">
                        {new Date(evento.timestamp).toLocaleDateString('es-PE')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bloque de Acciones Condicionales */}
      <div className="space-y-4">
        {/* BORRADOR */}
        {expediente.estado === 'BORRADOR' && (
          <Card className="border-l-4 border-gray-500 bg-gray-50">
            <CardContent className="pt-6">
              <p className="text-sm text-gray-700 mb-4">
                Tu solicitud está incompleta. Puedes continuar el registro desde donde lo dejaste.
              </p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
                <ArrowRight className="w-4 h-4" />
                Continuar Registro
              </Button>
            </CardContent>
          </Card>
        )}

        {/* PRESENTADO / EN_REVISION */}
        {(expediente.estado === 'PRESENTADO' || expediente.estado === 'EN_REVISION') && (
          <Card className="border-l-4 border-blue-500 bg-blue-50">
            <CardContent className="pt-6">
              <p className="text-sm font-semibold text-blue-900 mb-2">En evaluación</p>
              <p className="text-sm text-blue-800">
                Tu expediente se encuentra en evaluación por la municipalidad. Se notificará cualquier cambio al correo
                registrado.
              </p>
            </CardContent>
          </Card>
        )}

        {/* OBSERVADO */}
        {expediente.estado === 'OBSERVADO' && onSubsanar && (
          <Button
            onClick={onSubsanar}
            className="w-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2 py-6"
          >
            <FileUp className="w-5 h-5" />
            Subsanar / Adjuntar Documentos
          </Button>
        )}

        {/* APROBADO */}
        {expediente.estado === 'APROBADO' && (
          <Card className="border-l-4 border-green-500 bg-green-50">
            <CardContent className="pt-6">
              <p className="text-sm font-semibold text-green-900 mb-2">Aprobado</p>
              <p className="text-sm text-green-800">
                Tu solicitud ha sido aprobada. El documento se emitirá en breve. Te notificaremos cuando esté disponible
                para descargar.
              </p>
            </CardContent>
          </Card>
        )}

        {/* EMITIDO */}
        {expediente.estado === 'EMITIDO' && expediente.documentoEmitido && onDescargar && (
          <Card className="border-l-4 border-green-500">
            <CardHeader className="bg-green-50">
              <CardTitle className="text-green-900 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Documento Emitido
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Tipo de Documento</p>
                  <p className="text-gray-900 font-medium mt-1">{expediente.documentoEmitido.tipo.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Número</p>
                  <p className="text-gray-900 font-medium mt-1">{expediente.documentoEmitido.numeroDocumento}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Fecha Emisión</p>
                  <p className="text-gray-900 font-medium mt-1">
                    {new Date(expediente.documentoEmitido.fechaEmision).toLocaleDateString('es-PE')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-semibold">Código Verificación</p>
                  <p className="text-gray-900 font-medium mt-1 font-mono">
                    {expediente.documentoEmitido.codigoVerificacion}
                  </p>
                </div>
              </div>

              <Button onClick={onDescargar} className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2 py-6">
                <Download className="w-5 h-5" />
                Descargar Documento
              </Button>
            </CardContent>
          </Card>
        )}

        {/* DENEGADO / ARCHIVADO */}
        {(expediente.estado === 'DENEGADO' || expediente.estado === 'ARCHIVADO') && (
          <Card className="border-l-4 border-gray-500 bg-gray-50">
            <CardContent className="pt-6">
              <p className="text-sm font-semibold text-gray-900 mb-2">Trámite Finalizado</p>
              <p className="text-sm text-gray-700 mb-4">
                {expediente.estado === 'DENEGADO'
                  ? 'Tu solicitud ha sido denegada. Acércate a mesa de partes para más información.'
                  : 'Este expediente ha sido archivado. Contacta con la municipalidad si tienes dudas.'}
              </p>
              <Button
                onClick={() => router.push('/ciudadano')}
                variant="outline"
                className="border-gray-300 text-gray-700"
              >
                Volver al Portal
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Mensaje de Privacidad */}
      <div className="text-center text-xs text-gray-500 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <p>
          Los datos mostrados son resumidos. Para información detallada o certificaciones, contacta directamente con la
          municipalidad.
        </p>
      </div>
    </div>
  )
}
