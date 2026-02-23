'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { WizardFormData } from '@/lib/types'

interface WizardFormProps {
  onComplete?: (numeroExpediente: string, formData?: WizardFormData) => void
  canal?: 'web' | 'ventanilla'
  usuario?: any
}

export default function WizardForm({ onComplete, canal = 'web', usuario }: WizardFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    paso1: { modalidad: '', quienPresenta: '' },
    paso2: { nombres: '', dni: '', telefono: '', correo: '' },
    paso3: { direccion: '', nombreComercial: '', area: '', aforo: '' },
    paso4: { actividad: '', giro: '' },
    paso5: { aceptaDeclaracion: false },
  })

  const handleInputChange = (paso: string, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [paso]: { ...prev[paso as keyof typeof prev], [field]: value },
    }))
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
      onComplete(numeroExpediente, formData as any)
    } else {
      alert(`Solicitud enviada: ${numeroExpediente}`)
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Solicitud de Licencia de Funcionamiento - Paso {currentStep} de 5</CardTitle>
          <CardDescription>Completa la información requerida</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Tipo de Procedimiento</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="tiposProcedimiento"
                      value="licencia"
                      checked={formData.paso1.modalidad === 'licencia'}
                      onChange={(e) => handleInputChange('paso1', 'modalidad', e.target.value)}
                      className="w-4 h-4"
                    />
                    <span>Licencia de Funcionamiento</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="tiposProcedimiento"
                      value="itse"
                      checked={formData.paso1.modalidad === 'itse'}
                      onChange={(e) => handleInputChange('paso1', 'modalidad', e.target.value)}
                      className="w-4 h-4"
                    />
                    <span>ITSE (Inspección Técnica de Seguridad)</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">¿Quién presenta la solicitud?</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="quienPresenta"
                      value="titular"
                      checked={formData.paso1.quienPresenta === 'titular'}
                      onChange={(e) => handleInputChange('paso1', 'quienPresenta', e.target.value)}
                      className="w-4 h-4"
                    />
                    <span>Titular del Establecimiento</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="quienPresenta"
                      value="representante"
                      checked={formData.paso1.quienPresenta === 'representante'}
                      onChange={(e) => handleInputChange('paso1', 'quienPresenta', e.target.value)}
                      className="w-4 h-4"
                    />
                    <span>Representante Legal</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="quienPresenta"
                      value="gestor"
                      checked={formData.paso1.quienPresenta === 'gestor'}
                      onChange={(e) => handleInputChange('paso1', 'quienPresenta', e.target.value)}
                      className="w-4 h-4"
                    />
                    <span>Gestor Administrativo</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <input
                placeholder="Nombres Completos *"
                value={formData.paso2.nombres}
                onChange={(e) => handleInputChange('paso2', 'nombres', e.target.value)}
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="DNI/RUC *"
                value={formData.paso2.dni}
                onChange={(e) => handleInputChange('paso2', 'dni', e.target.value)}
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="Teléfono *"
                value={formData.paso2.telefono}
                onChange={(e) => handleInputChange('paso2', 'telefono', e.target.value)}
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="Correo *"
                type="email"
                value={formData.paso2.correo}
                onChange={(e) => handleInputChange('paso2', 'correo', e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <input
                placeholder="Nombre Comercial *"
                value={formData.paso3.nombreComercial}
                onChange={(e) => handleInputChange('paso3', 'nombreComercial', e.target.value)}
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="Dirección *"
                value={formData.paso3.direccion}
                onChange={(e) => handleInputChange('paso3', 'direccion', e.target.value)}
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="Área (m²) *"
                type="number"
                value={formData.paso3.area}
                onChange={(e) => handleInputChange('paso3', 'area', e.target.value)}
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="Aforo"
                type="number"
                value={formData.paso3.aforo}
                onChange={(e) => handleInputChange('paso3', 'aforo', e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <input
                placeholder="Actividad Principal *"
                value={formData.paso4.actividad}
                onChange={(e) => handleInputChange('paso4', 'actividad', e.target.value)}
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="Giro Comercial *"
                value={formData.paso4.giro}
                onChange={(e) => handleInputChange('paso4', 'giro', e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded">
                <h3 className="font-semibold mb-2">Revisión Final</h3>
                <div className="text-sm space-y-1">
                  <p><strong>Modalidad:</strong> {formData.paso1.modalidad}</p>
                  <p><strong>Nombre:</strong> {formData.paso2.nombres}</p>
                  <p><strong>DNI/RUC:</strong> {formData.paso2.dni}</p>
                  <p><strong>Establecimiento:</strong> {formData.paso3.nombreComercial}</p>
                </div>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.paso5.aceptaDeclaracion}
                  onChange={(e) => handleInputChange('paso5', 'aceptaDeclaracion', e.target.checked)}
                />
                Acepto los términos y condiciones *
              </label>
            </div>
          )}

          <div className="flex gap-3 mt-6">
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
                Enviar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
