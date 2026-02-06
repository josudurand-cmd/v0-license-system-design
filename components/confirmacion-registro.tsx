'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, Download, ArrowLeft } from 'lucide-react'

interface ConfirmacionRegistroProps {
  numeroExpediente: string
}

export default function ConfirmacionRegistro({ numeroExpediente }: ConfirmacionRegistroProps) {
  const router = useRouter()

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold">Solicitud Presentada Exitosamente</h1>
          <p className="text-green-100 text-sm mt-1">Tu expediente ha sido registrado en el sistema</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="border-0 shadow-lg">
          <CardContent className="pt-12 pb-12">
            {/* Icono de éxito */}
            <div className="text-center mb-8">
              <CheckCircle className="w-20 h-20 text-green-600 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-gray-900">¡Solicitud Presentada!</h2>
            </div>

            {/* Número de expediente */}
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-8 mb-8 text-center">
              <p className="text-gray-600 text-sm mb-2">Número de Expediente:</p>
              <p className="text-4xl font-bold text-green-700 font-mono">{numeroExpediente}</p>
              <p className="text-sm text-gray-600 mt-3">Guarda este número para consultar el estado de tu solicitud</p>
            </div>

            {/* Próximos pasos */}
            <div className="space-y-4 mb-8">
              <h3 className="text-lg font-semibold text-gray-900">Próximos Pasos:</h3>
              <div className="space-y-3">
                <div className="flex gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Revisión de Documentos</p>
                    <p className="text-sm text-gray-600">Nuestro equipo revisará los documentos adjuntos dentro de 3 a 5 días hábiles.</p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Comunicación</p>
                    <p className="text-sm text-gray-600">Te notificaremos por correo sobre el resultado de la revisión o si necesitamos documentación adicional.</p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold">
                    3
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Descarga de Licencia</p>
                    <p className="text-sm text-gray-600">Una vez aprobado, podrás descargar tu licencia con QR desde el portal.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Información importante */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
              <p className="text-sm text-yellow-900">
                <strong>Importante:</strong> Conserva tu número de expediente. Lo necesitarás para consultar el estado, descargar documentos y gestionar tu solicitud.
              </p>
            </div>

            {/* Botones de acción */}
            <div className="grid md:grid-cols-3 gap-4">
              <Button
                onClick={() => router.push('/ciudadano')}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al Portal
              </Button>

              <Button
                onClick={() => {
                  const constancia = `
MUNICIPALIDAD DISTRITAL DE CASTILLA
CONSTANCIA DE PRESENTACIÓN

Expediente: ${numeroExpediente}
Fecha: ${new Date().toLocaleDateString('es-PE')}
Hora: ${new Date().toLocaleTimeString('es-PE')}
Canal: WEB

Se confirma la presentación exitosa de solicitud de Licencia de Funcionamiento.
                  `
                  const element = document.createElement('a')
                  element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(constancia))
                  element.setAttribute('download', `constancia-${numeroExpediente}.txt`)
                  element.style.display = 'none'
                  document.body.appendChild(element)
                  element.click()
                  document.body.removeChild(element)
                }}
                variant="outline"
                className="border-green-600 text-green-600 hover:bg-green-50"
              >
                <Download className="w-4 h-4 mr-2" />
                Descargar Constancia
              </Button>

              <Button
                onClick={() => router.push('/ciudadano/consultar-expediente')}
                variant="outline"
                className="border-blue-600 text-blue-600 hover:bg-blue-50"
              >
                Consultar Estado
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
