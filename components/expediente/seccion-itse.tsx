'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { CheckCircle2, AlertTriangle, Clock, Lock, RefreshCw } from 'lucide-react'

interface SeccionITSEProps {
  expedienteId: string
  requiereItsePrevia: boolean
  nivelRiesgo: string
  resultadoActual: null | 'conforme' | 'no_conforme'
  observacionesITSE?: string
  estadoExpediente?: string
  onResultadoRegistrado: (resultado: 'conforme' | 'no_conforme') => void
}

export function SeccionITSE({
  expedienteId,
  requiereItsePrevia,
  nivelRiesgo,
  resultadoActual,
  observacionesITSE,
  estadoExpediente,
  onResultadoRegistrado,
}: SeccionITSEProps) {
  const [registrando, setRegistrando] = useState(false)
  const [expandido, setExpandido] = useState(false)
  const [modoNuevaInspeccion, setModoNuevaInspeccion] = useState(false)
  const [formData, setFormData] = useState({
    resultado: resultadoActual || 'conforme',
    fechaInspeccion: '',
    observacionesITSE: observacionesITSE || '',
    numeroActa: '',
  })

  // RB-ITSE-401: Si ya está registrado, mostrar como inmutable
  const esInmutable = resultadoActual !== null && !modoNuevaInspeccion
  
  // ARQ-006: Permitir nueva inspección solo si OBSERVADO y resultado NO CONFORME
  const puedeRegistrarNuevaInspeccion = estadoExpediente === 'OBSERVADO' && resultadoActual === 'no_conforme'

  const handleRegistrarResultado = async () => {
    if (!formData.resultado || !formData.fechaInspeccion) {
      alert('Completa los campos obligatorios')
      return
    }

    setRegistrando(true)

    try {
      const response = await fetch('/api/expediente/registrar-itse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId,
          resultado: formData.resultado,
          fechaInspeccion: formData.fechaInspeccion,
          observacionesITSE: formData.observacionesITSE,
          numeroActa: formData.numeroActa,
          usuarioId: 'usuario-mock',
        }),
      })

      const data = await response.json()

      if (response.ok) {
        console.log('[v0] Resultado ITSE registrado:', data)
        onResultadoRegistrado(formData.resultado as 'conforme' | 'no_conforme')
        
        // Si es nueva inspección, mostrar mensaje de subsanación registrada
        if (modoNuevaInspeccion && formData.resultado === 'conforme') {
          alert('Nueva inspección registrada como conforme. Expediente pasa a EN_EVALUACIÓN para aprobación.')
          setModoNuevaInspeccion(false)
        }
        
        alert('Resultado ITSE registrado correctamente')
        setExpandido(false)
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error al registrar resultado ITSE:', error)
      alert('Error al registrar resultado ITSE')
    } finally {
      setRegistrando(false)
    }
  }

  // Si no requiere ITSE previa, no mostrar sección (RB-ITSE-402)
  if (!requiereItsePrevia) {
    return null
  }

  return (
    <Card className={`border-0 shadow-md border-l-4 mb-6 ${
      resultadoActual === 'conforme'
        ? 'border-green-600 bg-green-50'
        : resultadoActual === 'no_conforme'
          ? 'border-red-600 bg-red-50'
          : 'border-yellow-600 bg-yellow-50'
    }`}>
      <CardHeader className="pb-3 border-b cursor-pointer" onClick={() => setExpandido(!expandido)}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {resultadoActual === null ? (
              <Clock className="w-5 h-5 text-yellow-600" />
            ) : resultadoActual === 'conforme' ? (
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-600" />
            )}
            <CardTitle className={`text-lg ${
              resultadoActual === 'conforme'
                ? 'text-green-900'
                : resultadoActual === 'no_conforme'
                  ? 'text-red-900'
                  : 'text-yellow-900'
            }`}>
              Inspección Técnica de Seguridad (ITSE)
            </CardTitle>
          </div>
          {esInmutable && (
            <Lock className="w-4 h-4 text-gray-600" />
          )}
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-4">
        {/* Información Básica */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-white rounded border border-gray-200">
            <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Nivel de Riesgo</p>
            <p className="text-lg font-bold text-gray-900">{nivelRiesgo}</p>
          </div>
          <div className="p-3 bg-white rounded border border-gray-200">
            <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Tipo de ITSE</p>
            <p className="text-lg font-bold text-gray-900">Previa Obligatoria</p>
          </div>
          <div className={`p-3 rounded border ${
            resultadoActual === null
              ? 'bg-white border-gray-200'
              : resultadoActual === 'conforme'
                ? 'bg-white border-green-200'
                : 'bg-white border-red-200'
          }`}>
            <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Estado Actual</p>
            <p className={`text-lg font-bold ${
              resultadoActual === null
                ? 'text-yellow-700'
                : resultadoActual === 'conforme'
                  ? 'text-green-700'
                  : 'text-red-700'
            }`}>
              {resultadoActual === null ? 'Pendiente' : resultadoActual === 'conforme' ? 'Conforme' : 'No Conforme'}
            </p>
          </div>
        </div>

        {/* Observaciones actuales */}
        {observacionesITSE && (
          <div className="p-4 bg-white rounded border-l-4 border-blue-600 flex gap-3">
            <div>
              <p className="text-xs font-semibold text-blue-900 uppercase mb-1">Observaciones Técnicas</p>
              <p className="text-sm text-blue-900">{observacionesITSE}</p>
            </div>
          </div>
        )}

        {/* ARQ-006: Mensaje cuando ITSE NO CONFORME */}
        {resultadoActual === 'no_conforme' && (
          <div className="p-4 bg-white rounded border-l-4 border-red-600 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-900 mb-2">Inspección con resultado desfavorable</p>
              <p className="text-xs text-red-800 mb-3">
                Se ha generado automáticamente una observación técnica. El expediente está en espera de subsanación.
              </p>
              {puedeRegistrarNuevaInspeccion && !modoNuevaInspeccion && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setModoNuevaInspeccion(true)}
                  className="gap-2 text-red-700 border-red-300 hover:bg-red-50"
                >
                  <RefreshCw className="w-4 h-4" />
                  Registrar nueva inspección
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Formulario de Registro / Nueva Inspección */}
        {!esInmutable && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            {modoNuevaInspeccion && (
              <div className="p-3 bg-blue-50 rounded border border-blue-200 flex gap-2">
                <RefreshCw className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-900">Registrando nueva inspección tras subsanación</p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Resultado de Inspección *</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setFormData({ ...formData, resultado: 'conforme' })}
                  className={`p-3 rounded border-2 font-semibold transition ${
                    formData.resultado === 'conforme'
                      ? 'border-green-600 bg-green-50 text-green-900'
                      : 'border-gray-200 bg-white text-gray-900 hover:border-green-300'
                  }`}
                >
                  ✓ Conforme
                </button>
                <button
                  onClick={() => setFormData({ ...formData, resultado: 'no_conforme' })}
                  className={`p-3 rounded border-2 font-semibold transition ${
                    formData.resultado === 'no_conforme'
                      ? 'border-red-600 bg-red-50 text-red-900'
                      : 'border-gray-200 bg-white text-gray-900 hover:border-red-300'
                  }`}
                >
                  ✗ No Conforme
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha de Inspección *</label>
              <Input
                type="date"
                value={formData.fechaInspeccion}
                onChange={e => setFormData({ ...formData, fechaInspeccion: e.target.value })}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Número de Acta (Simulado)</label>
              <Input
                value={formData.numeroActa}
                onChange={e => setFormData({ ...formData, numeroActa: e.target.value })}
                placeholder="Ej: ITSE-2024-001234"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Observaciones Técnicas</label>
              <textarea
                value={formData.observacionesITSE}
                onChange={e => setFormData({ ...formData, observacionesITSE: e.target.value })}
                placeholder="Detalles del resultado de inspección..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleRegistrarResultado}
                disabled={registrando}
                className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
              >
                {registrando ? 'Registrando...' : '✔ Registrar Resultado'}
              </Button>
              {resultadoActual !== null && (
                <p className="text-xs text-gray-600 flex items-center">
                  <Lock className="w-4 h-4 mr-1" />
                  Resultado registrado. RB-ITSE-401: Inmutable.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Estado Inmutable */}
        {esInmutable && (
          <div className="p-4 bg-white rounded border-l-4 border-gray-400 flex gap-3">
            <Lock className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-700">
              <strong>RB-ITSE-401 - Inmutabilidad:</strong> El resultado ITSE ya está registrado y no puede modificarse. Para cambiar, se requeriría una nueva inspección.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
