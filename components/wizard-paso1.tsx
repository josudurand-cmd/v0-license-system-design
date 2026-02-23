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

  // 8 MODALIDADES OFICIALES (Anexo 1 - Ley 28976)
  const modalidades = [
    {
      value: 'licencia_nueva',
      label: 'Licencia Nueva',
      descripcion: 'Para iniciar una nueva actividad comercial, industrial o de servicios',
    },
    {
      value: 'cambio_denominacion',
      label: 'Cambio de Denominación',
      descripcion: 'Cambiar el nombre comercial de un establecimiento existente',
    },
    {
      value: 'cese_actividades',
      label: 'Cese de Actividades',
      descripcion: 'Terminar definitivamente una actividad licenciada',
    },
    {
      value: 'licencia_temporal',
      label: 'Licencia Temporal',
      descripcion: 'Para actividades de corta duración (eventos, ferias, actividades temporales)',
    },
    {
      value: 'cesionario',
      label: 'Licencia para Cesionario',
      descripcion: 'Continuar actividad con nuevo propietario manteniendo los derechos',
    },
    {
      value: 'transferencia',
      label: 'Transferencia de Licencia',
      descripcion: 'Pasar la licencia a un tercero con contrato de transferencia',
    },
    {
      value: 'licencia_anuncio',
      label: 'Licencia + Anuncio Publicitario',
      descripcion: 'Actividad comercial con autorización para publicidad exterior',
    },
    {
      value: 'mercados_galerias',
      label: 'Licencias Mercados/Galerías',
      descripcion: 'Licencia para locales ubicados en mercados, galerías o centros comerciales',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-semibold mb-4 block">
          ¿Qué tipo de licencia necesitas? *
        </Label>
        <div className="space-y-3">
          {modalidades.map((modalidad) => (
            <div key={modalidad.value} className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <input
                type="radio"
                id={`modalidad-${modalidad.value}`}
                name="tipoProcedimiento"
                value={modalidad.value}
                checked={data.tipoProcedimiento === modalidad.value}
                onChange={(e) => handleChange('tipoProcedimiento', e.target.value)}
                className="w-4 h-4 text-green-600 cursor-pointer mt-1 flex-shrink-0"
              />
              <label htmlFor={`modalidad-${modalidad.value}`} className="ml-3 cursor-pointer flex-1">
                <div className="font-medium text-gray-900">{modalidad.label}</div>
                <div className="text-sm text-gray-600 mt-1">{modalidad.descripcion}</div>
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-base font-semibold mb-3 block">¿Quién presenta la solicitud? *</Label>
        <div className="space-y-3">
          {[
            { value: 'titular', label: 'El Titular del Establecimiento', descripcion: 'El propietario o dueño del negocio' },
            { value: 'representante', label: 'Representante Legal', descripcion: 'Persona autorizada por poder notarial' },
            { value: 'apoderado', label: 'Apoderado', descripcion: 'Persona con poder específico otorgado' },
          ].map((opcion) => (
            <div key={opcion.value} className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <input
                type="radio"
                id={`presenta-${opcion.value}`}
                name="quienPresenta"
                value={opcion.value}
                checked={data.quienPresenta === opcion.value}
                onChange={(e) => handleChange('quienPresenta', e.target.value)}
                className="w-4 h-4 text-green-600 cursor-pointer mt-1 flex-shrink-0"
              />
              <label htmlFor={`presenta-${opcion.value}`} className="ml-3 cursor-pointer flex-1">
                <div className="font-medium text-gray-900">{opcion.label}</div>
                <div className="text-sm text-gray-600 mt-1">{opcion.descripcion}</div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {(data.quienPresenta === 'representante' || data.quienPresenta === 'apoderado') && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>ℹ Nota importante:</strong> Deberás proporcionar documentación de representación (Poder notarial, vigencia SUNARP o similar) en los siguientes pasos.
          </p>
        </div>
      )}

      {!data.tipoProcedimiento && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-900">
            <strong>⚠ Campos obligatorios:</strong> Debes seleccionar una modalidad de licencia y quién presenta la solicitud para continuar.
          </p>
        </div>
      )}
    </div>
  )
}
