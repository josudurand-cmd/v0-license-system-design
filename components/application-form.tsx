'use client'

import React from "react"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle2, AlertCircle } from 'lucide-react'

const BUSINESS_TYPES = [
  { id: '1', name: 'Tienda de abarrotes', riskLevel: 'bajo' },
  { id: '2', name: 'Restaurante', riskLevel: 'alto' },
  { id: '3', name: 'Farmacia', riskLevel: 'medio' },
  { id: '4', name: 'Clínica', riskLevel: 'muy_alto' },
  { id: '5', name: 'Taller de reparación', riskLevel: 'alto' },
  { id: '6', name: 'Oficina profesional', riskLevel: 'bajo' },
  { id: '7', name: 'Almacén', riskLevel: 'medio' },
  { id: '8', name: 'Sala de juegos', riskLevel: 'alto' },
]

interface ApplicationFormProps {
  onSubmit: () => void
}

export default function ApplicationForm({ onSubmit }: ApplicationFormProps) {
  const [formData, setFormData] = useState({
    businessName: '',
    businessAddress: '',
    businessType: '',
    email: '',
    phone: '',
    notes: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const selectedBusinessType = BUSINESS_TYPES.find(bt => bt.id === formData.businessType)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.businessName.trim()) {
      newErrors.businessName = 'El nombre del negocio es requerido'
    }
    if (!formData.businessAddress.trim()) {
      newErrors.businessAddress = 'La dirección es requerida'
    }
    if (!formData.businessType) {
      newErrors.businessType = 'Debe seleccionar un tipo de negocio'
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Correo electrónico válido requerido'
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'El teléfono es requerido'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (validateForm()) {
      console.log('Solicitud enviada:', formData)
      setSubmitted(true)
      setTimeout(() => {
        setSubmitted(false)
        setFormData({
          businessName: '',
          businessAddress: '',
          businessType: '',
          email: '',
          phone: '',
          notes: '',
        })
        onSubmit()
      }, 2000)
    }
  }

  return (
    <Card className="border-2 border-green-200">
      <CardHeader className="bg-green-50 border-b border-green-200">
        <CardTitle>Crear Nueva Solicitud</CardTitle>
        <CardDescription>
          Completa el formulario para solicitar tu Licencia de Funcionamiento
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-8">
        {submitted && (
          <Alert className="mb-6 bg-green-50 border-green-300">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              ✓ Solicitud registrada exitosamente. Serás redirigido en breve...
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="businessName" className="text-gray-700 font-semibold">
              Nombre del Negocio *
            </Label>
            <Input
              id="businessName"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              className={errors.businessName ? 'border-red-500' : ''}
              placeholder="Ej: Tienda Los Andes"
            />
            {errors.businessName && (
              <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>
            )}
          </div>

          <div>
            <Label htmlFor="businessType" className="text-gray-700 font-semibold">
              Tipo de Negocio *
            </Label>
            <Select value={formData.businessType} onValueChange={(value) => setFormData({ ...formData, businessType: value })}>
              <SelectTrigger className={errors.businessType ? 'border-red-500' : ''}>
                <SelectValue placeholder="Selecciona un tipo de negocio" />
              </SelectTrigger>
              <SelectContent>
                {BUSINESS_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.businessType && (
              <p className="text-red-500 text-sm mt-1">{errors.businessType}</p>
            )}
            
            {selectedBusinessType && (
              <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Nivel de Riesgo:</span>{' '}
                  <span className={`px-2 py-1 rounded text-white text-xs font-semibold ${
                    selectedBusinessType.riskLevel === 'bajo' ? 'bg-green-600' :
                    selectedBusinessType.riskLevel === 'medio' ? 'bg-yellow-600' :
                    selectedBusinessType.riskLevel === 'alto' ? 'bg-orange-600' :
                    'bg-red-600'
                  }`}>
                    {selectedBusinessType.riskLevel.toUpperCase()}
                  </span>
                </p>
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="businessAddress" className="text-gray-700 font-semibold">
              Dirección del Negocio *
            </Label>
            <Input
              id="businessAddress"
              value={formData.businessAddress}
              onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
              className={errors.businessAddress ? 'border-red-500' : ''}
              placeholder="Ej: Calle Principal 123, Castilla"
            />
            {errors.businessAddress && (
              <p className="text-red-500 text-sm mt-1">{errors.businessAddress}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email" className="text-gray-700 font-semibold">
                Correo Electrónico *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={errors.email ? 'border-red-500' : ''}
                placeholder="correo@ejemplo.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <Label htmlFor="phone" className="text-gray-700 font-semibold">
                Teléfono *
              </Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={errors.phone ? 'border-red-500' : ''}
                placeholder="Ej: 999 999 999"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="notes" className="text-gray-700 font-semibold">
              Observaciones (Opcional)
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Notas adicionales sobre tu solicitud..."
              className="min-h-24"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-4 mt-6">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Nota importante:</span> Después de enviar esta solicitud, deberás cargar los documentos requeridos según el nivel de riesgo de tu negocio. Consulta los requisitos específicos en el portal.
            </p>
          </div>

          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg font-semibold"
            disabled={submitted}
          >
            {submitted ? 'Enviando...' : 'Enviar Solicitud'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
