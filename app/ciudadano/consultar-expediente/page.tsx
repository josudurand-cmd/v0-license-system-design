'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { auditLog } from '@/lib/audit'

export default function ConsultarExpedientePage() {
  const router = useRouter()
  const [searchData, setSearchData] = useState({ documento: '', codigoExpediente: '' })
  const [searching, setSearching] = useState(false)
  const [resultado, setResultado] = useState<any>(null)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setSearchData(prev => ({ ...prev, [name]: value }))
  }

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault()
    setSearching(true)
    setError('')
    setResultado(null)

    // Auditoría
    await auditLog({
      evento: 'UI_004_CONSULTAR_EXPEDIENTE',
      descripcion: 'Administrado consultó estado de expediente',
      detalles: { documento: searchData.documento, codigoExpediente: searchData.codigoExpediente },
    })

    // Simular búsqueda
    setTimeout(() => {
      if (searchData.documento === '12345678' && searchData.codigoExpediente === 'EXP-2024-001') {
        setResultado({
          codigoExpediente: 'EXP-2024-001',
          estadoGeneral: 'En Revisión',
          fechaCreacion: '2024-01-15',
          estadoActual: 'Análisis Administrativo',
          porcentajeAvance: 45,
          etapas: [
            { nombre: 'Ingreso de Solicitud', estado: 'completado', fecha: '2024-01-15' },
            { nombre: 'Validación de Documentos', estado: 'completado', fecha: '2024-01-16' },
            { nombre: 'Análisis Administrativo', estado: 'en_progreso', fecha: null },
            { nombre: 'Inspección ITSE', estado: 'pendiente', fecha: null },
            { nombre: 'Emisión de Licencia', estado: 'pendiente', fecha: null },
          ],
          observaciones: 'Se requiere complementar planos de seguridad. Pendiente revisión de inspección.',
          proximaPaso: 'Espera notificación para inspección en el establecimiento',
        })
      } else {
        setError('No se encontró expediente con los datos ingresados. Verifica documento y código.')
      }
      setSearching(false)
    }, 1000)
  }

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'completado':
        return 'text-green-600'
      case 'en_progreso':
        return 'text-blue-600'
      case 'pendiente':
        return 'text-gray-400'
      default:
        return 'text-gray-600'
    }
  }

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case 'completado':
        return <CheckCircle className="w-5 h-5" />
      case 'en_progreso':
        return <Clock className="w-5 h-5" />
      case 'pendiente':
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
      default:
        return null
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-blue-700 to-blue-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">UI-004: Consultar Expediente</h1>
              <p className="text-blue-100 text-sm mt-1">Consulta el estado de tu trámite</p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/ciudadano')}
              className="bg-white text-blue-700 hover:bg-blue-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Atrás
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Formulario de Búsqueda */}
        <Card className="border-0 shadow-lg mb-8">
          <CardHeader>
            <CardTitle>Ingresa tus datos de búsqueda</CardTitle>
            <CardDescription>Usa tu DNI/RUC y código de expediente para localizar tu trámite</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleBuscar} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    DNI/RUC *
                  </label>
                  <input
                    type="text"
                    name="documento"
                    value={searchData.documento}
                    onChange={handleChange}
                    placeholder="Ej: 12345678"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Código de Expediente *
                  </label>
                  <input
                    type="text"
                    name="codigoExpediente"
                    value={searchData.codigoExpediente}
                    onChange={handleChange}
                    placeholder="Ej: EXP-2024-001"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={searching}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
              >
                {searching ? 'Buscando...' : 'Consultar Expediente'}
              </Button>

              <p className="text-xs text-gray-600 text-center">
                💡 Prueba con: DNI=12345678, Código=EXP-2024-001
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
                  <p className="font-semibold text-red-900">Expediente no encontrado</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Resultado de Búsqueda */}
        {resultado && (
          <div className="space-y-6">
            {/* Resumen General */}
            <Card className="border-0 shadow-lg border-l-4 border-blue-600">
              <CardHeader>
                <CardTitle className="text-2xl">{resultado.codigoExpediente}</CardTitle>
                <CardDescription>Estado General: {resultado.estadoGeneral}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Estado Actual</p>
                    <p className="text-lg font-semibold text-blue-700">{resultado.estadoActual}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Avance</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${resultado.porcentajeAvance}%` }}
                      ></div>
                    </div>
                    <p className="text-lg font-semibold text-green-700">{resultado.porcentajeAvance}%</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Fecha de Ingreso</p>
                    <p className="text-lg font-semibold text-gray-700">{resultado.fechaCreacion}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline de Etapas */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Etapas del Trámite</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {resultado.etapas.map((etapa: any, idx: number) => (
                    <div key={idx} className="flex gap-4">
                      <div className={`flex-shrink-0 ${getEstadoColor(etapa.estado)}`}>
                        {getEstadoIcon(etapa.estado)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-gray-900">{etapa.nombre}</p>
                            <p className="text-sm text-gray-600 capitalize">
                              {etapa.estado === 'completado'
                                ? 'Completado'
                                : etapa.estado === 'en_progreso'
                                  ? 'En Progreso'
                                  : 'Pendiente'}
                            </p>
                          </div>
                          {etapa.fecha && (
                            <span className="text-sm text-gray-500">{etapa.fecha}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Observaciones */}
            {resultado.observaciones && (
              <Card className="border-0 shadow-lg border-l-4 border-yellow-500 bg-yellow-50">
                <CardHeader>
                  <CardTitle className="text-yellow-900">Observaciones Importantes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-yellow-700">{resultado.observaciones}</p>
                </CardContent>
              </Card>
            )}

            {/* Próximo Paso */}
            <Card className="border-0 shadow-lg border-l-4 border-green-600 bg-green-50">
              <CardHeader>
                <CardTitle className="text-green-900">Próximo Paso</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-green-700 font-semibold">{resultado.proximaPaso}</p>
              </CardContent>
            </Card>

            {/* Botones de Acción */}
            <div className="flex gap-4">
              <Button
                onClick={() => {
                  setResultado(null)
                  setSearchData({ documento: '', codigoExpediente: '' })
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Nueva Búsqueda
              </Button>
              <Button
                onClick={() => router.push('/ciudadano')}
                variant="outline"
                className="flex-1 border-gray-300"
              >
                Volver al Portal
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
