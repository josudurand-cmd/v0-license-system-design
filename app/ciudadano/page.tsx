'use client'

import React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Search, Download, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { auditLog } from '@/lib/audit'

export default function PortalAdministradoPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  // Requisitos generales
  const requisitosGenerales = [
    'Solicitud con carácter de Declaración Jurada',
    'RUC, DNI o carnet de extranjería',
    'Recibo de pago correspondiente',
  ]

  // Requisitos especiales según actividad
  const requisitosEspeciales = [
    {
      tipo: 'Para servicios relacionados con salud',
      items: ['Copia simple título profesional vigente'],
    },
    {
      tipo: 'Para estacionamientos',
      items: ['Informar número de estacionamiento según norma vigente en formato Declaración Jurada'],
    },
    {
      tipo: 'Para actividades con autorizaciones sectoriales',
      items: ['Copia de autorización sectorial previa cuando corresponda'],
    },
    {
      tipo: 'Conformidad OSINERMING',
      items: ['Certificado de conformidad emitido por OSINERMING (cuando corresponda)'],
    },
  ]

  // Requisitos ITSE por nivel de riesgo
  const requisitosITSE = {
    bajo_medio: [
      'Certificado de sistema puesto tierra y habilidad profesional',
      'Certificado de operatividad de extintores',
    ],
    alto_muy_alto: [
      'Plan de seguridad del establecimiento',
      'Plano de ubicación',
      'Plano de distribución',
      'Plano de instalaciones eléctricas',
      'Plano de señalización y evacuación',
      'Certificado de sistema puesto tierra y habilidad profesional',
      'Certificado de operatividad de extintores',
    ],
  }

  // Registrar evento de visualización
  const handleViewPage = async () => {
    await auditLog({
      evento: 'PORTAL_ADMINISTRADO_VER',
      descripcion: 'Administrado accedió al portal',
    })
  }

  const handleInitiarTramite = async () => {
    setLoading(true)
    await auditLog({
      evento: 'PORTAL_ADMINISTRADO_INICIAR_TRAMITE',
      descripcion: 'Administrado inició nuevo trámite',
    })
    router.push('/ciudadano/solicitud/nuevo')
  }

  const handleConsultar = async () => {
    setLoading(true)
    await auditLog({
      evento: 'PORTAL_ADMINISTRADO_CONSULTAR',
      descripcion: 'Administrado accedió a consultar expediente',
    })
    router.push('/ciudadano/consultar-expediente')
  }

  const handleDescargar = async () => {
    setLoading(true)
    await auditLog({
      evento: 'PORTAL_ADMINISTRADO_DESCARGAR',
      descripcion: 'Administrado accedió a descargar documento',
    })
    router.push('/ciudadano/descargar-documento')
  }

  React.useEffect(() => {
    handleViewPage()
  }, [])

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado institucional */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <img
                src="/images/municipalidad-castilla-logo.jpg"
                alt="Municipalidad de Castilla"
                className="w-14 h-14 rounded-full shadow-md object-cover"
              />
              <div>
                <p className="text-sm text-green-100">Municipalidad Distrital de Castilla</p>
                <h1 className="text-3xl font-bold">Portal del Administrado</h1>
                <p className="text-green-100 text-sm">Licencia de Funcionamiento</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/')}
              className="bg-white text-green-700 hover:bg-green-50"
            >
              ← Volver
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Acciones principales (3 tarjetas) */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">¿Qué deseas hacer?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Tarjeta 1: Iniciar Trámite - PRIMARIO */}
            <Card className="border-0 shadow-xl hover:shadow-2xl transition-all cursor-pointer group ring-2 ring-green-600 ring-opacity-50">
              <CardHeader className="pb-4 bg-green-50">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-6 h-6 text-green-700" />
                  Iniciar Trámite
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6 font-medium">
                  Crea una solicitud nueva de Licencia de Funcionamiento
                </p>
                <Button
                  onClick={handleInitiarTramite}
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 shadow-md"
                >
                  Iniciar
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Tarjeta 2: Consultar Expediente - SECUNDARIO */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer">
              <CardHeader className="pb-4 bg-blue-50">
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-6 h-6 text-blue-600" />
                  Consultar Expediente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Consulta el estado y etapas de tu expediente
                </p>
                <Button
                  onClick={handleConsultar}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Consultar
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Tarjeta 3: Descargar Documento - TERCIARIO */}
            <Card className="border-0 shadow-md hover:shadow-lg transition-all cursor-pointer">
              <CardHeader className="pb-4 bg-gray-50">
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-6 h-6 text-gray-600" />
                  Descargar Documento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-6">
                  Descarga documento emitido con QR verificable
                </p>
                <Button
                  onClick={handleDescargar}
                  disabled={loading}
                  className="w-full bg-gray-400 hover:bg-gray-500 text-white"
                >
                  Descargar
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bloque informativo: Requisitos Generales */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Orientación de Requisitos</h2>
          <Card className="border-0 shadow-lg border-l-4 border-green-600">
            <CardHeader>
              <CardTitle>Requisitos Generales</CardTitle>
              <CardDescription>Obligatorios para cualquier solicitud</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {requisitosGenerales.map((req, idx) => (
                  <li key={idx} className="flex gap-3 text-gray-700">
                    <span className="text-green-600 font-bold">✓</span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Bloque informativo: Requisitos Especiales */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Requisitos Especiales (según corresponda)</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {requisitosEspeciales.map((grupo, idx) => (
              <Card key={idx} className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base">{grupo.tipo}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {grupo.items.map((item, i) => (
                      <li key={i} className="flex gap-2 text-gray-700 text-sm">
                        <span className="text-blue-600 font-bold">→</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Bloque informativo: Requisitos ITSE por nivel de riesgo */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Requisitos ITSE por Nivel de Riesgo</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Riesgo Bajo/Medio */}
            <Card className="border-0 shadow-lg border-l-4 border-yellow-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <span className="w-4 h-4 bg-yellow-500 rounded-full"></span>
                  Riesgo Bajo o Medio
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {requisitosITSE.bajo_medio.map((req, i) => (
                    <li key={i} className="flex gap-3 text-gray-700 text-sm">
                      <span className="text-yellow-600 font-bold">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Riesgo Alto/Muy Alto */}
            <Card className="border-0 shadow-lg border-l-4 border-red-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <span className="w-4 h-4 bg-red-500 rounded-full"></span>
                  Riesgo Alto o Muy Alto
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {requisitosITSE.alto_muy_alto.map((req, i) => (
                    <li key={i} className="flex gap-3 text-gray-700 text-sm">
                      <span className="text-red-600 font-bold">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Nota informativa */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              <strong>Nota importante:</strong> Los requisitos mostrados aquí son una guía orientativa. La lista exacta de documentos requeridos se confirmará cuando inicies el trámite, según el tipo específico de actividad y nivel de riesgo determinado.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
