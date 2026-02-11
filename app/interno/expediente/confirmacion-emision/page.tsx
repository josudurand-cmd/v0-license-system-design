'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CheckCircle2, Download, Share2, Home, AlertCircle, Mail, RotateCw, History } from 'lucide-react'
import type { UsuarioInterno } from '@/lib/types'

export default function ConfirmacionEmisionPage() {
  const router = useRouter()

  const [expedienteId, setExpedienteId] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)
  const [reenviando, setReenviando] = useState(false)
  const [notificacionStatus, setNotificacionStatus] = useState<'none' | 'exito' | 'error'>('none')

  // Mock data
  const [documento] = useState({
    numeroDocumento: 'LIC-1706234567-ABC123',
    tipoDocumento: 'Licencia de Funcionamiento',
    numeroExpediente: 'EXP-2024-001234',
    estado: 'EMITIDO',
    titular: 'Juan Pérez García',
    correo: 'juan.perez@example.com',
    actividad: 'Restaurante',
    direccion: 'Av. Principal 123, Lima',
    nivelRiesgo: 'MEDIO',
    fechaEmision: new Date().toISOString(),
    fechaVigencia: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    codigoQR: 'QR-LIC-1706234567-ABC123',
    urlVerificacion: 'https://verificacion.local/documento/LIC-1706234567-ABC123',
    urlDescarga: '/documentos/LIC-1706234567-ABC123.pdf',
    notificacionEnviada: true,
    ultimoReenvio: null,
    descargasInternas: 1,
    emitidoPor: { nombre: 'Carlos', apellido: 'Mendez' },
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      setExpedienteId(params.get('id'))
    }
  }, [])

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

      console.log('[v0] Auditoria: CONFIRMACION_EMISION_VISTA', {
        usuario: usuarioData.usuarioNombre,
        expedienteId,
        numeroDocumento: documento.numeroDocumento,
        timestamp: new Date(),
      })

      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [expedienteId, documento.numeroDocumento, router])

  const handleDescargar = () => {
    console.log('[v0] Auditoria: DOCUMENTO_DESCARGADO_INTERNO', {
      numeroDocumento: documento.numeroDocumento,
      expedienteId,
      timestamp: new Date(),
    })
    window.open(documento.urlDescarga, '_blank')
  }

  const handleReenviarNotificacion = async () => {
    setReenviando(true)
    setNotificacionStatus('none')

    try {
      const response = await fetch('/api/expediente/reenviar-notificacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expedienteId,
          numeroDocumento: documento.numeroDocumento,
          correo: documento.correo,
        }),
      })

      if (response.ok) {
        console.log('[v0] Auditoria: NOTIFICACION_REENVIADA', {
          numeroDocumento: documento.numeroDocumento,
          expedienteId,
          correo: documento.correo,
          timestamp: new Date(),
        })
        setNotificacionStatus('exito')
        setTimeout(() => setNotificacionStatus('none'), 5000)
      } else {
        setNotificacionStatus('error')
        setTimeout(() => setNotificacionStatus('none'), 5000)
      }
    } catch (error) {
      console.error('Error:', error)
      setNotificacionStatus('error')
      setTimeout(() => setNotificacionStatus('none'), 5000)
    } finally {
      setReenviando(false)
    }
  }

  if (cargando || !usuario) return null

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-emerald-50">
      {/* Encabezado */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.push('/interno/dashboard')} variant="ghost" className="text-gray-600 hover:bg-gray-100">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-bold text-gray-900">Confirmación de Emisión</h1>
            </div>
            <Button onClick={() => {}} variant="ghost" className="text-gray-600 hover:bg-gray-100 gap-2">
              <History className="w-5 h-5" />
              Historial
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner de confirmación */}
        <div className="mb-8 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg p-6 shadow-lg">
          <div className="flex items-center gap-4">
            <CheckCircle2 className="w-8 h-8 flex-shrink-0" />
            <div>
              <h2 className="text-2xl font-bold">Documento Emitido Correctamente</h2>
              <p className="text-green-100 text-sm mt-1">
                Emisión: {new Date(documento.fechaEmision).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
              <p className="text-green-100 text-sm">Emitido por: {documento.emitidoPor.nombre} {documento.emitidoPor.apellido}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Columna izquierda: Información del documento */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tarjeta de información */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="pb-4 border-b bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="text-lg">Información del Documento</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Expediente</p>
                    <p className="font-mono font-bold text-gray-900">{documento.numeroExpediente}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Documento</p>
                    <p className="font-mono font-bold text-green-600">{documento.numeroDocumento}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Tipo</p>
                    <p className="font-medium text-gray-900">{documento.tipoDocumento}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Estado</p>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">{documento.estado}</span>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Titular / Razón Social</p>
                    <p className="font-medium text-gray-900">{documento.titular}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Actividad</p>
                      <p className="text-sm text-gray-700">{documento.actividad}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Nivel Riesgo</p>
                      <p className="text-sm text-gray-700">{documento.nivelRiesgo}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Dirección</p>
                    <p className="text-sm text-gray-700">{documento.direccion}</p>
                  </div>
                </div>

                <div className="border-t pt-4 grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-blue-50 rounded">
                    <p className="text-xs text-blue-600 uppercase font-semibold">Emisión</p>
                    <p className="text-sm font-semibold text-gray-900 mt-1">{new Date(documento.fechaEmision).toLocaleDateString('es-ES')}</p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded">
                    <p className="text-xs text-orange-600 uppercase font-semibold">Vigencia</p>
                    <p className="text-sm font-semibold text-gray-900 mt-1">{new Date(documento.fechaVigencia).toLocaleDateString('es-ES')}</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded">
                    <p className="text-xs text-purple-600 uppercase font-semibold">Durabilidad</p>
                    <p className="text-sm font-semibold text-gray-900 mt-1">1 Año</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Código QR */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-lg">Código QR de Verificación</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col items-center gap-4">
                  <div className="bg-gray-100 p-8 rounded-lg border-2 border-gray-300">
                    <div className="w-40 h-40 bg-white border-2 border-black flex items-center justify-center text-xs text-center text-gray-600 font-mono p-2">
                      {documento.codigoQR}
                    </div>
                  </div>
                  <div className="text-center w-full">
                    <p className="text-sm font-semibold text-gray-900">Único para verificación pública</p>
                    <p className="text-xs text-gray-500 mt-1 break-all">{documento.urlVerificacion}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-3 gap-2 bg-transparent"
                      onClick={() => {
                        navigator.clipboard.writeText(documento.urlVerificacion)
                        alert('URL copiada al portapapeles')
                      }}
                    >
                      <Share2 className="w-4 h-4" />
                      Copiar URL
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Columna derecha: Acciones */}
          <div className="space-y-6">
            {/* Descargar documento */}
            <Card className="border-0 shadow-lg bg-white border-l-4 border-green-600">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-base">Descarga</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white h-12 gap-2" onClick={handleDescargar}>
                  <Download className="w-5 h-5" />
                  Descargar PDF
                </Button>
                <p className="text-xs text-gray-500 mt-3 text-center">Descargas internas: {documento.descargasInternas}</p>
              </CardContent>
            </Card>

            {/* Notificación */}
            <Card className="border-0 shadow-lg bg-white border-l-4 border-blue-600">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-base">Notificación</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div className="p-3 bg-blue-50 rounded">
                  {documento.notificacionEnviada ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-semibold text-blue-900">Enviada</p>
                        <p className="text-xs text-blue-700">{documento.correo}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-semibold text-orange-900">No enviada</p>
                        <p className="text-xs text-orange-700">Reintenta el envío</p>
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-2 h-10"
                  onClick={handleReenviarNotificacion}
                  disabled={reenviando}
                >
                  <Mail className="w-4 h-4" />
                  {reenviando ? 'Reenviando...' : 'Reenviar notificación'}
                </Button>

                {notificacionStatus === 'exito' && (
                  <div className="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Notificación reenviada exitosamente
                  </div>
                )}
                {notificacionStatus === 'error' && (
                  <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Error al reenviar. Intenta nuevamente
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Navegación */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-base">Navegación</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 bg-transparent"
                  onClick={() => router.push('/interno/bandeja-evaluacion')}
                >
                  <RotateCw className="w-4 h-4" />
                  Bandeja de Emitidos
                </Button>
                <Button
                  className="w-full gap-2 bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={() => router.push('/interno/dashboard')}
                >
                  <Home className="w-4 h-4" />
                  Dashboard
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Información adicional */}
        <Card className="border-0 shadow-md bg-blue-50 border-l-4 border-blue-600">
          <CardContent className="p-6">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-blue-900">Información importante:</p>
              <ul className="text-sm text-blue-800 space-y-2 ml-4 list-disc">
                <li>El documento está disponible para descarga desde el portal del administrado</li>
                <li>La vigencia del documento es de <strong>1 año</strong> a partir de la emisión</li>
                <li>El administrado puede verificar la autenticidad escaneando el código QR</li>
                <li>Para renovación, debe iniciar nuevo trámite antes del vencimiento</li>
                <li>El expediente ha cambiado a estado EMITIDO de forma definitiva</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
