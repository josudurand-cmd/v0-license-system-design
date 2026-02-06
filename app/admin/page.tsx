'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { LogOut, AlertCircle, CheckCircle, Clock, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function AdminPage() {
  const router = useRouter()
  const [authenticated, setAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verificar autenticación
    const token = localStorage.getItem('auth_token')
    if (!token) {
      router.push('/login')
    } else {
      setAuthenticated(true)
      setLoading(false)

      // Log de acceso
      fetch('/api/audit-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ADMIN_DASHBOARD_ACCESSED',
          accessType: 'PERSONAL',
          result: 'SUCCESS',
          message: 'Personal administrativo accedió al dashboard',
        }),
      })
    }
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/audit-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'LOGOUT',
        accessType: 'PERSONAL',
        result: 'SUCCESS',
        message: 'Personal cerró sesión',
      }),
    })

    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user_email')
    router.push('/')
  }

  const estadisticas = [
    { mes: 'Ene', solicitudes: 24, aprobadas: 20, rechazadas: 4 },
    { mes: 'Feb', solicitudes: 35, aprobadas: 28, rechazadas: 7 },
    { mes: 'Mar', solicitudes: 42, aprobadas: 38, rechazadas: 4 },
    { mes: 'Abr', solicitudes: 38, aprobadas: 35, rechazadas: 3 },
    { mes: 'May', solicitudes: 51, aprobadas: 47, rechazadas: 4 },
    { mes: 'Jun', solicitudes: 48, aprobadas: 43, rechazadas: 5 },
  ]

  const riesgoPorTipo = [
    { name: 'Bajo', value: 35, color: '#10b981' },
    { name: 'Medio', value: 45, color: '#f59e0b' },
    { name: 'Alto', value: 15, color: '#ef4444' },
    { name: 'Muy Alto', value: 5, color: '#7c3aed' },
  ]

  const solicitudesRecientes = [
    {
      id: 'SOL-2024-001',
      nombre: 'Restaurant El Sabor',
      estado: 'pendiente',
      riesgo: 'medio',
      fecha: '2024-01-15',
    },
    {
      id: 'SOL-2024-002',
      nombre: 'Farmacia Central',
      estado: 'aprobado',
      riesgo: 'bajo',
      fecha: '2024-01-14',
    },
    {
      id: 'SOL-2024-003',
      nombre: 'Taller Mecánico XYZ',
      estado: 'en_revision',
      riesgo: 'alto',
      fecha: '2024-01-13',
    },
    {
      id: 'SOL-2024-004',
      nombre: 'Tienda de Ropa Moderna',
      estado: 'aprobado',
      riesgo: 'bajo',
      fecha: '2024-01-12',
    },
    {
      id: 'SOL-2024-005',
      nombre: 'Clínica San José',
      estado: 'rechazado',
      riesgo: 'muy_alto',
      fecha: '2024-01-11',
    },
  ]

  const getEstadoBadge = (estado: string) => {
    const estados = {
      pendiente: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      aprobado: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      en_revision: { color: 'bg-blue-100 text-blue-800', icon: FileText },
      rechazado: { color: 'bg-red-100 text-red-800', icon: AlertCircle },
    }
    return estados[estado as keyof typeof estados]
  }

  const getRiesgoBadge = (riesgo: string) => {
    const riesgos = {
      bajo: 'bg-green-100 text-green-800',
      medio: 'bg-yellow-100 text-yellow-800',
      alto: 'bg-orange-100 text-orange-800',
      muy_alto: 'bg-red-100 text-red-800',
    }
    return riesgos[riesgo as keyof typeof riesgos]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-700 font-semibold">Cargando...</p>
      </div>
    )
  }

  if (!authenticated) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <img
                src="/images/municipalidad-castilla-logo.jpg"
                alt="Municipalidad de Castilla"
                className="w-12 h-12 rounded-full shadow-md object-cover"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Panel Administrativo</h1>
                <p className="text-sm text-gray-500">Municipalidad de Castilla - Gestión de Solicitudes</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="text-red-600 hover:bg-red-50 border-red-200 bg-transparent"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tarjetas de Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Total Solicitudes</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">238</p>
                </div>
                <FileText className="w-10 h-10 text-blue-500 opacity-30" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Aprobadas</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">211</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-500 opacity-30" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Pendientes</p>
                  <p className="text-3xl font-bold text-yellow-600 mt-2">18</p>
                </div>
                <Clock className="w-10 h-10 text-yellow-500 opacity-30" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Rechazadas</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">9</p>
                </div>
                <AlertCircle className="w-10 h-10 text-red-500 opacity-30" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Gráfico de Línea */}
          <Card className="border-0 shadow-md lg:col-span-2">
            <CardHeader>
              <CardTitle>Solicitudes por Mes</CardTitle>
              <CardDescription>Últimos 6 meses</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={estadisticas}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="solicitudes"
                    stroke="#3b82f6"
                    name="Total"
                  />
                  <Line
                    type="monotone"
                    dataKey="aprobadas"
                    stroke="#10b981"
                    name="Aprobadas"
                  />
                  <Line
                    type="monotone"
                    dataKey="rechazadas"
                    stroke="#ef4444"
                    name="Rechazadas"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Gráfico Pie */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Solicitudes por Riesgo</CardTitle>
              <CardDescription>Distribución actual</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={riesgoPorTipo}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {riesgoPorTipo.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Solicitudes Recientes */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Solicitudes Recientes</CardTitle>
            <CardDescription>
              Últimas solicitudes presentadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      ID Solicitud
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Negocio
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Riesgo
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Estado
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Fecha
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudesRecientes.map((solicitud) => (
                    <tr key={solicitud.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4 font-mono text-sm text-gray-700">
                        {solicitud.id}
                      </td>
                      <td className="py-4 px-4 text-gray-700">{solicitud.nombre}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiesgoBadge(solicitud.riesgo)}`}>
                          {solicitud.riesgo.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getEstadoBadge(solicitud.estado)?.color}`}>
                          {solicitud.estado.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">{solicitud.fecha}</td>
                      <td className="py-4 px-4">
                        <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50">
                          Ver Detalle
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
