'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Search, Download, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { auditLog } from '@/lib/audit'

export default function PortalAdministradoPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  // Requisitos generales y especiales
  const requisitosGenerales = [
    'Solicitud con carácter de Declaración Jurada',
    'RUC, DNI o carnet de extranjería',
    'Recibo de pago correspondiente',
  ]

  const requisitosEspeciales = [
    {
      tipo: 'Para servicios relacionados con salud',
      items: ['Copia simple título profesional vigente en el caso de servicios relacionados con la salud'],
    },
    {
      tipo: 'Para estacionamientos',
      items: ['Informar sobre el número de estacionamiento de acuerdo a la norma vigente en formato D. Jurada'],
    },
    {
      tipo: 'Para actividades sujetas a autorizaciones sectoriales',
      items: ['Copia de autorización sectorial para las actividades que conforme a ley la requieran de manera previa al otorgamiento de la Licencia de Funcionamiento'],
    },
    {
      tipo: 'Conformidad OSINERMING',
      items: ['Certificado de conformidad emitidos por OSINERMING (cuando corresponda)'],
    },
  ]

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
      evento: 'PORTAL_VECINO_VER',
      descripcion: 'Administrado accedió al portal',
      detalles: { ui: 'UI-002' },
    })
  }

  const handleInitiarTramite = async () => {
    setLoading(true)
    await auditLog({
      evento: 'PORTAL_VECINO_INICIAR_TRAMITE',
      descripcion: 'Administrado inició proceso de crear trámite',
      detalles: { ui: 'UI-002', cta: 'CTA-01' },
    })
    // Redirigir a UI-003 (Registro)
    router.push('/ciudadano/solicitud/nuevo')
  }

  const handleConsultar = async () => {
    setLoading(true)
    await auditLog({
      evento: 'PORTAL_VECINO_CONSULTAR',
      descripcion: 'Administrado accedió a consulta de expediente',
      detalles: { ui: 'UI-002', cta: 'CTA-02' },
    })
    // Redirigir a UI-004 (Consulta de Expediente)
    router.push('/ciudadano/consultar-expediente')
  }

  const handleDescargar = async () => {
    setLoading(true)
    await auditLog({
      evento: 'PORTAL_VECINO_DESCARGAR',
      descripcion: 'Administrado accedió a descarga de documentos',
      detalles: { ui: 'UI-002', cta: 'CTA-03' },
    })
    // Redirigir a UI-005 (Descarga de Documento)
    router.push('/ciudadano/descargar-documento')
  }

  React.useEffect(() => {
    handleViewPage()
  }, [])

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Portal del Administrado</h1>
              <p className="text-green-100 text-sm mt-1">
                UI-002: Inicio de Trámite, Consulta de Expediente y Descarga
              </p>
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
        {/* Acciones Principales (CTAs) */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Acciones Principales</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {/* CTA-01: Iniciar Trámite */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all hover:border-green-500 hover:border-2 cursor-pointer group">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-6 h-6 text-green-600" />
                    Iniciar Trámite
                  </CardTitle>
                </div>
                <CardDescription className="text-sm">CTA-01</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Crea una nueva solicitud de Licencia de Funcionamiento. Se registrará como ingreso por canal WEB.
                </p>
                <div className="mb-4 p-3 bg-green-50 rounded text-xs text-green-700 border border-green-200">
                  <strong>Registro automático:</strong> canal_ingreso = WEB, creado_por_tipo = VECINO
                </div>
                <Button
                  onClick={handleInitiarTramite}
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Ir a UI-003
                </Button>
              </CardContent>
            </Card>

            {/* CTA-02: Consultar Expediente */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all hover:border-blue-500 hover:border-2 cursor-pointer">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-6 h-6 text-blue-600" />
                    Consultar Expediente
                  </CardTitle>
                </div>
                <CardDescription className="text-sm">CTA-02</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Consulta el estado y etapas de tu expediente ingresando DNI/RUC y código de expediente.
                </p>
                <div className="mb-4 p-3 bg-blue-50 rounded text-xs text-blue-700 border border-blue-200">
                  <strong>Validación:</strong> Se validan datos de búsqueda
                </div>
                <Button
                  onClick={handleConsultar}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Ir a UI-004
                </Button>
              </CardContent>
            </Card>

            {/* CTA-03: Descargar Documento */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all hover:border-yellow-500 hover:border-2 cursor-pointer">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Download className="w-6 h-6 text-yellow-600" />
                    Descargar Documento
                  </CardTitle>
                </div>
                <CardDescription className="text-sm">CTA-03</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Descarga tu documento emitido con QR verificable. Solo disponible si el estado es "emitido".
                </p>
                <div className="mb-4 p-3 bg-yellow-50 rounded text-xs text-yellow-700 border border-yellow-200">
                  <strong>Validación:</strong> Incluye QR verificable
                </div>
                <Button
                  onClick={handleDescargar}
                  disabled={loading}
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Ir a UI-005
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bloque Informativo: Requisitos Generales */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Requisitos Generales (Siempre Visibles)</h2>
          <Card className="border-0 shadow-lg border-l-4 border-green-600">
            <CardHeader>
              <CardTitle>Obligatorios para cualquier tipo de negocio</CardTitle>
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

        {/* Bloque Informativo: Requisitos Especiales (Condicionales) */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Requisitos Especiales (Por Actividad)</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {requisitosEspeciales.map((grupo, idx) => (
              <Card key={idx} className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">{grupo.tipo}</CardTitle>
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

        {/* Bloque Informativo: Requisitos ITSE por Nivel de Riesgo */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Requisitos ITSE por Nivel de Riesgo</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Riesgo Bajo/Medio */}
            <Card className="border-0 shadow-lg border-l-4 border-yellow-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="w-4 h-4 bg-yellow-500 rounded-full"></span>
                  Riesgo Bajo o Medio (TUPA)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {requisitosITSE.bajo_medio.map((req, i) => (
                    <li key={i} className="flex gap-3 text-gray-700">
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
                <CardTitle className="flex items-center gap-2">
                  <span className="w-4 h-4 bg-red-500 rounded-full"></span>
                  Riesgo Alto o Muy Alto (TUPA)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {requisitosITSE.alto_muy_alto.map((req, i) => (
                    <li key={i} className="flex gap-3 text-gray-700">
                      <span className="text-red-600 font-bold">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              <strong>Nota:</strong> Los requisitos mostrados aquí son informativos. La validación formal de documentos ocurre en el proceso de registro (UI-003) y revisión interna. La determinación final del nivel de riesgo se realiza durante el trámite.
            </p>
          </div>
        </section>

        {/* Reglas de Negocio */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Reglas de Negocio (RB-UI002)</h2>
          <Card className="border-0 shadow-lg bg-gray-50">
            <CardContent className="pt-6">
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="font-bold text-gray-700">RB-01:</span>
                  <span className="text-gray-700">UI-002 es solo canal externo. No permite acciones internas (cambio de estados).</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-gray-700">RB-02:</span>
                  <span className="text-gray-700">La creación de solicitud desde UI-002 marca: canal_ingreso = WEB, creado_por_tipo = VECINO.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-gray-700">RB-03:</span>
                  <span className="text-gray-700">La creación por personal municipal marca: canal_ingreso = PRESENCIAL, creado_por_tipo = PERSONAL.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-gray-700">RB-04:</span>
                  <span className="text-gray-700">Los requisitos mostrados son informativos; la validación ocurre en UI-003 y revisión interna.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-gray-700">RB-05:</span>
                  <span className="text-gray-700">La descarga es solo disponible si estado_documento = "emitido" y contiene QR.</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Auditoría */}
        <section>
          <Card className="border-0 shadow-lg bg-green-50">
            <CardContent className="pt-6">
              <p className="text-sm text-green-900">
                <strong>Auditoría activa:</strong> Se registran todos los eventos de navegación en esta pantalla con fecha/hora, IP e id_sesión. 
                Eventos: PORTAL_VECINO_VER, PORTAL_VECINO_INICIAR_TRAMITE, PORTAL_VECINO_CONSULTAR, PORTAL_VECINO_DESCARGAR.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  )
}
