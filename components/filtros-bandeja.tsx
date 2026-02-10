'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, X } from 'lucide-react'
import type { FiltrosBandeja } from '@/lib/types'

interface FiltrosBandejaProps {
  filtros: FiltrosBandeja
  onFiltrosChange: (filtros: FiltrosBandeja) => void
  onBuscar: () => void
}

export default function FiltrosBandejaComponent({
  filtros,
  onFiltrosChange,
  onBuscar,
}: FiltrosBandejaProps) {
  const [mostrarAvanzado, setMostrarAvanzado] = useState(false)

  const handleLimpiar = () => {
    onFiltrosChange({
      numeroExpediente: '',
      tipoTramite: undefined,
      canalIngreso: undefined,
      fechaDesde: '',
      fechaHasta: '',
      estado: 'INGRESADO',
    })
  }

  return (
    <Card className="border-0 shadow-md">
      <CardContent className="p-6">
        {/* Fila 1: Búsqueda principal */}
        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Número de expediente"
              value={filtros.numeroExpediente || ''}
              onChange={(e) =>
                onFiltrosChange({ ...filtros, numeroExpediente: e.target.value })
              }
              onKeyPress={(e) => e.key === 'Enter' && onBuscar()}
              className="bg-white border-gray-300"
            />
          </div>
          <Button
            onClick={onBuscar}
            className="bg-green-600 hover:bg-green-700 text-white px-6"
          >
            <Search className="w-4 h-4 mr-2" />
            Buscar
          </Button>
          <Button
            onClick={handleLimpiar}
            variant="outline"
            className="border-gray-300 bg-transparent"
          >
            <X className="w-4 h-4 mr-2" />
            Limpiar
          </Button>
        </div>

        {/* Fila 2: Filtros rápidos */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Tipo de Trámite
            </label>
            <select
              value={filtros.tipoTramite || ''}
              onChange={(e) =>
                onFiltrosChange({
                  ...filtros,
                  tipoTramite: (e.target.value as any) || undefined,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
            >
              <option value="">Todos</option>
              <option value="LICENCIA_FUNCIONAMIENTO">Licencia</option>
              <option value="ITSE">ITSE</option>
              <option value="LICENCIA_ITSE">Licencia + ITSE</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Canal de Ingreso
            </label>
            <select
              value={filtros.canalIngreso || ''}
              onChange={(e) =>
                onFiltrosChange({
                  ...filtros,
                  canalIngreso: (e.target.value as any) || undefined,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
            >
              <option value="">Todos</option>
              <option value="WEB">Web</option>
              <option value="VENTANILLA">Ventanilla</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Fecha Desde
            </label>
            <Input
              type="date"
              value={filtros.fechaDesde || ''}
              onChange={(e) =>
                onFiltrosChange({ ...filtros, fechaDesde: e.target.value })
              }
              className="bg-white border-gray-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Fecha Hasta
            </label>
            <Input
              type="date"
              value={filtros.fechaHasta || ''}
              onChange={(e) =>
                onFiltrosChange({ ...filtros, fechaHasta: e.target.value })
              }
              className="bg-white border-gray-300"
            />
          </div>
        </div>

        {/* Contador */}
        <div className="text-xs text-gray-600">
          Filtros aplicados:{' '}
          {Object.values(filtros).filter((v) => v && v !== 'INGRESADO').length}
        </div>
      </CardContent>
    </Card>
  )
}
