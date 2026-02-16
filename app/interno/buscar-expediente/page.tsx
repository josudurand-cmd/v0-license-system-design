'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import type { UsuarioInterno } from '@/lib/types'
import BuscadorExpedientes from '@/components/buscador-expedientes'

export default function BuscarExpedientePage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token_interno')
    if (!token) {
      router.push('/personal-municipal/login')
      return
    }

    const usuarioJson = localStorage.getItem('usuario_interno')
    if (usuarioJson) {
      setUsuario(JSON.parse(usuarioJson))
    }

    setCargando(false)
  }, [router])

  if (cargando) {
    return <div className="flex justify-center items-center min-h-screen">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Buscador de Expedientes</h1>
            <p className="text-gray-600 mt-2">
              Personal: {usuario?.nombres || 'Desconocido'} | Rol: {usuario?.rol}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Atrás
          </Button>
        </div>

        {/* Info Card */}
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-900">
              <strong>Funcionalidad INDICACIÓN 4:</strong> Busca expedientes con filtros por estado, fecha, tipo, 
              visualiza datos completos, ve trazabilidad de cambios, y exporta a CSV. 
              La misma lógica del ciudadano para consultar expedientes.
            </p>
          </CardContent>
        </Card>

        {/* Buscador */}
        <BuscadorExpedientes />
      </div>
    </div>
  )
}
