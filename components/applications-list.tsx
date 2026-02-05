'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { CheckCircle2, Clock, AlertCircle, Eye, MessageSquare } from 'lucide-react'

interface Application {
  id: string
  referenceNumber: string
  businessName: string
  businessType: string
  status: 'draft' | 'submitted' | 'in_review' | 'approved' | 'rejected'
  riskLevel: string
  submittedAt?: string
  notes?: string
}

const MOCK_APPLICATIONS: Application[] = [
  {
    id: '1',
    referenceNumber: 'SOL-2025-001',
    businessName: 'Tienda Los Andes',
    businessType: 'Tienda de abarrotes',
    status: 'approved',
    riskLevel: 'bajo',
    submittedAt: '2025-02-01',
  },
  {
    id: '2',
    referenceNumber: 'SOL-2025-002',
    businessName: 'Restaurant Del Mar',
    businessType: 'Restaurante',
    status: 'in_review',
    riskLevel: 'alto',
    submittedAt: '2025-02-03',
  },
  {
    id: '3',
    referenceNumber: 'SOL-2025-003',
    businessName: 'Farmacia Central',
    businessType: 'Farmacia',
    status: 'submitted',
    riskLevel: 'medio',
    submittedAt: '2025-02-04',
  },
]

const STATUS_CONFIG = {
  draft: { label: 'Borrador', color: 'bg-gray-500', icon: '📝' },
  submitted: { label: 'Enviada', color: 'bg-blue-500', icon: '✉️' },
  in_review: { label: 'En Revisión', color: 'bg-yellow-500', icon: '🔍' },
  approved: { label: 'Aprobada', color: 'bg-green-600', icon: '✓' },
  rejected: { label: 'Rechazada', color: 'bg-red-600', icon: '✗' },
}

const RISK_LEVELS = {
  bajo: 'Bajo',
  medio: 'Medio',
  alto: 'Alto',
  muy_alto: 'Muy Alto',
}

interface ApplicationsListProps {
  userRole: 'citizen' | 'admin'
  filterStatus?: string
}

export default function ApplicationsList({ userRole, filterStatus }: ApplicationsListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)

  const filteredApplications = MOCK_APPLICATIONS.filter((app) => {
    const matchesSearch = 
      app.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.referenceNumber.includes(searchTerm)
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter
    const matchesFilter = !filterStatus || app.status === filterStatus

    return matchesSearch && matchesStatus && matchesFilter
  })

  return (
    <div className="space-y-6">
      <Card className="border-2 border-gray-200">
        <CardHeader className="bg-gray-50">
          <CardTitle>Filtros de Búsqueda</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <Input
              placeholder="Buscar por nombre o número de referencia..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="draft">Borrador</SelectItem>
                <SelectItem value="submitted">Enviada</SelectItem>
                <SelectItem value="in_review">En Revisión</SelectItem>
                <SelectItem value="approved">Aprobada</SelectItem>
                <SelectItem value="rejected">Rechazada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {filteredApplications.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="pt-12 text-center">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No hay solicitudes</h3>
              <p className="text-gray-500">
                {searchTerm || statusFilter !== 'all'
                  ? 'No se encontraron solicitudes con los filtros aplicados'
                  : 'Aún no tienes solicitudes registradas'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredApplications.map((app) => {
            const statusConfig = STATUS_CONFIG[app.status as keyof typeof STATUS_CONFIG]
            return (
              <Card key={app.id} className="border-l-4 border-l-green-600 hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">{app.businessName}</h3>
                        <Badge className={`${statusConfig.color} text-white`}>
                          {statusConfig.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        <span className="font-semibold">Referencia:</span> {app.referenceNumber}
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Tipo de Negocio</p>
                          <p className="font-semibold text-gray-800">{app.businessType}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Nivel de Riesgo</p>
                          <p className="font-semibold text-gray-800">
                            {RISK_LEVELS[app.riskLevel as keyof typeof RISK_LEVELS]}
                          </p>
                        </div>
                        {app.submittedAt && (
                          <div>
                            <p className="text-gray-500">Fecha de Envío</p>
                            <p className="font-semibold text-gray-800">{app.submittedAt}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedApp(app)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalles
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                          <DialogHeader>
                            <DialogTitle>{app.businessName}</DialogTitle>
                            <DialogDescription>
                              Número de referencia: {app.referenceNumber}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-gray-500">Estado</p>
                                <p className="font-semibold">{statusConfig.label}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">Nivel de Riesgo</p>
                                <p className="font-semibold">
                                  {RISK_LEVELS[app.riskLevel as keyof typeof RISK_LEVELS]}
                                </p>
                              </div>
                            </div>
                            {userRole === 'admin' && (
                              <div className="pt-4 border-t">
                                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                                  Tomar Acción
                                </Button>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button variant="outline" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Comentarios
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
