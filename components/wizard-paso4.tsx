'use client'

import { WizardFormData } from '@/lib/types'
import { BUSINESS_TYPES } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { calcularRequisitos, calcularNivelRiesgo } from '@/lib/wizard-utils'
import { useState } from 'react'

interface Paso4Props {
  data: WizardFormData['paso4']
  onUpdate: (data: WizardFormData['paso4']) => void
  formData: WizardFormData
}

// MAPEO DE GIRO A FUNCIÓN (Anexo 1) Y CIIU
const GIRO_A_FUNCION: Record<string, { funcion: string; ciiu: string; codigoFuncion: number }> = {
  'Farmacia': { funcion: 'Salud', ciiu: '4773', codigoFuncion: 3 },
  'Comercio General': { funcion: 'Comercio', ciiu: '4711', codigoFuncion: 1 },
  'Restaurante/Cafetería': { funcion: 'Comercio/Restaurante', ciiu: '5610', codigoFuncion: 2 },
  'Salón de Belleza': { funcion: 'Servicios', ciiu: '9602', codigoFuncion: 4 },
  'Taller Mecánico': { funcion: 'Industrial', ciiu: '4520', codigoFuncion: 5 },
  'Clínica/Centro Médico': { funcion: 'Salud', ciiu: '8610', codigoFuncion: 3 },
  'Gimnasio': { funcion: 'Encuentro', ciiu: '9311', codigoFuncion: 6 },
  'Hotel/Hospedaje': { funcion: 'Hospedaje', ciiu: '5510', codigoFuncion: 7 },
}

// SECTORES DE AUTORIZACIÓN (Anexo 1 - Autorización Sectorial)
const ENTIDADES_AUTORIZACION = [
  { value: 'digesa', label: 'DIGESA (Dirección General de Salud Ambiental)' },
  { value: 'digemid', label: 'DIGEMID (Dirección General de Medicamentos)' },
  { value: 'mtc', label: 'MTC (Ministerio de Transportes y Comunicaciones)' },
  { value: 'produce', label: 'PRODUCE (Ministerio de Producción)' },
  { value: 'minae', label: 'MINAM/ANA (Ambiente y Agua)' },
  { value: 'minsa', label: 'MINSA (Ministerio de Salud)' },
  { value: 'otras', label: 'Otras Entidades' },
]

export default function Paso4({ data, onUpdate, formData }: Paso4Props) {
  const [errores, setErrores] = useState<Record<string, string>>({})

  const handleChange = (field: string, value: any) => {
    onUpdate({ ...data, [field]: value })
  }

  const handleToggleFlag = (key: string) => {
    onUpdate({
      ...data,
      otrosFlags: { ...data.otrosFlags, [key]: !data.otrosFlags[key] },
    })
  }

  // Auto-detectar información según giro seleccionado
  const giroSeleccionado = GIRO_A_FUNCION[data.giroActividad]
  
  // Calcular requisitos dinámicos para preview
  const tipoPersonaDinamico = formData.paso2.titular.tipoDoc === 'RUC' ? 'juridica' : formData.paso2.titular.tipoDoc ? 'natural' : ''
  const requisitos = calcularRequisitos(formData.paso3, data, tipoPersonaDinamico)

  // Calcular nivel de riesgo automáticamente usando matriz de puntaje (Anexo 2)
  const riesgoCalculado = calcularNivelRiesgo(
    formData.paso3.area,
    formData.paso3.aforo,
    formData.paso3.noPisos,
    formData.paso3.utilizaGLP,
    formData.paso3.almacenaMateriales,
    formData.paso3.tieneSotano,
    formData.paso3.estaDentroGaleria,
    data.giroActividad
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

  // Validación: Si selecciona autorización sectorial, validar campos
  const validarAutorizacionSectorial = () => {
    const nuevoError: Record<string, string> = {}
    
    if (data.requiereAutorizacionSectorial) {
      if (!data.otrosFlags['entidadAutorizadora']) {
        nuevoError.entidadAutorizadora = 'Debes especificar la entidad autorizadora'
      }
      if (!data.otrosFlags['numeroAutorizacion'] || (data.otrosFlags['numeroAutorizacion'] as string).length < 3) {
        nuevoError.numeroAutorizacion = 'Número de autorización requerido (mínimo 3 caracteres)'
      }
      if (!data.otrosFlags['fechaVigenciaAutorizacion']) {
        nuevoError.fechaVigenciaAutorizacion = 'Fecha de vigencia requerida'
      }
    }
    
    setErrores(nuevoError)
    return Object.keys(nuevoError).length === 0
  }

  return (
    <div className="space-y-8">
      {/* SECCIÓN 1: GIRO Y FUNCIÓN */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Actividad, Giro y Función del Establecimiento</h3>
        <p className="text-sm text-gray-600 mb-4">Selecciona la actividad principal (Anexo 1 - Sección V - Función)</p>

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
                {tipo.name} - {tipo.description}
              </option>
            ))}
            <option value="otra">Otra (especificar)</option>
          </select>
        </div>

        {/* Campo condicional: Si selecciona "Otra" */}
        {data.giroActividad === 'otra' && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <Label htmlFor="especifiqueRubro">Especifique su rubro/actividad *</Label>
            <Input
              id="especifiqueRubro"
              type="text"
              value={data.otrosFlags['especifiqueRubro'] ? (data as any).especifiqueRubroTexto : ''}
              onChange={(e) => {
                const texto = e.target.value.slice(0, 100)
                onUpdate({
                  ...data,
                  otrosFlags: { ...data.otrosFlags, especifiqueRubro: !!texto },
                })
                ;(data as any).especifiqueRubroTexto = texto
              }}
              placeholder="Ej.: Taller de motos, imprenta, cine, etc."
              minLength={3}
              maxLength={100}
              className="mt-2"
            />
            <p className="text-xs text-yellow-900 mt-1">Mínimo 3 caracteres, máximo 100</p>
          </div>
        )}

        {/* INFORMACIÓN AUTO-DETECTADA (Anexo 1) */}
        {giroSeleccionado && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
            <h4 className="font-semibold text-blue-900 mb-3">Información Auto-Detectada (Anexo 1)</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-blue-700 font-semibold">Función</p>
                <p className="text-blue-900 font-semibold">{giroSeleccionado.funcion}</p>
                <p className="text-xs text-gray-600 mt-1">(Código {giroSeleccionado.codigoFuncion})</p>
              </div>
              <div>
                <p className="text-xs text-blue-700 font-semibold">Código CIIU</p>
                <p className="text-blue-900 font-semibold">{giroSeleccionado.ciiu}</p>
                <p className="text-xs text-gray-600 mt-1">Clasificación Internacional</p>
              </div>
              <div>
                <p className="text-xs text-blue-700 font-semibold">Riesgo Preliminar</p>
                <p className={`font-semibold ${
                  riesgoCalculado.nivelRiesgo === 'muy_alto' ? 'text-red-600' :
                  riesgoCalculado.nivelRiesgo === 'alto' ? 'text-orange-600' :
                  riesgoCalculado.nivelRiesgo === 'medio' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {riesgoCalculado.nivelRiesgo.toUpperCase()}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN 2: ACTIVIDADES SECUNDARIAS */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Actividades Secundarias (Opcional)</h3>
        <p className="text-sm text-gray-600 mb-4">Selecciona otras actividades realizadas en el establecimiento</p>
        
        <div className="space-y-2">
          {BUSINESS_TYPES.filter(t => t.name !== data.giroActividad).map((tipo) => (
            <label key={tipo.id} className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer">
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

      {/* SECCIÓN 3: CONDICIONES ESPECIALES */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Condiciones Especiales y Autorizaciones</h3>
        <p className="text-sm text-gray-600 mb-4">Información adicional requerida según tipo de actividad</p>

        <div className="space-y-4">
          {/* RELACIONADO CON SALUD */}
          <div className="p-4 border border-gray-200 rounded-lg">
            <label className="flex items-center gap-3 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={data.relacionadoSalud}
                onChange={(e) => handleChange('relacionadoSalud', e.target.checked)}
                className="w-4 h-4 text-green-600"
              />
              <span className="text-base font-semibold">¿Está relacionado con Salud? (Anexo 1 - Función Salud)</span>
            </label>
            {data.relacionadoSalud && (
              <div className="ml-6 mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-sm text-blue-900 font-semibold mb-2">Se requiere:</p>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Título profesional vigente (médico, enfermero, etc.)</li>
                  <li>Colegiatura vigente si aplica</li>
                  <li>Autorización MINSA o DIGESA según corresponda</li>
                </ul>
              </div>
            )}
          </div>

          {/* AUTORIZACIÓN SECTORIAL */}
          <div className="p-4 border border-gray-200 rounded-lg">
            <label className="flex items-center gap-3 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={data.requiereAutorizacionSectorial}
                onChange={(e) => {
                  handleChange('requiereAutorizacionSectorial', e.target.checked)
                  if (!e.target.checked) {
                    // Limpiar campos de autorización si desactiva
                    onUpdate({
                      ...data,
                      requiereAutorizacionSectorial: false,
                      otrosFlags: {
                        ...data.otrosFlags,
                        entidadAutorizadora: '',
                        numeroAutorizacion: '',
                        fechaVigenciaAutorizacion: '',
                      }
                    })
                  }
                }}
                className="w-4 h-4 text-green-600"
              />
              <span className="text-base font-semibold">¿Requiere Autorización Sectorial? (Anexo 1 - Autorización)</span>
            </label>

            {data.requiereAutorizacionSectorial && (
              <div className="ml-6 mt-4 space-y-4 p-4 bg-orange-50 border border-orange-200 rounded">
                <div>
                  <Label htmlFor="entidadAutorizadora">Entidad Autorizadora *</Label>
                  <select
                    id="entidadAutorizadora"
                    value={data.otrosFlags['entidadAutorizadora'] || ''}
                    onChange={(e) => {
                      onUpdate({
                        ...data,
                        otrosFlags: { ...data.otrosFlags, entidadAutorizadora: e.target.value }
                      })
                      if (e.target.value) {
                        const { entidadAutorizadora, ...rest } = errores
                        setErrores(rest)
                      }
                    }}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Seleccionar...</option>
                    {ENTIDADES_AUTORIZACION.map((ent) => (
                      <option key={ent.value} value={ent.value}>{ent.label}</option>
                    ))}
                  </select>
                  {errores.entidadAutorizadora && <p className="text-xs text-red-600 mt-1">{errores.entidadAutorizadora}</p>}
                </div>

                <div>
                  <Label htmlFor="numeroAutorizacion">Número de Autorización *</Label>
                  <Input
                    id="numeroAutorizacion"
                    type="text"
                    value={data.otrosFlags['numeroAutorizacion'] || ''}
                    onChange={(e) => {
                      onUpdate({
                        ...data,
                        otrosFlags: { ...data.otrosFlags, numeroAutorizacion: e.target.value }
                      })
                      if (e.target.value.length >= 3) {
                        const { numeroAutorizacion, ...rest } = errores
                        setErrores(rest)
                      }
                    }}
                    placeholder="Ej.: RES-2024-123456"
                    maxLength={50}
                  />
                  {errores.numeroAutorizacion && <p className="text-xs text-red-600 mt-1">{errores.numeroAutorizacion}</p>}
                  <p className="text-xs text-gray-600 mt-1">{(data.otrosFlags['numeroAutorizacion'] as string || '').length}/50</p>
                </div>

                <div>
                  <Label htmlFor="fechaVigencia">Fecha de Vigencia de Autorización *</Label>
                  <Input
                    id="fechaVigencia"
                    type="date"
                    value={data.otrosFlags['fechaVigenciaAutorizacion'] || ''}
                    onChange={(e) => {
                      onUpdate({
                        ...data,
                        otrosFlags: { ...data.otrosFlags, fechaVigenciaAutorizacion: e.target.value }
                      })
                      if (e.target.value) {
                        const { fechaVigenciaAutorizacion, ...rest } = errores
                        setErrores(rest)
                      }
                    }}
                  />
                  {errores.fechaVigenciaAutorizacion && <p className="text-xs text-red-600 mt-1">{errores.fechaVigenciaAutorizacion}</p>}
                </div>

                <p className="text-xs text-orange-800 p-2 bg-orange-100 rounded">
                  <strong>ℹ Nota:</strong> Deberás adjuntar la autorización original o copia legalizada en el paso de documentos.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECCIÓN 4: PREVIEW DE REQUISITOS DINÁMICOS */}
      {data.giroActividad && data.giroActividad !== 'otra' && (
        <div className="border-t pt-6">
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
                  <p className="font-semibold text-green-900">Especiales según Actividad:</p>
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
                    ITSE (Nivel: <span className="uppercase font-bold">{requisitos.nivelRiesgoITSE}</span>) - Anexo 3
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
        </div>
      )}

      {data.giroActividad === 'otra' && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>ℹ Nota:</strong> Para actividades no listadas, completaremos la evaluación de requisitos dinámicos una vez recibida tu solicitud y validada en municipalidad.
          </p>
        </div>
      )}

      {/* SECCIÓN 5: EVALUACIÓN AUTOMÁTICA DE RIESGO (Anexo 2) */}
      {data.giroActividad && (
        <div className="border-t pt-6">
          <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg">
            <h4 className="font-bold text-purple-900 mb-3">Evaluación Automática de Riesgo (Anexo 2 - Matriz de Puntaje)</h4>
            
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
                    {riesgoCalculado.nivelRiesgo === 'muy_alto' && 'RIESGO MUY ALTO (16+)'}
                    {riesgoCalculado.nivelRiesgo === 'alto' && 'RIESGO ALTO (11-15)'}
                    {riesgoCalculado.nivelRiesgo === 'medio' && 'RIESGO MEDIO (7-10)'}
                    {riesgoCalculado.nivelRiesgo === 'bajo' && 'RIESGO BAJO (0-6)'}
                  </div>
                </div>
              </div>

              {/* Modalidad ITSE */}
              <div className="p-3 bg-white rounded border border-purple-200">
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Modalidad ITSE Requerida (Anexo 3)</p>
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
                  {riesgoCalculado.requiereITSE ? 'REQUIERE ITSE' : 'NO REQUIERE ITSE'}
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
              ✓ Esta evaluación se recalcula automáticamente en tiempo real. Todos los datos están enlazados con Pasos 2 y 3 (Anexo 2).
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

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
