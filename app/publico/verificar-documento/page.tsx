'use client'

import React from "react"

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, AlertCircle, ArrowLeft, Calendar, User, MapPin, Badge } from 'lucide-react'

export default function VerificarDocumentoPage() {
  const [numeroDocumento, setNumeroDocumento] = useState<string | null>(null)
  const [documento, setDocumento] = useState<any>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const doc = params.get('doc')
      setNumeroDocumento(doc)

      if (doc) {
        cargarDocumento(doc)
      }
    }
  }, [])

  const cargarDocumento = async (doc: string) => {
    setCargando(true)
    setError('')

    try {
      const response = await fetch(`/api/verificacion/documento?numero=${doc}`)

      if (response.ok) {
        const data = await response.json()
        setDocumento(data)
      } else {
        setError('Documento no encontrado o inválido')
      }
    } catch {
      setError('Error al verificar documento')
    } finally {
      setCargando(false)
    }
  }

  const handleBuscar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const doc = formData.get('numero') as string
    if (doc) {
      setNumeroDocumento(doc)
      cargarDocumento(doc)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-50">
      {/* Encabezado */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Verificación de Documentos Emitidos</h1>
          <p className="text-gray-600 text-sm mt-2">Verifica la autenticidad de licencias y certificados emitidos por la municipalidad</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Formulario de búsqueda */}
        <Card className="border-0 shadow-md mb-8 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Ingresa el número de documento</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleBuscar} className="flex gap-3">
              <input
                type="text"
                name="numero"
                placeholder="Ej: LIC-1706234567-ABC123"
                defaultValue={numeroDocumento || ''}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={cargando}
              />
              <Button
                type="submit"
                disabled={cargando}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8"
              >
                {cargando ? 'Verificando...' : 'Verificar'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Estado de carga */}
        {cargando && (
          <Card className="border-0 shadow-md bg-white text-center p-8">
            <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4" />
            <p className="text-gray-600">Verificando documento...</p>
          </Card>
        )}

        {/* Error */}
        {error && !cargando && (
          <Card className="border-0 shadow-md bg-red-50 border-l-4 border-red-600">
            <CardContent className="p-6 flex gap-4">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Resultado exitoso */}
        {documento && !cargando && !error && (
          <div className="space-y-6">
            {/* Banner de verificación */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg p-6 shadow-lg flex items-center gap-4">
              <CheckCircle2 className="w-8 h-8 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-bold">Documento Válido</h2>
                <p className="text-green-100 text-sm mt-1">El documento ha sido verificado exitosamente y es auténtico</p>
              </div>
            </div>

            {/* Información del documento */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="pb-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardTitle className="text-lg">Información del Documento</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-gray-50 rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="w-5 h-5 text-blue-600" />
                      <p className="text-xs text-gray-500 uppercase font-semibold">Número de Documento</p>
                    </div>
                    <p className="font-mono font-bold text-lg text-gray-900">{documento.numeroDocumento}</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="w-5 h-5 text-blue-600" />
                      <p className="text-xs text-gray-500 uppercase font-semibold">Tipo de Documento</p>
                    </div>
                    <p className="font-medium text-gray-900">{documento.tipoDocumento}</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-5 h-5 text-blue-600" />
                      <p className="text-xs text-gray-500 uppercase font-semibold">Titular</p>
                    </div>
                    <p className="font-medium text-gray-900">{documento.titular}</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-5 h-5 text-blue-600" />
                      <p className="text-xs text-gray-500 uppercase font-semibold">Dirección</p>
                    </div>
                    <p className="font-medium text-gray-900 text-sm">{documento.direccion}</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <p className="text-xs text-gray-500 uppercase font-semibold">Fecha de Emisión</p>
                    </div>
                    <p className="font-medium text-gray-900">{new Date(documento.fechaEmision).toLocaleDateString('es-ES')}</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <p className="text-xs text-gray-500 uppercase font-semibold">Vigencia Hasta</p>
                    </div>
                    <p className="font-medium text-gray-900">{new Date(documento.fechaVigencia).toLocaleDateString('es-ES')}</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Actividad / Giro</p>
                  <p className="text-gray-900">{documento.actividad}</p>
                </div>
              </CardContent>
            </Card>

            {/* Información de seguridad */}
            <Card className="border-0 shadow-lg bg-white border-l-4 border-green-600">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Estado de Verificación
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <p className="text-sm text-green-900">Documento verificado correctamente</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <p className="text-sm text-blue-900">Código QR válido y autenticado</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                  <p className="text-sm text-indigo-900">Emitido por la Municipalidad de Lima</p>
                </div>
              </CardContent>
            </Card>

            {/* Instrucciones */}
            <Card className="border-0 shadow-md bg-blue-50 border-l-4 border-blue-600">
              <CardContent className="p-6">
                <p className="text-sm font-semibold text-blue-900 mb-3">Importante:</p>
                <ul className="text-sm text-blue-800 space-y-2 ml-4 list-disc">
                  <li>Este documento es válido desde la fecha de emisión</li>
                  <li>La vigencia es de 1 año a partir de la emisión</li>
                  <li>Para renovación, se debe iniciar un nuevo trámite antes del vencimiento</li>
                  <li>Este sitio es de verificación pública y gratuita</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Mensaje inicial */}
        {!documento && !cargando && !error && (
          <Card className="border-0 shadow-md bg-gray-50 text-center p-12">
            <div className="max-w-sm mx-auto">
              <div className="w-12 h-12 bg-gray-300 rounded-full mx-auto mb-4" />
              <p className="text-gray-700 font-medium mb-2">Ingresa el número de documento</p>
              <p className="text-sm text-gray-600">
                Utiliza el formulario superior para verificar documentos emitidos por la municipalidad
              </p>
            </div>
          </Card>
        )}
      </div>
    </main>
  )
}
