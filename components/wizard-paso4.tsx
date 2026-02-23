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

  // Calcular nivel de riesgo automáticamente usando matriz de puntaje
  const riesgoCalculado = calcularNivelRiesgo(
    formData.paso3.area,
    formData.paso3.aforo,
    formData.paso3.noPisos,
    formData.paso3.utilizaGLP,
    formData.paso3.almacenaMateriales,
    formData.paso3.tieneSotano,
    formData.paso3.estaDentroGaleria,
    data.giroActividad // Categoría de actividad
  )

  // Validar integridad: puntaje total debe ser suma exacta del desglose
  const sumaParciales = 
    riesgoCalculado.desglose.giroPuntaje +
    riesgoCalculado.desglose.areaPuntaje +
    riesgoCalculado.desglose.aforoPuntaje +
    riesgoCalculado.desglose.pisosPuntaje +
    riesgoCalculado.desglose.sotanoPuntaje +
    riesgoCalculado.desglose.galeriaPuntaje +
    riesgoCalculado.desglose.inflamablesPuntaje +
    riesgoCalculado.desglose.glpPuntaje

  const puntajeCorrectoIntegridad = sumaParciales === riesgoCalculado.puntaje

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
            Evaluación Automática de Riesgo (Matriz de Puntaje)
          </h4>
          
          <div className="space-y-4">
            {/* Desglose de puntajes */}
            <div className="p-3 bg-white rounded border border-purple-200">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Desglose de Puntaje</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Giro/Actividad ({data.giroActividad || 'no seleccionado'})</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.giroPuntaje} pts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Área ({formData.paso3.area || 0} m²)</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.areaPuntaje} pts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Aforo ({formData.paso3.aforo || 0} personas)</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.aforoPuntaje} pts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Número de Pisos ({formData.paso3.noPisos || 1})</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.pisosPuntaje} pts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Sótano ({formData.paso3.tieneSotano ? 'Sí' : 'No'})</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.sotanoPuntaje} pts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Galería/Centro Comercial ({formData.paso3.estaDentroGaleria ? 'Sí' : 'No'})</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.galeriaPuntaje} pts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Materiales Inflamables ({formData.paso3.almacenaMateriales ? 'Sí' : 'No'})</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.inflamablesPuntaje} pts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">GLP/Balón de Gas ({formData.paso3.utilizaGLP ? 'Sí' : 'No'})</span>
                  <span className="font-semibold bg-purple-100 px-2 py-1 rounded">{riesgoCalculado.desglose.glpPuntaje} pts</span>
                </div>
                <div className="border-t border-purple-200 pt-2 flex justify-between items-center font-bold">
                  <span className="text-gray-900">PUNTAJE TOTAL</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg bg-purple-600 text-white px-3 py-1 rounded">{riesgoCalculado.puntaje} pts</span>
                    {puntajeCorrectoIntegridad ? (
                      <span className="text-xs text-green-600 font-semibold">✓ Íntegro</span>
                    ) : (
                      <span className="text-xs text-red-600 font-semibold">✗ Error</span>
                    )}
                  </div>
                </div>
                {!puntajeCorrectoIntegridad && (
                  <div className="text-xs text-red-600 mt-2 p-2 bg-red-50 rounded border border-red-200">
                    Suma de parciales: {sumaParciales} | Puntaje total: {riesgoCalculado.puntaje}
                  </div>
                )}
              </div>
            </div>

            {/* Nivel de Riesgo */}
            <div className="p-3 bg-white rounded border border-purple-200">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Rango de Riesgo</p>
              <div className="text-xs text-gray-600 space-y-1 mb-3">
                <p>0-6 puntos: BAJO | 7-10 puntos: MEDIO | 11-15 puntos: ALTO | 16+ puntos: MUY ALTO</p>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className={`px-4 py-2 rounded-full font-bold text-white text-sm ${
                  riesgoCalculado.nivelRiesgo === 'muy_alto' ? 'bg-red-600' :
                  riesgoCalculado.nivelRiesgo === 'alto' ? 'bg-orange-600' :
                  riesgoCalculado.nivelRiesgo === 'medio' ? 'bg-yellow-600' :
                  'bg-green-600'
                }`}>
                  {riesgoCalculado.nivelRiesgo === 'muy_alto' && '🔴 MUY ALTO (16+)'}
                  {riesgoCalculado.nivelRiesgo === 'alto' && '🟠 ALTO (11-15)'}
                  {riesgoCalculado.nivelRiesgo === 'medio' && '🟡 MEDIO (7-10)'}
                  {riesgoCalculado.nivelRiesgo === 'bajo' && '🟢 BAJO (0-6)'}
                </div>
              </div>
            </div>

            {/* Modalidad ITSE */}
            <div className="p-3 bg-white rounded border border-purple-200">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Modalidad ITSE Requerida</p>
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

            {/* Requisitos dinámicos según nivel */}
            <div className={`p-3 rounded border ${
              riesgoCalculado.requiereITSE ? 'bg-yellow-50 border-yellow-300' : 'bg-green-50 border-green-300'
            }`}>
              <p className={`text-sm font-semibold ${riesgoCalculado.requiereITSE ? 'text-yellow-900' : 'text-green-900'}`}>
                {riesgoCalculado.requiereITSE ? '⚠️ REQUIERE ITSE' : '✓ NO REQUIERE ITSE'}
              </p>
              
              {riesgoCalculado.requiereITSE ? (
                <div className="text-xs text-yellow-800 mt-2 space-y-1">
                  <p><strong>Requisitos automáticos para {riesgoCalculado.nivelRiesgo.toUpperCase()}:</strong></p>
                  <ul className="list-disc list-inside space-y-1 mt-2">
                    <li>Plan de seguridad</li>
                    <li>Plano de ubicación</li>
                    <li>Plano de distribución</li>
                    <li>Plano eléctrico</li>
                    <li>Plano de señalización</li>
                    <li>Certificados técnicos correspondientes</li>
                  </ul>
                </div>
              ) : (
                <div className="text-xs text-green-800 mt-2 space-y-1">
                  <p><strong>Requisitos automáticos para nivel BAJO/MEDIO:</strong></p>
                  <ul className="list-disc list-inside space-y-1 mt-2">
                    <li>Certificado sistema puesta a tierra</li>
                    <li>Certificado operatividad extintores</li>
                  </ul>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-purple-800 mt-3 italic">
            ✓ Esta evaluación se recalcula automáticamente en tiempo real conforme cambias cualquier valor de: Área, Aforo, Pisos, Sótano, Centro Comercial, Inflamables, o GLP
          </p>

          {/* Mensaje legal obligatorio */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zm-11-1a1 1 0 11-2 0 1 1 0 012 0zM8 7a1 1 0 000 2h6a1 1 0 000-2H8zm6 5a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-xs text-blue-900 leading-relaxed">
              <strong>Aviso Legal:</strong> La clasificación preliminar de riesgo que se muestra arriba es sujeta a validación posterior por parte de la autoridad municipal competente, conforme a evaluación técnica oficial. Esta determinación automática es una guía preliminar solamente y no constituye resolución administrativa definitiva.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
