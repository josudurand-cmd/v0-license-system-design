'use client'

import React, { useState } from "react"
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import WizardForm from '@/components/wizard-form'
import ConfirmacionRegistro from '@/components/confirmacion-registro'
import { CheckCircle } from 'lucide-react'

export default function NuevaSolicitudPage() {
  const router = useRouter()
  const [numeroExpediente, setNumeroExpediente] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    tipoDocumento: '',
    numeroDocumento: '',
    nombreCompleto: '',
    email: '',
    telefono: '',
    nombreNegocio: '',
    direccion: '',
    tipoActividad: '',
    nivelRiesgo: '',
    observaciones: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Auditoría
    const auditLog = async (log: any) => {
      // Simulate audit log
      console.log(log)
    }

    await auditLog({
      evento: 'SOLICITUD_CREAR',
      descripcion: 'Administrado creó nueva solicitud',
      detalles: {
        canal_ingreso: 'WEB',
        creado_por_tipo: 'ADMINISTRADO',
        tipoActividad: formData.tipoActividad,
      },
    })

    // Simular creación
    setTimeout(() => {
      setSubmitted(true)
      setLoading(false)
    }, 1000)
  }

  if (numeroExpediente) {
    return <ConfirmacionRegistro numeroExpediente={numeroExpediente} />
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-gray-50">
        <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold">Solicitud Creada</h1>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-0 shadow-lg">
            <CardContent className="pt-12 pb-12 text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">¡Solicitud Creada Exitosamente!</h2>
              <p className="text-gray-700 mb-2">Tu expediente ha sido registrado con código:</p>
              <p className="text-2xl font-bold text-green-600 mb-6">EXP-2024-{Math.floor(Math.random() * 100000)}</p>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8 text-left">
                <h3 className="font-semibold text-green-900 mb-3">Resumen de tu solicitud:</h3>
                <ul className="space-y-2 text-sm text-green-700">
                  <li><strong>Nombre:</strong> {formData.nombreCompleto}</li>
                  <li><strong>Negocio:</strong> {formData.nombreNegocio}</li>
                  <li><strong>Actividad:</strong> {formData.tipoActividad}</li>
                  <li><strong>Nivel de Riesgo:</strong> {formData.nivelRiesgo}</li>
                  <li><strong>Email:</strong> {formData.email}</li>
                </ul>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Button
                  onClick={() => router.push('/ciudadano')}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Volver al Portal
                </Button>
                <Button
                  onClick={() => router.push('/ciudadano/consultar-expediente')}
                  variant="outline"
                  className="border-green-600 text-green-600 hover:bg-green-50"
                >
                  Consultar Expediente
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Crear Nueva Solicitud</h1>
              <p className="text-green-100 text-sm mt-1">Registro de solicitud de Licencia de Funcionamiento</p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/ciudadano')}
              className="bg-white text-green-700 hover:bg-green-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Atrás
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Formulario de Registro</CardTitle>
            <CardDescription>Completa todos los campos marcados con * (obligatorios)</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Datos Personales */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Datos Personales</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Documento *
                    </label>
                    <select
                      name="tipoDocumento"
                      value={formData.tipoDocumento}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="">Seleccionar...</option>
                      <option value="DNI">DNI</option>
                      <option value="RUC">RUC</option>
                      <option value="CE">Carnet Extranjería</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número de Documento *
                    </label>
                    <input
                      type="text"
                      name="numeroDocumento"
                      value={formData.numeroDocumento}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      name="nombreCompleto"
                      value={formData.nombreCompleto}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                  />
                </div>
              </div>

              {/* Datos del Negocio */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Datos del Negocio</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Negocio *
                  </label>
                  <input
                    type="text"
                    name="nombreNegocio"
                    value={formData.nombreNegocio}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dirección *
                    </label>
                    <input
                      type="text"
                      name="direccion"
                      value={formData.direccion}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Actividad *
                    </label>
                    <select
                      name="tipoActividad"
                      value={formData.tipoActividad}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="">Seleccionar...</option>
                      <option value="Comercio">Comercio</option>
                      <option value="Servicios">Servicios</option>
                      <option value="Restaurante">Restaurante/Bar</option>
                      <option value="Salud">Salud</option>
                      <option value="Educación">Educación</option>
                      <option value="Otra">Otra</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                    Nivel de Riesgo (Estimado) *
                  </label>
                  <select
                    name="nivelRiesgo"
                    value={formData.nivelRiesgo}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Seleccionar...</option>
                    <option value="Bajo">Bajo</option>
                    <option value="Medio">Medio</option>
                    <option value="Alto">Alto</option>
                    <option value="Muy Alto">Muy Alto</option>
                  </select>
                </div>
              </div>

              {/* Observaciones */}
              <div className="border-t pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observaciones Adicionales
                </label>
                <textarea
                  name="observaciones"
                  value={formData.observaciones}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                  placeholder="Información adicional que consideres relevante..."
                />
              </div>

              {/* Notas Importantes */}
              <div className="border-t pt-6 bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Nota:</strong> Esta solicitud será registrada como ingreso por canal WEB. 
                  Se realizará una validación formal de documentos en los próximos días.
                </p>
              </div>

              {/* Botones */}
              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4"
                >
                  {loading ? 'Enviando...' : 'Crear Solicitud'}
                </Button>
                <Button
                  type="button"
                  onClick={() => router.push('/ciudadano')}
                  variant="outline"
                  className="flex-1 border-gray-300"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
