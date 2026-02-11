'use client'

import React from 'react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, AlertCircle, Search, Calendar, User, MapPin, Building2, Shield, FileText } from 'lucide-react'

export default function VerificarDocumentoPage() {
  const [numeroDocumento, setNumeroDocumento] = useState<string | null>(null)
  const [documento, setDocumento] = useState<any>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const doc = params.get('codigo') || params.get('doc')
      if (doc) {
        setNumeroDocumento(doc)
        cargarDocumento(doc)
      }
    }
  }, [])

  const cargarDocumento = async (doc: string) => {
    setCargando(true)
    setError('')

    try {
      const response = await fetch(`/api/verificacion/documento?numero=${encodeURIComponent(doc)}`)

      if (response.ok) {
        const data = await response.json()
        setDocumento(data)
      } else {
        setError('Documento no encontrado o inválido')
        setDocumento(null)
      }
    } catch {
      setError('Error al verificar documento. Intenta nuevamente.')
      setDocumento(null)
    } finally {
      setCargando(false)
    }
  }

  const handleBuscar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const doc = (formData.get('numero') as string).trim()
    if (doc) {
      setNumeroDocumento(doc)
      cargarDocumento(doc)
    }
  }

  const enmascararDNI = (dni: string | undefined) => {
    if (!dni) return 'N/A'
    if (dni.length <= 3) return dni
    return dni.substring(0, 3) + '***'
  }

  const estaVigente = (fechaVigencia: string) => {
    return new Date(fechaVigencia) > new Date()
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Encabezado Institucional */}
      <header className="bg-white shadow-sm border-b-4 border-blue-600 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Municipalidad de Lima</h1>
              <p className="text-blue-600 font-semibold">Verificación de Documento Oficial</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Formulario de búsqueda */}
        <Card className="border-0 shadow-lg mb-8 bg-white">
          <CardHeader className="pb-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-lg">Verifica la autenticidad del documento</CardTitle>
            <p className="text-sm text-gray-600 mt-2">Ingresa el número del documento emitido por la municipalidad</p>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleBuscar} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Número de documento</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    name="numero"
                    placeholder="Ej: LIC-1706234567-ABC123"
                    defaultValue={numeroDocumento || ''}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                    disabled={cargando}
                  />
                  <Button type="submit" disabled={cargando} className="bg-blue-600 hover:bg-blue-700 text-white px-8 gap-2">
                    <Search className="w-4 h-4" />
                    {cargando ? 'Verificando...' : 'Verificar'}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Puedes encontrar el número en tu documento o en el código QR</p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Cargando */}
        {cargando && (
          <Card className="border-0 shadow-lg bg-white text-center p-12">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
              <p className="text-gray-600 font-medium">Verificando documento...</p>
            </div>
          </Card>
        )}

        {/* Error */}
        {error && !cargando && (
          <Card className="border-0 shadow-lg bg-red-50 border-l-4 border-red-600">
            <CardContent className="p-6 flex gap-4">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Documento no válido o inexistente</p>
                <p className="text-sm text-red-700 mt-2">
                  El documento no fue encontrado en el registro. Verifica que el número sea correcto e intenta nuevamente.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Resultado exitoso */}
        {documento && !cargando && !error && (
          <div className="space-y-6">
            {/* Banner de validación */}
            <div className={`rounded-lg p-6 shadow-lg flex items-center gap-4 ${estaVigente(documento.fechaVigencia) ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gradient-to-r from-orange-600 to-red-600'} text-white`}>
              <CheckCircle2 className="w-8 h-8 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-bold">Documento Válido y Auténtico</h2>
                <p className={`text-sm mt-1 ${estaVigente(documento.fechaVigencia) ? 'opacity-90' : 'font-semibold'}`}>
                  {estaVigente(documento.fechaVigencia) ? 'El documento ha sido verificado exitosamente' : 'El documento ha expirado su vigencia'}
                </p>
              </div>
            </div>

            {/* Información consolidada */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="pb-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardTitle className="text-lg">Información del Documento</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Fila 1: Documento y Tipo */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <p className="text-xs text-blue-700 uppercase font-semibold tracking-wide">Número de Documento</p>
                    </div>
                    <p className="font-mono font-bold text-lg text-gray-900">{documento.numeroDocumento}</p>
                  </div>

                  <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-5 h-5 text-indigo-600" />
                      <p className="text-xs text-indigo-700 uppercase font-semibold tracking-wide">Tipo de Documento</p>
                    </div>
                    <p className="font-medium text-gray-900">{documento.tipoDocumento}</p>
                  </div>
                </div>

                {/* Fila 2: Titular e Institución */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-6">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-5 h-5 text-gray-600" />
                      <p className="text-xs text-gray-600 uppercase font-semibold tracking-wide">Titular / Razón Social</p>
                    </div>
                    <p className="font-medium text-gray-900">{documento.titular}</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="w-5 h-5 text-gray-600" />
                      <p className="text-xs text-gray-600 uppercase font-semibold tracking-wide">Emitido por</p>
                    </div>
                    <p className="font-medium text-gray-900">Municipalidad de Lima</p>
                  </div>
                </div>

                {/* Fila 3: Dirección */}
                <div className="border-t pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-5 h-5 text-gray-600" />
                    <p className="text-xs text-gray-600 uppercase font-semibold tracking-wide">Dirección del Establecimiento</p>
                  </div>
                  <p className="text-gray-900">{documento.direccion}</p>
                </div>

                {/* Fila 4: Actividad */}
                <div className="border-t pt-6">
                  <p className="text-xs text-gray-600 uppercase font-semibold tracking-wide mb-2">Actividad / Giro Comercial</p>
                  <p className="text-gray-900">{documento.actividad}</p>
                </div>

                {/* Fila 5: Fechas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t pt-6">
                  <div className="p-3 bg-blue-50 rounded text-center">
                    <p className="text-xs text-blue-700 uppercase font-semibold mb-1">Emisión</p>
                    <p className="font-semibold text-gray-900">{new Date(documento.fechaEmision).toLocaleDateString('es-ES')}</p>
                  </div>

                  <div className={`p-3 rounded text-center ${estaVigente(documento.fechaVigencia) ? 'bg-green-50' : 'bg-red-50'}`}>
                    <p className={`text-xs uppercase font-semibold mb-1 ${estaVigente(documento.fechaVigencia) ? 'text-green-700' : 'text-red-700'}`}>
                      {estaVigente(documento.fechaVigencia) ? 'Vigencia hasta' : 'Vencido el'}
                    </p>
                    <p className="font-semibold text-gray-900">{new Date(documento.fechaVigencia).toLocaleDateString('es-ES')}</p>
                  </div>

                  <div className="p-3 bg-indigo-50 rounded text-center">
                    <p className="text-xs text-indigo-700 uppercase font-semibold mb-1">Duración</p>
                    <p className="font-semibold text-gray-900">1 Año</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Estado de verificación */}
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
                  <p className="text-sm text-blue-900">Código único válido y autenticado</p>
                </div>
                <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                  <p className="text-sm text-indigo-900">Emitido por la Municipalidad de Lima - Instancia oficial</p>
                </div>
              </CardContent>
            </Card>

            {/* Información importante */}
            <Card className="border-0 shadow-md bg-blue-50 border-l-4 border-blue-600">
              <CardContent className="p-6">
                <p className="text-sm font-semibold text-blue-900 mb-3">Información importante:</p>
                <ul className="text-sm text-blue-800 space-y-2 ml-4 list-disc">
                  <li>Este documento es válido desde la fecha de emisión indicada</li>
                  <li>La vigencia es de <strong>1 año</strong> a partir de la emisión</li>
                  <li>Para renovación, se debe iniciar un nuevo trámite antes del vencimiento</li>
                  <li>Este sitio es de verificación pública, transparencia y es completamente gratuito</li>
                  <li>No se exponen datos sensibles del titular en esta verificación</li>
                </ul>
              </CardContent>
            </Card>

            {/* Seguridad */}
            <Card className="border-0 shadow-md bg-slate-50 border-l-4 border-slate-400">
              <CardContent className="p-6">
                <p className="text-sm font-semibold text-slate-900 mb-3">Seguridad y confidencialidad:</p>
                <ul className="text-sm text-slate-800 space-y-2 ml-4 list-disc">
                  <li>Los datos mostrados son públicos y no contienen información personal sensible</li>
                  <li>Esta verificación es de solo lectura y no permite modificaciones</li>
                  <li>La consulta es registrada únicamente para estadísticas de transparencia</li>
                  <li>El documento es inmutable una vez emitido por la municipalidad</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Mensaje inicial */}
        {!documento && !cargando && !error && (
          <Card className="border-0 shadow-md bg-slate-50 text-center p-12">
            <div className="max-w-sm mx-auto">
              <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Search className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-gray-700 font-medium mb-2">Comienza la verificación</p>
              <p className="text-sm text-gray-600">
                Utiliza el formulario superior para verificar la autenticidad de documentos emitidos por la Municipalidad de Lima
              </p>
            </div>
          </Card>
        )}

        {/* Pie de página */}
        <footer className="mt-12 pt-8 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-600">
            Municipalidad de Lima © 2024 • Portal de Verificación Pública • Transparencia Institucional
          </p>
        </footer>
      </div>
    </main>
  )
}
