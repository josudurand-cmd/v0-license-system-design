'use client'

import { WizardFormData } from '@/lib/types'
import { BUSINESS_TYPES } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { calcularRequisitos } from '@/lib/wizard-utils'

interface Paso4Props {
  data: WizardFormData['paso4']
  onUpdate: (data: WizardFormData['paso4']) => void
  formData: WizardFormData
}

export default function Paso4({ data, onUpdate, formData }: Paso4Props) {
  const handleChange = (field: string, value: any) => {
    onUpdate({ ...data, [field]: value })
  }

  const handleToggleFlag = (key: string) => {
    onUpdate({
      ...data,
      otrosFlags: { ...data.otrosFlags, [key]: !data.otrosFlags[key] },
    })
  }

  // Calcular requisitos dinámicos para preview
  const requisitos = calcularRequisitos(formData.paso3, data, formData.paso1.tipoPersona)

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="giroActividad">Giro/Actividad Principal *</Label>
        <select
          id="giroActividad"
          value={data.giroActividad}
          onChange={(e) => handleChange('giroActividad', e.target.value)}
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Seleccionar actividad...</option>
          {BUSINESS_TYPES.map((tipo) => (
            <option key={tipo.id} value={tipo.name}>
              {tipo.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label className="text-base font-semibold mb-3 block">¿Cuenta con actividades secundarias?</Label>
        <p className="text-sm text-gray-600 mb-3">Selecciona todas las que apliquen</p>
        <div className="space-y-2">
          {BUSINESS_TYPES.map((tipo) => (
            <label key={tipo.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={data.actividadesSecundarias.includes(tipo.name)}
                onChange={(e) => {
                  if (e.target.checked) {
                    handleChange('actividadesSecundarias', [...data.actividadesSecundarias, tipo.name])
                  } else {
                    handleChange(
                      'actividadesSecundarias',
                      data.actividadesSecundarias.filter((a) => a !== tipo.name)
                    )
                  }
                }}
                className="w-4 h-4 text-green-600"
              />
              <span className="text-sm">{tipo.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t pt-6">
        <Label className="text-base font-semibold mb-4 block">Condiciones Especiales</Label>
        <div className="space-y-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.relacionadoSalud}
              onChange={(e) => handleChange('relacionadoSalud', e.target.checked)}
              className="w-4 h-4 text-green-600"
            />
            <span className="text-sm">¿Relacionado a salud?</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.requiereAutorizacionSectorial}
              onChange={(e) => handleChange('requiereAutorizacionSectorial', e.target.checked)}
              className="w-4 h-4 text-green-600"
            />
            <span className="text-sm">¿Requiere autorización sectorial?</span>
          </label>
        </div>
      </div>

      {/* Preview de requisitos dinámicos */}
      {data.giroActividad && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <h4 className="font-semibold text-green-900 mb-3">Requisitos Calculados (Preview)</h4>
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-semibold text-green-900">Generales:</p>
              <ul className="list-disc list-inside mt-1">
                {requisitos.generales.map((req, idx) => (
                  <li key={idx} className="text-green-700">
                    {req}
                  </li>
                ))}
              </ul>
            </div>

            {requisitos.especiales.length > 0 && (
              <div>
                <p className="font-semibold text-green-900">Especiales:</p>
                <ul className="list-disc list-inside mt-1">
                  {requisitos.especiales.map((req, idx) => (
                    <li key={idx} className="text-green-700">
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {requisitos.itse.length > 0 && (
              <div>
                <p className="font-semibold text-green-900">
                  ITSE (Nivel: <span className="uppercase">{requisitos.nivelRiesgoITSE}</span>):
                </p>
                <ul className="list-disc list-inside mt-1">
                  {requisitos.itse.map((req, idx) => (
                    <li key={idx} className="text-green-700">
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
