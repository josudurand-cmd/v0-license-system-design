'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const statusData = [
  { name: 'Borradores', value: 12 },
  { name: 'Enviadas', value: 28 },
  { name: 'En Revisión', value: 15 },
  { name: 'Aprobadas', value: 34 },
  { name: 'Rechazadas', value: 5 },
]

const riskData = [
  { name: 'Riesgo Bajo', value: 25, fill: '#10b981' },
  { name: 'Riesgo Medio', value: 35, fill: '#f59e0b' },
  { name: 'Riesgo Alto', value: 28, fill: '#ef4444' },
  { name: 'Riesgo Muy Alto', value: 6, fill: '#7c3aed' },
]

const monthlyData = [
  { name: 'Ene', received: 8, approved: 5 },
  { name: 'Feb', received: 12, approved: 9 },
  { name: 'Mar', received: 15, approved: 12 },
  { name: 'Abr', received: 20, approved: 16 },
  { name: 'May', received: 18, approved: 14 },
  { name: 'Jun', received: 22, approved: 19 },
]

export default function StatisticsOverview() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-green-600">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-gray-600 text-sm mb-2">Solicitudes Aprobadas</p>
              <p className="text-4xl font-bold text-green-600">34</p>
              <p className="text-xs text-gray-500 mt-2">+15% respecto a mes anterior</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-600">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-gray-600 text-sm mb-2">En Revisión</p>
              <p className="text-4xl font-bold text-yellow-600">15</p>
              <p className="text-xs text-gray-500 mt-2">Tiempo promedio: 5 días</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-600">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-gray-600 text-sm mb-2">Total Enviadas</p>
              <p className="text-4xl font-bold text-blue-600">94</p>
              <p className="text-xs text-gray-500 mt-2">En este mes</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-600">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-gray-600 text-sm mb-2">Rechazadas</p>
              <p className="text-4xl font-bold text-red-600">5</p>
              <p className="text-xs text-gray-500 mt-2">Tasa de rechazo: 5.3%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-2 border-gray-200">
          <CardHeader>
            <CardTitle>Solicitudes por Estado</CardTitle>
            <CardDescription>Distribución de todas las solicitudes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#059669" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-2 border-gray-200">
          <CardHeader>
            <CardTitle>Distribución por Nivel de Riesgo</CardTitle>
            <CardDescription>Cantidad de solicitudes por nivel</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-2 border-gray-200">
        <CardHeader>
          <CardTitle>Tendencia Mensual</CardTitle>
          <CardDescription>Solicitudes recibidas vs aprobadas por mes</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="received" fill="#0ea5e9" name="Recibidas" />
              <Bar dataKey="approved" fill="#10b981" name="Aprobadas" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
