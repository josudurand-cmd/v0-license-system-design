'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Clock, AlertCircle, Calendar, CheckCircle } from 'lucide-react'
import type { KPIDashboard } from '@/lib/types'
import { useRouter } from 'next/navigation'

interface DashboardKPICardsProps {
  kpi: KPIDashboard
  onKPIClick: (tipo: string) => void
}

export default function DashboardKPICards({ kpi, onKPIClick }: DashboardKPICardsProps) {
  const router = useRouter()

  const tarjetas = [
    {
      titulo: 'Expedientes Hoy',
      valor: kpi.expedientesHoy,
      icono: FileText,
      color: 'bg-blue-50',
      iconColor: 'text-blue-600',
      tipo: 'hoy',
      descripcion: 'Registrados en el día',
    },
    {
      titulo: 'Bandeja de Ingreso',
      valor: kpi.expedientesIngreso,
      icono: Clock,
      color: 'bg-green-50',
      iconColor: 'text-green-600',
      tipo: 'ingreso',
      descripcion: 'Pendientes de registrar',
    },
    {
      titulo: 'Observados',
      valor: kpi.expedientesObservados,
      icono: AlertCircle,
      color: 'bg-orange-50',
      iconColor: 'text-orange-600',
      tipo: 'observados',
      descripcion: 'En subsanación',
    },
    {
      titulo: 'Próximos a Vencer',
      valor: kpi.expedientesVencerSLA,
      icono: Calendar,
      color: 'bg-red-50',
      iconColor: 'text-red-600',
      tipo: 'vencimiento',
      descripcion: 'SLA próximo',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {tarjetas.map((tarjeta) => {
        const Icon = tarjeta.icono
        return (
          <Card
            key={tarjeta.tipo}
            className={`border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer ${tarjeta.color}`}
            onClick={() => onKPIClick(tarjeta.tipo)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-600 font-medium">{tarjeta.titulo}</p>
                  <p className="text-xs text-gray-500">{tarjeta.descripcion}</p>
                </div>
                <Icon className={`w-6 h-6 ${tarjeta.iconColor}`} />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{tarjeta.valor}</p>
              </div>
              <Button
                variant="ghost"
                className="w-full mt-4 text-xs h-8"
                onClick={(e) => {
                  e.stopPropagation()
                  onKPIClick(tarjeta.tipo)
                }}
              >
                Ver detalles →
              </Button>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
