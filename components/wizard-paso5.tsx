'use client'

import React, { useState } from 'react'
import { WizardFormData, UploadedDocument } from '@/lib/types'
import { validarArchivo, calcularNivelRiesgo } from '@/lib/wizard-utils'
import { Upload, CheckCircle, AlertCircle, FileText } from 'lucide-react'

interface Paso5Props {
  data: WizardFormData['paso5']
  onUpdate: (data: WizardFormData['paso5']) => void
  formData?: WizardFormData
}

export default function Paso5({ data, onUpdate, formData }: Paso5Props) {
  const [uploadError, setUploadError] = useState<string>('')

  // Requisitos básicos SIMPLES - sin imports complejos
  const requisitos = [
    { id: 'solicitud', nombre: 'Solicitud con Declaración Jurada', obligatorio: true },
    { id: 'documento', nombre: 'Documento de Identidad', obligatorio: true },
    { id: 'recibo', nombre: 'Recibo de Pago', obligatorio: true },
  ]

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, reqId: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validation = validarArchivo(file)
    if (!validation.valido) {
      setUploadError(validation.error || 'Error')
      return
    }

    const newDoc: UploadedDocument = {
      id: `${reqId}-${Date.now()}`,
      tipo: reqId,
      nombre: file.name,
      archivo: file,
      estado: 'adjuntado',
    }

    const docs = [...data.documentos]
    const idx = docs.findIndex((d) => d.tipo === reqId)
    if (idx >= 0) {
      docs[idx] = newDoc
    } else {
      docs.push(newDoc)
    }

    onUpdate({ ...data, documentos: docs })
  }

  const handleRemoveFile = (docId: string) => {
    onUpdate({
      ...data,
      documentos: data.documentos.filter((d) => d.id !== docId),
    })
  }

  const docsAdjuntados = data.documentos.length
  const porcentaje = Math.round((docsAdjuntados / requisitos.length) * 100)

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Documentación Requerida</h3>
        <div className="mb-4">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-semibold">{docsAdjuntados} de {requisitos.length}</span>
          </div>
          <div className="w-full bg-gray-200 rounded h-2">
            <div
              className="bg-blue-500 h-2 rounded transition-all"
              style={{ width: `${porcentaje}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          {requisitos.map((req) => {
            const doc = data.documentos.find((d) => d.tipo === req.id)
            const hasFile = !!doc?.archivo

            return (
              <div key={req.id} className={`p-3 border rounded ${hasFile ? 'bg-green-50' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3">
                  {hasFile ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                  )}
                  <span className="text-sm">{req.nombre}</span>
                  {hasFile ? (
                    <div className="ml-auto flex gap-2">
                      <span className="text-xs bg-green-100 px-2 py-1 rounded">{doc.nombre}</span>
                      <button onClick={() => handleRemoveFile(doc.id)} className="text-xs text-red-600">cambiar</button>
                    </div>
                  ) : (
                    <label className="ml-auto cursor-pointer">
                      <Upload className="w-4 h-4 text-gray-400" />
                      <input type="file" onChange={(e) => handleFileUpload(e, req.id)} className="hidden" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
                    </label>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {uploadError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700 flex gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {uploadError}
          </div>
        )}
      </div>

      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold mb-3">Declaración Jurada</h3>
        <div className="p-4 bg-blue-50 rounded border border-blue-200 space-y-3">
          <p className="text-sm text-blue-900">Declaro bajo protesta de decir verdad que la información es completa, exacta y veraz.</p>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.declaracionJuradaAceptada}
              onChange={() => onUpdate({ ...data, declaracionJuradaAceptada: !data.declaracionJuradaAceptada })}
              className="w-4 h-4"
            />
            <span className="text-sm">Acepto la Declaración Jurada</span>
          </label>
        </div>
      </div>

      {docsAdjuntados === requisitos.length && data.declaracionJuradaAceptada && (
        <div className="p-4 bg-green-50 border-2 border-green-300 rounded text-center">
          <p className="text-sm font-semibold text-green-900">✓ Expediente completo y listo</p>
        </div>
      )}
    </div>
  )
}
