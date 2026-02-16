'use client'

import React, { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { WizardFormData } from '@/lib/types'
import { validarPaso, calcularRequisitos, generarNumeroExpediente, calcularNivelRiesgo, motorRequisitos } from '@/lib/wizard-utils'
import { auditLog } from '@/lib/audit'
import Paso1 from './wizard-paso1'
import Paso2 from './wizard-paso2'
import Paso3 from './wizard-paso3'
import Paso4 from './wizard-paso4'
import Paso5 from './wizard-paso5'
import { ChevronLeft, ChevronRight, Save } from 'lucide-react'

interface WizardFormProps {
  onComplete?: (numeroExpediente: string, formData?: WizardFormData) => void
}

export default function WizardForm({ onComplete }: WizardFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<WizardFormData>({
    paso1: {
      tipoProcedimiento: '',
      quienPresenta: '',
    },
    paso2: {
      titular: {
        tipoDoc: '',
        numero: '',
        nombres: '',
        telefono: '',
        correo: '',
        domicilio: '',
      },
      solicitante: {
        tipoDoc: '',
        numero: '',
        nombres: '',
        celular: '',
        correo: '',
        relacion: '',
      },
    },
    paso3: {
      direccion: '',
      referencia: '',
      area: '',
      aforo: '',
      noPisos: '',
      usoLocal: '',
      tieneSotano: '',
      estaDentroGaleria: '',
      almacenaMateriales: '',
      utilizaGLP: '',
    },
    paso4: {
      giroActividad: '',
      actividadesSecundarias: [],
      relacionadoSalud: false,
      requiereAutorizacionSectorial: false,
      otrosFlags: {},
    },
    paso5: {
      documentos: [],
      declaracionJuradaAceptada: false,
    },
  })

  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const handleUpdateForm = useCallback((paso: keyof WizardFormData, data: any) => {
    setFormData((prev) => ({
      ...prev,
      [paso]: data,
    }))
  }, [])

  const handleNext = async () => {
    const validation = validarPaso(currentStep, formData)

    if (!validation.valido) {
      setErrors(validation.errores)
      return
    }

    setErrors([])

    // Registrar auditoría
    await auditLog({
      evento: 'REGISTRO_SOLICITUD_PASO_COMPLETADO',
      descripcion: `Paso ${currentStep} completado`,
      detalles: { paso: currentStep },
    })

    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      setErrors([])
    }
  }

  const handleSaveDraft = async () => {
    setLoading(true)
    await auditLog({
      evento: 'REGISTRO_SOLICITUD_BORRADOR_GUARDADO',
      descripcion: 'Solicitud guardada como borrador',
    })
    // Guardar en localStorage o base de datos
    localStorage.setItem('wizard_draft', JSON.stringify(formData))
    setLoading(false)
    alert('Borrador guardado. Puedes continuar más tarde.')
  }

  const handleSubmit = async () => {
    const validation = validarPaso(5, formData)
    if (!validation.valido) {
      setErrors(validation.errores)
      return
    }

    // Validación contra motor de requisitos en tiempo real
    const requisitosMotor = motorRequisitos({
      nivelRiesgo: calcularNivelRiesgo(
        formData.paso3.area,
        formData.paso3.aforo,
        formData.paso3.noPisos,
        formData.paso3.utilizaGLP,
        formData.paso3.almacenaMateriales,
        formData.paso3.tieneSotano,
        formData.paso3.estaDentroGaleria,
        formData.paso4.giroActividad
      ).nivelRiesgo,
      itseModalidad: calcularNivelRiesgo(
        formData.paso3.area,
        formData.paso3.aforo,
        formData.paso3.noPisos,
        formData.paso3.utilizaGLP,
        formData.paso3.almacenaMateriales,
        formData.paso3.tieneSotano,
        formData.paso3.estaDentroGaleria,
        formData.paso4.giroActividad
      ).itseModalidad,
      requiereITSE: calcularNivelRiesgo(
        formData.paso3.area,
        formData.paso3.aforo,
        formData.paso3.noPisos,
        formData.paso3.utilizaGLP,
        formData.paso3.almacenaMateriales,
        formData.paso3.tieneSotano,
        formData.paso3.estaDentroGaleria,
        formData.paso4.giroActividad
      ).requiereITSE,
      relacionadoSalud: formData.paso4.relacionadoSalud,
      autorizacionSectorial: formData.paso4.requiereAutorizacionSectorial,
      giroActividad: formData.paso4.giroActividad,
    })

    const todosDocs = requisitosMotor.length === formData.paso5.documentos.length
    const declaracionAceptada = formData.paso5.declaracionJuradaAceptada

    if (!todosDocs || !declaracionAceptada) {
      setErrors([
        ...(!todosDocs ? [`Todos los ${requisitosMotor.length} documentos requeridos deben ser adjuntados (tienes ${formData.paso5.documentos.length})`] : []),
        ...(!declaracionAceptada ? ['La Declaración Jurada debe ser aceptada'] : []),
      ])
      return
    }

    setLoading(true)

    try {
      // Generar número de expediente
      const numeroExpediente = generarNumeroExpediente()

      // Registrar envío con motor de requisitos
      await auditLog({
        evento: 'REGISTRO_SOLICITUD_ENVIADO',
        descripcion: 'Solicitud presentada exitosamente',
        detalles: {
          numeroExpediente,
          nivelRiesgo: calcularNivelRiesgo(
            formData.paso3.area,
            formData.paso3.aforo,
            formData.paso3.noPisos,
            formData.paso3.utilizaGLP,
            formData.paso3.almacenaMateriales,
            formData.paso3.tieneSotano,
            formData.paso3.estaDentroGaleria,
            formData.paso4.giroActividad
          ).nivelRiesgo,
          documentosAdjuntados: formData.paso5.documentos.length,
          requisitosValidados: requisitosMotor.length,
        },
      })

      // Limpiar localStorage
      localStorage.removeItem('wizard_draft')

      // Redirigir a confirmación
      if (onComplete) {
        onComplete(numeroExpediente, formData)
      }
    } catch (error) {
      console.error('Error al enviar solicitud:', error)
      setErrors(['Error al enviar la solicitud. Intenta nuevamente.'])
    } finally {
      setLoading(false)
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Barra de progreso */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {pasos.map((paso, idx) => (
              <div key={paso.numero} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm transition-all ${
                    currentStep >= paso.numero
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {paso.numero}
                </div>
                {idx < pasos.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 transition-all ${
                      currentStep > paso.numero ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {pasos.map((paso) => (
              <div key={paso.numero} className="text-xs font-medium text-gray-600 w-20 text-center">
                {paso.titulo}
              </div>
            ))}
          </div>
        </div>

        {/* Contenido del paso actual */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Paso {currentStep}: {pasos[currentStep - 1]?.titulo}</CardTitle>
            <CardDescription>Completa la información requerida</CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            {errors.length > 0 && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="font-semibold text-red-900 mb-2">Errores encontrados:</p>
                <ul className="list-disc list-inside space-y-1">
                  {errors.map((error, idx) => (
                    <li key={idx} className="text-sm text-red-700">
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Renderizar componente del paso actual */}
            {currentStep === 1 && <Paso1 data={formData.paso1} onUpdate={(data) => handleUpdateForm('paso1', data)} />}
            {currentStep === 2 && <Paso2 data={formData.paso2} onUpdate={(data) => handleUpdateForm('paso2', data)} quienPresenta={formData.paso1.quienPresenta} />}
            {currentStep === 3 && <Paso3 data={formData.paso3} onUpdate={(data) => handleUpdateForm('paso3', data)} />}
            {currentStep === 4 && <Paso4 data={formData.paso4} onUpdate={(data) => handleUpdateForm('paso4', data)} formData={formData} />}
            {currentStep === 5 && (
              <Paso5 
                data={formData.paso5} 
                onUpdate={(data) => handleUpdateForm('paso5', data)} 
                requisitos={calcularRequisitos(formData.paso3, formData.paso4, formData.paso2.titular.tipoDoc === 'RUC' ? 'juridica' : formData.paso2.titular.tipoDoc ? 'natural' : '')}
                nivelRiesgo={calcularNivelRiesgo(formData.paso3.area, formData.paso3.aforo, formData.paso3.noPisos, formData.paso3.utilizaGLP, formData.paso3.almacenaMateriales, formData.paso3.tieneSotano, formData.paso3.estaDentroGaleria, formData.paso4.giroActividad).nivelRiesgo}
                requiereITSE={calcularNivelRiesgo(formData.paso3.area, formData.paso3.aforo, formData.paso3.noPisos, formData.paso3.utilizaGLP, formData.paso3.almacenaMateriales, formData.paso3.tieneSotano, formData.paso3.estaDentroGaleria, formData.paso4.giroActividad).requiereITSE}
                formData={formData}
              />
            )}
          </CardContent>

          {/* Botones de navegación */}
          <div className="px-6 py-4 border-t bg-gray-50 flex justify-between gap-3">
            <div className="flex gap-2">
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={loading}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Atrás
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSaveDraft}
                disabled={loading}
              >
                <Save className="w-4 h-4 mr-2" />
                Guardar Borrador
              </Button>

              {currentStep < 5 ? (
                <Button
                  onClick={handleNext}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Continuar
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleSubmit}
                    disabled={loading || !formData.paso5.declaracionJuradaAceptada || formData.paso5.documentos.length === 0}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    title={!formData.paso5.declaracionJuradaAceptada ? 'Acepta la Declaración Jurada' : formData.paso5.documentos.length === 0 ? 'Adjunta todos los documentos requeridos' : ''}
                  >
                    {loading ? 'Enviando...' : 'Enviar Solicitud'}
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
