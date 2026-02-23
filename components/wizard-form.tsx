'use client'

import React, { useState } from 'react'
import { WizardFormData } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Paso1 from '@/components/wizard-paso1'
import Paso2 from '@/components/wizard-paso2'
import Paso3 from '@/components/wizard-paso3'
import Paso4 from '@/components/wizard-paso4'
import Paso5 from '@/components/wizard-paso5'

interface WizardFormProps {
  onComplete?: (numeroExpediente: string, formData?: WizardFormData) => void
  canal?: 'web' | 'ventanilla'
  usuario?: any
}

export default function WizardForm({ onComplete, canal = 'web', usuario }: WizardFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<WizardFormData>({
    paso1: {
      tipoProcedimiento: '',
      quienPresenta: '',
    },
    paso2: {
      nombres: '',
      dni: '',
      telefono: '',
      correo: '',
      direccion: '',
    },
    paso3: {
      nombreComercial: '',
      direccion: '',
      piso: '',
      areaTerreno: 0,
      areaConstruida: 0,
      aforo: 0,
    },
    paso4: {
      actividad: '',
      funcionPropia: '',
      requiereAutorizacion: false,
    },
    paso5: {
      riesgoIncendio: '',
      riesgoColapso: '',
      riesgoFinal: '',
    },
    _metadata: {
      canalIngreso: canal,
      usuario: usuario?.usuarioNombre || usuario?.nombres || '',
      fechaCreacion: new Date().toISOString(),
    },
  })

  const handlePaso1Update = (data: WizardFormData['paso1']) => {
    setFormData(prev => ({ ...prev, paso1: data }))
  }

  const handlePaso2Update = (data: WizardFormData['paso2']) => {
    setFormData(prev => ({ ...prev, paso2: data }))
  }

  const handlePaso3Update = (data: WizardFormData['paso3']) => {
    setFormData(prev => ({ ...prev, paso3: data }))
  }

  const handlePaso4Update = (data: WizardFormData['paso4']) => {
    setFormData(prev => ({ ...prev, paso4: data }))
  }

  const handlePaso5Update = (data: WizardFormData['paso5']) => {
    setFormData(prev => ({ ...prev, paso5: data }))
  }

  const handleNext = () => {
    if (currentStep < 5) setCurrentStep(currentStep + 1)
  }

  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const handleSubmit = () => {
    const numeroExpediente = `EXP-${Date.now()}`
    if (onComplete) {
      onComplete(numeroExpediente, formData)
    }
  }

  const pasos = [
    { numero: 1, titulo: 'Identificación del trámite' },
    { numero: 2, titulo: 'Datos del Titular' },
    { numero: 3, titulo: 'Datos del Establecimiento' },
    { numero: 4, titulo: 'Actividad/Giro' },
    { numero: 5, titulo: 'Documentos y Envío' },
  ]

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Solicitud de Licencia de Funcionamiento - Paso {currentStep} de 5</CardTitle>
          <CardDescription>Completa la información requerida</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Progress Indicators */}
          <div className="flex gap-2 mb-8 justify-between">
            {pasos.map((paso) => (
              <div
                key={paso.numero}
                className={`flex flex-col items-center gap-2 flex-1 ${
                  paso.numero <= currentStep ? 'opacity-100' : 'opacity-50'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                    paso.numero === currentStep
                      ? 'bg-green-600 text-white'
                      : paso.numero < currentStep
                      ? 'bg-green-200 text-green-800'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {paso.numero}
                </div>
                <span className="text-xs text-center font-medium">{paso.titulo}</span>
              </div>
            ))}
          </div>

          {/* Steps Content */}
          <div className="space-y-6 mb-8">
            {currentStep === 1 && <Paso1 data={formData.paso1} onUpdate={handlePaso1Update} />}
            {currentStep === 2 && <Paso2 data={formData.paso2} onUpdate={handlePaso2Update} />}
            {currentStep === 3 && <Paso3 data={formData.paso3} onUpdate={handlePaso3Update} />}
            {currentStep === 4 && <Paso4 data={formData.paso4} onUpdate={handlePaso4Update} />}
            {currentStep === 5 && <Paso5 data={formData.paso5} onUpdate={handlePaso5Update} />}
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-3">
            {currentStep > 1 && (
              <Button variant="outline" onClick={handlePrevious}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Anterior
              </Button>
            )}
            {currentStep < 5 ? (
              <Button onClick={handleNext} className="ml-auto">
                Siguiente
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} className="ml-auto bg-green-600 hover:bg-green-700">
                Enviar Solicitud
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
