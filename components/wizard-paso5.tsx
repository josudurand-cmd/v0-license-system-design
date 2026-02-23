'use client'

import React from "react"
import { useState } from 'react'
import { WizardFormData, UploadedDocument } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { validarArchivo, calcularNivelRiesgo } from '@/lib/wizard-utils'
import { generarRequisitos, Requisito, ExpedienteInput } from '@/lib/services/requisitosEngine'
import { Upload, CheckCircle, AlertCircle, FileText } from 'lucide-react'

interface Paso5Props {
  data: WizardFormData['paso5']
  onUpdate: (data: WizardFormData['paso5']) => void
  formData?: WizardFormData
}

export default function Paso5({ 
  data, 
  onUpdate, 
  formData
}: Paso5Props) {
  const [uploadError, setUploadError] = useState<string>('')

  // ========== GENERAR REQUISITOS USANDO MOTOR CENTRALIZADO ==========
  let requisitosMotor: Requisito[] = []
  let riesgoCalculado: any = {}

  if (formData) {
    // Calcular nivel de riesgo
    riesgoCalculado = calcularNivelRiesgo(
      formData.paso3.area,
      formData.paso3.aforo,
      formData.paso3.noPisos,
      formData.paso3.utilizaGLP,
      formData.paso3.almacenaMateriales,
      formData.paso3.tieneSotano,
      formData.paso3.estaDentroGaleria,
      formData.paso4.giroActividad
    )

    // Construir input para el motor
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
        tieneSotano: formData.paso3.tieneSotano,
        tieneGaleria: formData.paso3.estaDentroGaleria,
      },
    }

    // Generar requisitos
    requisitosMotor = generarRequisitos(expedienteInput)
  }

  // Mapeo de modalidad a descripción legible
  const getModalidadDescripcion = (modalidad: string): string => {
    const map: Record<string, string> = {
      'licencia_nueva': 'Licencia Nueva',
      'cambio_denominacion': 'Cambio de Denominación',
      'cese_actividades': 'Cese de Actividades',
      'licencia_temporal': 'Licencia Temporal',
      'cesionario': 'Licencia para Cesionario',
      'transferencia': 'Transferencia de Licencia',
      'licencia_anuncio': 'Licencia + Anuncio Publicitario',
      'mercados_galerias': 'Licencias Mercados/Galerías',
    }
    return map[modalidad] || modalidad
  }

  // Determinar tipo de declaración según modalidad
  const esRenovacion = formData?.paso1.tipoProcedimiento === 'renovacion' || false
  const declaracionJuradaTexto = esRenovacion 
    ? 'Declaración Jurada - Renovación ITSE (Anexo 5)' 
    : 'Declaración Jurada - Cumplimiento de Requisitos (Anexo 4)'

  const handleToggleDeclaracion = () => {
    onUpdate({
      ...data,
      declaracionJuradaAceptada: !data.declaracionJuradaAceptada,
    })
  }

  const handleToggleSeguridadDeclaracion = () => {
    onUpdate({
      ...data,
      declaracionSeguridadAceptada: !data.declaracionSeguridadAceptada,
    })
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, requisitId: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError('')

    const validation = validarArchivo(file)
    if (!validation.valido) {
      setUploadError(validation.error || 'Archivo no válido')
      return
    }

    const newDoc: UploadedDocument = {
      id: `${requisitId}-${Date.now()}`,
      tipo: requisitId,
      nombre: file.name,
      archivo: file,
      estado: 'adjuntado',
    }

    const docIndex = data.documentos.findIndex((d) => d.tipo === requisitId)
    let updated: UploadedDocument[]
    if (docIndex >= 0) {
      updated = [...data.documentos]
      updated[docIndex] = newDoc
    } else {
      updated = [...data.documentos, newDoc]
    }

    onUpdate({ ...data, documentos: updated })
  }

  const handleRemoveFile = (docId: string) => {
    onUpdate({
      ...data,
      documentos: data.documentos.filter((d) => d.id !== docId),
    })
  }

  // Calcular estadísticas
  const requisitosObligatorios = requisitosMotor.filter((r) => r.obligatorio)
  const documentosAdjuntados = data.documentos.length
  const documentosPendientes = requisitosObligatorios.length - documentosAdjuntados
  const todosLosDocumentosCompletos = documentosPendientes === 0
  const declaracionJuradaCompleta = data.declaracionJuradaAceptada
  const requiereDeclaracionSeguridad = riesgoCalculado.requiereITSE && riesgoCalculado.nivelRiesgo !== 'bajo'
  const declaracionSeguridadCompleta = !requiereDeclaracionSeguridad || data.declaracionSeguridadAceptada

  // Porcentaje de progreso
  const porcentajeProgreso = requisitosObligatorios.length > 0 
    ? Math.round((documentosAdjuntados / requisitosObligatorios.length) * 100) 
    : 0

  return (
    <div className="space-y-8">
      {/* SECCIÓN 1: RESUMEN DEL EXPEDIENTE (Anexo 1 - Referencias) */}
      {formData && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Resumen del Expediente (Referencia: Anexo 1, Secciones I-V)</h3>
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 border border-gray-200 rounded-lg">
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Modalidad de Trámite (Paso 1)</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">{getModalidadDescripcion(formData.paso1.tipoProcedimiento)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Solicitante (Paso 1-2)</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {formData.paso1.quienPresenta === 'titular' && 'Titular'}
                {formData.paso1.quienPresenta === 'representante' && 'Representante Legal'}
                {formData.paso1.quienPresenta === 'apoderado' && 'Apoderado'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Tipo de Persona (Paso 2)</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {formData.paso2.titular.tipoDoc === 'RUC' ? 'Jurídica' : formData.paso2.titular.tipoDoc === 'DNI' ? 'Natural' : 'No especificado'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Establecimiento (Paso 3)</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">{formData.paso3.area || 0} m² | {formData.paso3.aforo || 0} personas</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Giro/Actividad (Paso 4)</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">{formData.paso4.giroActividad || 'No especificado'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-600 uppercase">Nivel de Riesgo (Paso 4 - Anexo 2)</p>
              <p className={`text-sm font-semibold mt-1 ${
                riesgoCalculado.nivelRiesgo === 'muy_alto' ? 'text-red-600' :
                riesgoCalculado.nivelRiesgo === 'alto' ? 'text-orange-600' :
                riesgoCalculado.nivelRiesgo === 'medio' ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {riesgoCalculado.nivelRiesgo?.toUpperCase() || 'No calculado'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN 2: DOCUMENTACIÓN REQUERIDA (Anexo 1 - Sección VI) */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Sección VI: Documentación Requerida (Anexo 1)</h3>
        <p className="text-sm text-gray-600 mb-4">Adjunta los documentos obligatorios que aparecen a continuación. Se generan automáticamente según modalidad, riesgo y actividad.</p>

        {/* Barra de progreso mejorada */}
        <div className="space-y-2 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-gray-700">Progreso de Documentos</span>
            <span className="text-sm font-bold text-gray-700">{documentosAdjuntados} de {requisitosObligatorios.length}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                porcentajeProgreso === 100 ? 'bg-green-600' :
                porcentajeProgreso >= 75 ? 'bg-yellow-500' :
                'bg-blue-500'
              }`}
              style={{ width: `${porcentajeProgreso}%` }}
            />
          </div>
          <p className="text-xs text-gray-600">{porcentajeProgreso}% completado</p>
        </div>

        {/* Lista de requisitos organizados por origen */}
        <div className="space-y-4">
          {/* Agrupar por origen */}
          {['general', 'riesgo', 'representacion', 'actividad', 'salud', 'sectorial', 'itse'].map((origen) => {
            const reqsPorOrigen = requisitosMotor.filter((r) => r.origen === origen)
            if (reqsPorOrigen.length === 0) return null

            const origenLabel: Record<string, string> = {
              'general': 'Documentos Generales (Todos los trámites)',
              'riesgo': `Documentos por Nivel de Riesgo (${riesgoCalculado.nivelRiesgo?.toUpperCase()})`,
              'representacion': 'Documentos de Representación/Apoderación',
              'actividad': 'Documentos por Tipo de Actividad',
              'salud': 'Documentos por Actividad de Salud',
              'sectorial': 'Documentos por Autorización Sectorial',
              'itse': `ITSE - ${riesgoCalculado.itseModalidad?.toUpperCase()} (Anexo 3)`,
            }

            return (
              <div key={origen} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-4 py-2">
                  <h4 className="text-sm font-semibold text-gray-900">{origenLabel[origen]}</h4>
                </div>
                <div className="space-y-0 bg-white">
                  {reqsPorOrigen.map((req) => {
                    const doc = data.documentos.find((d) => d.tipo === req.id)
                    const hasFile = !!doc?.archivo
                    const esObligatorio = req.obligatorio

                    return (
                      <div 
                        key={req.id} 
                        className={`flex items-center gap-3 p-3 border-b last:border-b-0 ${
                          hasFile 
                            ? 'bg-green-50 border-b-gray-100' 
                            : esObligatorio 
                            ? 'bg-red-50 border-b-gray-100' 
                            : 'bg-gray-50 border-b-gray-100'
                        }`}
                      >
                        {hasFile ? (
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                        ) : esObligatorio ? (
                          <div className="w-5 h-5 rounded-full border-2 border-red-400 flex-shrink-0" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                        )}
                        
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">
                            {req.nombre}
                            {esObligatorio && <span className="text-red-500 ml-1 font-bold">*</span>}
                          </p>
                          {req.descripcion && (
                            <p className="text-xs text-gray-600 mt-0.5">{req.descripcion}</p>
                          )}
                        </div>

                        {hasFile ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded truncate max-w-[200px]">
                              ✓ {doc.nombre}
                            </span>
                            <button
                              onClick={() => handleRemoveFile(doc.id)}
                              className="text-xs text-gray-500 hover:text-red-600 underline whitespace-nowrap"
                            >
                              cambiar
                            </button>
                          </div>
                        ) : (
                          <label className="inline-flex items-center gap-1 cursor-pointer whitespace-nowrap">
                            <Upload className="w-4 h-4 text-gray-400" />
                            <span className="text-xs text-gray-500 hover:text-gray-700 underline">subir</span>
                            <input
                              type="file"
                              onChange={(e) => handleFileUpload(e, req.id)}
                              className="hidden"
                              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            />
                          </label>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {uploadError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700 flex gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            {uploadError}
          </div>
        )}
      </div>

      {/* SECCIÓN 3: DECLARACIÓN JURADA (Anexo 4 ó 5 - Dinámico) */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">{declaracionJuradaTexto}</h3>
        
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-4">
          <div className="flex gap-3">
            <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-blue-900 leading-relaxed font-semibold mb-2">
                {esRenovacion 
                  ? 'Declaro que esta solicitud de renovación ITSE es veraz y que el establecimiento mantiene el cumplimiento de todos los requisitos de seguridad establecidos en la normativa vigente.'
                  : 'Declaro bajo protesta de decir verdad que la información proporcionada en esta solicitud es completa, exacta y veraz. Entiendo que cualquier información falsa podría resultar en sanciones conforme a ley.'}
              </p>
              <p className="text-xs text-blue-700 mt-2 italic">
                {esRenovacion ? 'Conforme a Anexo 5 - Declaración Renovación ITSE' : 'Conforme a Anexo 4 - Declaración Cumplimiento Requisitos'}
              </p>
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer p-3 bg-white rounded border border-blue-200">
            <input
              type="checkbox"
              checked={data.declaracionJuradaAceptada}
              onChange={handleToggleDeclaracion}
              className="w-4 h-4 text-green-600 rounded mt-1 flex-shrink-0"
            />
            <span className="text-sm font-medium text-gray-900">
              Acepto la Declaración Jurada {esRenovacion ? 'de Renovación' : 'de Cumplimiento'} bajo responsabilidad personal
            </span>
          </label>
        </div>
      </div>

      {/* SECCIÓN 4: DECLARACIÓN DE SEGURIDAD (Anexo 4 - Si aplica) */}
      {requiereDeclaracionSeguridad && (
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold mb-4">Declaración de Cumplimiento de Medidas de Seguridad (Anexo 4 - Adicional)</h3>
          
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200 space-y-4">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-orange-900 leading-relaxed font-semibold mb-2">
                  Por tratarse de un establecimiento con nivel de riesgo {riesgoCalculado.nivelRiesgo?.toUpperCase()}, debe certificar que cumple con todas las medidas de seguridad establecidas en la normativa ITSE correspondiente (Anexo 3 - Tipo {riesgoCalculado.itseModalidad?.toUpperCase()}).
                </p>
                <p className="text-xs text-orange-700 mt-2">
                  Incluye: Sistemas de evacuación, extintores operativos, puesta a tierra, iluminación de emergencia, señalización de seguridad, entre otros.
                </p>
              </div>
            </div>

            <label className="flex items-start gap-3 cursor-pointer p-3 bg-white rounded border border-orange-200">
              <input
                type="checkbox"
                checked={data.declaracionSeguridadAceptada}
                onChange={handleToggleSeguridadDeclaracion}
                className="w-4 h-4 text-green-600 rounded mt-1 flex-shrink-0"
              />
              <span className="text-sm font-medium text-gray-900">
                Certifico que el establecimiento cumple con todas las medidas de seguridad ITSE requeridas
              </span>
            </label>
          </div>
        </div>
      )}

      {/* AVISO LEGAL */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-900 leading-relaxed">
          <strong>Aviso Importante:</strong> Los requisitos exigibles mostrados arriba se generan automáticamente conforme la normativa vigente y los datos ingresados en esta solicitud (Anexo 1, Secciones I-VI). Cualquier cambio en los datos del establecimiento regenerará automáticamente la lista de requisitos. No olvides que todas las declaraciones juradas deben ser suscritas bajo protesta de decir verdad, conforme a ley.
        </p>
      </div>

      {/* RESUMEN FINAL */}
      {todosLosDocumentosCompletos && declaracionJuradaCompleta && declaracionSeguridadCompleta && (
        <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg text-center">
          <p className="text-sm font-semibold text-green-900">
            ✓ Expediente completo y listo para enviar (Anexo 1 - Secciones I-VI completas)
          </p>
          <p className="text-xs text-green-800 mt-2">
            {requisitosObligatorios.length} documento(s) obligatorio(s) adjuntado(s) + Declaraciones Juradas aceptadas
          </p>
        </div>
      )}

      {(!todosLosDocumentosCompletos || !declaracionJuradaCompleta || !declaracionSeguridadCompleta) && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm font-semibold text-yellow-900 mb-2">Pendientes para completar:</p>
          <ul className="text-xs text-yellow-800 space-y-1 ml-4">
            {documentosPendientes > 0 && (
              <li>• {documentosPendientes} documento(s) obligatorio(s) por adjuntar</li>
            )}
            {!declaracionJuradaCompleta && (
              <li>• Aceptar Declaración Jurada {esRenovacion ? 'de Renovación' : 'de Cumplimiento'}</li>
            )}
            {!declaracionSeguridadCompleta && (
              <li>• Aceptar Declaración de Cumplimiento de Medidas de Seguridad</li>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
