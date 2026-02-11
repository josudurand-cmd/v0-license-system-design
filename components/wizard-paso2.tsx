'use client'

import React from "react"

import { useState } from 'react'
import { WizardFormData } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { validarDocumento, validarCelular, validarCorreo, validarAlMenosUnContacto } from '@/lib/wizard-utils'

interface Paso2Props {
  data: WizardFormData['paso2']
  onUpdate: (data: WizardFormData['paso2']) => void
  tipoPersona?: string
  quienPresenta?: string // Nueva prop para determinar si mostrar checkbox
}

export default function Paso2({ data, onUpdate, tipoPersona, quienPresenta }: Paso2Props) {
  const [erroresTitular, setErroresTitular] = useState<Record<string, string>>({})
  const [erroresSolicitante, setErroresSolicitante] = useState<Record<string, string>>({})

  const handleTitularChange = (field: string, value: any) => {
    const nuevosDatos = { ...data.titular, [field]: value }
    onUpdate({ ...data, titular: nuevosDatos })

    // Validación inline
    if (field === 'tipoDoc' || field === 'numero') {
      const validacion = validarDocumento(nuevosDatos.tipoDoc, nuevosDatos.numero)
      if (!validacion.valido && validacion.error) {
        setErroresTitular({ ...erroresTitular, numero: validacion.error })
      } else {
        const { numero, ...rest } = erroresTitular
        setErroresTitular(rest)
      }
    }

    if (field === 'telefono') {
      const validacion = validarCelular(value)
      if (!validacion.valido && validacion.error) {
        setErroresTitular({ ...erroresTitular, telefono: validacion.error })
      } else {
        const { telefono, ...rest } = erroresTitular
        setErroresTitular(rest)
      }
    }

    if (field === 'correo') {
      const validacion = validarCorreo(value)
      if (!validacion.valido && validacion.error) {
        setErroresTitular({ ...erroresTitular, correo: validacion.error })
      } else {
        const { correo, ...rest } = erroresTitular
        setErroresTitular(rest)
      }
    }
  }

  const handleSolicitanteChange = (field: string, value: any) => {
    const nuevosSolicitante = { ...data.solicitante, [field]: value }
    onUpdate({ ...data, solicitante: nuevosSolicitante })

    if (field === 'tipoDoc' || field === 'numero') {
      const validacion = validarDocumento(nuevosSolicitante.tipoDoc, nuevosSolicitante.numero)
      if (!validacion.valido && validacion.error) {
        setErroresSolicitante({ ...erroresSolicitante, numero: validacion.error })
      } else {
        const { numero, ...rest } = erroresSolicitante
        setErroresSolicitante(rest)
      }
    }
  }

  const handleToggleSolicitanteDistinto = (esDistinto: boolean) => {
    onUpdate({ ...data, solicitante: { ...data.solicitante, esDistinto } })
  }

  const formatearCelular = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value.replace(/\D/g, '').slice(0, 9)
    handleTitularChange('telefono', valor)
  }

  const formatearNumeroDoc = (e: React.ChangeEvent<HTMLInputElement>, tipo: string) => {
    const valor = e.target.value.replace(/\D/g, '')
    handleTitularChange('numero', valor)
  }

  return (
    <div className="space-y-8">
      {/* Datos del Titular */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Datos del Titular</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="tipoDoc">Tipo de Documento *</Label>
            <select
              id="tipoDoc"
              value={data.titular.tipoDoc}
              onChange={(e) => handleTitularChange('tipoDoc', e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Seleccionar...</option>
              <option value="DNI">DNI (8 dígitos)</option>
              <option value="CE">Carnet de Extranjería</option>
              <option value="RUC">RUC (11 dígitos)</option>
            </select>
          </div>
          <div>
            <Label htmlFor="numero">Número de Documento *</Label>
            <Input
              id="numero"
              type="text"
              inputMode="numeric"
              value={data.titular.numero}
              onChange={formatearNumeroDoc}
              placeholder="Solo números"
              className={erroresTitular.numero ? 'border-red-500' : ''}
            />
            {erroresTitular.numero && <p className="text-xs text-red-600 mt-1">{erroresTitular.numero}</p>}
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="nombres">
            {tipoPersona === 'juridica' ? 'Razón Social' : 'Nombres Completos'} *
          </Label>
          <Input
            id="nombres"
            type="text"
            value={data.titular.nombres}
            onChange={(e) => handleTitularChange('nombres', e.target.value)}
            placeholder={tipoPersona === 'juridica' ? 'Ej.: COMERCIAL ABC S.A.C.' : 'Ej.: Juan Pérez García'}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <Label htmlFor="telefono">Celular (9 dígitos)</Label>
            <Input
              id="telefono"
              type="text"
              inputMode="numeric"
              value={data.titular.telefono}
              onChange={formatearCelular}
              placeholder="999999999"
              maxLength={9}
              className={erroresTitular.telefono ? 'border-red-500' : ''}
            />
            {erroresTitular.telefono && <p className="text-xs text-red-600 mt-1">{erroresTitular.telefono}</p>}
          </div>
          <div>
            <Label htmlFor="correo">Correo Electrónico *</Label>
            <Input
              id="correo"
              type="email"
              value={data.titular.correo}
              onChange={(e) => handleTitularChange('correo', e.target.value)}
              placeholder="usuario@ejemplo.com"
              className={erroresTitular.correo ? 'border-red-500' : ''}
            />
            {erroresTitular.correo && <p className="text-xs text-red-600 mt-1">{erroresTitular.correo}</p>}
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-2">
          Se requiere al menos correo o celular para notificaciones.
        </p>
      </div>

      {/* Checkbox: ¿Es distinto el solicitante? - SOLO si no es titular */}
      {quienPresenta !== 'titular' && (
        <div className="border-t pt-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.solicitante.esDistinto}
              onChange={(e) => handleToggleSolicitanteDistinto(e.target.checked)}
              className="w-4 h-4 text-green-600"
            />
            <span className="font-semibold">El solicitante es distinto al titular</span>
          </label>
          <p className="text-xs text-gray-600 mt-2 ml-6">
            Marca esto si la solicitud la presenta un representante legal o apoderado.
          </p>
        </div>
      )}

      {/* Datos del Solicitante (si es distinto) */}
      {data.solicitante.esDistinto && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-4">
          <h3 className="text-lg font-semibold">Datos del Solicitante</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tipoDocSol">Tipo de Documento *</Label>
              <select
                id="tipoDocSol"
                value={data.solicitante.tipoDoc}
                onChange={(e) => handleSolicitanteChange('tipoDoc', e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Seleccionar...</option>
                <option value="DNI">DNI (8 dígitos)</option>
                <option value="CE">Carnet de Extranjería</option>
              </select>
            </div>
            <div>
              <Label htmlFor="numeroSol">Número de Documento *</Label>
              <Input
                id="numeroSol"
                type="text"
                inputMode="numeric"
                value={data.solicitante.numero}
                onChange={(e) => handleSolicitanteChange('numero', e.target.value.replace(/\D/g, ''))}
                placeholder="Solo números"
                className={erroresSolicitante.numero ? 'border-red-500' : ''}
              />
              {erroresSolicitante.numero && <p className="text-xs text-red-600 mt-1">{erroresSolicitante.numero}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="nombresSol">Nombres Completos *</Label>
            <Input
              id="nombresSol"
              type="text"
              value={data.solicitante.nombres}
              onChange={(e) => handleSolicitanteChange('nombres', e.target.value)}
              placeholder="Ej.: María García López"
            />
          </div>

          <div>
            <Label htmlFor="relacion">Relación con el Titular *</Label>
            <select
              id="relacion"
              value={data.solicitante.relacion}
              onChange={(e) => handleSolicitanteChange('relacion', e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Seleccionar...</option>
              <option value="representante">Representante Legal</option>
              <option value="apoderado">Apoderado</option>
            </select>
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-xs text-yellow-900">
              <strong>Recuerda:</strong> Deberás adjuntar el documento de sustento (Poder notarial, vigencia de poder, etc.) en el paso de documentos.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
