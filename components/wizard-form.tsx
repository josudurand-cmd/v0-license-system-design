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
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Modalidad de Trámite *</label>
                <select
                  value={formData.paso1.modalidad}
                  onChange={(e) => handleInputChange('paso1', 'modalidad', e.target.value)}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Selecciona...</option>
                  <option value="nueva">Nueva Licencia</option>
                  <option value="renovacion">Renovación</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">¿Quién presenta? *</label>
                <select
                  value={formData.paso1.quienPresenta}
                  onChange={(e) => handleInputChange('paso1', 'quienPresenta', e.target.value)}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Selecciona...</option>
                  <option value="titular">Titular</option>
                  <option value="representante">Representante</option>
                </select>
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

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Solicitud de Licencia de Funcionamiento - Paso {currentStep} de 5</CardTitle>
          <CardDescription>Completa la información requerida</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Modalidad de Trámite *</label>
                <select
                  value={formData.paso1.modalidad}
                  onChange={(e) => handleInputChange('paso1', 'modalidad', e.target.value)}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Selecciona...</option>
                  <option value="nueva">Nueva Licencia</option>
                  <option value="renovacion">Renovación</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">¿Quién presenta? *</label>
                <select
                  value={formData.paso1.quienPresenta}
                  onChange={(e) => handleInputChange('paso1', 'quienPresenta', e.target.value)}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Selecciona...</option>
                  <option value="titular">Titular</option>
                  <option value="representante">Representante</option>
                </select>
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

const MODALIDADES: { value: ModalidadTramite; label: string }[] = [
  { value: 'nueva_licencia', label: 'Nueva Licencia de Funcionamiento' },
  { value: 'cambio_denominacion', label: 'Cambio de Denominación/Nombre Comercial' },
  { value: 'cese_actividades', label: 'Cese de Actividades' },
  { value: 'licencia_temporal', label: 'Licencia Temporal' },
  { value: 'cesionario', label: 'Licencia para Cesionario' },
  { value: 'transferencia', label: 'Transferencia de Licencia' },
  { value: 'anuncio_publicitario', label: 'Licencia + Autorización Anuncio Publicitario' },
  { value: 'mercado_galeria_comercial', label: 'Licencia Mercados/Galerías/Centros Comerciales' },
]

const FUNCIONES: { value: FuncionEstablecimiento; label: string }[] = [
  { value: 'salud', label: 'Salud' },
  { value: 'encuentro', label: 'Encuentro' },
  { value: 'hospedaje', label: 'Hospedaje' },
  { value: 'educacion', label: 'Educación' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'oficinas', label: 'Oficinas' },
  { value: 'comercio', label: 'Comercio' },
  { value: 'almacen', label: 'Almacén' },
]

const SUBCATEGORIAS: Record<FuncionEstablecimiento, string[]> = {
  salud: ['I-1', 'I-2', 'I-3'],
  encuentro: ['2.1', '2.2', '2.3', '2.4'],
  hospedaje: ['3.1', '3.2', '3.3', '3.4'],
  educacion: ['4.1', '4.2', '4.3', '4.4'],
  industrial: ['5.1', '5.2', '5.3'],
  oficinas: ['6.1', '6.2', '6.3', '6.4', '6.5'],
  comercio: ['7.1', '7.2', '7.3', '7.4', '7.5', '7.6'],
  almacen: ['8.1', '8.2', '8.3'],
}

export default function WizardForm({ onComplete, canal = 'web', usuario }: WizardFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<WizardFormData>({
    paso1: { modalidad: '', quienPresenta: '' },
    paso2: {
      titular: { tipoDoc: '', numero: '', nombres: '', telefono: '', correo: '', domicilio: '' },
      solicitante: { tipoDoc: '', numero: '', nombres: '', celular: '', correo: '', relacion: '' },
    },
    paso3: {
      nombreComercial: '',
      direccion: '',
      referencia: '',
      zonificacion: '',
      area: '',
      aforo: '',
      noPisos: '',
      pisoUbicacion: '',
      tieneSotano: '',
      estaDentroGaleria: '',
      almacenaMateriales: '',
      utilizaGLP: '',
      usaCaldero: '',
    },
    paso4: { funcion: '', subcategoria: '' },
    paso5: { riesgoIncendio: '', riesgoColapso: '', nivelRiesgoFinal: '', factorAplicable: false, factorBplicable: false },
    paso6: { requiereITSE: false, tipoITSE: 'ninguno' },
    paso7: { requiereAutorizacionSectorial: false },
    paso8: { declaraPropiedad: false, declaraCumpleSeguridad: false, declaraSujetoInspeccion: false },
    paso9: { documentos: [], reciboPagoAdjunto: false, documentosCompletos: false },
    _metadata: { canalIngreso: canal, usuario: usuario?.usuarioNombre },
  })

  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  // Persistencia en localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`wizard_${canal}_${usuario?.usuarioNombre || 'ciudadano'}`)
    if (saved) {
      try {
        setFormData(JSON.parse(saved))
      } catch (e) {
        console.error('Error loading saved form:', e)
      }
    }
  }, [canal, usuario])

  const saveToLocalStorage = useCallback(() => {
    localStorage.setItem(`wizard_${canal}_${usuario?.usuarioNombre || 'ciudadano'}`, JSON.stringify(formData))
  }, [formData, canal, usuario])

  const handleUpdateForm = useCallback((paso: keyof WizardFormData, data: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [paso]: data }
      return updated
    })
  }, [])

  const validateStep = (step: number): boolean => {
    const newErrors: string[] = []
    
    if (step === 1) {
      if (!formData.paso1.modalidad) newErrors.push('Selecciona una modalidad de trámite')
      if (!formData.paso1.quienPresenta) newErrors.push('Especifica quién presenta la solicitud')
    } else if (step === 2) {
      if (!formData.paso2.titular.nombres) newErrors.push('Nombre del titular es obligatorio')
      if (!formData.paso2.titular.numero) newErrors.push('Documento de identidad es obligatorio')
      if (!formData.paso2.titular.telefono) newErrors.push('Teléfono es obligatorio')
      if (!formData.paso2.titular.correo || !formData.paso2.titular.correo.includes('@')) newErrors.push('Correo válido es obligatorio')
    } else if (step === 3) {
      if (!formData.paso3.nombreComercial) newErrors.push('Nombre comercial es obligatorio')
      if (!formData.paso3.direccion) newErrors.push('Dirección es obligatoria')
      if (!formData.paso3.zonificacion) newErrors.push('Zonificación es obligatoria')
      if (!formData.paso3.area || formData.paso3.area <= 0) newErrors.push('Área debe ser mayor a 0')
      if (!formData.paso3.noPisos || formData.paso3.noPisos <= 0) newErrors.push('Número de pisos debe ser válido')
    } else if (step === 4) {
      if (!formData.paso4.funcion) newErrors.push('Función del establecimiento es obligatoria')
      if (!formData.paso4.subcategoria) newErrors.push('Subcategoría es obligatoria')
    } else if (step === 8) {
      if (!formData.paso8.declaraPropiedad) newErrors.push('Debes declarar que eres propietario/administrador')
      if (!formData.paso8.declaraCumpleSeguridad) newErrors.push('Debes declarar que cumples con seguridad')
      if (!formData.paso8.declaraSujetoInspeccion) newErrors.push('Debes aceptar someterse a inspección')
    }
    
    setErrors(newErrors)
    return newErrors.length === 0
  }

  const handleNext = async () => {
    if (!validateStep(currentStep)) return
    saveToLocalStorage()
    if (currentStep < 9) setCurrentStep(currentStep + 1)
  }

  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
    setErrors([])
  }

  const handleSubmit = async () => {
    if (!validateStep(9)) return
    
    setLoading(true)
    try {
      const numeroExpediente = `EXP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      saveToLocalStorage()
      localStorage.removeItem(`wizard_${canal}_${usuario?.usuarioNombre || 'ciudadano'}`)
      
      if (onComplete) onComplete(numeroExpediente, formData)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveDraft = () => {
    saveToLocalStorage()
    alert('Formulario guardado. Puedes continuar más tarde.')
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Solicitud de Licencia de Funcionamiento - Paso {currentStep} de 9</CardTitle>
          <CardDescription>Completa toda la información requerida</CardDescription>
        </CardHeader>
        <CardContent>
          {errors.length > 0 && (
            <div className="mb-4 p-3 bg-red-50 border border-red-300 rounded text-red-800 text-sm">
              {errors.map((e, i) => <div key={i}>• {e}</div>)}
            </div>
          )}

          {/* PASO 1: Modalidad */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Modalidad de Trámite *</label>
                <select
                  value={formData.paso1.modalidad}
                  onChange={(e) => handleUpdateForm('paso1', { ...formData.paso1, modalidad: e.target.value })}
                  className="w-full mt-1 p-2 border rounded"
                >
                  <option value="">Selecciona...</option>
                  {MODALIDADES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">¿Quién presenta? *</label>
                <select
                  value={formData.paso1.quienPresenta}
                  onChange={(e) => handleUpdateForm('paso1', { ...formData.paso1, quienPresenta: e.target.value })}
                  className="w-full mt-1 p-2 border rounded"
                >
                  <option value="">Selecciona...</option>
                  <option value="titular">El Titular</option>
                  <option value="representante">Representante Legal</option>
                  <option value="apoderado">Apoderado</option>
                </select>
              </div>
            </div>
          )}

          {/* PASO 2: Datos Personales */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Datos del Titular</h3>
              <div className="grid grid-cols-2 gap-4">
                <input
                  placeholder="Nombres *"
                  value={formData.paso2.titular.nombres}
                  onChange={(e) =>
                    handleUpdateForm('paso2', {
                      ...formData.paso2,
                      titular: { ...formData.paso2.titular, nombres: e.target.value },
                    })
                  }
                  className="col-span-2 p-2 border rounded"
                />
                <input
                  placeholder="DNI/RUC *"
                  value={formData.paso2.titular.numero}
                  onChange={(e) =>
                    handleUpdateForm('paso2', {
                      ...formData.paso2,
                      titular: { ...formData.paso2.titular, numero: e.target.value },
                    })
                  }
                  className="p-2 border rounded"
                />
                <input
                  placeholder="Teléfono *"
                  value={formData.paso2.titular.telefono}
                  onChange={(e) =>
                    handleUpdateForm('paso2', {
                      ...formData.paso2,
                      titular: { ...formData.paso2.titular, telefono: e.target.value },
                    })
                  }
                  className="p-2 border rounded"
                />
                <input
                  placeholder="Correo *"
                  type="email"
                  value={formData.paso2.titular.correo}
                  onChange={(e) =>
                    handleUpdateForm('paso2', {
                      ...formData.paso2,
                      titular: { ...formData.paso2.titular, correo: e.target.value },
                    })
                  }
                  className="col-span-2 p-2 border rounded"
                />
                <input
                  placeholder="Domicilio *"
                  value={formData.paso2.titular.domicilio}
                  onChange={(e) =>
                    handleUpdateForm('paso2', {
                      ...formData.paso2,
                      titular: { ...formData.paso2.titular, domicilio: e.target.value },
                    })
                  }
                  className="col-span-2 p-2 border rounded"
                />
              </div>
            </div>
          )}

          {/* PASO 3: Datos del Establecimiento */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Datos del Establecimiento</h3>
              <input
                placeholder="Nombre Comercial *"
                value={formData.paso3.nombreComercial}
                onChange={(e) =>
                  handleUpdateForm('paso3', { ...formData.paso3, nombreComercial: e.target.value })
                }
                className="w-full p-2 border rounded"
              />
              <input
                placeholder="Dirección *"
                value={formData.paso3.direccion}
                onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, direccion: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <select
                value={formData.paso3.zonificacion}
                onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, zonificacion: e.target.value })}
                className="w-full p-2 border rounded"
              >
                <option value="">Zonificación *</option>
                <option value="comercial">Comercial</option>
                <option value="residencial">Residencial</option>
                <option value="industrial">Industrial</option>
                <option value="mixta">Mixta</option>
              </select>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Área (m²) *"
                  value={formData.paso3.area}
                  onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, area: parseInt(e.target.value) || '' })}
                  className="p-2 border rounded"
                />
                <input
                  type="number"
                  placeholder="Aforo"
                  value={formData.paso3.aforo}
                  onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, aforo: parseInt(e.target.value) || '' })}
                  className="p-2 border rounded"
                />
                <input
                  type="number"
                  placeholder="N° Pisos *"
                  value={formData.paso3.noPisos}
                  onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, noPisos: parseInt(e.target.value) || '' })}
                  className="p-2 border rounded"
                />
                <input
                  type="number"
                  placeholder="Piso Ubicación"
                  value={formData.paso3.pisoUbicacion}
                  onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, pisoUbicacion: parseInt(e.target.value) || '' })}
                  className="p-2 border rounded"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.paso3.tieneSotano === true}
                    onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, tieneSotano: e.target.checked })}
                  />
                  ¿Tiene sótano?
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.paso3.utilizaGLP === true}
                    onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, utilizaGLP: e.target.checked })}
                  />
                  ¿Utiliza GLP?
                </label>
                {formData.paso3.utilizaGLP && (
                  <input
                    type="number"
                    placeholder="Volumen GLP (m³)"
                    value={formData.paso3.volumenGLP || ''}
                    onChange={(e) =>
                      handleUpdateForm('paso3', { ...formData.paso3, volumenGLP: parseFloat(e.target.value) || undefined })
                    }
                    className="w-full p-2 border rounded"
                  />
                )}
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.paso3.usaCaldero === true}
                    onChange={(e) => handleUpdateForm('paso3', { ...formData.paso3, usaCaldero: e.target.checked })}
                  />
                  ¿Usa caldero?
                </label>
              </div>
            </div>
          )}

          {/* PASO 4: Función */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Función del Establecimiento</h3>
              <select
                value={formData.paso4.funcion}
                onChange={(e) =>
                  handleUpdateForm('paso4', { ...formData.paso4, funcion: e.target.value, subcategoria: '' })
                }
                className="w-full p-2 border rounded"
              >
                <option value="">Selecciona Función *</option>
                {FUNCIONES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
              {formData.paso4.funcion && (
                <select
                  value={formData.paso4.subcategoria}
                  onChange={(e) => handleUpdateForm('paso4', { ...formData.paso4, subcategoria: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Selecciona Categoría *</option>
                  {SUBCATEGORIAS[formData.paso4.funcion as FuncionEstablecimiento].map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* PASO 5: Matriz de Riesgos */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Evaluación de Riesgos (Será asignado por municipalidad)</h3>
              <p className="text-sm text-gray-600 mb-4">Esta sección será completada durante la evaluación por la municipalidad</p>
              <div className="p-4 bg-blue-50 border border-blue-300 rounded">
                <p className="text-sm font-medium">El nivel de riesgo será determinado por la municipalidad basado en:</p>
                <ul className="list-disc list-inside text-sm mt-2">
                  <li>Función: {formData.paso4.funcion || '—'}</li>
                  <li>Categoría: {formData.paso4.subcategoria || '—'}</li>
                  <li>Área: {formData.paso3.area}m²</li>
                  <li>Factores: GLP={formData.paso3.utilizaGLP ? 'Sí' : 'No'}, Caldero={formData.paso3.usaCaldero ? 'Sí' : 'No'}</li>
                </ul>
              </div>
            </div>
          )}

          {/* PASO 6: Tipo ITSE */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Inspección Técnica de Seguridad (ITSE)</h3>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.paso6.requiereITSE}
                  onChange={(e) =>
                    handleUpdateForm('paso6', {
                      ...formData.paso6,
                      requiereITSE: e.target.checked,
                      tipoITSE: e.target.checked ? 'previa' : 'ninguno',
                    })
                  }
                />
                ¿Se requiere ITSE?
              </label>
              {formData.paso6.requiereITSE && (
                <select
                  value={formData.paso6.tipoITSE}
                  onChange={(e) => handleUpdateForm('paso6', { ...formData.paso6, tipoITSE: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="previa">ITSE Previa (antes de funcionamiento)</option>
                  <option value="posterior">ITSE Posterior (después de iniciar)</option>
                  <option value="renovacion">ITSE Renovación (anual)</option>
                </select>
              )}
            </div>
          )}

          {/* PASO 7: Autorización Sectorial */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Autorización Sectorial</h3>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.paso7.requiereAutorizacionSectorial}
                  onChange={(e) =>
                    handleUpdateForm('paso7', { ...formData.paso7, requiereAutorizacionSectorial: e.target.checked })
                  }
                />
                ¿Se requiere autorización sectorial?
              </label>
              {formData.paso7.requiereAutorizacionSectorial && (
                <div className="space-y-3">
                  <select
                    value={formData.paso7.entidadSectorial || ''}
                    onChange={(e) =>
                      handleUpdateForm('paso7', { ...formData.paso7, entidadSectorial: e.target.value })
                    }
                    className="w-full p-2 border rounded"
                  >
                    <option value="">Selecciona entidad</option>
                    <option value="DIGESA">DIGESA</option>
                    <option value="DIGEMID">DIGEMID</option>
                    <option value="otra">Otra</option>
                  </select>
                  <input
                    placeholder="Número de autorización"
                    value={formData.paso7.numeroAutorizacion || ''}
                    onChange={(e) =>
                      handleUpdateForm('paso7', { ...formData.paso7, numeroAutorizacion: e.target.value })
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
              )}
            </div>
          )}

          {/* PASO 8: Declaración Jurada */}
          {currentStep === 8 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Declaración Jurada</h3>
              <div className="space-y-3 p-4 bg-yellow-50 border border-yellow-300 rounded">
                <label className="flex gap-2">
                  <input
                    type="checkbox"
                    checked={formData.paso8.declaraPropiedad}
                    onChange={(e) =>
                      handleUpdateForm('paso8', { ...formData.paso8, declaraPropiedad: e.target.checked })
                    }
                  />
                  <span className="text-sm">
                    Declaro ser propietario, conductor o representante legal del establecimiento *
                  </span>
                </label>
                <label className="flex gap-2">
                  <input
                    type="checkbox"
                    checked={formData.paso8.declaraCumpleSeguridad}
                    onChange={(e) =>
                      handleUpdateForm('paso8', { ...formData.paso8, declaraCumpleSeguridad: e.target.checked })
                    }
                  />
                  <span className="text-sm">
                    Declaro que el establecimiento cumple con las condiciones de seguridad requeridas *
                  </span>
                </label>
                <label className="flex gap-2">
                  <input
                    type="checkbox"
                    checked={formData.paso8.declaraSujetoInspeccion}
                    onChange={(e) =>
                      handleUpdateForm('paso8', { ...formData.paso8, declaraSujetoInspeccion: e.target.checked })
                    }
                  />
                  <span className="text-sm">
                    Me someto a la inspección técnica y aceptó fiscalización posterior *
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* PASO 9: Confirmación */}
          {currentStep === 9 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Resumen de Solicitud</h3>
              <div className="p-4 bg-gray-50 rounded space-y-2 text-sm">
                <div>
                  <strong>Modalidad:</strong>{' '}
                  {MODALIDADES.find((m) => m.value === formData.paso1.modalidad)?.label || '—'}
                </div>
                <div>
                  <strong>Nombre Comercial:</strong> {formData.paso3.nombreComercial || '—'}
                </div>
                <div>
                  <strong>Dirección:</strong> {formData.paso3.direccion || '—'}
                </div>
                <div>
                  <strong>Función:</strong>{' '}
                  {FUNCIONES.find((f) => f.value === formData.paso4.funcion)?.label || '—'} -
                  {formData.paso4.subcategoria || '—'}
                </div>
                <div>
                  <strong>Requiere ITSE:</strong> {formData.paso6.requiereITSE ? 'Sí' : 'No'}
                </div>
              </div>
              <div className="p-3 bg-green-50 border border-green-300 rounded text-sm">
                ✓ Toda la información ha sido validada correctamente
              </div>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 mt-6">
            {currentStep > 1 && (
              <Button variant="outline" onClick={handlePrevious}>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Anterior
              </Button>
            )}
            <Button variant="outline" onClick={handleSaveDraft} className="ml-auto">
              <Save className="w-4 h-4 mr-2" />
              Guardar
            </Button>
            {currentStep < 9 ? (
              <Button onClick={handleNext}>
                Siguiente
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading} className="bg-green-600 hover:bg-green-700">
                {loading ? 'Procesando...' : 'Enviar Solicitud'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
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
      declaracionSeguridadAceptada: false,
    },
    _metadata: {
      canalIngreso: canal,
      usuario: usuario?.usuarioNombre || usuario?.nombres,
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

    // Calcular nivel de riesgo
    const riesgoCalculado = calcularNivelRiesgo(
      formData.paso3.area,
      formData.paso3.aforo,
      formData.paso3.noPisos,
      formData.paso3.utilizaGLP,
      formData.paso3.almacenaMateriales,
      formData.paso3.tieneSotano,
      formData.paso3.estaDentroGaleria,
      formData.paso4.giroActividad
    )

    // Generar requisitos con el motor centralizado
    const expedienteInput: ExpedienteInput = {
      tipoTramite: (formData.paso1.tipoProcedimiento as 'licencia_funcionamiento' | 'itse') || 'licencia_funcionamiento',
      tipoPersona: formData.paso2.titular.tipoDoc === 'RUC' ? 'juridica' : 'natural',
      presentaComo: (formData.paso1.quienPresenta as 'titular' | 'representante' | 'apoderado') || 'titular',
      nivelRiesgo: riesgoCalculado.nivelRiesgo,
      flagsActividad: {
        relacionadoSalud: formData.paso4.relacionadoSalud,
        requiereAutorizacionSectorial: formData.paso4.requiereAutorizacionSectorial,
      },
      flagsEstablecimiento: {
        tieneSotano: formData.paso3.tieneSotano === true,
        tieneGaleria: formData.paso3.estaDentroGaleria === true,
      },
    }

    const requisitosMotor = generarRequisitos(expedienteInput)
    const requisitosObligatorios = requisitosMotor.filter((r) => r.obligatorio)
    const todosDocs = requisitosObligatorios.length === formData.paso5.documentos.length
    const declaracionAceptada = formData.paso5.declaracionJuradaAceptada

    if (!todosDocs || !declaracionAceptada) {
      setErrors([
        ...(!todosDocs ? [`Faltan ${requisitosObligatorios.length - formData.paso5.documentos.length} documento(s) obligatorio(s)`] : []),
        ...(!declaracionAceptada ? ['La Declaración Jurada debe ser aceptada'] : []),
      ])
      return
    }

    setLoading(true)

    try {
      const numeroExpediente = generarNumeroExpediente()

      await auditLog({
        evento: 'REGISTRO_SOLICITUD_ENVIADO',
        descripcion: 'Solicitud presentada exitosamente',
        detalles: {
          numeroExpediente,
          nivelRiesgo: riesgoCalculado.nivelRiesgo,
          documentosAdjuntados: formData.paso5.documentos.length,
          requisitosValidados: requisitosObligatorios.length,
        },
      })

      localStorage.removeItem('wizard_draft')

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
