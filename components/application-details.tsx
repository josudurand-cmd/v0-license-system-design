'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Textarea } from '@/components/ui/textarea'
import DocumentsManager from './documents-manager'
import { MessageSquare, ArrowLeft, FileText, AlertCircle, CheckCircle2, Clock } from 'lucide-react'

interface ApplicationDetailsProps {
  applicationId: string
  businessName: string
  businessType: string
  riskLevel: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  status: 'draft' | 'submitted' | 'in_review' | 'approved' | 'rejected'
  businessAddress: string
  phone: string
  email: string
  submittedAt?: string
  notes?: string
  rejectionReason?: string
  userRole: 'citizen' | 'admin'
  onBack: () => void
}

const STATUS_CONFIG = {
  draft: { label: 'Borrador', color: 'bg-gray-500', icon: '📝', description: 'Solicitud en preparación' },
  submitted: { label: 'Enviada', color: 'bg-blue-500', icon: '✉️', description: 'Solicitud registrada' },
  in_review: { label: 'En Revisión', color: 'bg-yellow-500', icon: '🔍', description: 'Personal municipal revisando' },
  approved: { label: 'Aprobada', color: 'bg-green-600', icon: '✓', description: 'Licencia de funcionamiento otorgada' },
  rejected: { label: 'Rechazada', color: 'bg-red-600', icon: '✗', description: 'Solicitud no cumple requisitos' },
}

const RISK_LEVELS = {
  bajo: 'Bajo',
  medio: 'Medio',
  alto: 'Alto',
  muy_alto: 'Muy Alto',
}

export default function ApplicationDetails({
  applicationId,
  businessName,
  businessType,
  riskLevel,
  status,
  businessAddress,
  phone,
  email,
  submittedAt,
  notes,
  rejectionReason,
  userRole,
  onBack,
}: ApplicationDetailsProps) {
  const [comments, setComments] = useState<Array<{ author: string; text: string; date: string }>>([
    {
      author: 'Sistema',
      text: 'Solicitud creada exitosamente',
      date: new Date().toISOString(),
    },
  ])
  const [newComment, setNewComment] = useState('')
  const statusConfig = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]
  const canUploadDocs = status === 'draft' || (userRole === 'admin')

  const handleAddComment = () => {
    if (newComment.trim()) {
      setComments([
        ...comments,
        {
          author: userRole === 'admin' ? 'Personal Municipal' : 'Ciudadano',
          text: newComment,
          date: new Date().toISOString(),
        },
      ])
      setNewComment('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack} className="gap-2 bg-transparent">
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-800">{businessName}</h1>
          <p className="text-gray-600">ID de solicitud: {applicationId}</p>
        </div>
      </div>

      {/* Status Alert */}
      <Alert className={`${statusConfig.color} text-white border-0`}>
        <AlertDescription className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="text-2xl">{statusConfig.icon}</span>
            <span className="font-semibold">{statusConfig.description}</span>
          </span>
          <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Business Information */}
          <Card className="border-2 border-gray-200">
            <CardHeader>
              <CardTitle>Información del Negocio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Tipo de Negocio</p>
                  <p className="font-semibold text-gray-800">{businessType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Nivel de Riesgo</p>
                  <Badge className="bg-yellow-600 mt-1">
                    {RISK_LEVELS[riskLevel as keyof typeof RISK_LEVELS]}
                  </Badge>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Dirección</p>
                  <p className="font-semibold text-gray-800">{businessAddress}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Teléfono</p>
                  <p className="font-semibold text-gray-800">{phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Correo Electrónico</p>
                  <p className="font-semibold text-gray-800">{email}</p>
                </div>
              </div>

              {submittedAt && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500">Fecha de Envío</p>
                  <p className="font-semibold text-gray-800">
                    {new Date(submittedAt).toLocaleDateString()}
                  </p>
                </div>
              )}

              {notes && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500 mb-2">Notas del Solicitante</p>
                  <p className="text-gray-800 p-3 bg-gray-50 rounded">{notes}</p>
                </div>
              )}

              {rejectionReason && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    <span className="font-semibold">Razón del rechazo:</span> {rejectionReason}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="documents" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-100 border border-gray-300">
              <TabsTrigger value="documents" className="gap-2">
                <FileText className="h-4 w-4" />
                Documentos
              </TabsTrigger>
              <TabsTrigger value="comments" className="gap-2">
                <MessageSquare className="h-4 w-4" />
                Comentarios ({comments.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="documents" className="mt-6">
              <DocumentsManager
                applicationId={applicationId}
                riskLevel={riskLevel}
                canUpload={canUploadDocs}
              />
            </TabsContent>

            <TabsContent value="comments" className="mt-6">
              <Card className="border-2 border-gray-200">
                <CardHeader>
                  <CardTitle>Historial de Comentarios</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Comments List */}
                  <div className="space-y-4">
                    {comments.map((comment, idx) => (
                      <div key={idx} className="flex gap-4 pb-4 border-b last:border-b-0">
                        <div className="w-10 h-10 rounded-full bg-green-200 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold text-green-700">
                            {comment.author[0]}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold text-gray-800">{comment.author}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(comment.date).toLocaleDateString()}
                            </p>
                          </div>
                          <p className="text-gray-700">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Comment */}
                  <div className="pt-6 border-t">
                    <label className="text-sm font-semibold text-gray-700 block mb-2">
                      Añadir Comentario
                    </label>
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Escribe tu comentario aquí..."
                      className="min-h-20 mb-3"
                    />
                    <Button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Enviar Comentario
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status Timeline */}
          <Card className="border-2 border-gray-200">
            <CardHeader>
              <CardTitle className="text-base">Estado del Trámite</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['draft', 'submitted', 'in_review', 'approved'].map((s, idx) => {
                  const isCompleted = ['draft', 'submitted', 'in_review', 'approved'].indexOf(s) <= ['draft', 'submitted', 'in_review', 'approved'].indexOf(status)
                  const isCurrent = s === status
                  return (
                    <div key={s} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold ${
                        isCompleted ? 'bg-green-600' : 'bg-gray-300'
                      } ${isCurrent ? 'ring-2 ring-green-400' : ''}`}>
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      <span className={`text-sm ${isCompleted ? 'text-gray-800 font-semibold' : 'text-gray-500'}`}>
                        {STATUS_CONFIG[s as keyof typeof STATUS_CONFIG].label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          {userRole === 'admin' && status === 'submitted' && (
            <Card className="border-2 border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="text-base">Acciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full bg-yellow-600 hover:bg-yellow-700">
                  Enviar a Revisión
                </Button>
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  Aprobar
                </Button>
                <Button className="w-full bg-red-600 hover:bg-red-700" variant="destructive">
                  Rechazar
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
