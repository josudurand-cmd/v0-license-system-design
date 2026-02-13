'use client'

import { WizardFormData } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

interface Paso3Props {
  data: WizardFormData['paso3']
  onUpdate: (data: WizardFormData['paso3']) => void
}

export default function Paso3({ data, onUpdate }: Paso3Props) {
  const handleChange = (field: string, value: any) => {
    // Validación en tiempo real
    if (field === 'direccion' && value.length > 0 && value.length < 5) {
      // Mostrar advertencia pero permitir continuar
    }
    if (field === 'area' || field === 'aforo' || field === 'noPisos' || field === 'areTotal') {
      const numValue = Number(value)
      if (numValue < 0) return // No permitir negativos
    }

    onUpdate({ ...data, [field]: value })
  }

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="direccion">Dirección Completa *</Label>
        <Input
          id="direccion"
          type="text"
          value={data.direccion}
          onChange={(e) => handleChange('direccion', e.target.value)}
          placeholder="Calle, número, distrito, provincia"
          minLength={5}
        />
        {data.direccion.length > 0 && data.direccion.length < 5 && (
          <p className="text-xs text-yellow-600 mt-1">La dirección debe tener al menos 5 caracteres</p>
        )}
      </div>

      <div>
        <Label htmlFor="referencia">Referencia (opcional)</Label>
        <Input
          id="referencia"
          type="text"
          value={data.referencia}
          onChange={(e) => handleChange('referencia', e.target.value)}
          placeholder="Cerca de... / Entre..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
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
          />
        </div>
        <div>
          <Label htmlFor="aforo">Aforo (personas)</Label>
          <Input
            id="aforo"
            type="number"
            value={data.aforo}
            onChange={(e) => handleChange('aforo', e.target.value ? Number(e.target.value) : '')}
            placeholder="0"
            min="0"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="noPisos">Número de Pisos</Label>
          <Input
            id="noPisos"
            type="number"
            value={data.noPisos}
            onChange={(e) => handleChange('noPisos', e.target.value ? Number(e.target.value) : '')}
            placeholder="1"
            min="1"
          />
        </div>
        <div>
          <Label htmlFor="areTotal">Área Total (m²)</Label>
          <Input
            id="areTotal"
            type="number"
            value={data.areTotal}
            onChange={(e) => handleChange('areTotal', e.target.value ? Number(e.target.value) : '')}
            placeholder="0"
            min="0"
            step="0.1"
          />
        </div>
      </div>

      {/* Campos booleanos - Características del establecimiento */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Características del Establecimiento</h3>
        
        {/* ¿Cuenta con sótano? */}
        <div className="mb-6">
          <Label className="text-base font-semibold mb-3 block">¿Cuenta con sótano? *</Label>
          <div className="flex gap-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="tieneSotano"
                value="true"
                checked={data.tieneSotano === true}
                onChange={() => handleChange('tieneSotano', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí</span>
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
              <span>No</span>
            </label>
          </div>
        </div>

        {/* ¿Se encuentra dentro de galería o centro comercial? */}
        <div className="mb-6">
          <Label className="text-base font-semibold mb-3 block">¿Se encuentra dentro de galería o centro comercial? *</Label>
          <div className="flex gap-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="estaDentroGaleria"
                value="true"
                checked={data.estaDentroGaleria === true}
                onChange={() => handleChange('estaDentroGaleria', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí</span>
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
              <span>No</span>
            </label>
          </div>
        </div>

        {/* ¿Almacena materiales inflamables? */}
        <div className="mb-6">
          <Label className="text-base font-semibold mb-3 block">¿Almacena materiales inflamables? *</Label>
          <div className="flex gap-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="almacenaMateriales"
                value="true"
                checked={data.almacenaMateriales === true}
                onChange={() => handleChange('almacenaMateriales', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí</span>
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
              <span>No</span>
            </label>
          </div>
        </div>

        {/* ¿Utiliza balón de gas o sistema GLP? */}
        <div className="mb-6">
          <Label className="text-base font-semibold mb-3 block">¿Utiliza balón de gas o sistema GLP? *</Label>
          <div className="flex gap-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="utilizaGLP"
                value="true"
                checked={data.utilizaGLP === true}
                onChange={() => handleChange('utilizaGLP', true)}
                className="w-4 h-4 text-green-600"
              />
              <span>Sí</span>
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
              <span>No</span>
            </label>
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="observaciones">Observaciones Adicionales (máx. 500 caracteres)</Label>
        <textarea
          id="observaciones"
          value={data.usoLocal}
          onChange={(e) => handleChange('usoLocal', e.target.value.slice(0, 500))}
          placeholder="Describe cualquier característica especial del local..."
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 min-h-24"
          maxLength={500}
        />
        <p className="text-xs text-gray-500 mt-1">{data.usoLocal.length}/500 caracteres</p>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <strong>Importante:</strong> Los datos del establecimiento (ubicación, área, aforo) son fundamentales para determinar los requisitos aplicables y el nivel de riesgo ITSE.
        </p>
      </div>
    </div>
  )
}
