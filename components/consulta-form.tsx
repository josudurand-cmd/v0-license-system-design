'use client'

import React from "react"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle, Search, RotateCcw } from 'lucide-react'

interface ConsultaFormProps {
  onBuscar: (tipoDoc: string, numeroDoc: string, numeroExpediente: string) => Promise<void>
  cargando: boolean
  error?: string
}

export default function ConsultaForm({ onBuscar, cargando, error }: ConsultaFormProps) {
  const [tipoDoc, setTipoDoc] = useState('DNI')
  const [numeroDoc, setNumeroDoc] = useState('')
  const [numeroExpediente, setNumeroExpediente] = useState('')
  const [erroresLocales, setErroresLocales] = useState<Record<string, string>>({})

  const validarCampos = (): boolean => {
    const errores: Record<string, string> = {}

    // Validar número de documento
    const soloNumeros = numeroDoc.replace(/\D/g, '')
    if (!soloNumeros) {
      errores.numeroDoc = 'Número de documento requerido'
    } else {
      if (tipoDoc === 'DNI' && soloNumeros.length !== 8) {
        errores.numeroDoc = 'DNI debe tener 8 dígitos'
      } else if (tipoDoc === 'RUC' && soloNumeros.length !== 11) {
        errores.numeroDoc = 'RUC debe tener 11 dígitos'
      } else if (tipoDoc === 'CE' && (soloNumeros.length < 9 || soloNumeros.length > 12)) {
        errores.numeroDoc = 'Carnet debe tener 9-12 caracteres'
      }
    }

    // Validar número de expediente
    const expedienteTrimmed = numeroExpediente.trim()
    if (!expedienteTrimmed) {
      errores.numeroExpediente = 'Número de expediente requerido'
    } else if (!/^[A-Z0-9\-]+$/.test(expedienteTrimmed)) {
      errores.numeroExpediente = 'Formato de expediente inválido'
    }

    setErroresLocales(errores)
    return Object.keys(errores).length === 0
  }

  const handleBuscar = async () => {
    if (!validarCampos()) return

    const soloNumeros = numeroDoc.replace(/\D/g, '')
    const expedienteTrimmed = numeroExpediente.trim().toUpperCase()

    await onBuscar(tipoDoc, soloNumeros, expedienteTrimmed)
  }

  const handleLimpiar = () => {
    setTipoDoc('DNI')
    setNumeroDoc('')
    setNumeroExpediente('')
    setErroresLocales({})
  }

  const handleNumeroDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value.replace(/\D/g, '')
    setNumeroDoc(valor)
    // Limpiar error al escribir
    if (erroresLocales.numeroDoc) {
      const { numeroDoc: _, ...rest } = erroresLocales
      setErroresLocales(rest)
    }
  }

  const handleExpedienteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value
    setNumeroExpediente(valor)
    // Limpiar error al escribir
    if (erroresLocales.numeroExpediente) {
      const { numeroExpediente: _, ...rest } = erroresLocales
      setErroresLocales(rest)
    }
  }

  const bottonBuscarDeshabilitado = !numeroDoc.trim() || !numeroExpediente.trim() || cargando

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Buscar tu Expediente</h2>

      <div className="space-y-4">
        {/* Tipo de Documento */}
        <div>
          <Label htmlFor="tipoDoc" className="text-sm font-semibold">
            Tipo de Documento
          </Label>
          <select
            id="tipoDoc"
            value={tipoDoc}
            onChange={(e) => setTipoDoc(e.target.value)}
            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="DNI">DNI (8 dígitos)</option>
            <option value="RUC">RUC (11 dígitos)</option>
            <option value="CE">Carnet de Extranjería</option>
          </select>
        </div>

        {/* Número de Documento */}
        <div>
          <Label htmlFor="numeroDoc" className="text-sm font-semibold">
            Número de Documento *
          </Label>
          <Input
            id="numeroDoc"
            type="text"
            inputMode="numeric"
            value={numeroDoc}
            onChange={handleNumeroDocChange}
            placeholder="Solo números"
            maxLength={tipoDoc === 'DNI' ? 8 : tipoDoc === 'RUC' ? 11 : 12}
            className={`mt-2 ${erroresLocales.numeroDoc ? 'border-red-500 focus:ring-red-500' : ''}`}
          />
          {erroresLocales.numeroDoc && (
            <p className="text-xs text-red-600 mt-1">{erroresLocales.numeroDoc}</p>
          )}
        </div>

        {/* Número de Expediente */}
        <div>
          <Label htmlFor="numeroExpediente" className="text-sm font-semibold">
            Número de Expediente *
          </Label>
          <Input
            id="numeroExpediente"
            type="text"
            value={numeroExpediente}
            onChange={handleExpedienteChange}
            placeholder="Ej.: EXP-2024-001234"
            className={`mt-2 ${erroresLocales.numeroExpediente ? 'border-red-500 focus:ring-red-500' : ''}`}
          />
          {erroresLocales.numeroExpediente && (
            <p className="text-xs text-red-600 mt-1">{erroresLocales.numeroExpediente}</p>
          )}
        </div>

        {/* Error backend */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md flex gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Ayuda */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-xs text-blue-700">
            <strong>Tip:</strong> Verifica que el número de expediente sea correcto. Si no encuentras tu expediente, revisa el correo/celular usado al registrar.
          </p>
        </div>

        {/* Botones */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={handleBuscar}
            disabled={bottonBuscarDeshabilitado}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            {cargando ? 'Buscando...' : 'Buscar'}
          </Button>

          <Button
            onClick={handleLimpiar}
            variant="outline"
            disabled={cargando}
            className="flex items-center justify-center gap-2 border-gray-300 bg-transparent"
          >
            <RotateCcw className="w-4 h-4" />
            Limpiar
          </Button>
        </div>
      </div>
    </div>
  )
}
