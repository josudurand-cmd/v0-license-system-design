'use client'

import { WizardFormData } from '@/lib/types'
import { BUSINESS_TYPES } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { calcularRequisitos, calcularNivelRiesgo } from '@/lib/wizard-utils'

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
  const tipoPersonaDinamico = formData.paso2.titular.tipoDoc === 'RUC' ? 'juridica' : formData.paso2.titular.tipoDoc ? 'natural' : ''
  const requisitos = calcularRequisitos(formData.paso3, data, tipoPersonaDinamico)

  // Calcular nivel de riesgo automáticamente
  const riesgoCalculado = calcularNivelRiesgo(
    formData.paso3.areTotal,
    formData.paso3.aforo,
    formData.paso3.noPisos,
    data.giroActividad,
    formData.paso3.utilizaGLP,
    formData.paso3.almacenaMateriales,
    data.relacionadoSalud,
    formData.paso3.estaDentroGaleria
  )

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
          <option value="otra">Otra</option>
        </select>
      </div>

      {/* Campo condicional: Si selecciona "Otra" */}
      {data.giroActividad === 'otra' && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <Label htmlFor="especifiqueRubro">Especifique su rubro/actividad *</Label>
          <input
            id="especifiqueRubro"
            type="text"
            value={data.otrosFlags['especifiqueRubro'] ? (data as any).especifiqueRubroTexto : ''}
            onChange={(e) => {
              const texto = e.target.value.slice(0, 100)
              onUpdate({
                ...data,
                otrosFlags: { ...data.otrosFlags, especifiqueRubro: !!texto },
              })
              // En una app real, guardarías el texto en otro lugar
              ;(data as any).especifiqueRubroTexto = texto
            }}
            placeholder="Ej.: Taller de motos, imprenta, cine, etc."
            minLength={3}
            maxLength={100}
            className="mt-1 w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <p className="text-xs text-yellow-900 mt-1">Mínimo 3 caracteres, máximo 100</p>
        </div>
      )}

      <div>
        <Label className="text-base font-semibold mb-3 block">¿Cuenta con actividades secundarias?</Label>
        <p className="text-sm text-gray-600 mb-3">Selecciona todas las que apliquen (opcional)</p>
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
            <span className="text-sm">¿Relacionado con salud?</span>
          </label>
          {data.relacionadoSalud && (
            <p className="text-xs text-blue-600 ml-6">Se solicitará título profesional vigente</p>
          )}

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.requiereAutorizacionSectorial}
              onChange={(e) => handleChange('requiereAutorizacionSectorial', e.target.checked)}
              className="w-4 h-4 text-green-600"
            />
            <span className="text-sm">¿Requiere autorización sectorial?</span>
          </label>
          {data.requiereAutorizacionSectorial && (
            <p className="text-xs text-blue-600 ml-6">Se solicitará autorización del sector correspondiente</p>
          )}
        </div>
      </div>

      {/* Preview de requisitos dinámicos */}
      {data.giroActividad && data.giroActividad !== 'otra' && (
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
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                <p className="font-semibold text-yellow-900">
                  ITSE (Nivel: <span className="uppercase font-bold">{requisitos.nivelRiesgoITSE}</span>)
                </p>
                <p className="text-xs text-yellow-700 mt-1">Se requerirán inspecciones y documentos técnicos adicionales</p>
                <ul className="list-disc list-inside mt-2">
                  {requisitos.itse.map((req, idx) => (
                    <li key={idx} className="text-yellow-700 text-sm">
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {data.giroActividad === 'otra' && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>Nota:</strong> Para actividades no listadas, completaremos la evaluación de requisitos una vez recibida tu solicitud.
          </p>
        </div>
      )}

      {/* Mostrar nivel de riesgo calculado automáticamente */}
      {data.giroActividad && (
        <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg">
          <h4 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
            <span className="text-xl">⚙️</span>
            Evaluación Automática de Riesgo
          </h4>
          
          <div className="space-y-3">
            {/* Nivel de Riesgo */}
            <div className="p-3 bg-white rounded border border-purple-200">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Nivel de Riesgo</p>
              <div className="mt-2 flex items-center gap-3">
                <div className={`px-4 py-2 rounded-full font-bold text-white text-sm ${
                  riesgoCalculado.nivelRiesgo === 'muy_alto' ? 'bg-red-600' :
                  riesgoCalculado.nivelRiesgo === 'alto' ? 'bg-orange-600' :
                  riesgoCalculado.nivelRiesgo === 'medio' ? 'bg-yellow-600' :
                  'bg-green-600'
                }`}>
                  {riesgoCalculado.nivelRiesgo === 'muy_alto' && '🔴 MUY ALTO'}
                  {riesgoCalculado.nivelRiesgo === 'alto' && '🟠 ALTO'}
                  {riesgoCalculado.nivelRiesgo === 'medio' && '🟡 MEDIO'}
                  {riesgoCalculado.nivelRiesgo === 'bajo' && '🟢 BAJO'}
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                Calculado automáticamente basado en: área, aforo, pisos, actividad, GLP, inflamables, salud, ubicación
              </p>
            </div>

            {/* Modalidad ITSE */}
            <div className="p-3 bg-white rounded border border-purple-200">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Modalidad ITSE</p>
              <div className="mt-2">
                <span className={`px-3 py-1 rounded text-sm font-semibold ${
                  riesgoCalculado.itseModalidad === 'tipo_c' ? 'bg-red-100 text-red-800' :
                  riesgoCalculado.itseModalidad === 'tipo_b' ? 'bg-orange-100 text-orange-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  TIPO {riesgoCalculado.itseModalidad.toUpperCase().replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Requiere ITSE */}
            {riesgoCalculado.requiereITSE ? (
              <div className="p-3 bg-yellow-50 rounded border border-yellow-300">
                <p className="text-sm font-semibold text-yellow-900">
                  ⚠️ Se requiere INSPECCIÓN TÉCNICA DE SEGURIDAD (ITSE)
                </p>
                <p className="text-xs text-yellow-800 mt-1">
                  Deberás solicitarla ante la Municipalidad previo a obtener la Licencia de Funcionamiento
                </p>
              </div>
            ) : (
              <div className="p-3 bg-green-50 rounded border border-green-300">
                <p className="text-sm font-semibold text-green-900">
                  ✓ No requiere ITSE
                </p>
                <p className="text-xs text-green-800 mt-1">
                  Procede directo a Licencia de Funcionamiento
                </p>
              </div>
            )}
          </div>

          <p className="text-xs text-purple-800 mt-3 italic">
            Esta evaluación es automática y se recalcula en tiempo real conforme cambias los datos del establecimiento
          </p>
        </div>
      )}
    </div>
  )
}
