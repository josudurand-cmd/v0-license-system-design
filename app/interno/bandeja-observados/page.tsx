'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, AlertCircle, CheckCircle2, Clock, FileText } from 'lucide-react'
import type { UsuarioInterno, ExpedienteObservadoBandeja } from '@/lib/types'

export default function BandejaObservadosPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expedientes, setExpedientes] = useState<ExpedienteObservadoBandeja[]>([])
  const [cargando, setCargando] = useState(true)
  const [filtroEstado, setFiltroEstado] = useState<string>('todos')

  useEffect(() => {
    const tokenInterno = sessionStorage.getItem('token_interno')
    const usuarioInterno = sessionStorage.getItem('usuario_interno')

    if (!tokenInterno || !usuarioInterno) {
      router.push('/personal-municipal/login')
      return
    }

    try {
      const usuarioData = JSON.parse(usuarioInterno) as UsuarioInterno
      setUsuario(usuarioData)

      const mockExpedientes: ExpedienteObservadoBandeja[] = [
        {
          id: 'exp-001',
          numeroExpediente: 'EXP-2024-001234',
          fechaObservacion: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'Juan Pérez G.',
          tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
          estado: 'OBSERVADO',
          diasTranscurridos: 5,
          plazoVencido: false,
          subsanaciones: [],
          requisitosPendientes: 2,
          requisitosSusbsanados: 1,
        },
        {
          id: 'exp-002',
          numeroExpediente: 'EXP-2024-001235',
          fechaObservacion: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
          titularNombres: 'María López C.',
          tipoTramite: 'ITSE',
          estado: 'SUBSANADO',
          diasTranscurridos: 12,
          plazoVencido: true,
          subsanaciones: [{ id: 's1', expedienteId: 'exp-002', observacionId: 'obs1', requisitoId: 'req1', descripcion: 'Documento reemplazado', fechaEnvio: new Date().toISOString(), estado: 'SUBSANADO' }],
          requisitosPendientes: 0,
          requisitosSusbsanados: 3,
        },
      ]

      setExpedientes(mockExpedientes)
      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [router])

  const expedientesFiltrados = expedientes.filter(exp => {
    if (filtroEstado === 'todos') return true
    return exp.estado === filtroEstado
  })

  if (cargando || !usuario) return null

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.push('/interno/dashboard')} variant="ghost" className="text-white hover:bg-yellow-500">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-2xl font-bold">Bandeja de Expedientes Observados</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-2 mb-6">
          <Button onClick={() => setFiltroEstado('todos')} variant={filtroEstado === 'todos' ? 'default' : 'outline'}>
            Todos ({expedientes.length})
          </Button>
          <Button onClick={() => setFiltroEstado('OBSERVADO')} variant={filtroEstado === 'OBSERVADO' ? 'default' : 'outline'}>
            Pendientes
          </Button>
          <Button onClick={() => setFiltroEstado('SUBSANADO')} variant={filtroEstado === 'SUBSANADO' ? 'default' : 'outline'}>
            Subsanados
          </Button>
        </div>

        {expedientesFiltrados.length === 0 ? (
          <Card className="border-0 shadow-md text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No hay expedientes observados</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {expedientesFiltrados.map(exp => (
              <Card key={exp.id} className="border-0 shadow-md hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold font-mono text-blue-600">{exp.numeroExpediente}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${exp.estado === 'OBSERVADO' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                          {exp.estado === 'OBSERVADO' ? 'Pendiente subsanación' : 'Subsanado'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{exp.titularNombres} • {exp.tipoTramite}</p>
                      <div className="flex gap-6 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>{exp.diasTranscurridos} días desde observación</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className={exp.requisitosSusbsanados > 0 ? 'w-4 h-4 text-green-600' : 'w-4 h-4 text-gray-400'} />
                          <span>{exp.requisitosSusbsanados} requisitos subsanados</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className={exp.requisitosPendientes > 0 ? 'w-4 h-4 text-yellow-600' : 'w-4 h-4 text-gray-400'} />
                          <span>{exp.requisitosPendientes} pendientes</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button onClick={() => router.push(`/interno/expediente?id=${exp.id}`)} variant="outline" size="sm">
                        Ver detalle
                      </Button>
                      {exp.estado === 'SUBSANADO' && (
                        <Button onClick={() => router.push(`/interno/expediente?id=${exp.id}`)} className="bg-green-600 hover:bg-green-700 text-white" size="sm">
                          Revisar subsanación
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
