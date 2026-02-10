'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, AlertCircle, Clock, Users } from 'lucide-react'
import type { AlertaOperativa } from '@/lib/types'

interface DashboardAlertasProps {
  alertas: AlertaOperativa[]
}

export default function DashboardAlertas({ alertas }: DashboardAlertasProps) {
  if (alertas.length === 0) {
    return null
  }

  const getIcon = (tipo: string) => {
    switch (tipo) {
      case 'VENCIMIENTO_SLA':
        return AlertTriangle
      case 'SIN_MOVIMIENTO':
        return Clock
      case 'SIN_ASIGNACION':
        return Users
      case 'OBSERVACION_PENDIENTE':
        return AlertCircle
      default:
        return AlertCircle
    }
  }

  const getColorClasses = (nivel: string) => {
    return nivel === 'critical'
      ? 'border-l-4 border-red-600 bg-red-50'
      : 'border-l-4 border-yellow-600 bg-yellow-50'
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas Operativas</h3>
      {alertas.map((alerta) => {
        const Icon = getIcon(alerta.tipo)
        const isoCrucial = alerta.nivel === 'critical'

        return (
          <Card
            key={alerta.id}
            className={`border-0 shadow-md ${getColorClasses(alerta.nivel)}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <Icon
                  className={`w-5 h-5 flex-shrink-0 mt-1 ${
                    isoCrucial ? 'text-red-600' : 'text-yellow-600'
                  }`}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{alerta.titulo}</h4>
                    <span
                      className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                        isoCrucial
                          ? 'bg-red-200 text-red-800'
                          : 'bg-yellow-200 text-yellow-800'
                      }`}
                    >
                      {alerta.cantidad}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mt-1">{alerta.descripcion}</p>
                </div>
                {alerta.accion && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-shrink-0 bg-transparent"
                    onClick={() => (window.location.href = alerta.accion!.href)}
                  >
                    {alerta.accion.label}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
