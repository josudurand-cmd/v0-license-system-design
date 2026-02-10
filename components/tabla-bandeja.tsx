'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ChevronRight, Eye, AlertCircle, Share2 } from 'lucide-react'
import type { ExpedienteBandeja } from '@/lib/types'

interface TablaBandejaProps {
  expedientes: ExpedienteBandeja[]
  onVerDetalle: (expediente: ExpedienteBandeja) => void
  onRevisar: (expediente: ExpedienteBandeja) => void
  onObservar: (expediente: ExpedienteBandeja) => void
  onDerivar: (expediente: ExpedienteBandeja) => void
}

const getEstadoBadge = (estado: string) => {
  const configs: Record<string, { className: string; label: string }> = {
    INGRESADO: { className: 'bg-blue-100 text-blue-800', label: 'Ingresado' },
    EN_REVISIÓN: { className: 'bg-yellow-100 text-yellow-800', label: 'En Revisión' },
    OBSERVADO: { className: 'bg-orange-100 text-orange-800', label: 'Observado' },
    DERIVADO: { className: 'bg-purple-100 text-purple-800', label: 'Derivado' },
    APROBADO: { className: 'bg-green-100 text-green-800', label: 'Aprobado' },
    ARCHIVADO: { className: 'bg-gray-100 text-gray-800', label: 'Archivado' },
  }
  const config = configs[estado] || configs.INGRESADO
  return <Badge className={config.className}>{config.label}</Badge>
}

const getCanalBadge = (canal: string) => {
  const configs: Record<string, string> = {
    WEB: 'bg-cyan-100 text-cyan-800',
    VENTANILLA: 'bg-green-100 text-green-800',
  }
  return (
    <Badge className={configs[canal] || 'bg-gray-100 text-gray-800'}>
      {canal === 'WEB' ? '🌐 Web' : '🪟 Ventanilla'}
    </Badge>
  )
}

export default function TablaBandejaComponent({
  expedientes,
  onVerDetalle,
  onRevisar,
  onObservar,
  onDerivar,
}: TablaBandejaProps) {
  if (expedientes.length === 0) {
    return (
      <Card className="border-0 shadow-md">
        <CardContent className="p-12 text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 font-semibold mb-2">
            No existen expedientes pendientes
          </p>
          <p className="text-sm text-gray-500">
            Se mostrarán aquí los expedientes en estado INGRESADO
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">
                N° Expediente
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">
                Fecha Ingreso
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">
                Titular / Razón Social
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">
                Actividad
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">
                Canal
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">
                Estado
              </th>
              <th className="px-4 py-3 text-center font-semibold text-gray-700">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {expedientes.map((exp, idx) => (
              <tr
                key={exp.id}
                className={`border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                }`}
              >
                <td
                  className="px-4 py-3 font-mono font-semibold text-blue-600"
                  onClick={() => onVerDetalle(exp)}
                >
                  {exp.numeroExpediente}
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {new Date(exp.fechaIngreso).toLocaleDateString('es-PE', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                <td className="px-4 py-3 text-gray-700 truncate">
                  {exp.titularRazonSocial || exp.tiularNombres || '-'}
                </td>
                <td className="px-4 py-3 text-gray-700 truncate">
                  {exp.giro === 'Otra'
                    ? `Otra - ${exp.giroOtroespecificacion}`
                    : exp.giro}
                </td>
                <td className="px-4 py-3">{getCanalBadge(exp.canalIngreso)}</td>
                <td className="px-4 py-3">{getEstadoBadge(exp.estado)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-center">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onVerDetalle(exp)}
                      className="h-8 w-8 p-0"
                      title="Ver detalle"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onRevisar(exp)}
                      className="h-8 w-8 p-0"
                      title="Revisar"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onObservar(exp)}
                      className="h-8 w-8 p-0 text-orange-600"
                      title="Observar"
                    >
                      <AlertCircle className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDerivar(exp)}
                      className="h-8 w-8 p-0 text-purple-600"
                      title="Derivar"
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-600">
        Total: {expedientes.length} expediente(s)
      </div>
    </Card>
  )
}
