'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import type { ExpedienteBandeja, FiltrosBandeja, UsuarioInterno } from '@/lib/types'
import FiltrosBandejaComponent from '@/components/filtros-bandeja'
import TablaBandejaComponent from '@/components/tabla-bandeja'

export default function BandejaIngresoPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [expedientes, setExpedientes] = useState<ExpedienteBandeja[]>([])
  const [cargando, setCargando] = useState(true)
  const [filtros, setFiltros] = useState<FiltrosBandeja>({
    numeroExpediente: '',
    estado: 'INGRESADO',
  })

  useEffect(() => {
    // Verificar sesión
    const tokenInterno = sessionStorage.getItem('token_interno')
    const usuarioInterno = sessionStorage.getItem('usuario_interno')

    if (!tokenInterno || !usuarioInterno) {
      router.push('/personal-municipal/login')
      return
    }

    try {
      const usuarioData = JSON.parse(usuarioInterno) as UsuarioInterno

      // Validar rol
      if (usuarioData.rol !== 'REGISTRADOR') {
        router.push('/interno/dashboard')
        return
      }

      setUsuario(usuarioData)

      // Auditoría: BANDEJA_INGRESO_VISTA
      console.log('[v0] Auditoria: BANDEJA_INGRESO_VISTA', {
        usuario: usuarioData.usuarioNombre,
        rol: usuarioData.rol,
        timestamp: new Date(),
      })

      // Cargar expedientes mock
      const mockExpedientes: ExpedienteBandeja[] = [
        {
          id: 'exp-001',
          numeroExpediente: 'EXP-2025-001',
          fechaIngreso: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          titularRazonSocial: 'Comercial M***',
          tiularNombres: 'J. P. G.',
          actividad: 'Comercio al por mayor',
          giro: 'Almacén',
          tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
          canalIngreso: 'WEB',
          estado: 'INGRESADO',
          ultimaActualizacion: new Date().toISOString(),
        },
        {
          id: 'exp-002',
          numeroExpediente: 'EXP-2025-002',
          fechaIngreso: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          titularRazonSocial: 'Servicios X*** SAC',
          tiularNombres: 'M. R. L.',
          actividad: 'Consultoría empresarial',
          giro: 'Asesoría',
          tipoTramite: 'LICENCIA_FUNCIONAMIENTO',
          canalIngreso: 'VENTANILLA',
          estado: 'INGRESADO',
          ultimaActualizacion: new Date().toISOString(),
        },
        {
          id: 'exp-003',
          numeroExpediente: 'EXP-2025-003',
          fechaIngreso: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          titularRazonSocial: 'Negocio Y***',
          tiularNombres: 'A. C. M.',
          actividad: 'Venta de alimentos',
          giro: 'Restaurante',
          tipoTramite: 'LICENCIA_ITSE',
          canalIngreso: 'WEB',
          estado: 'INGRESADO',
          ultimaActualizacion: new Date().toISOString(),
        },
      ]

      setExpedientes(mockExpedientes)
      setCargando(false)
    } catch (error) {
      console.error('[v0] Error cargando bandeja:', error)
      sessionStorage.removeItem('token_interno')
      sessionStorage.removeItem('usuario_interno')
      router.push('/personal-municipal/login')
    }
  }, [router])

  const handleBuscar = () => {
    console.log('[v0] Auditoria: BANDEJA_BUSCAR', {
      usuario: usuario?.usuarioNombre,
      filtros,
      timestamp: new Date(),
    })

    // Filtrar expedientes según criterios
    // En producción: API call
  }

  const handleVerDetalle = (expediente: ExpedienteBandeja) => {
    console.log('[v0] Auditoria: EXPEDIENTE_SELECCIONADO', {
      usuario: usuario?.usuarioNombre,
      expedienteId: expediente.id,
      timestamp: new Date(),
    })

    // Redirigir a detalle
    router.push(`/interno/expediente/${expediente.id}`)
  }

  const handleRevisar = (expediente: ExpedienteBandeja) => {
    console.log('[v0] Auditoria: EXPEDIENTE_EN_REVISION', {
      usuario: usuario?.usuarioNombre,
      expedienteId: expediente.id,
      estadoAnterior: expediente.estado,
      estadoNuevo: 'EN_REVISIÓN',
      timestamp: new Date(),
    })

    // Cambiar estado y redirigir
    alert(`Expediente ${expediente.numeroExpediente} en revisión`)
    // En producción: API call para cambiar estado
  }

  const handleObservar = (expediente: ExpedienteBandeja) => {
    console.log('[v0] Auditoria: EXPEDIENTE_OBSERVADO', {
      usuario: usuario?.usuarioNombre,
      expedienteId: expediente.id,
      timestamp: new Date(),
    })

    // Abrir modal de observación
    alert(`Observar expediente ${expediente.numeroExpediente}`)
  }

  const handleDerivar = (expediente: ExpedienteBandeja) => {
    console.log('[v0] Auditoria: EXPEDIENTE_DERIVADO', {
      usuario: usuario?.usuarioNombre,
      expedienteId: expediente.id,
      timestamp: new Date(),
    })

    // Abrir modal de derivación
    alert(`Derivar expediente ${expediente.numeroExpediente}`)
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full"></div>
          </div>
          <p className="text-gray-700">Cargando bandeja…</p>
        </div>
      </div>
    )
  }

  if (!usuario) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Bandeja de Ingreso de Expedientes</h1>
              <p className="text-green-100 text-sm">
                Trámites pendientes de revisión inicial
              </p>
            </div>
            <Button
              onClick={() => router.push('/interno/dashboard')}
              className="bg-white text-green-700 hover:bg-green-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros */}
        <div className="mb-6">
          <FiltrosBandejaComponent
            filtros={filtros}
            onFiltrosChange={setFiltros}
            onBuscar={handleBuscar}
          />
        </div>

        {/* Tabla */}
        <div className="mb-6">
          <TablaBandejaComponent
            expedientes={expedientes}
            onVerDetalle={handleVerDetalle}
            onRevisar={handleRevisar}
            onObservar={handleObservar}
            onDerivar={handleDerivar}
          />
        </div>

        {/* Info */}
        <Card className="border-0 shadow-md bg-blue-50">
          <CardContent className="p-4 text-sm text-blue-900">
            <p className="font-semibold mb-2">ℹ️ Información de la Bandeja</p>
            <ul className="space-y-1 text-xs">
              <li>
                • Solo se muestran expedientes en estado INGRESADO (RB-INT-020)
              </li>
              <li>
                • Puedes cambiar estado a: EN_REVISIÓN, OBSERVADO, DERIVADO (RB-INT-021)
              </li>
              <li>
                • Para observar es obligatorio registrar al menos una observación
                (RB-INT-022)
              </li>
              <li>
                • Al derivar, debes especificar área destino y motivo (RB-INT-023)
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
