'use client'

import React, { useState } from 'react'
import { WizardFormData } from '@/lib/types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { validarDocumento, validarCelular, validarCorreo, determinaTipoPersona, validarRazonSocial, validarNombresCompletos, validarDomicilio, validarNumeroPartida, validarAsiento } from '@/lib/wizard-utils'

interface Paso2Props {
  data: WizardFormData['paso2']
  onUpdate: (data: WizardFormData['paso2']) => void
  quienPresenta?: string
}

export default function Paso2({ data, onUpdate, quienPresenta }: Paso2Props) {
  const [erroresTitular, setErroresTitular] = useState<Record<string, string>>({})
  const [erroresSolicitante, setErroresSolicitante] = useState<Record<string, string>>({})

  // Determinar tipo de persona automáticamente basado en tipo de documento del titular
  const tipoPersonaDinamico = determinaTipoPersona(data.titular.tipoDoc)

  // Determinar título dinámico del solicitante
  const getTituloDinamico = () => {
    if (quienPresenta === 'representante') return 'Datos del Representante Legal'
    if (quienPresenta === 'apoderado') return 'Datos del Apoderado'
    return 'Datos del Solicitante'
  }

  const handleTitularChange = (field: string, value: any) => {
    const nuevosDatos = { ...data.titular, [field]: value }
    onUpdate({ ...data, titular: nuevosDatos })

    // Validaciones
    if (field === 'tipoDoc' || field === 'numero') {
      const validacion = validarDocumento(nuevosDatos.tipoDoc, nuevosDatos.numero)
      if (!validacion.valido && validacion.error) {
        setErroresTitular({ ...erroresTitular, numero: validacion.error })
      } else {
        const { numero, ...rest } = erroresTitular
        setErroresTitular(rest)
      }
    }

    if (field === 'nombres') {
      // Validar según tipo de persona determinado por tipo de documento
      const tipoPersona = determinaTipoPersona(nuevosDatos.tipoDoc)
      let validacion
      
      if (tipoPersona === 'juridica') {
        validacion = validarRazonSocial(value)
      } else if (tipoPersona === 'natural') {
        validacion = validarNombresCompletos(value)
      } else {
        // Si no hay tipo de documento seleccionado, no validar aún
        validacion = { valido: true }
      }

      if (!validacion.valido && validacion.error) {
        setErroresTitular({ ...erroresTitular, nombres: validacion.error })
      } else {
        const { nombres, ...rest } = erroresTitular
        setErroresTitular(rest)
      }
    }

    if (field === 'domicilio') {
      const validacion = validarDomicilio(value)
      if (!validacion.valido && validacion.error) {
        setErroresTitular({ ...erroresTitular, domicilio: validacion.error })
      } else {
        const { domicilio, ...rest } = erroresTitular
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
    
    // Auto-llenar relación basada en quienPresenta (sin mostrar dropdown)
    if (quienPresenta === 'representante') {
      nuevosSolicitante.relacion = 'representante'
    } else if (quienPresenta === 'apoderado') {
      nuevosSolicitante.relacion = 'apoderado'
    }
    
    onUpdate({ ...data, solicitante: nuevosSolicitante })

    // Validaciones
    if (field === 'tipoDoc' || field === 'numero') {
      const validacion = validarDocumento(nuevosSolicitante.tipoDoc, nuevosSolicitante.numero)
      if (!validacion.valido && validacion.error) {
        setErroresSolicitante({ ...erroresSolicitante, numero: validacion.error })
      } else {
        const { numero, ...rest } = erroresSolicitante
        setErroresSolicitante(rest)
      }
    }

    if (field === 'celular') {
      const validacion = validarCelular(value, true) // obligatorio para solicitante
      if (!validacion.valido && validacion.error) {
        setErroresSolicitante({ ...erroresSolicitante, celular: validacion.error })
      } else {
        const { celular, ...rest } = erroresSolicitante
        setErroresSolicitante(rest)
      }
    }

    if (field === 'correo') {
      const validacion = validarCorreo(value, true) // obligatorio para solicitante
      if (!validacion.valido && validacion.error) {
        setErroresSolicitante({ ...erroresSolicitante, correo: validacion.error })
      } else {
        const { correo, ...rest } = erroresSolicitante
        setErroresSolicitante(rest)
      }
    }
  }

  const formatearCelular = (e: React.ChangeEvent<HTMLInputElement>, isSolicitante = false) => {
    const valor = e.target.value.replace(/\D/g, '').slice(0, 9)
    if (isSolicitante) {
      handleSolicitanteChange('celular', valor)
    } else {
      handleTitularChange('telefono', valor)
    }
  }

  const formatearNumeroDoc = (e: React.ChangeEvent<HTMLInputElement>, isSolicitante = false) => {
    const valor = e.target.value.replace(/\D/g, '')
    if (isSolicitante) {
      handleSolicitanteChange('numero', valor)
    } else {
      handleTitularChange('numero', valor)
    }
  }

  return (
    <div className="space-y-8">
      {/* SECCIÓN 1: Datos del Titular */}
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
              onChange={(e) => formatearNumeroDoc(e, false)}
              placeholder="Solo números"
              className={erroresTitular.numero ? 'border-red-500' : ''}
            />
            {erroresTitular.numero && <p className="text-xs text-red-600 mt-1">{erroresTitular.numero}</p>}
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="nombres">
            {tipoPersonaDinamico === 'juridica' ? 'Razón Social' : 'Nombres Completos'} *
          </Label>
          <Input
            id="nombres"
            type="text"
            value={data.titular.nombres}
            onChange={(e) => handleTitularChange('nombres', e.target.value)}
            placeholder={tipoPersonaDinamico === 'juridica' ? 'Ej.: Comercial XYZ S.A.C.' : 'Ej.: Juan Pérez García'}
            className={erroresTitular.nombres ? 'border-red-500' : ''}
          />
          {erroresTitular.nombres && <p className="text-xs text-red-600 mt-1">{erroresTitular.nombres}</p>}
        </div>

        <div className="mt-4">
          <Label htmlFor="domicilio">Domicilio del Titular *</Label>
          <Input
            id="domicilio"
            type="text"
            value={data.titular.domicilio}
            onChange={(e) => handleTitularChange('domicilio', e.target.value)}
            placeholder="Ej.: Av. Grau 123, Castilla"
            maxLength={150}
            className={erroresTitular.domicilio ? 'border-red-500' : ''}
          />
          {erroresTitular.domicilio && <p className="text-xs text-red-600 mt-1">{erroresTitular.domicilio}</p>}
          <p className="text-xs text-gray-500 mt-1">{data.titular.domicilio.length}/150 caracteres</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <Label htmlFor="telefono">Celular (9 dígitos) *</Label>
            <Input
              id="telefono"
              type="text"
              inputMode="numeric"
              value={data.titular.telefono}
              onChange={(e) => formatearCelular(e, false)}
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
      </div>

      {/* SECCIÓN 2: Datos del Representante/Apoderado - MOSTRADO AUTOMÁTICAMENTE */}
      {quienPresenta !== 'titular' && quienPresenta && (
        <div className="p-6 bg-blue-50 rounded-lg border-2 border-blue-200 space-y-4">
          <h3 className="text-lg font-semibold text-blue-900">{getTituloDinamico()}</h3>
          <p className="text-sm text-blue-800">
            Completa los datos de quien presenta la solicitud como {quienPresenta === 'representante' ? 'representante legal' : 'apoderado'}.
          </p>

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
                <option value="RUC">RUC (11 dígitos)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="numeroSol">Número de Documento *</Label>
              <Input
                id="numeroSol"
                type="text"
                inputMode="numeric"
                value={data.solicitante.numero}
                onChange={(e) => formatearNumeroDoc(e, true)}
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="celularSol">Celular (9 dígitos) *</Label>
              <Input
                id="celularSol"
                type="text"
                inputMode="numeric"
                value={data.solicitante.celular}
                onChange={(e) => formatearCelular(e, true)}
                placeholder="999999999"
                maxLength={9}
                className={erroresSolicitante.celular ? 'border-red-500' : ''}
              />
              {erroresSolicitante.celular && <p className="text-xs text-red-600 mt-1">{erroresSolicitante.celular}</p>}
            </div>
            <div>
              <Label htmlFor="correoSol">Correo Electrónico *</Label>
              <Input
                id="correoSol"
                type="email"
                value={data.solicitante.correo}
                onChange={(e) => handleSolicitanteChange('correo', e.target.value)}
                placeholder="usuario@ejemplo.com"
                className={erroresSolicitante.correo ? 'border-red-500' : ''}
              />
              {erroresSolicitante.correo && <p className="text-xs text-red-600 mt-1">{erroresSolicitante.correo}</p>}
            </div>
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
