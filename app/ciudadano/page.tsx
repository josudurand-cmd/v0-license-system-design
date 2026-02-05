'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, FileText, CheckCircle, Clock, AlertCircle, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function CiudadanoPage() {
  const router = useRouter()
  const [selectedTab, setSelectedTab] = useState<'inicio' | 'requisitos' | 'presentar'>('inicio')

  const requisitos = {
    bajo: [
      'Solicitud con carácter de Declaración Jurada (RUC, DNI o carnet de extranjería)',
      'Vigencia de Poder de representante legal (Persona Jurídica)',
      'Carta Poder si es representante del titular',
      'Recibo de pago',
    ],
    medio: [
      'Copia simple título profesional vigente',
      'Informar número de estacionamiento según norma vigente',
      'Copia de autorización sectorial',
      'Certificado de conformidad OSINERMING',
      'Todos los requisitos del nivel bajo',
    ],
    alto: [
      'Plan de seguridad del establecimiento',
      'Plano de ubicación',
      'Plano de distribución',
      'Plano de instalaciones eléctricas',
      'Plano de señalización y evacuación',
      'Certificado de sistema de puesta tierra',
      'Certificado de operatividad de extintores',
      'Todos los requisitos de nivel bajo',
    ],
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Portal de Trámites - Ciudadano</h1>
              <p className="text-green-100 text-sm mt-1">
                Licencia de Funcionamiento - Municipalidad de Castilla
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => window.location.href = '/'}
              className="bg-white text-green-700 hover:bg-green-50"
            >
              ← Volver
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setSelectedTab('inicio')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedTab === 'inicio'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Inicio
          </button>
          <button
            onClick={() => setSelectedTab('requisitos')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedTab === 'requisitos'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Requisitos
          </button>
          <button
            onClick={() => setSelectedTab('presentar')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedTab === 'presentar'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Presentar Solicitud
          </button>
        </div>

        {/* Contenido Tab Inicio */}
        {selectedTab === 'inicio' && (
          <div className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl">Bienvenido al Portal de Trámites</CardTitle>
                <CardDescription>
                  Aquí puedes consultar requisitos y presentar tu solicitud de Licencia de Funcionamiento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4">
                  Para obtener tu Licencia de Funcionamiento en la Municipalidad de Castilla, debes
                  completar los trámites correspondientes según el tipo y nivel de riesgo de tu negocio.
                </p>
                <p className="text-gray-700 mb-6">
                  El proceso es sencillo y transparente:
                </p>

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-green-50 rounded-lg border-l-4 border-green-600">
                    <div className="text-3xl font-bold text-green-600 mb-2">1</div>
                    <h3 className="font-semibold text-gray-800 mb-2">Consulta Requisitos</h3>
                    <p className="text-sm text-gray-600">
                      Revisa qué documentos necesitas según tu tipo de negocio
                    </p>
                  </div>

                  <div className="text-center p-6 bg-blue-50 rounded-lg border-l-4 border-blue-600">
                    <div className="text-3xl font-bold text-blue-600 mb-2">2</div>
                    <h3 className="font-semibold text-gray-800 mb-2">Prepara Documentos</h3>
                    <p className="text-sm text-gray-600">
                      Reúne toda la documentación requerida
                    </p>
                  </div>

                  <div className="text-center p-6 bg-yellow-50 rounded-lg border-l-4 border-yellow-600">
                    <div className="text-3xl font-bold text-yellow-600 mb-2">3</div>
                    <h3 className="font-semibold text-gray-800 mb-2">Presenta Solicitud</h3>
                    <p className="text-sm text-gray-600">
                      Envía tu solicitud junto con los documentos
                    </p>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-green-900">Trámite 100% en Línea</p>
                      <p className="text-sm text-green-700 mt-1">
                        No requiere presentación física. Recibirás actualizaciones por correo electrónico.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={() => setSelectedTab('requisitos')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
            >
              Ver Requisitos <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        )}

        {/* Contenido Tab Requisitos */}
        {selectedTab === 'requisitos' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Nivel Bajo */}
              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <CardTitle>Riesgo Bajo</CardTitle>
                  </div>
                  <CardDescription>Negocios de bajo riesgo</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {requisitos.bajo.map((req, i) => (
                      <li key={i} className="flex gap-2 text-sm text-gray-700">
                        <span className="text-green-600 font-bold">•</span>
                        {req}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Nivel Medio */}
              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-yellow-500">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <CardTitle>Riesgo Medio</CardTitle>
                  </div>
                  <CardDescription>Negocios de riesgo moderado</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {requisitos.medio.map((req, i) => (
                      <li key={i} className="flex gap-2 text-sm text-gray-700">
                        <span className="text-yellow-600 font-bold">•</span>
                        {req}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Nivel Alto */}
              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-red-500">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <CardTitle>Riesgo Alto</CardTitle>
                  </div>
                  <CardDescription>Negocios de alto riesgo</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {requisitos.alto.map((req, i) => (
                      <li key={i} className="flex gap-2 text-sm text-gray-700">
                        <span className="text-red-600 font-bold">•</span>
                        {req}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card className="border-0 shadow-lg bg-blue-50">
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  <Download className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-blue-900 mb-2">Descargar Plantillas</p>
                    <p className="text-sm text-blue-700 mb-4">
                      Descarga las plantillas de formularios requeridos
                    </p>
                    <Button
                      variant="outline"
                      className="border-blue-600 text-blue-600 hover:bg-blue-100 bg-transparent"
                    >
                      Descargar Plantillas
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={() => setSelectedTab('presentar')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
            >
              Presentar Mi Solicitud <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        )}

        {/* Contenido Tab Presentar */}
        {selectedTab === 'presentar' && (
          <div className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Presentar Solicitud de Licencia</CardTitle>
                <CardDescription>
                  Completa el formulario con tus datos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Haz clic en el botón abajo para acceder al formulario de solicitud. Necesitarás tener listos todos
                  los documentos requeridos según el tipo de negocio.
                </p>

                <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-lg mb-6">
                  <div className="flex gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-yellow-900">Importante</p>
                      <p className="text-sm text-yellow-700 mt-1">
                        Asegúrate de tener toda la documentación lista. Los campos marcados con * son obligatorios.
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => router.push('/ciudadano/nueva-solicitud')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold"
                >
                  <FileText className="w-5 h-5 mr-2" />
                  Crear Nueva Solicitud
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Mis Solicitudes
                </CardTitle>
                <CardDescription>
                  Historial de trámites presentados
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center py-8">
                  No hay solicitudes previas. Crea una nueva para comenzar.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  )
}
