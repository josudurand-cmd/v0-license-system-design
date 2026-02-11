'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Search, Eye, Download, Mail, QrCode, AlertCircle, Loader } from 'lucide-react'
import type { UsuarioInterno, ItemBandejaEmitidos, FiltrosBandejaEmitidos, TipoDocumentoEmision } from '@/lib/types'

export default function BandejaEmitidosPage() {
  const router = useRouter()

  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)
  const [cargandoDatos, setCargandoDatos] = useState(false)

  // Filtros
  const [filtros, setFiltros] = useState<FiltrosBandejaEmitidos>({})
  const [expedientes, setExpedientes] = useState<ItemBandejaEmitidos[]>([])
  const [totalEmitidos, setTotalEmitidos] = useState(0)

  // UI
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({})
  const [reenviandoNotificacion, setReenviandoNotificacion] = useState<Record<string, boolean>>({})
  const [notificacionStatus, setNotificacionStatus] = useState<Record<string, 'none' | 'exito' | 'error'>>({})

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

      console.log('[v0] Auditoria: BANDEJA_EMITIDOS_VISTA', {
        usuario: usuarioData.usuarioNombre,
        timestamp: new Date(),
      })

      // Cargar expedientes emitidos
      cargarExpedientesEmitidos({})
      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [router])

  const cargarExpedientesEmitidos = async (filtrosActuales: FiltrosBandejaEmitidos) => {
    setCargandoDatos(true)

    try {
      const response = await fetch('/api/bandeja-emitidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filtrosActuales),
      })

      if (response.ok) {
        const data = await response.json()
        setExpedientes(data.expedientes)
        setTotalEmitidos(data.total)

        console.log('[v0] Auditoria: LISTADO_FILTRADO', {
          totalRegistros: data.total,
          cantidadResultados: data.expedientes.length,
          filtrosAplicados: Object.keys(filtrosActuales).length > 0 ? filtrosActuales : 'ninguno',
          timestamp: new Date(),
        })
      } else {
        setExpedientes([])
      }
    } catch (error) {
      console.error('Error:', error)
      setExpedientes([])
    } finally {
      setCargandoDatos(false)
    }
  }

  const handleBuscar = () => {
    cargarExpedientesEmitidos(filtros)
  }

  const handleLimpiar = () => {
    setFiltros({})
    cargarExpedientesEmitidos({})
  }

  const handleDescargar = (urlDescarga: string, numeroDocumento: string) => {
    console.log('[v0] Auditoria: DOCUMENTO_DESCARGADO_INTERNO', {
      numeroDocumento,
      timestamp: new Date(),
    })
    window.open(urlDescarga, '_blank')
  }

  const handleReenviarNotificacion = async (expedienteId: string, correo: string) => {
    setReenviandoNotificacion(p => ({ ...p, [expedienteId]: true }))
    setNotificacionStatus(p => ({ ...p, [expedienteId]: 'none' }))

    try {
      const response = await fetch('/api/expediente/reenviar-notificacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expedienteId, correo }),
      })

      if (response.ok) {
        console.log('[v0] Auditoria: NOTIFICACION_REENVIADA', {
          expedienteId,
          timestamp: new Date(),
        })
        setNotificacionStatus(p => ({ ...p, [expedienteId]: 'exito' }))
        setTimeout(() => setNotificacionStatus(p => ({ ...p, [expedienteId]: 'none' })), 3000)
      } else {
        setNotificacionStatus(p => ({ ...p, [expedienteId]: 'error' }))
        setTimeout(() => setNotificacionStatus(p => ({ ...p, [expedienteId]: 'none' })), 3000)
      }
    } catch (error) {
      console.error('Error:', error)
      setNotificacionStatus(p => ({ ...p, [expedienteId]: 'error' }))
      setTimeout(() => setNotificacionStatus(p => ({ ...p, [expedienteId]: 'none' })), 3000)
    } finally {
      setReenviandoNotificacion(p => ({ ...p, [expedienteId]: false }))
    }
  }

  if (cargando || !usuario) return null

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.push('/interno/dashboard')} variant="ghost" className="text-white hover:bg-indigo-500">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Bandeja de Expedientes Emitidos</h1>
                <p className="text-indigo-100 text-sm">Documentos oficiales ya generados</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-indigo-100">{totalEmitidos}</p>
              <p className="text-xs text-indigo-200">Total de emitidos</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Filtros de Búsqueda</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">N° Expediente</label>
                <Input
                  placeholder="EXP-2024-..."
                  value={filtros.numeroExpediente || ''}
                  onChange={e => setFiltros(p => ({ ...p, numeroExpediente: e.target.value || undefined }))}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">N° Documento</label>
                <Input
                  placeholder="LIC-..."
                  value={filtros.numeroDocumento || ''}
                  onChange={e => setFiltros(p => ({ ...p, numeroDocumento: e.target.value || undefined }))}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Titular</label>
                <Input
                  placeholder="Nombre..."
                  value={filtros.titularNombre || ''}
                  onChange={e => setFiltros(p => ({ ...p, titularNombre: e.target.value || undefined }))}
                  className="text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo Documento</label>
                <select
                  value={filtros.tipoDocumento || ''}
                  onChange={e => setFiltros(p => ({ ...p, tipoDocumento: e.target.value as TipoDocumentoEmision || undefined }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Todos</option>
                  <option value="LICENCIA_FUNCIONAMIENTO">Licencia</option>
                  <option value="ITSE">ITSE</option>
                  <option value="LICENCIA_ITSE">Licencia + ITSE</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Canal</label>
                <select
                  value={filtros.canal || ''}
                  onChange={e => setFiltros(p => ({ ...p, canal: (e.target.value as 'WEB' | 'VENTANILLA') || undefined }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Todos</option>
                  <option value="WEB">WEB</option>
                  <option value="VENTANILLA">Ventanilla</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <Button onClick={handleBuscar} disabled={cargandoDatos} className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                <Search className="w-4 h-4" />
                {cargandoDatos ? 'Buscando...' : 'Buscar'}
              </Button>
              <Button onClick={handleLimpiar} variant="outline" className="bg-transparent">
                Limpiar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabla */}
        {cargandoDatos ? (
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-12">
              <div className="flex items-center justify-center gap-3">
                <Loader className="w-5 h-5 animate-spin text-indigo-600" />
                <p className="text-gray-600">Cargando expedientes...</p>
              </div>
            </CardContent>
          </Card>
        ) : expedientes.length === 0 ? (
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center gap-3 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400" />
                <p className="text-gray-600 font-medium">No hay expedientes emitidos</p>
                <p className="text-sm text-gray-500">Aplica diferentes filtros para encontrar resultados</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-0 shadow-md bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">N° Expediente</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">N° Documento</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Titular</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Emisión</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Canal</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wide">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {expedientes.map(item => (
                    <tr key={item.expedienteId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono font-semibold text-indigo-600">{item.numeroExpediente}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-gray-700">{item.numeroDocumento}</span>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-sm text-gray-900 truncate">{item.titular}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                          {item.tipoDocumento === 'LICENCIA_FUNCIONAMIENTO' ? 'Licencia' : item.tipoDocumento === 'ITSE' ? 'ITSE' : 'Licencia + ITSE'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {new Date(item.fechaEmision).toLocaleDateString('es-ES')}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-gray-100 text-gray-700">{item.canal}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="bg-transparent p-1 h-auto"
                            onClick={() => router.push(`/interno/expediente?id=${item.expedienteId}`)}
                            title="Ver expediente"
                          >
                            <Eye className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="bg-transparent p-1 h-auto"
                            onClick={() => handleDescargar(item.urlDescarga, item.numeroDocumento)}
                            title="Descargar PDF"
                          >
                            <Download className="w-4 h-4 text-green-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="bg-transparent p-1 h-auto"
                            onClick={() => setExpandedRows(p => ({ ...p, [item.expedienteId]: !p[item.expedienteId] }))}
                            title="Más acciones"
                          >
                            <QrCode className="w-4 h-4 text-purple-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Fila expandida - Notificación */}
            {Object.entries(expandedRows)
              .filter(([, expanded]) => expanded)
              .map(([expedienteId]) => {
                const item = expedientes.find(e => e.expedienteId === expedienteId)
                if (!item) return null

                return (
                  <div key={`expanded-${expedienteId}`} className="border-t bg-gray-50">
                    <div className="px-6 py-4 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        <p className="font-semibold mb-1">Reenviar notificación a:</p>
                        <p className="font-mono text-xs">{item.correoDestinatario}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
                          disabled={reenviandoNotificacion[expedienteId]}
                          onClick={() => handleReenviarNotificacion(expedienteId, item.correoDestinatario)}
                        >
                          <Mail className="w-4 h-4" />
                          {reenviandoNotificacion[expedienteId] ? 'Reenviando...' : 'Reenviar'}
                        </Button>
                        {notificacionStatus[expedienteId] === 'exito' && (
                          <span className="text-xs text-green-700 bg-green-50 px-3 py-2 rounded flex items-center gap-1">
                            Enviado exitosamente
                          </span>
                        )}
                        {notificacionStatus[expedienteId] === 'error' && (
                          <span className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded flex items-center gap-1">
                            Error al enviar
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
          </Card>
        )}
      </div>
    </main>
  )
}
