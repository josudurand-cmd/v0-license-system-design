'use client'

import React from "react"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { uploadDocument, getApplicationDocuments } from '@/lib/database'
import { Upload, FileCheck, AlertCircle, Trash2, Eye } from 'lucide-react'

const REQUIRED_DOCUMENTS = {
  bajo: [
    'Declaración Jurada',
    'RUC o DNI',
    'Comprobante de domicilio',
  ],
  medio: [
    'Declaración Jurada',
    'RUC o DNI',
    'Comprobante de domicilio',
    'Plano de ubicación',
    'Plano de distribución',
  ],
  alto: [
    'Declaración Jurada',
    'RUC o DNI',
    'Comprobante de domicilio',
    'Plano de ubicación',
    'Plano de distribución',
    'Plan de seguridad',
    'Certificado de puesta a tierra',
  ],
  muy_alto: [
    'Declaración Jurada',
    'RUC o DNI',
    'Comprobante de domicilio',
    'Plano de ubicación',
    'Plano de distribución',
    'Plan de seguridad',
    'Plano de instalaciones eléctricas',
    'Plano de señalización y evacuación',
    'Certificado de sistema de puesta a tierra',
    'Certificado de operatividad de extintores',
    'Autorización sectorial',
    'Certificado OSINERMING (si aplica)',
  ],
}

interface Document {
  id: string
  document_type: string
  file_name: string
  file_size: number
  status: 'pending' | 'verified' | 'rejected'
  notes?: string
  uploaded_at: string
  verified_at?: string
}

interface DocumentsManagerProps {
  applicationId: string
  riskLevel: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  canUpload?: boolean
}

export default function DocumentsManager({
  applicationId,
  riskLevel,
  canUpload = true,
}: DocumentsManagerProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [documentType, setDocumentType] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const requiredDocs = REQUIRED_DOCUMENTS[riskLevel] || []
  const uploadedDocTypes = documents.map(d => d.document_type)
  const missingDocs = requiredDocs.filter(doc => !uploadedDocTypes.includes(doc))

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError('El archivo no debe exceder 10MB')
        return
      }
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!allowedTypes.includes(file.type)) {
        setError('Solo se permiten archivos PDF, imágenes (JPG, PNG) y documentos Word')
        return
      }
      setSelectedFile(file)
      setError(null)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !documentType) {
      setError('Por favor selecciona un archivo y tipo de documento')
      return
    }

    setUploading(true)
    setError(null)

    try {
      // In a real app, upload to Vercel Blob
      // For now, simulate the upload
      const fileUrl = URL.createObjectURL(selectedFile)
      
      const newDoc: Document = {
        id: Math.random().toString(),
        document_type: documentType,
        file_name: selectedFile.name,
        file_size: selectedFile.size,
        status: 'pending',
        notes,
        uploaded_at: new Date().toISOString(),
      }

      setDocuments([...documents, newDoc])
      setSelectedFile(null)
      setDocumentType('')
      setNotes('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar el archivo')
    } finally {
      setUploading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500">Pendiente de revisión</Badge>
      case 'verified':
        return <Badge className="bg-green-600">Verificado</Badge>
      case 'rejected':
        return <Badge className="bg-red-600">Rechazado</Badge>
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Required Documents */}
      <Card className="border-2 border-blue-200">
        <CardHeader className="bg-blue-50">
          <CardTitle className="text-lg">Documentos Requeridos</CardTitle>
          <CardDescription>
            Nivel de riesgo: <span className="font-semibold uppercase">{riskLevel}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-2">
            {requiredDocs.map((doc, idx) => {
              const isUploaded = uploadedDocTypes.includes(doc)
              return (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="flex items-center gap-3">
                    {isUploaded ? (
                      <FileCheck className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-yellow-600" />
                    )}
                    <span className={isUploaded ? 'text-green-700 font-semibold' : 'text-gray-700'}>
                      {doc}
                    </span>
                  </div>
                  <Badge variant={isUploaded ? 'default' : 'outline'} className={isUploaded ? 'bg-green-600' : ''}>
                    {isUploaded ? '✓ Cargado' : 'Requerido'}
                  </Badge>
                </div>
              )
            })}
          </div>

          {missingDocs.length > 0 && (
            <Alert className="mt-4 bg-yellow-50 border-yellow-200">
              <AlertCircle className="h-4 w-4 text-yellow-700" />
              <AlertDescription className="text-yellow-800">
                Aún faltan {missingDocs.length} documento(s) por cargar
              </AlertDescription>
            </Alert>
          )}

          {missingDocs.length === 0 && requiredDocs.length > 0 && (
            <Alert className="mt-4 bg-green-50 border-green-200">
              <FileCheck className="h-4 w-4 text-green-700" />
              <AlertDescription className="text-green-800">
                ✓ Todos los documentos requeridos han sido cargados
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Upload Section */}
      {canUpload && (
        <Card className="border-2 border-green-200">
          <CardHeader className="bg-green-50">
            <CardTitle className="text-lg">Cargar Nuevo Documento</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {error && (
              <Alert className="mb-4 bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <div>
                <Label htmlFor="docType" className="text-gray-700 font-semibold">
                  Tipo de Documento
                </Label>
                <Select value={documentType} onValueChange={setDocumentType}>
                  <SelectTrigger id="docType">
                    <SelectValue placeholder="Selecciona un tipo de documento" />
                  </SelectTrigger>
                  <SelectContent>
                    {requiredDocs.map((doc) => (
                      <SelectItem key={doc} value={doc}>
                        {doc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="file" className="text-gray-700 font-semibold">
                  Selecciona Archivo
                </Label>
                <div className="mt-2 flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-green-300 rounded-lg cursor-pointer bg-green-50 hover:bg-green-100 transition">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="h-8 w-8 text-green-600 mb-2" />
                      <p className="text-sm text-gray-600">
                        {selectedFile ? selectedFile.name : 'Haz clic para seleccionar o arrastra un archivo'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG o Word (máx 10MB)</p>
                    </div>
                    <input
                      id="file"
                      type="file"
                      className="hidden"
                      onChange={handleFileSelect}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    />
                  </label>
                </div>
              </div>

              <div>
                <Label htmlFor="notes" className="text-gray-700 font-semibold">
                  Notas (Opcional)
                </Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Añade alguna nota sobre este documento..."
                  className="min-h-20"
                />
              </div>

              <Button
                onClick={handleUpload}
                disabled={!selectedFile || !documentType || uploading}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                {uploading ? 'Cargando...' : 'Cargar Documento'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Uploaded Documents */}
      <Card className="border-2 border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg">Documentos Cargados</CardTitle>
          <CardDescription>
            Total: {documents.length} documento(s)
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {documents.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No hay documentos cargados aún</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-gray-800">{doc.document_type}</h4>
                      {getStatusBadge(doc.status)}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{doc.file_name}</p>
                    <p className="text-xs text-gray-500">
                      Tamaño: {(doc.file_size / 1024).toFixed(2)} KB • Cargado: {new Date(doc.uploaded_at).toLocaleDateString()}
                    </p>
                    {doc.notes && (
                      <p className="text-sm text-gray-700 mt-2 p-2 bg-gray-100 rounded">
                        <span className="font-semibold">Nota:</span> {doc.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4" />
                    </Button>
                    {canUpload && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700 bg-transparent"
                        onClick={() => setDocuments(documents.filter(d => d.id !== doc.id))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
