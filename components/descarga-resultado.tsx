'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Download, AlertCircle, QrCode, Loader2 } from 'lucide-react'
import { DocumentoEmitido, ResultadoBusquedaDescarga } from '@/lib/types'

interface DescargaResultadoProps {
  resultado: ResultadoBusquedaDescarga
  onDescargar: (documentoId: string, tipo: string) => Promise<void>
  onConsultar: () => void
}

export default function DescargaResultado({ resultado, onDescargar, onConsultar }: DescargaResultadoProps) {
  const [descargando, setDescargando] = useState<string | null>(null)
  const [documentoSeleccionado, setDocumentoSeleccionado] = useState<string>(
    resultado.documentos[0]?.id || ''
  )

  const documentoActual = resultado.documentos.find((d) => d.id === documentoSeleccionado)

  const handleDescargar = async (documento: DocumentoEmitido) => {
    setDescargando(documento.id)
    try {
      await onDescargar(documento.id, documento.tipo)

      // Auditoría: DESCARGA_EXITOSA
      console.log('[v0] Auditoria: DESCARGA_EXITOSA', {
        documentoId: documento.id,
        tipo: documento.tipo,
        numeroExpediente: resultado.numeroExpediente,
        timestamp: new Date(),
      })
    } catch (err) {
      console.error('Error en descarga:', err)

      // Auditoría: DESCARGA_ERROR
      console.log('[v0] Auditoria: DESCARGA_ERROR', {
        documentoId: documento.id,
        tipo: documento.tipo,
        error: err instanceof Error ? err.message : 'Error desconocido',
        timestamp: new Date(),
      })
    } finally {
      setDescargando(null)
    }
  }

  // Caso 1: Sin documentos emitidos
  if (!resultado.expedienteEncontrado || resultado.documentos.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex gap-4">
          <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="font-semibold text-yellow-900 mb-2">Tu documento aún no está emitido</h3>
            <p className="text-sm text-yellow-800 mb-4">
              Tu expediente {resultado.numeroExpediente} está en estado: <strong>{resultado.estado}</strong>
            </p>
            <p className="text-sm text-yellow-700 mb-4">
              {resultado.estado === 'OBSERVADO'
                ? 'Está pendiente de subsanación. Por favor, adjunta los documentos solicitados.'
                : 'Se encuentra en evaluación. Te notificaremos cuando esté listo para descargar.'}
            </p>
            <Button onClick={onConsultar} className="bg-yellow-600 hover:bg-yellow-700 text-white">
              Consultar Estado del Expediente
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Resumen del Expediente */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-600">
        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Número de Expediente</p>
            <p className="text-lg font-bold text-gray-900 font-mono">{resultado.numeroExpediente}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Estado</p>
            <p className="text-sm text-gray-900">
              <span className="inline-block px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">
                EMITIDO
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Documentos Disponibles</p>
            <p className="text-lg font-bold text-gray-900">{resultado.documentos.length}</p>
          </div>
        </div>

        {/* Información adicional */}
        <div className="pt-4 border-t space-y-2 text-sm">
          {resultado.titularNombres && (
            <p>
              <strong>Titular:</strong> {resultado.titularNombres}
            </p>
          )}
          {resultado.establecimientoDireccion && (
            <p>
              <strong>Establecimiento:</strong> {resultado.establecimientoDireccion}
            </p>
          )}
        </div>
      </div>

      {/* Selector de Documento (si hay múltiples) */}
      {resultado.documentos.length > 1 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Elegir Documento a Descargar</h3>
          <div className="space-y-2">
            {resultado.documentos.map((doc) => (
              <label key={doc.id} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="documento"
                  value={doc.id}
                  checked={documentoSeleccionado === doc.id}
                  onChange={() => setDocumentoSeleccionado(doc.id)}
                  className="w-4 h-4 text-green-600"
                />
                <span className="ml-3 flex-1">
                  <strong>{doc.tipo === 'LICENCIA_FUNCIONAMIENTO' ? 'Licencia de Funcionamiento' : 'Certificado ITSE'}</strong>
                  <br />
                  <span className="text-xs text-gray-500">
                    Emitido: {new Date(doc.fechaEmision).toLocaleDateString('es-PE')} | Cod: {doc.codigoVerificacion}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Detalle del Documento Seleccionado */}
      {documentoActual && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg shadow-lg p-6 border-l-4 border-green-600">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {documentoActual.tipo === 'LICENCIA_FUNCIONAMIENTO' ? 'Licencia de Funcionamiento' : 'Certificado ITSE'}
              </h3>
              <p className="text-sm text-gray-600">
                Número: <span className="font-mono font-bold">{documentoActual.numeroDocumento}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Código Verificación</p>
              <p className="text-sm font-mono font-bold text-green-700">{documentoActual.codigoVerificacion}</p>
            </div>
          </div>

          {/* Información del Documento */}
          <div className="grid md:grid-cols-3 gap-4 mb-6 py-4 border-y">
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Fecha de Emisión</p>
              <p className="text-sm text-gray-900 font-medium">
                {new Date(documentoActual.fechaEmision).toLocaleDateString('es-PE')}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Estado del Documento</p>
              <p className="text-sm">
                <span className="inline-block px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">
                  {documentoActual.estado}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Incluye QR de Verificación</p>
              <div className="flex items-center gap-2 mt-1">
                <QrCode className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium">Sí</span>
              </div>
            </div>
          </div>

          {/* Aviso de QR */}
          <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
            Este documento incluye un <strong>QR único</strong> para verificar su autenticidad en línea.
          </div>

          {/* Botón de Descarga */}
          <Button
            onClick={() => handleDescargar(documentoActual)}
            disabled={descargando !== null}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 font-semibold flex items-center justify-center gap-2"
          >
            {descargando === documentoActual.id ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Descargando…
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Descargar PDF
              </>
            )}
          </Button>
        </div>
      )}

      {/* Aviso Legal */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <p className="text-xs text-gray-600">
          <strong>Privacidad:</strong> Este documento es de uso personal y confidencial. No lo compartas con terceros.
          La Municipalidad de Castilla solo solicita información a través de canales oficiales.
        </p>
      </div>
    </div>
  )
}
