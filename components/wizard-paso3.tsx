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
        />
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
            min="0"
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
          />
        </div>
      </div>

      <div>
        <Label htmlFor="usoLocal">Uso del Local (opcional)</Label>
        <select
          id="usoLocal"
          value={data.usoLocal}
          onChange={(e) => handleChange('usoLocal', e.target.value)}
          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Seleccionar...</option>
          <option value="comercial">Comercial</option>
          <option value="industrial">Industrial</option>
          <option value="residencial">Residencial</option>
          <option value="mixto">Mixto</option>
        </select>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <strong>Importante:</strong> La información del establecimiento ayuda a determinar los requisitos y el nivel de seguridad (ITSE) necesario.
        </p>
      </div>
    </div>
  )
}
