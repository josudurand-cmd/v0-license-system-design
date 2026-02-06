'use client'

import React from "react"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, Loader2, Trash2 } from 'lucide-react'

interface DescargaFormProps {
  onBuscar: (tipoDoc: string, numeroDoc: string, numeroExpediente: string) => Promise<void>
  cargando: boolean
  error: string
}

export default function DescargaForm({ onBuscar, cargando, error }: DescargaFormProps) {
  const [tipoDoc, setTipoDoc] = useState('DNI')
  const [numeroDoc, setNumeroDoc] = useState('')
  const [numeroExpediente, setNumeroExpediente] = useState('')
  const [erroresValidacion, setErroresValidacion] = useState<Record<string, string>>({})

  const validarFormulario = (): boolean => {
    const errores: Record<string, string> = {}

    // Validar DNI/RUC/CE
    if (!numeroDoc) {
      errores.numeroDoc = 'Campo requerido'
    } else {
      const soloNumeros = /^\d+$/.test(numeroDoc)
      if (!soloNumeros) {
        errores.numeroDoc = 'Solo se permiten números'
      } else if (tipoDoc === 'DNI' && numeroDoc.length !== 8) {
        errores.numeroDoc = 'DNI debe tener 8 dígitos'
      } else if (tipoDoc === 'RUC' && numeroDoc.length !== 11) {
        errores.numeroDoc = 'RUC debe tener 11 dígitos'
      } else if (tipoDoc === 'CE' && (numeroDoc.length < 9 || numeroDoc.length > 12)) {
        errores.numeroDoc = 'CE debe tener entre 9 y 12 caracteres'
      }
    }

    // Validar expediente
    if (!numeroExpediente.trim()) {
      errores.numeroExpediente = 'Campo requerido'
    } else {
      const expedienteTrimmed = numeroExpediente.trim()
      // Patrón: EXP-2024-001 o similar (alfanumérico y guiones)
      const patronValido = /^[A-Z0-9\-]+$/i.test(expedienteTrimmed)
      if (!patronValido) {
        errores.numeroExpediente = 'Formato inválido (solo alfanuméricos y guiones)'
      }
    }

    setErroresValidacion(errores)
    return Object.keys(errores).length === 0
  }

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validarFormulario()) {
      return
    }

    try {
      await onBuscar(tipoDoc, numeroDoc, numeroExpediente.trim())
    } catch (err) {
      console.error('Error en búsqueda:', err)
    }
  }

  const handleLimpiar = () => {
    setNumeroDoc('')
    setNumeroExpediente('')
    setErroresValidacion({})
  }

  const esValido = numeroDoc && numeroExpediente && Object.keys(erroresValidacion).length === 0

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Descargar Documento</h2>
      <p className="text-sm text-gray-600 mb-6">
        Ingresa tus datos para verificar y descargar tu documento emitido
      </p>

      <form onSubmit={handleBuscar} className="space-y-4">
        {/* Tipo de Documento */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Documento *
          </label>
          <select
            value={tipoDoc}
            onChange={(e) => {
              setTipoDoc(e.target.value)
              setNumeroDoc('')
              setErroresValidacion({})
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 bg-white"
          >
            <option value="DNI">DNI (8 dígitos)</option>
            <option value="RUC">RUC (11 dígitos)</option>
            <option value="CE">Carnet de Extranjería (9-12 caracteres)</option>
          </select>
        </div>

        {/* Número de Documento */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Número de Documento *
          </label>
          <input
            type="text"
            value={numeroDoc}
            onChange={(e) => {
              // Bloquear letras en tiempo real
              const valor = e.target.value
              if (/^\d*$/.test(valor)) {
                setNumeroDoc(valor)
              }
              setErroresValidacion({})
            }}
            placeholder={
              tipoDoc === 'DNI'
                ? '12345678'
                : tipoDoc === 'RUC'
                  ? '20123456789'
                  : '123456789'
            }
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              erroresValidacion.numeroDoc
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
            }`}
          />
          {erroresValidacion.numeroDoc && (
            <p className="text-xs text-red-600 mt-1">{erroresValidacion.numeroDoc}</p>
          )}
        </div>

        {/* Número de Expediente */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Número de Expediente *
          </label>
          <input
            type="text"
            value={numeroExpediente}
            onChange={(e) => {
              setNumeroExpediente(e.target.value)
              setErroresValidacion({})
            }}
            placeholder="EXP-2024-001"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
              erroresValidacion.numeroExpediente
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
            }`}
          />
          {erroresValidacion.numeroExpediente && (
            <p className="text-xs text-red-600 mt-1">{erroresValidacion.numeroExpediente}</p>
          )}
        </div>

        {/* Error de búsqueda */}
        {error && (
          <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        {/* Botones */}
        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            disabled={!esValido || cargando}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {cargando ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Buscando…
              </>
            ) : (
              'Buscar Documento'
            )}
          </Button>

          <Button
            type="button"
            onClick={handleLimpiar}
            disabled={cargando}
            variant="outline"
            className="border-gray-300 text-gray-700 gap-2 disabled:opacity-50 bg-transparent"
          >
            <Trash2 className="w-4 h-4" />
            Limpiar
          </Button>
        </div>

        {/* Avisos informativos */}
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700 space-y-1">
          <p>
            💡 El documento incluye un <strong>QR para verificar autenticidad</strong>
          </p>
          <p>🔒 No compartas tu número de expediente con terceros</p>
        </div>
      </form>
    </div>
  )
}
