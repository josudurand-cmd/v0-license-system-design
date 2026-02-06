'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Download, AlertCircle, CheckCircle, QrCode } from 'lucide-react'
import { auditLog } from '@/lib/audit'

export default function DescargarDocumentoPage() {
  const router = useRouter()
  const [verificationData, setVerificationData] = useState({ documento: '', codigoExpediente: '' })
  const [verifying, setVerifying] = useState(false)
  const [documento, setDocumento] = useState<any>(null)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setVerificationData(prev => ({ ...prev, [name]: value }))
  }

  const handleVerificar = async (e: React.FormEvent) => {
    e.preventDefault()
    setVerifying(true)
    setError('')
    setDocumento(null)

    // Auditoría
    await auditLog({
      evento: 'UI_005_VERIFICAR_DESCARGA',
      descripcion: 'Administrado intentó descargar documento',
      detalles: {
        documento: verificationData.documento,
        codigoExpediente: verificationData.codigoExpediente,
      },
    })

    // Simular búsqueda
    setTimeout(() => {
      if (verificationData.documento === '12345678' && verificationData.codigoExpediente === 'EXP-2024-001') {
        setDocumento({
          codigoExpediente: 'EXP-2024-001',
          nombreDocumento: 'Licencia de Funcionamiento',
          estado: 'emitido',
          fechaEmision: '2024-02-20',
          fechaVencimiento: '2025-02-20',
          numeroLicencia: 'LF-2024-0001',
          negocio: 'Tienda de Abarrotes "Mi Negocio"',
          propietario: 'Juan Pérez García',
          direccion: 'Av. Principal 123, Castilla',
          qr: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=LF-2024-0001',
          puedeDescargar: true,
        })
      } else if (verificationData.documento === '87654321' && verificationData.codigoExpediente === 'EXP-2024-002') {
        setDocumento({
          codigoExpediente: 'EXP-2024-002',
          nombreDocumento: 'Licencia de Funcionamiento',
          estado: 'en_revision',
          negocio: 'Restaurante "El Sabor"',
          propietario: 'María González López',
          puedeDescargar: false,
          mensajeEstado: 'El documento aún se encuentra en proceso de revisión. No puede ser descargado en este momento. Estado actual: Análisis Administrativo (45% completado)',
        })
      } else {
        setError('No se encontró documento con los datos ingresados. Verifica documento y código de expediente.')
      }
      setVerifying(false)
    }, 1000)
  }

  const handleDescargar = async () => {
    await auditLog({
      evento: 'UI_005_DESCARGAR_COMPLETADO',
      descripcion: 'Administrado descargó documento exitosamente',
      detalles: {
        numeroLicencia: documento.numeroLicencia,
        codigoExpediente: documento.codigoExpediente,
      },
    })

    // Simular descarga
    alert(`Descargando: ${documento.numeroLicencia}.pdf`)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-yellow-700 to-yellow-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">UI-005: Descargar Documento</h1>
              <p className="text-yellow-100 text-sm mt-1">Descarga tu licencia con QR verificable</p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/ciudadano')}
              className="bg-white text-yellow-700 hover:bg-yellow-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Atrás
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Formulario de Verificación */}
        <Card className="border-0 shadow-lg mb-8">
          <CardHeader>
            <CardTitle>Verifica tu identidad</CardTitle>
            <CardDescription>Ingresa tus datos para descargar tu documento emitido</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerificar} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    DNI/RUC *
                  </label>
                  <input
                    type="text"
                    name="documento"
                    value={verificationData.documento}
                    onChange={handleChange}
                    placeholder="Ej: 12345678"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código de Expediente *
                  </label>
                  <input
                    type="text"
                    name="codigoExpediente"
                    value={verificationData.codigoExpediente}
                    onChange={handleChange}
                    placeholder="Ej: EXP-2024-001"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={verifying}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-3"
              >
                {verifying ? 'Verificando...' : 'Verificar y Buscar Documento'}
              </Button>

              <p className="text-xs text-gray-600 text-center">
                💡 Prueba con:
                <br />
                DNI=12345678, Código=EXP-2024-001 (emitido)
                <br />
                DNI=87654321, Código=EXP-2024-002 (en revisión)
              </p>
            </form>
          </CardContent>
        </Card>

        {/* Mensaje de Error */}
        {error && (
          <Card className="border-0 shadow-lg mb-8 border-l-4 border-red-500 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-900">No se encontró documento</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Resultado de Verificación */}
        {documento && (
          <div className="space-y-6">
            {/* Estado del Documento */}
            {documento.puedeDescargar ? (
              <>
                {/* Documento Emitido */}
                <Card className="border-0 shadow-lg border-l-4 border-green-600 bg-green-50">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <CardTitle className="text-green-900">Documento Disponible para Descarga</CardTitle>
                    </div>
                  </CardHeader>
                </Card>

                {/* Información del Documento */}
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle>Información de la Licencia</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-gray-600">Número de Licencia</p>
                          <p className="text-lg font-bold text-gray-900">{documento.numeroLicencia}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Código de Expediente</p>
                          <p className="text-lg font-semibold text-gray-900">{documento.codigoExpediente}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Fecha de Emisión</p>
                          <p className="text-lg text-gray-900">{documento.fechaEmision}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Fecha de Vencimiento</p>
                          <p className="text-lg text-gray-900">{documento.fechaVencimiento}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-gray-600">Negocio</p>
                          <p className="text-lg font-semibold text-gray-900">{documento.negocio}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Propietario</p>
                          <p className="text-lg text-gray-900">{documento.propietario}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Dirección</p>
                          <p className="text-lg text-gray-900">{documento.direccion}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* QR */}
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <QrCode className="w-5 h-5" />
                      Código QR Verificable
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center py-8">
                    <img
                      src={documento.qr || "/placeholder.svg"}
                      alt="QR Code"
                      className="w-48 h-48 border-2 border-gray-300 rounded-lg p-2"
                    />
                    <p className="text-sm text-gray-600 mt-4 text-center">
                      Escanea este código QR para verificar la autenticidad del documento
                    </p>
                  </CardContent>
                </Card>

                {/* Botón de Descarga */}
                <div className="flex gap-4">
                  <Button
                    onClick={handleDescargar}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Descargar PDF
                  </Button>
                  <Button
                    onClick={() => {
                      setDocumento(null)
                      setVerificationData({ documento: '', codigoExpediente: '' })
                    }}
                    variant="outline"
                    className="flex-1 border-gray-300"
                  >
                    Nueva Búsqueda
                  </Button>
                </div>

                <Card className="border-0 shadow-lg bg-blue-50">
                  <CardContent className="pt-6">
                    <p className="text-sm text-blue-900">
                      <strong>Nota:</strong> El archivo PDF incluye el código QR para verificación. 
                      Guarda una copia segura de este documento.
                    </p>
                  </CardContent>
                </Card>
              </>
            ) : (
              <>
                {/* Documento No Disponible */}
                <Card className="border-0 shadow-lg border-l-4 border-yellow-500 bg-yellow-50">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-6 h-6 text-yellow-600" />
                      <CardTitle className="text-yellow-900">Documento No Disponible</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-yellow-700">{documento.mensajeEstado}</p>
                  </CardContent>
                </Card>

                {/* Información del Expediente */}
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle>Información de tu Expediente</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-600">Código de Expediente</p>
                        <p className="text-lg font-semibold text-gray-900">{documento.codigoExpediente}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Negocio</p>
                        <p className="text-lg font-semibold text-gray-900">{documento.negocio}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Propietario</p>
                        <p className="text-lg text-gray-900">{documento.propietario}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Mensajes de Guía */}
                <Card className="border-0 shadow-lg bg-blue-50">
                  <CardContent className="pt-6">
                    <p className="text-sm text-blue-900 mb-4">
                      <strong>¿Qué puedo hacer?</strong>
                    </p>
                    <ul className="space-y-2 text-sm text-blue-700">
                      <li>• Consulta el estado de tu expediente en la opción "Consultar mi trámite"</li>
                      <li>• Verifica si hay observaciones pendientes de tu parte</li>
                      <li>• El documento estará disponible una vez sea emitido</li>
                    </ul>
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Button
                    onClick={() => router.push('/ciudadano/consultar-expediente')}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Ver Estado del Expediente
                  </Button>
                  <Button
                    onClick={() => {
                      setDocumento(null)
                      setVerificationData({ documento: '', codigoExpediente: '' })
                    }}
                    variant="outline"
                    className="flex-1 border-gray-300"
                  >
                    Nueva Búsqueda
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
