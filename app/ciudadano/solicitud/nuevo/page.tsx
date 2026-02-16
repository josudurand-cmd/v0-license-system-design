'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import WizardSolicitud from '@/components/licencias/WizardSolicitud'
import ConfirmacionRegistro from '@/components/confirmacion-registro'
import { WizardFormData } from '@/lib/types'

export default function NuevaSolicitudPage() {
  const router = useRouter()
  const [numeroExpediente, setNumeroExpediente] = useState<string | null>(null)
  const [formData, setFormData] = useState<WizardFormData | null>(null)
  const [tiempoCreacion, setTiempoCreacion] = useState<string>('')

  const handleWizardComplete = (numero: string, data?: WizardFormData) => {
    setNumeroExpediente(numero)
    if (data) setFormData(data)
    setTiempoCreacion(new Date().toLocaleString('es-PE'))
  }

  // RB-CONF-01: Mostrar confirmación si existe numero_expediente
  if (numeroExpediente) {
    return (
      <ConfirmacionRegistro
        numeroExpediente={numeroExpediente}
        formData={formData || undefined}
        tiempoCreacion={tiempoCreacion}
      />
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/municipalidad-castilla-logo.jpg"
              alt="Municipalidad de Castilla"
              className="w-16 h-16 rounded-full shadow-md"
            />
            <div>
              <p className="text-sm text-green-100">Municipalidad Distrital de Castilla</p>
              <h1 className="text-3xl font-bold">Crear Nueva Solicitud</h1>
              <p className="text-green-100 text-sm mt-1">
                Registro paso a paso de tu solicitud de Licencia de Funcionamiento
              </p>
            </div>
            <button
              onClick={() => router.back()}
              className="ml-auto p-2 hover:bg-green-600 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Wizard */}
      <WizardSolicitud 
        canal="web" 
        onComplete={handleWizardComplete} 
      />
    </main>
  )
}
