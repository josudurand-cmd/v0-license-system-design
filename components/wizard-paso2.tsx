'use client'

import { WizardFormData } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

interface Paso2Props {
  data: WizardFormData['paso2']
  onUpdate: (data: WizardFormData['paso2']) => void
}

export default function Paso2({ data, onUpdate }: Paso2Props) {
  const handleChange = (field: string, value: any) => {
    onUpdate({ ...data, [field]: value })
  }

  const handleTitularChange = (field: string, value: any) => {
    onUpdate({ ...data, titular: { ...data.titular, [field]: value } })
  }

  const handleSolicitanteChange = (field: string, value: any) => {
    onUpdate({ ...data, solicitante: { ...data.solicitante, [field]: value } })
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
              <option value="DNI">DNI</option>
              <option value="CE">Carnet de Extranjería</option>
              <option value="RUC">RUC</option>
            </select>
          </div>
          <div>
            <Label htmlFor="numero">Número de Documento *</Label>
            <Input
              id="numero"
              type="text"
              value={data.titular.numero}
              onChange={(e) => handleTitularChange('numero', e.target.value)}
              placeholder="Ingresa número"
            />
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="nombres">Nombres o Razón Social *</Label>
          <Input
            id="nombres"
            type="text"
            value={data.titular.nombres}
            onChange={(e) => handleTitularChange('nombres', e.target.value)}
            placeholder="Ingresa nombres completos"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <Label htmlFor="telefono">Teléfono</Label>
            <Input
              id="telefono"
              type="tel"
              value={data.titular.telefono}
              onChange={(e) => handleTitularChange('telefono', e.target.value)}
              placeholder="999999999"
            />
          </div>
          <div>
            <Label htmlFor="correo">Correo Electrónico</Label>
            <Input
              id="correo"
              type="email"
              value={data.titular.correo}
              onChange={(e) => handleTitularChange('correo', e.target.value)}
              placeholder="ejemplo@correo.com"
            />
          </div>
        </div>
      </div>

      {/* Checkbox: ¿Es distinto el solicitante? */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={data.solicitante.esDistinto}
            onChange={(e) => handleChange('solicitante', { ...data.solicitante, esDistinto: e.target.checked })}
            className="w-4 h-4 text-green-600"
          />
          <span className="font-semibold">El solicitante es distinto al titular</span>
        </label>
      </div>

      {/* Datos del Solicitante (si es distinto) */}
      {data.solicitante.esDistinto && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Datos del Solicitante</h3>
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
                <option value="DNI">DNI</option>
                <option value="CE">Carnet de Extranjería</option>
              </select>
            </div>
            <div>
              <Label htmlFor="numeroSol">Número de Documento *</Label>
              <Input
                id="numeroSol"
                type="text"
                value={data.solicitante.numero}
                onChange={(e) => handleSolicitanteChange('numero', e.target.value)}
                placeholder="Ingresa número"
              />
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="nombresSol">Nombres Completos *</Label>
            <Input
              id="nombresSol"
              type="text"
              value={data.solicitante.nombres}
              onChange={(e) => handleSolicitanteChange('nombres', e.target.value)}
              placeholder="Ingresa nombres"
            />
          </div>

          <div className="mt-4">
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
        </div>
      )}
    </div>
  )
}
