'use client'

import { WizardFormData } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

interface Paso1Props {
  data: WizardFormData['paso1']
  onUpdate: (data: WizardFormData['paso1']) => void
}

export default function Paso1({ data, onUpdate }: Paso1Props) {
  const handleChange = (field: string, value: any) => {
    onUpdate({ ...data, [field]: value })
  }

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-semibold mb-3 block">Tipo de Procedimiento</Label>
        <div className="space-y-3">
          {[
            { value: 'licencia_funcionamiento', label: 'Licencia de Funcionamiento' },
            { value: 'itse', label: 'ITSE (Inspección Técnica de Seguridad)' },
          ].map((opcion) => (
            <div key={opcion.value} className="flex items-center">
              <input
                type="radio"
                id={`tipo-${opcion.value}`}
                name="tipoProcedimiento"
                value={opcion.value}
                checked={data.tipoProcedimiento === opcion.value}
                onChange={(e) => handleChange('tipoProcedimiento', e.target.value)}
                className="w-4 h-4 text-green-600 cursor-pointer"
              />
              <label htmlFor={`tipo-${opcion.value}`} className="ml-3 cursor-pointer">
                {opcion.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-base font-semibold mb-3 block">Tipo de Persona</Label>
        <div className="space-y-3">
          {[
            { value: 'natural', label: 'Persona Natural (DNI/CE)' },
            { value: 'juridica', label: 'Persona Jurídica (RUC)' },
          ].map((opcion) => (
            <div key={opcion.value} className="flex items-center">
              <input
                type="radio"
                id={`persona-${opcion.value}`}
                name="tipoPersona"
                value={opcion.value}
                checked={data.tipoPersona === opcion.value}
                onChange={(e) => handleChange('tipoPersona', e.target.value)}
                className="w-4 h-4 text-green-600 cursor-pointer"
              />
              <label htmlFor={`persona-${opcion.value}`} className="ml-3 cursor-pointer">
                {opcion.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-base font-semibold mb-3 block">¿Quién presenta la solicitud?</Label>
        <div className="space-y-3">
          {[
            { value: 'titular', label: 'El Titular' },
            { value: 'representante', label: 'Representante Legal' },
            { value: 'apoderado', label: 'Apoderado' },
          ].map((opcion) => (
            <div key={opcion.value} className="flex items-center">
              <input
                type="radio"
                id={`presenta-${opcion.value}`}
                name="quienPresenta"
                value={opcion.value}
                checked={data.quienPresenta === opcion.value}
                onChange={(e) => handleChange('quienPresenta', e.target.value)}
                className="w-4 h-4 text-green-600 cursor-pointer"
              />
              <label htmlFor={`presenta-${opcion.value}`} className="ml-3 cursor-pointer">
                {opcion.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {data.quienPresenta === 'representante' || data.quienPresenta === 'apoderado' ? (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>Nota:</strong> Deberás proporcionar la documentación de sustento (Poder notarial o similar) en el siguiente paso.
          </p>
        </div>
      ) : null}
    </div>
  )
}
