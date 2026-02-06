'use client'

import React from "react"

import { useState } from 'react'
import { WizardFormData, RequisitosDinamicos, UploadedDocument } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { validarArchivo } from '@/lib/wizard-utils'
import { Upload, X, CheckCircle } from 'lucide-react'

interface Paso5Props {
  data: WizardFormData['paso5']
  onUpdate: (data: WizardFormData['paso5']) => void
  requisitos: RequisitosDinamicos
}

export default function Paso5({ data, onUpdate, requisitos }: Paso5Props) {
  const [uploadError, setUploadError] = useState<string>('')

  const handleToggleDeclaracion = () => {
    onUpdate({
      ...data,
      declaracionJuradaAceptada: !data.declaracionJuradaAceptada,
    })
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, tipoRequisito: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError('')

    const validation = validarArchivo(file)
    if (!validation.valido) {
      setUploadError(validation.error || 'Archivo no válido')
      return
    }

    const newDoc: UploadedDocument = {
      id: `${tipoRequisito}-${Date.now()}`,
      tipo: tipoRequisito,
      nombre: file.name,
      archivo: file,
      estado: 'adjuntado',
    }

    const docIndex = data.documentos.findIndex((d) => d.tipo === tipoRequisito)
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

  const allRequisitos = [...requisitos.generales, ...requisitos.especiales, ...requisitos.itse]

  return (
    <div className="space-y-8">
      {/* Checklist de Requisitos */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Documentos Requeridos</h3>
        <div className="space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
          {allRequisitos.map((req, idx) => {
            const doc = data.documentos.find((d) => d.tipo === req)
            const hasFile = !!doc?.archivo

            return (
              <div key={idx} className="flex items-start gap-4 p-3 bg-white rounded border border-gray-200">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {hasFile ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                    )}
                    <label className="text-sm font-medium text-gray-700">{req}</label>
                  </div>

                  {hasFile ? (
                    <div className="flex items-center justify-between ml-7">
                      <span className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded">
                        ✓ {doc.nombre}
                      </span>
                      <button
                        onClick={() => handleRemoveFile(doc.id)}
                        className="text-xs text-red-600 hover:text-red-700"
                      >
                        Cambiar archivo
                      </button>
                    </div>
                  ) : (
                    <div className="ml-7">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <Upload className="w-4 h-4 text-gray-500" />
                        <span className="text-xs text-gray-600 hover:text-gray-700">Subir archivo</span>
                        <input
                          type="file"
                          onChange={(e) => handleFileUpload(e, req)}
                          className="hidden"
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        />
                      </label>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {uploadError && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            {uploadError}
          </div>
        )}
      </div>

      {/* Declaración Jurada */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Declaración Jurada</h3>
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-700 mb-4">
            Declaro bajo protesta de decir verdad que la información proporcionada es completa, exacta y veraz. Entiendo que
            proporcionar información falsa podría resultar en sanciones de acuerdo a la ley.
          </p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.declaracionJuradaAceptada}
              onChange={handleToggleDeclaracion}
              className="w-4 h-4 text-green-600"
            />
            <span className="text-sm font-medium">
              Acepto la Declaración Jurada y confirmo la veracidad de los datos
            </span>
          </label>
        </div>
      </div>

      {/* Resumen Final */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Resumen de la Solicitud</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-blue-50 rounded border border-blue-200">
            <p className="text-gray-600">Total de Requisitos</p>
            <p className="text-2xl font-bold text-blue-700">{allRequisitos.length}</p>
          </div>
          <div className="p-3 bg-green-50 rounded border border-green-200">
            <p className="text-gray-600">Documentos Adjuntados</p>
            <p className="text-2xl font-bold text-green-700">{data.documentos.length}</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded border border-yellow-200">
            <p className="text-gray-600">Pendientes</p>
            <p className="text-2xl font-bold text-yellow-700">{allRequisitos.length - data.documentos.length}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded border border-purple-200">
            <p className="text-gray-600">Declaración Jurada</p>
            <p className="text-lg font-bold">
              {data.declaracionJuradaAceptada ? (
                <span className="text-green-700">✓ Aceptada</span>
              ) : (
                <span className="text-red-700">Pendiente</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Validación Final */}
      {data.documentos.length < allRequisitos.length && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-900">
            <strong>Atención:</strong> Faltan {allRequisitos.length - data.documentos.length} documentos por adjuntar.
            No podrás enviar la solicitud hasta completar todos los requisitos.
          </p>
        </div>
      )}

      {!data.declaracionJuradaAceptada && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-900">
            <strong>Requerido:</strong> Debes aceptar la Declaración Jurada para enviar la solicitud.
          </p>
        </div>
      )}
    </div>
  )
}
