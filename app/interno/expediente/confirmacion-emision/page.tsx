'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CheckCircle2, Download, Share2, Home } from 'lucide-react'
import type { UsuarioInterno } from '@/lib/types'

export default function ConfirmacionEmisionPage() {
  const router = useRouter()

  const [documentoId, setDocumentoId] = useState<string | null>(null)
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)

  // Mock data
  const [documento] = useState({
    numeroDocumento: 'LIC-1706234567-ABC123',
    tipoDocumento: 'Licencia de Funcionamiento',
    numeroExpediente: 'EXP-2024-001234',
    titular: 'Juan Pérez García',
    actividad: 'Restaurante',
    direccion: 'Av. Principal 123, Lima',
    fechaEmision: new Date().toISOString(),
    fechaVigencia: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    codigoQR: 'QR-LIC-1706234567-ABC123',
    urlVerificacion: 'https://verificacion.local/documento/LIC-1706234567-ABC123',
    urlDescarga: '/documentos/LIC-1706234567-ABC123.pdf',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      setDocumentoId(params.get('doc'))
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

      console.log('[v0] Auditoria: EXPEDIENTE_CAMBIO_ESTADO_EMITIDO', {
        usuario: usuarioData.usuarioNombre,
        numeroDocumento: documentoId,
        timestamp: new Date(),
      })

      setCargando(false)
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [documentoId, router])

  if (cargando || !usuario) return null

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-emerald-50">
      {/* Encabezado */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button onClick={() => router.push('/interno/dashboard')} variant="ghost" className="text-gray-600 hover:bg-gray-100">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-gray-900">Confirmación de Emisión</h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Mensaje de éxito principal */}
        <div className="mb-8">
          <div className="flex justify-center mb-6">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
          </div>
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-2">Documento Emitido Exitosamente</h2>
          <p className="text-center text-gray-600">El documento ha sido generado y está listo para descarga</p>
        </div>

        {/* Tarjeta principal de información */}
        <Card className="border-0 shadow-lg mb-6 bg-white">
          <CardHeader className="pb-4 border-b bg-gradient-to-r from-green-50 to-emerald-50">
            <CardTitle className="text-lg">Información del Documento Emitido</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* Fila 1 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">N° Documento</p>
                <p className="font-mono font-bold text-green-600 text-lg">{documento.numeroDocumento}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">Tipo</p>
                <p className="font-medium text-gray-900">{documento.tipoDocumento}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">Expediente</p>
                <p className="font-mono font-semibold text-gray-900">{documento.numeroExpediente}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">Emisión</p>
                <p className="font-medium text-gray-900">{new Date(documento.fechaEmision).toLocaleDateString('es-ES')}</p>
              </div>
            </div>

            {/* Fila 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">Titular</p>
                <p className="font-medium text-gray-900">{documento.titular}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">Actividad</p>
                <p className="font-medium text-gray-900">{documento.actividad}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">Dirección</p>
                <p className="font-medium text-gray-900">{documento.direccion}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-2">Vigencia</p>
                <p className="font-medium text-gray-900">Hasta {new Date(documento.fechaVigencia).toLocaleDateString('es-ES')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QR y Verificación */}
        <Card className="border-0 shadow-md mb-6 bg-white">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Código QR de Verificación</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4">
              <div className="bg-gray-100 p-8 rounded-lg border-2 border-gray-300">
                <div className="w-32 h-32 bg-white border-2 border-black flex items-center justify-center text-xs text-center text-gray-600 font-mono">
                  {documento.codigoQR}
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-900">Código QR único para verificación</p>
                <p className="text-xs text-gray-500 mt-1">Verificable en: {new URL(documento.urlVerificacion).hostname}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Acciones */}
        <Card className="border-0 shadow-md mb-6 bg-white border-l-4 border-blue-600">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-lg">Acciones Disponibles</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              <Button className="w-full bg-green-600 hover:bg-green-700 text-white h-12 gap-2" onClick={() => window.open(documento.urlDescarga, '_blank')}>
                <Download className="w-5 h-5" />
                Descargar Documento (PDF)
              </Button>
              <Button
                variant="outline"
                className="w-full h-12 gap-2 bg-transparent"
                onClick={() => {
                  const text = `Documento emitido: ${documento.numeroDocumento}\nVerifica en: ${documento.urlVerificacion}`
                  navigator.clipboard.writeText(text)
                  alert('URL de verificación copiada')
                }}
              >
                <Share2 className="w-5 h-5" />
                Copiar URL de Verificación
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Información adicional */}
        <Card className="border-0 shadow-md mb-8 bg-blue-50 border-l-4 border-blue-600">
          <CardContent className="p-6">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-blue-900">Próximos pasos:</p>
              <ul className="text-sm text-blue-800 space-y-1 ml-4 list-disc">
                <li>El administrado recibirá notificación con el documento</li>
                <li>El documento estará disponible en su portal durante 1 año</li>
                <li>Puede verificar la autenticidad escaneando el QR</li>
                <li>Para renovación, debe realizar nuevo trámite antes del vencimiento</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Botones finales */}
        <div className="flex gap-3 justify-center">
          <Button
            onClick={() => router.push('/interno/bandeja')}
            variant="outline"
            className="px-8 h-11"
          >
            Ir a Bandeja
          </Button>
          <Button
            onClick={() => router.push('/interno/dashboard')}
            className="px-8 h-11 bg-green-600 hover:bg-green-700 text-white gap-2"
          >
            <Home className="w-5 h-5" />
            Ir al Dashboard
          </Button>
        </div>
      </div>
    </main>
  )
}
