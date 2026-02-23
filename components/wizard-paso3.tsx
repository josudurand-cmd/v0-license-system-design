'use client'

import { WizardFormData } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { useState } from 'react'

interface Paso3Props {
  data: WizardFormData['paso3']
  onUpdate: (data: WizardFormData['paso3']) => void
  modalidad?: string
}

export default function Paso3({ data, onUpdate, modalidad }: Paso3Props) {
  const [errores, setErrores] = useState<Record<string, string>>({})

  // Determinar si es modalidad optimizada
  const esModalidadOptimizada = modalidad === 'cese_actividades' || modalidad === 'cambio_denominacion'

  const handleChange = (field: string, value: any) => {
    let nuevoValor = value
    let nuevoError: Record<string, string> = { ...errores }

    // VALIDACIONES PROFESIONALES (Anexo 1 + Anexo 4)
    
    // Validación Área (m²)
    if (field === 'area') {
      const numValue = Number(value)
      if (numValue < 0) return
      if (numValue > 100000) {
        nuevoError.area = 'El área no puede exceder 100,000 m²'
      } else if (nuevoError.area) {
        delete nuevoError.area
      }
    }

    // Validación Aforo (Personas)
    if (field === 'aforo') {
      const numValue = Number(value)
      if (numValue < 0) return
      if (numValue > 50000) {
        nuevoError.aforo = 'El aforo no puede exceder 50,000 personas'
      } else if (nuevoError.aforo) {
        delete nuevoError.aforo
      }
    }

    // Validación Número de Pisos (Anexo 1, Sección IV)
    if (field === 'noPisos') {
      const numValue = Number(value)
      if (numValue < 1) {
        nuevoError.noPisos = 'Debe tener al menos 1 piso'
      } else if (numValue > 50) {
        nuevoError.noPisos = 'El número de pisos no puede exceder 50'
      } else if (nuevoError.noPisos) {
        delete nuevoError.noPisos
      }
    }

    // Validación Dirección
    if (field === 'direccion') {
      if (value.length > 0 && value.length < 10) {
        nuevoError.direccion = 'La dirección debe tener al menos 10 caracteres'
      } else if (value.length > 200) {
        nuevoError.direccion = 'La dirección no puede exceder 200 caracteres'
      } else if (nuevoError.direccion) {
        delete nuevoError.direccion
      }
    }

    // Validación Volumen GLP (Factor A - Anexo 2)
    if (field === 'volumenGLP') {
      const numValue = Number(value)
      if (numValue < 0) return
      if (numValue > 1000) {
        nuevoError.volumenGLP = 'Volumen máximo permitido: 1000 m³'
      } else if (nuevoError.volumenGLP) {
        delete nuevoError.volumenGLP
      }
    }

    // Validación Área Sótano
    if (field === 'areaSotano') {
      const numValue = Number(value)
      if (numValue < 0) return
      if (numValue > 50000) {
        nuevoError.areaSotano = 'Área sótano no puede exceder 50,000 m²'
      } else if (nuevoError.areaSotano) {
        delete nuevoError.areaSotano
      }
    }

    // Validación Observaciones
    if (field === 'usoLocal') {
      if (value.length > 500) {
        nuevoValor = value.slice(0, 500)
      }
    }

    // Lógica: Si selecciona SÍ sótano, mostrar campo de área
    if (field === 'tieneSotano' && value === false) {
      nuevoValor = false
      // Limpiar área sótano si selecciona NO
      onUpdate({ ...data, [field]: nuevoValor, areaSotano: '' })
      setErrores(nuevoError)
      return
    }

    // Lógica: Si selecciona SÍ inflamables, mostrar detalles
    if (field === 'almacenaMateriales' && value === false) {
      nuevoValor = false
      // Limpiar detalles si selecciona NO
      onUpdate({ ...data, [field]: nuevoValor, detallesInflamables: '' })
      setErrores(nuevoError)
      return
    }

    // Lógica: Si selecciona SÍ galería, validar salida
    if (field === 'estaDentroGaleria' && value === false) {
      nuevoValor = false
      // Limpiar referencia galería si selecciona NO
      onUpdate({ ...data, [field]: nuevoValor, referenciaGaleria: '' })
      setErrores(nuevoError)
      return
    }

    // Lógica: Si selecciona SÍ GLP, mostrar volumen
    if (field === 'utilizaGLP' && value === false) {
      nuevoValor = false
      // Limpiar volumen GLP si selecciona NO
      onUpdate({ ...data, [field]: nuevoValor, volumenGLP: '', unidadVolumen: 'm3' })
      setErrores(nuevoError)
      return
    }

    onUpdate({ ...data, [field]: nuevoValor })
    setErrores(nuevoError)
  }

  const formatearNumero = (valor: string): string => {
    return valor.replace(/\D/g, '')
  }

  return (
    <div className="space-y-8">
      {/* INFO MODALIDAD OPTIMIZADA */}
      {esModalidadOptimizada && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-900">
            <strong>ℹ Modalidad optimizada:</strong> Para "{modalidad === 'cese_actividades' ? 'Cese de Actividades' : 'Cambio de Denominación'}" se requieren datos básicos del establecimiento.
          </p>
        </div>
      )}

      {/* SECCIÓN 1: UBICACIÓN Y DATOS BÁSICOS */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Ubicación y Datos Básicos del Establecimiento</h3>
        <p className="text-sm text-gray-600 mb-4">Información de donde está ubicado el establecimiento (Anexo 1, Sección IV)</p>

        <div>
          <Label htmlFor="direccion">Dirección Completa del Establecimiento *</Label>
          <Input
            id="direccion"
            type="text"
            value={data.direccion}
            onChange={(e) => handleChange('direccion', e.target.value)}
            placeholder="Av. Principal 123, Piso 2, Castilla, Piura"
            maxLength={200}
            className={errores.direccion ? 'border-red-500' : ''}
          />
          {errores.direccion && <p className="text-xs text-red-600 mt-1">{errores.direccion}</p>}
          <p className="text-xs text-gray-500 mt-1">{data.direccion.length}/200 caracteres</p>
        </div>

        <div className="mt-4">
          <Label htmlFor="referencia">Referencia o Descripción de Ubicación (opcional)</Label>
          <Input
            id="referencia"
            type="text"
            value={data.referencia}
            onChange={(e) => handleChange('referencia', e.target.value)}
            placeholder="Frente a la plaza / Entre avenidas A y B"
            maxLength={100}
          />
          <p className="text-xs text-gray-500 mt-1">{data.referencia.length}/100 caracteres</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <Label htmlFor="area">Área del Local (m²) *</Label>
            <Input
              id="area"
              type="number"
              value={data.area}
              onChange={(e) => handleChange('area', e.target.value ? Number(e.target.value) : '')}
              placeholder="0"
              min="0"
              step="0.1"
              className={errores.area ? 'border-red-500' : ''}
            />
            {errores.area && <p className="text-xs text-red-600 mt-1">{errores.area}</p>}
            <p className="text-xs text-gray-500 mt-1">Área ocupada total del establecimiento</p>
          </div>
          <div>
            <Label htmlFor="aforo">Aforo Máximo (personas) *</Label>
            <Input
              id="aforo"
              type="number"
              value={data.aforo}
              onChange={(e) => handleChange('aforo', e.target.value ? Number(e.target.value) : '')}
              placeholder="0"
              min="0"
              className={errores.aforo ? 'border-red-500' : ''}
            />
            {errores.aforo && <p className="text-xs text-red-600 mt-1">{errores.aforo}</p>}
            <p className="text-xs text-gray-500 mt-1">Según cálculos de seguridad (Anexo 4)</p>
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="noPisos">Número de Pisos del Establecimiento *</Label>
          <Input
            id="noPisos"
            type="number"
            value={data.noPisos}
            onChange={(e) => handleChange('noPisos', e.target.value ? Number(e.target.value) : '')}
            placeholder="1"
            min="1"
            max="50"
            className={errores.noPisos ? 'border-red-500' : ''}
          />
          {errores.noPisos && <p className="text-xs text-red-600 mt-1">{errores.noPisos}</p>}
          <p className="text-xs text-gray-500 mt-1">Incluye sótano si existe</p>
        </div>
      </div>

      {/* SECCIÓN 2: CARACTERÍSTICAS ESTRUCTURALES */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Características Estructurales del Establecimiento</h3>
        <p className="text-sm text-gray-600 mb-6">Información de la estructura y ubicación física (Anexo 1 - Riesgo de Colapso, Anexo 4)</p>

        {/* SÓTANO */}
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <Label className="text-base font-semibold mb-3 block">¿Cuenta con Sótano? *</Label>
          <div className="flex gap-6 mb-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="tieneSotano"
                value="true"
                checked={data.tieneSotano === true}
                onChange={() => handleChange('tieneSotano', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí, tiene sótano</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="tieneSotano"
                value="false"
                checked={data.tieneSotano === false}
                onChange={() => handleChange('tieneSotano', false)}
                className="w-4 h-4 text-green-600"
              />
              <span>No, no tiene sótano</span>
            </label>
          </div>
          
          {data.tieneSotano === true && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
              <Label htmlFor="areaSotano">Área del Sótano (m²) *</Label>
              <Input
                id="areaSotano"
                type="number"
                value={data.areaSotano || ''}
                onChange={(e) => handleChange('areaSotano', e.target.value ? Number(e.target.value) : '')}
                placeholder="0"
                min="0"
                step="0.1"
                className={errores.areaSotano ? 'border-red-500' : ''}
              />
              {errores.areaSotano && <p className="text-xs text-red-600 mt-1">{errores.areaSotano}</p>}
              <p className="text-xs text-red-800 mt-2">
                <strong>⚠ Alerta:</strong> Presencia de sótano incrementa riesgo de colapso por filtración de agua. Verificar medidas de drenaje.
              </p>
            </div>
          )}
        </div>

        {/* GALERÍA/CENTRO COMERCIAL */}
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <Label className="text-base font-semibold mb-3 block">¿Se encuentra dentro de galería o centro comercial? *</Label>
          <div className="flex gap-6 mb-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="estaDentroGaleria"
                value="true"
                checked={data.estaDentroGaleria === true}
                onChange={() => handleChange('estaDentroGaleria', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí, está en galería</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="estaDentroGaleria"
                value="false"
                checked={data.estaDentroGaleria === false}
                onChange={() => handleChange('estaDentroGaleria', false)}
                className="w-4 h-4 text-green-600"
              />
              <span>No, es local independiente</span>
            </label>
          </div>

          {data.estaDentroGaleria === true && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded space-y-4">
              <div>
                <Label htmlFor="referenciaGaleria">Nombre de la Galería/Centro Comercial *</Label>
                <Input
                  id="referenciaGaleria"
                  type="text"
                  value={data.referenciaGaleria || ''}
                  onChange={(e) => handleChange('referenciaGaleria', e.target.value)}
                  placeholder="Ej.: Galería Castilla Premium"
                  maxLength={100}
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="tieneSalidaIndependiente"
                  checked={data.tieneSalidaIndependiente || false}
                  onChange={(e) => handleChange('tieneSalidaIndependiente', e.target.checked)}
                  className="w-4 h-4 text-green-600 rounded"
                />
                <label htmlFor="tieneSalidaIndependiente" className="text-sm">
                  Tiene salida independiente hacia la vía pública (Anexo 4, Criterio Evacuación)
                </label>
              </div>
              <p className="text-xs text-blue-800">
                <strong>ℹ Nota:</strong> Locales en galerías pueden requerer certificación colectiva de seguridad.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SECCIÓN 3: FACTORES DE RIESGO (Anexo 2) */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Factores de Riesgo Adicionales</h3>
        <p className="text-sm text-gray-600 mb-6">Factores que incrementan el nivel de riesgo según Anexo 2 (Matriz de Riesgos)</p>

        {/* GLP */}
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <Label className="text-base font-semibold mb-3 block">¿Utiliza Balón de Gas o Sistema GLP? *</Label>
          <div className="flex gap-6 mb-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="utilizaGLP"
                value="true"
                checked={data.utilizaGLP === true}
                onChange={() => handleChange('utilizaGLP', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí, utiliza GLP</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="utilizaGLP"
                value="false"
                checked={data.utilizaGLP === false}
                onChange={() => handleChange('utilizaGLP', false)}
                className="w-4 h-4 text-green-600"
              />
              <span>No, no utiliza GLP</span>
            </label>
          </div>

          {data.utilizaGLP === true && (
            <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="volumenGLP">Volumen GLP *</Label>
                  <Input
                    id="volumenGLP"
                    type="number"
                    value={data.volumenGLP || ''}
                    onChange={(e) => handleChange('volumenGLP', e.target.value ? Number(e.target.value) : '')}
                    placeholder="0"
                    min="0"
                    step="0.01"
                    className={errores.volumenGLP ? 'border-red-500' : ''}
                  />
                  {errores.volumenGLP && <p className="text-xs text-red-600 mt-1">{errores.volumenGLP}</p>}
                </div>
                <div>
                  <Label htmlFor="unidadVolumen">Unidad de Medida *</Label>
                  <select
                    id="unidadVolumen"
                    value={data.unidadVolumen || 'm3'}
                    onChange={(e) => handleChange('unidadVolumen', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="m3">Metro cúbico (m³)</option>
                    <option value="kg">Kilogramos (kg)</option>
                    <option value="balones">Balones de 10kg</option>
                  </select>
                </div>
              </div>
              
              {data.volumenGLP && Number(data.volumenGLP) > 0.45 && data.unidadVolumen === 'm3' && (
                <p className="text-xs text-orange-900 p-2 bg-orange-100 rounded">
                  <strong>⚠ Factor A Activado (Anexo 2):</strong> Volumen GLP {'>'} 0.45 m³ incrementa riesgo a ALTO. Se requiere instalación técnica especial.
                </p>
              )}
              {data.volumenGLP && Number(data.volumenGLP) > 118.18 && data.unidadVolumen === 'kg' && (
                <p className="text-xs text-orange-900 p-2 bg-orange-100 rounded">
                  <strong>⚠ Factor A Activado (Anexo 2):</strong> Volumen GLP {'>'} 118.18 kg incrementa riesgo a ALTO.
                </p>
              )}
            </div>
          )}
        </div>

        {/* MATERIALES INFLAMABLES */}
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <Label className="text-base font-semibold mb-3 block">¿Almacena Materiales Inflamables? *</Label>
          <div className="flex gap-6 mb-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="almacenaMateriales"
                value="true"
                checked={data.almacenaMateriales === true}
                onChange={() => handleChange('almacenaMateriales', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí, almacena inflamables</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="almacenaMateriales"
                value="false"
                checked={data.almacenaMateriales === false}
                onChange={() => handleChange('almacenaMateriales', false)}
                className="w-4 h-4 text-green-600"
              />
              <span>No, no almacena inflamables</span>
            </label>
          </div>

          {data.almacenaMateriales === true && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
              <Label htmlFor="detallesInflamables">Detalles de Materiales Inflamables *</Label>
              <textarea
                id="detallesInflamables"
                value={data.detallesInflamables || ''}
                onChange={(e) => handleChange('detallesInflamables', e.target.value.slice(0, 300))}
                placeholder="Describe tipo de materiales, cantidad aproximada y ubicación de almacenamiento..."
                className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 min-h-20"
                maxLength={300}
              />
              <p className="text-xs text-gray-500 mt-1">{(data.detallesInflamables || '').length}/300 caracteres</p>
              <p className="text-xs text-red-800 mt-2">
                <strong>⚠ Nota:</strong> Según Anexo 4, no debe existir material inflamable bajo escaleras de evacuación.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SECCIÓN 4: HORARIO Y OBSERVACIONES */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Horario y Observaciones</h3>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label htmlFor="horaApertura">Hora de Apertura *</Label>
            <Input
              id="horaApertura"
              type="time"
              value={data.horaApertura || ''}
              onChange={(e) => handleChange('horaApertura', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="horaCierre">Hora de Cierre *</Label>
            <Input
              id="horaCierre"
              type="time"
              value={data.horaCierre || ''}
              onChange={(e) => handleChange('horaCierre', e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="usoLocal">Observaciones Adicionales (máx. 500 caracteres)</Label>
          <textarea
            id="usoLocal"
            value={data.usoLocal}
            onChange={(e) => handleChange('usoLocal', e.target.value)}
            placeholder="Describe características especiales, riesgos particulares, o información adicional relevante del establecimiento..."
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 min-h-24"
            maxLength={500}
          />
          <p className="text-xs text-gray-500 mt-1">{data.usoLocal.length}/500 caracteres</p>
        </div>
      </div>

      {/* ADVERTENCIA FINAL */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <strong>ℹ Importante (Anexo 1 y 4):</strong> Los datos del establecimiento (ubicación, área, aforo, factores de riesgo) son fundamentales para determinar: 
          (1) el nivel de riesgo ITSE según matriz, 
          (2) si requiere inspección previa o posterior, 
          (3) requisitos de seguridad aplicables.
        </p>
      </div>
    </div>
  )
}
