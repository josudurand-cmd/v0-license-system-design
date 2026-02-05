'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ApplicationForm from './application-form'
import ApplicationsList from './applications-list'
import Header from './header'

interface CitizenPortalProps {
  onLogout: () => void
}

export default function CitizenPortal({ onLogout }: CitizenPortalProps) {
  const [activeTab, setActiveTab] = useState('applications')

  return (
    <>
      <Header title="Portal del Ciudadano" onLogout={onLogout} />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-green-100 border border-green-300">
            <TabsTrigger value="applications" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
              Mis Solicitudes
            </TabsTrigger>
            <TabsTrigger value="new-application" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
              Nueva Solicitud
            </TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="mt-6">
            <ApplicationsList userRole="citizen" />
          </TabsContent>

          <TabsContent value="new-application" className="mt-6">
            <ApplicationForm onSubmit={() => setActiveTab('applications')} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
