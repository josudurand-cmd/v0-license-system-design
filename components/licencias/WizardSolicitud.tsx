'use client'

import React from 'react'
import { WizardFormData } from '@/lib/types'
import WizardForm from '@/components/wizard-form'

interface WizardSolicitudProps {
  canal?: 'web' | 'ventanilla'
  onComplete?: (numeroExpediente: string, formData?: WizardFormData) => void
  usuario?: any
}

/**
 * Componente unificado para wizard tanto para ciudadanos como administradores
 * - Canal WEB: Ciudadano registra desde portal
 * - Canal VENTANILLA: Admin registra en municipalidad
 * 
 * Reutiliza wizard-form.tsx y pasa canal a través de _metadata.canalIngreso
 */
export default function WizardSolicitud({ 
  canal = 'web', 
  onComplete,
  usuario 
}: WizardSolicitudProps) {
  
  const handleComplete = (numeroExpediente: string, formData?: WizardFormData) => {
    // Asegurar que canal se registre correctamente en _metadata
    if (formData) {
      formData._metadata = formData._metadata || {}
      formData._metadata.canalIngreso = canal
      if (usuario) {
        formData._metadata.usuario = usuario.usuarioNombre || usuario.nombres
      }
    }

    // Llamar callback
    if (onComplete) {
      onComplete(numeroExpediente, formData)
    }
  }

  return (
    <WizardForm 
      onComplete={handleComplete}
      canal={canal}
      usuario={usuario}
    />
  )
}
