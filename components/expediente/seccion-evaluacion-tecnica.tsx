'use client';

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { validarTransicionAprobado } from '@/lib/utils'
import type { ExpedienteDetalle } from '@/lib/types'

interface SeccionEvaluacionTecnicaProps {
  expediente: ExpedienteDetalle
  onAprobadoExitoso?: () => void
}

export function SeccionEvaluacionTecnica({ expediente, onAprobadoExitoso }: SeccionEvaluacionTecnicaProps) {
  const [cambiandoEstado, setCambiandoEstado] = useState(false)

  // Validar si se puede cambiar a APROBADO (ARQ-005)
  const validacion = validarTransicionAprobado({
    estado: expediente.estado,
    evaluacionTecnica: expediente.evaluacionTecnica,
    requesitoITSE: expediente.requesitoITSE,
    inspectionTecnica: expediente.inspectionTecnica,
  })

  const handleAprobar = async () => {
    setCambiandoEstado(true)

    try {
      const response = await fetch('/api/expediente/cambiar-aprobado', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId: expediente.id,
          numeroExpediente: expediente.numeroExpediente,
          expediente,
          usuarioId: 'usuario-mock',
        }),
      })

      const data = await response.json()

      if (response.ok) {
        console.log('[v0] Expediente aprobado:', data)
        onAprobadoExitoso?.()
      } else {
        alert(`Error: ${data.razon || data.error}`)
      }
    } catch (error) {
      console.error('Error al aprobar:', error)
      alert('Error al cambiar estado')
    } finally {
      setCambiandoEstado(false)
    }
  }

  // Si estado no es EN_EVALUACIÓN, no mostrar
  if (expediente.estado !== 'EN_EVALUACIÓN') {
    return null
  }

  return (
    <Card className={`mb-6 border-0 shadow-md border-l-4 ${validacion.puedeAprobar ? 'border-green-600 bg-green-50' : 'border-yellow-600 bg-yellow-50'}`}>
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center gap-3">
          {validacion.puedeAprobar ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <Clock className="w-5 h-5 text-yellow-600" />
          )}
          <CardTitle className={validacion.puedeAprobar ? 'text-green-900' : 'text-yellow-900'}>
            Evaluación Técnica Municipal
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-4">
        {/* Estado de la evaluación */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-white rounded border border-gray-200">
            <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Estado Evaluación</p>
            <p className={`text-lg font-bold ${
              expediente.evaluacionTecnica?.estadoEvaluacion === 'CONFORME' ? 'text-green-700' :
              expediente.evaluacionTecnica?.estadoEvaluacion === 'NO_CONFORME' ? 'text-red-700' :
              'text-yellow-700'
            }`}>
              {expediente.evaluacionTecnica?.estadoEvaluacion === 'CONFORME' ? '✓ Conforme' :
               expediente.evaluacionTecnica?.estadoEvaluacion === 'NO_CONFORME' ? '✗ No Conforme' :
               'Pendiente'}
            </p>
          </div>

          <div className="p-4 bg-white rounded border border-gray-200">
            <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Fecha Evaluación</p>
            <p className="text-sm font-semibold">
              {expediente.evaluacionTecnica?.fechaEvaluacion || 'Sin evaluar aún'}
            </p>
          </div>
        </div>

        {/* Observaciones técnicas */}
        {expediente.evaluacionTecnica?.observacionesTecnicas && (
          <div className="p-4 bg-white rounded border-l-4 border-blue-600 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-900">{expediente.evaluacionTecnica.observacionesTecnicas}</p>
          </div>
        )}

        {/* Mensaje de estado */}
        {!validacion.puedeAprobar && validacion.razon && (
          <div className={`p-4 bg-white rounded border-l-4 flex gap-3 ${
            validacion.tipo === 'pendiente_itse' || validacion.tipo === 'pendiente_evaluacion' ? 'border-yellow-600' : 'border-red-600'
          }`}>
            {validacion.tipo === 'pendiente_itse' || validacion.tipo === 'pendiente_evaluacion' ? (
              <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <p className={`text-sm font-semibold ${
              validacion.tipo === 'pendiente_itse' || validacion.tipo === 'pendiente_evaluacion' ? 'text-yellow-900' : 'text-red-900'
            }`}>
              {validacion.razon}
            </p>
          </div>
        )}

        {/* Botón de aprobar - solo visible si cumple todas las condiciones */}
        {validacion.puedeAprobar && (
          <div className="p-4 bg-white rounded border border-green-200 flex items-center justify-between">
            <div>
              <p className="font-semibold text-green-900">Expediente listo para aprobar</p>
              <p className="text-sm text-green-700">Todas las validaciones técnicas son satisfactorias</p>
            </div>
            <Button
              onClick={handleAprobar}
              disabled={cambiandoEstado}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {cambiandoEstado ? 'Aprobando...' : 'Finalizar y Aprobar Expediente'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
