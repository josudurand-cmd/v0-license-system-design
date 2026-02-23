'use client'

import React from "react"
import { useState } from 'react'
import { WizardFormData, UploadedDocument } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { validarArchivo, calcularNivelRiesgo } from '@/lib/wizard-utils'
import { generarRequisitos, Requisito, ExpedienteInput } from '@/lib/services/requisitosEngine'
import { Upload, CheckCircle, AlertCircle } from 'lucide-react'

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

  if (formData) {
    // Calcular nivel de riesgo
    const riesgoCalculado = calcularNivelRiesgo(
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

  const handleToggleDeclaracion = () => {
    onUpdate({
      ...data,
      declaracionJuradaAceptada: !data.declaracionJuradaAceptada,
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

  // Porcentaje de progreso
  const porcentajeProgreso = requisitosObligatorios.length > 0 
    ? Math.round((documentosAdjuntados / requisitosObligatorios.length) * 100) 
    : 0

  return (
    <div className="space-y-6">
      {/* Barra de progreso */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Documentos Requeridos (Generados Automáticamente)</h3>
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

      {/* Lista de requisitos del motor */}
      <div className="space-y-2 bg-gray-50 p-4 rounded-lg border border-gray-200">
        {requisitosMotor.map((req) => {
          const doc = data.documentos.find((d) => d.tipo === req.id)
          const hasFile = !!doc?.archivo
          const esObligatorio = req.obligatorio

          return (
            <div 
              key={req.id} 
              className={`flex items-center gap-3 p-2 rounded border ${
                hasFile 
                  ? 'bg-white border-green-200' 
                  : esObligatorio 
                  ? 'bg-white border-red-200' 
                  : 'bg-white border-gray-200'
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
                <p className="text-sm text-gray-700">
                  {req.nombre}
                  {esObligatorio && <span className="text-red-500 ml-1">*</span>}
                </p>
                <p className="text-xs text-gray-500">
                  {req.origen === 'general' && 'General'}
                  {req.origen === 'riesgo' && 'Por nivel de riesgo'}
                  {req.origen === 'representacion' && 'Por representación'}
                  {req.origen === 'actividad' && 'Por tipo de actividad'}
                  {req.origen === 'salud' && 'Por actividad de salud'}
                  {req.origen === 'sectorial' && 'Por autorización sectorial'}
                  {req.origen === 'itse' && 'Trámite ITSE'}
                </p>
              </div>

              {hasFile ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded truncate max-w-[150px]">
                    ✓ {doc.nombre}
                  </span>
                  <button
                    onClick={() => handleRemoveFile(doc.id)}
                    className="text-xs text-gray-500 hover:text-red-600 underline"
                  >
                    cambiar
                  </button>
                </div>
              ) : (
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-4 h-4 text-gray-400" />
                  <span className="text-xs text-gray-500 hover:text-gray-700">subir</span>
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

      {uploadError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700 flex gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          {uploadError}
        </div>
      )}

      {/* Declaración Jurada */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-3">Declaración Jurada (Obligatoria)</h3>
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-700 mb-3 leading-relaxed">
            Declaro bajo protesta de decir verdad que la información proporcionada en esta solicitud es completa, exacta y veraz. Entiendo que cualquier información falsa podría resultar en sanciones conforme a la ley.
          </p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.declaracionJuradaAceptada}
              onChange={handleToggleDeclaracion}
              className="w-4 h-4 text-green-600 rounded"
            />
            <span className="text-sm font-medium text-gray-900">
              Acepto la Declaración Jurada
            </span>
          </label>
        </div>
      </div>

      {/* Mensaje legal obligatorio */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-900 leading-relaxed">
          <strong>Aviso Importante:</strong> Los requisitos exigibles mostrados arriba se generan automáticamente conforme la normativa vigente y los datos ingresados en esta solicitud. Cualquier cambio en los datos del establecimiento generará una nueva lista de requisitos automáticamente.
        </p>
      </div>

      {/* Resumen final */}
      {todosLosDocumentosCompletos && declaracionJuradaCompleta && (
        <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg text-center">
          <p className="text-sm font-semibold text-green-900">
            ✓ Solicitud completa y lista para enviar
          </p>
          <p className="text-xs text-green-800 mt-1">
            Todos los {requisitosObligatorios.length} documentos obligatorios han sido adjuntados
          </p>
        </div>
      )}

      {(!todosLosDocumentosCompletos || !declaracionJuradaCompleta) && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm font-semibold text-yellow-900 mb-2">Pendientes para completar:</p>
          <ul className="text-xs text-yellow-800 space-y-1 ml-4">
            {documentosPendientes > 0 && (
              <li>• {documentosPendientes} documento(s) obligatorio(s) por adjuntar</li>
            )}
            {!declaracionJuradaCompleta && (
              <li>• Aceptar Declaración Jurada</li>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
