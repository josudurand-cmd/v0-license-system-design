'use client'

import { Button } from '@/components/ui/button'
import { ResultadoVerificacionQR } from '@/lib/types'
import { CheckCircle, XCircle, AlertTriangle, Home, AlertCircle } from 'lucide-react'

interface VerificacionQRResultadoProps {
  resultado: ResultadoVerificacionQR
  onVolver?: () => void
  onReportar?: () => void
}

export default function VerificacionQRResultado({
  resultado,
  onVolver,
  onReportar,
}: VerificacionQRResultadoProps) {
  // Determinar estilos según estado
  const getEstiloEstado = () => {
    switch (resultado.estado) {
      case 'VALIDO':
        return {
          bgColor: 'bg-green-50',
          borderColor: 'border-green-300',
          titleColor: 'text-green-900',
          icon: <CheckCircle className="w-16 h-16 text-green-600" />,
          label: '✅ DOCUMENTO VÁLIDO',
        }
      case 'INVALIDO':
        return {
          bgColor: 'bg-red-50',
          borderColor: 'border-red-300',
          titleColor: 'text-red-900',
          icon: <XCircle className="w-16 h-16 text-red-600" />,
          label: '❌ DOCUMENTO NO VÁLIDO',
        }
      case 'NO_VIGENTE':
      case 'ANULADO':
        return {
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-300',
          titleColor: 'text-yellow-900',
          icon: <AlertTriangle className="w-16 h-16 text-yellow-600" />,
          label: '⚠️ DOCUMENTO NO VIGENTE',
        }
      case 'ERROR_SERVICIO':
        return {
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-300',
          titleColor: 'text-gray-900',
          icon: <AlertCircle className="w-16 h-16 text-gray-600" />,
          label: '⚠️ NO DISPONIBLE',
        }
      default:
        return {
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-300',
          titleColor: 'text-gray-900',
          icon: <AlertCircle className="w-16 h-16 text-gray-600" />,
          label: 'ESTADO DESCONOCIDO',
        }
    }
  }

  const estilos = getEstiloEstado()

  // Función para enmascarar nombres
  const enmascararNombre = (nombre?: string, tipo: 'personal' | 'juridica' = 'personal'): string => {
    if (!nombre) return '***'
    if (tipo === 'personal') {
      // Mostrar iniciales: "Juan Pérez García" → "J. P. G."
      return nombre
        .split(' ')
        .map((n) => n[0].toUpperCase() + '.')
        .join(' ')
    } else {
      // Mostrar primeros 3 chars + asteriscos: "Mi Empresa SAC" → "Mi E*** SAC"
      const partes = nombre.split(' ')
      const primera = partes[0].substring(0, 3) + '***'
      const ultima = partes[partes.length - 1]
      return primera + ' ' + ultima
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header Institucional */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <img
              src="/images/municipalidad-castilla-logo.jpg"
              alt="Municipalidad de Castilla"
              className="w-12 h-12 rounded-full shadow-md object-cover"
            />
            <div>
              <p className="text-sm text-gray-600">Municipalidad Distrital de Castilla</p>
              <h1 className="text-2xl font-bold text-gray-900">Verificación de Documento</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Resultado Principal */}
        <div className={`${estilos.bgColor} border-2 ${estilos.borderColor} rounded-lg p-8 mb-8`}>
          <div className="flex flex-col items-center text-center">
            <div className="mb-6">{estilos.icon}</div>
            <h2 className={`text-3xl font-bold ${estilos.titleColor} mb-2`}>{estilos.label}</h2>
            <p className="text-gray-700 mb-6">{resultado.mensajeEstado}</p>

            {/* Timestamp */}
            <p className="text-xs text-gray-500">
              Verificado el: {new Date(resultado.timestamp).toLocaleString('es-PE')}
            </p>
          </div>
        </div>

        {/* Datos del Documento (solo si válido) */}
        {resultado.estado === 'VALIDO' && resultado.documento && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8 border-l-4 border-green-500">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Datos del Documento</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Columna 1 */}
              <div className="space-y-4">
                {/* Tipo de Documento */}
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Tipo de Documento</p>
                  <p className="text-lg text-gray-900 font-medium">
                    {resultado.documento.tipo === 'LICENCIA_FUNCIONAMIENTO'
                      ? 'Licencia de Funcionamiento'
                      : 'ITSE (Inspección Técnica de Seguridad)'}
                  </p>
                </div>

                {/* Número de Documento */}
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Número de Documento</p>
                  <p className="text-lg text-gray-900 font-mono font-bold">
                    {resultado.documento.numeroDocumento}
                  </p>
                </div>

                {/* Número de Expediente */}
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Número de Expediente</p>
                  <p className="text-lg text-gray-900 font-mono">
                    {resultado.documento.numeroExpediente}
                  </p>
                </div>
              </div>

              {/* Columna 2 */}
              <div className="space-y-4">
                {/* Fecha de Emisión */}
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Fecha de Emisión</p>
                  <p className="text-lg text-gray-900">
                    {new Date(resultado.documento.fechaEmision).toLocaleDateString('es-PE')}
                  </p>
                </div>

                {/* Vigencia */}
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Estado de Vigencia</p>
                  <div className="flex items-center gap-2 mt-1">
                    {resultado.documento.estadoVigencia === 'VIGENTE' ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <p className="text-lg text-green-700 font-medium">Vigente</p>
                      </>
                    ) : resultado.documento.estadoVigencia === 'VENCIDO' ? (
                      <>
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                        <p className="text-lg text-red-700 font-medium">Vencido</p>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-red-600" />
                        <p className="text-lg text-red-700 font-medium">Anulado</p>
                      </>
                    )}
                  </div>
                </div>

                {/* Fecha de Vencimiento (si aplica) */}
                {resultado.documento.fechaVencimiento && (
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">Fecha de Vencimiento</p>
                    <p className="text-lg text-gray-900">
                      {new Date(resultado.documento.fechaVencimiento).toLocaleDateString('es-PE')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Información del Titular (enmascarada) */}
            {(resultado.documento.titularNombres || resultado.documento.razonSocial) && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                {resultado.documento.titularNombres && (
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">Titular</p>
                    <p className="text-lg text-gray-900">
                      {enmascararNombre(resultado.documento.titularNombres, 'personal')}
                    </p>
                  </div>
                )}

                {resultado.documento.razonSocial && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 font-semibold">Razón Social</p>
                    <p className="text-lg text-gray-900">
                      {enmascararNombre(resultado.documento.razonSocial, 'juridica')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Pie de página */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                Emitido por: Municipalidad Distrital de Castilla
              </p>
            </div>
          </div>
        )}

        {/* Avisos */}
        <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4 mb-6">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              {resultado.estado === 'VALIDO' ? (
                <p>
                  <strong>✓ Documento válido:</strong> Los datos coinciden con nuestros registros. 
                  Este documento fue verificado correctamente.
                </p>
              ) : resultado.estado === 'INVALIDO' ? (
                <p>
                  <strong>✗ Documento inválido:</strong> Este documento no coincide con nuestros 
                  registros o es falso. No aceptes este documento.
                </p>
              ) : resultado.estado === 'NO_VIGENTE' || resultado.estado === 'ANULADO' ? (
                <p>
                  <strong>⚠ Documento no vigente:</strong> Este documento no está vigente y no debe 
                  aceptarse como documento válido.
                </p>
              ) : (
                <p>
                  <strong>⚠ Error temporal:</strong> No se pudo verificar el documento en este momento. 
                  Intenta más tarde.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex gap-3">
          <Button
            onClick={onVolver}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            Volver
          </Button>

          {resultado.estado === 'INVALIDO' && onReportar && (
            <Button
              onClick={onReportar}
              variant="outline"
              className="flex-1 border-red-600 text-red-600 hover:bg-red-50 bg-transparent"
            >
              Reportar Falsificación
            </Button>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            Esta verificación es de carácter informativo. Para consultas legales, 
            contacta a la Municipalidad Distrital de Castilla.
          </p>
        </div>
      </div>
    </main>
  )
}
