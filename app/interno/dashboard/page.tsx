'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LogOut, Plus, FolderOpen, Search, AlertCircle, Clock, TrendingUp } from 'lucide-react'
import type { UsuarioInterno, KPIDashboard, AlertaOperativa } from '@/lib/types'
import DashboardKPICards from '@/components/dashboard-kpi-cards'
import DashboardAlertas from '@/components/dashboard-alertas'

export default function InternoDashboardPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [kpi, setKpi] = useState<KPIDashboard | null>(null)
  const [alertas, setAlertas] = useState<AlertaOperativa[]>([])
  const [cargando, setCargando] = useState(true)
  const [horaActual, setHoraActual] = useState<string>('')

  useEffect(() => {
    // Verificar sesión interna
    const tokenInterno = sessionStorage.getItem('token_interno')
    const usuarioInterno = sessionStorage.getItem('usuario_interno')

    if (!tokenInterno || !usuarioInterno) {
      router.push('/personal-municipal/login')
      return
    }

    try {
      const usuarioData = JSON.parse(usuarioInterno) as UsuarioInterno
      setUsuario(usuarioData)

      // RB-INT-002: Mock de KPIs (en producción vienen de API)
      const mockKPI: KPIDashboard = {
        expedientesHoy: 5,
        expedientesIngreso: 12,
        expedientesObservados: 3,
        expedientesVencerSLA: 2,
        expedientesAsignados: 28,
      }
      setKpi(mockKPI)

      // Mock de alertas operativas
      const mockAlertas: AlertaOperativa[] = [
        {
          id: 'alert-001',
          tipo: 'VENCIMIENTO_SLA',
          titulo: 'Expedientes próximos a vencer SLA',
          descripcion: '2 expedientes vencen el SLA en menos de 48 horas',
          cantidad: 2,
          nivel: 'critical',
          accion: {
            label: 'Ver Expedientes',
            href: '/interno/bandeja?filtro=vencimiento',
          },
        },
        {
          id: 'alert-002',
          tipo: 'OBSERVACION_PENDIENTE',
          titulo: 'Observaciones sin movimiento',
          descripcion: '1 expediente con observación hace más de 5 días sin respuesta',
          cantidad: 1,
          nivel: 'warning',
          accion: {
            label: 'Revisar',
            href: '/interno/bandeja?filtro=observados',
          },
        },
      ]
      setAlertas(mockAlertas)

      // Auditoría: DASHBOARD_VISTA
      console.log('[v0] Auditoria: DASHBOARD_VISTA', {
        usuario: usuarioData.usuarioNombre,
        rol: usuarioData.rol,
        timestamp: new Date(),
      })

      // Actualizar hora
      setHoraActual(new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }))

      setCargando(false)
    } catch {
      sessionStorage.removeItem('token_interno')
      sessionStorage.removeItem('usuario_interno')
      router.push('/personal-municipal/login')
    }
  }, [router])

  const handleLogout = () => {
    console.log('[v0] Auditoria: LOGOUT', {
      usuario: usuario?.usuarioNombre,
      timestamp: new Date(),
    })

    sessionStorage.removeItem('token_interno')
    sessionStorage.removeItem('usuario_interno')
    document.cookie = 'token_interno=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC'
    router.push('/')
  }

  const handleAccion = (accion: string) => {
    console.log('[v0] Auditoria: DASHBOARD_CLICK_' + accion.toUpperCase(), {
      usuario: usuario?.usuarioNombre,
      rol: usuario?.rol,
      timestamp: new Date(),
    })

    switch (accion) {
      case 'registrar':
        router.push('/interno/registrar-solicitud')
        break
      case 'bandeja':
        router.push('/interno/bandeja')
        break
      case 'buscar':
        // Abre modal o pantalla de búsqueda
        break
    }
  }

  const handleKPIClick = (tipo: string) => {
    console.log('[v0] Auditoria: DASHBOARD_CLICK_KPI', {
      usuario: usuario?.usuarioNombre,
      rol: usuario?.rol,
      kpiTipo: tipo,
      timestamp: new Date(),
    })

    // Filtrar bandeja según KPI clicado
    const filtros: Record<string, string> = {
      hoy: 'hoy',
      ingreso: 'ingreso',
      observados: 'observados',
      vencimiento: 'vencimiento',
    }

    router.push(`/interno/bandeja?filtro=${filtros[tipo] || 'todos'}`)
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full"></div>
          </div>
          <p className="text-gray-700">Cargando dashboard…</p>
        </div>
      </div>
    )
  }

  if (!usuario || !kpi) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <img
                src="/images/municipalidad-castilla-logo.jpg"
                alt="Municipalidad de Castilla"
                className="w-12 h-12 rounded-full shadow-md object-cover"
              />
              <div>
                <h1 className="text-2xl font-bold">Panel Interno - Bandeja de Trabajo</h1>
                <p className="text-green-100 text-sm">
                  {usuario.nombres} {usuario.apellidos} • {usuario.rol} • {horaActual}
                </p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              className="bg-white text-green-700 hover:bg-green-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sección 1: KPIs */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Carga de Trabajo</h2>
          <DashboardKPICards kpi={kpi} onKPIClick={handleKPIClick} />
        </div>

        {/* Sección 2: Acciones Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          {['REGISTRADOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Button
              onClick={() => handleAccion('registrar')}
              className="h-20 bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-3"
            >
              <Plus className="w-5 h-5" />
              <span>Registrar Nueva Solicitud</span>
            </Button>
          )}

          {['REGISTRADOR', 'EVALUADOR', 'INSPECTOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Button
              onClick={() => handleAccion('bandeja')}
              className="h-20 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-3"
            >
              <FolderOpen className="w-5 h-5" />
              <span>Ir a Bandeja</span>
            </Button>
          )}

          {['EVALUADOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Button
              onClick={() => router.push('/interno/bandeja-evaluacion')}
              className="h-20 bg-cyan-600 hover:bg-cyan-700 text-white flex items-center justify-center gap-3"
            >
              <TrendingUp className="w-5 h-5" />
              <span>Evaluación</span>
            </Button>
          )}

          {['REGISTRADOR', 'ADMINISTRADOR'].includes(usuario.rol) && (
            <Button
              onClick={() => router.push('/interno/bandeja-observados')}
              className="h-20 bg-yellow-600 hover:bg-yellow-700 text-white flex items-center justify-center gap-3"
            >
              <AlertCircle className="w-5 h-5" />
              <span>Observados</span>
            </Button>
          )}

          <Button
            onClick={() => handleAccion('buscar')}
            className="h-20 bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-3"
          >
            <Search className="w-5 h-5" />
            <span>Buscar Expediente</span>
          </Button>
        </div>

        {/* Sección 3: Alertas Operativas */}
        {alertas.length > 0 && (
          <div className="mb-8">
            <DashboardAlertas alertas={alertas} />
          </div>
        )}

        {/* Sección 4: Información General */}
        <Card className="border-0 shadow-md bg-blue-50">
          <CardContent className="p-6">
            <div className="flex gap-3">
              <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-blue-900 mb-1">Información de Sesión</p>
                <p className="text-sm text-blue-800">
                  Correo: {usuario.correoInstitucional} | Estado: Activo | Última conexión:{' '}
                  {usuario.ultimoLogin
                    ? new Date(usuario.ultimoLogin).toLocaleDateString('es-PE')
                    : 'Primera vez'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
