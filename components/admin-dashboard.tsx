'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ApplicationsList from './applications-list'
import StatisticsOverview from './statistics-overview'
import Header from './header'

interface AdminDashboardProps {
  onLogout: () => void
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <>
      <Header title="Panel Administrativo" onLogout={onLogout} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-blue-100 border border-blue-300">
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              Resumen
            </TabsTrigger>
            <TabsTrigger value="applications" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              Todas las Solicitudes
            </TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              Por Revisar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <StatisticsOverview />
          </TabsContent>

          <TabsContent value="applications" className="mt-6">
            <ApplicationsList userRole="admin" />
          </TabsContent>

          <TabsContent value="pending" className="mt-6">
            <ApplicationsList userRole="admin" filterStatus="in_review" />
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
