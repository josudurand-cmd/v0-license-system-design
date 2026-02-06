'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface HeaderProps {
  title: string
  onLogout: () => void
}

export default function Header({ title, onLogout }: HeaderProps) {
  return (
    <header className="bg-green-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img
            src="/images/municipalidad-castilla-logo.jpg"
            alt="Municipalidad de Castilla"
            className="w-12 h-12 rounded-full shadow-md object-cover"
          />
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-green-100 text-sm">Municipalidad Distrital de Castilla</p>
          </div>
        </div>
        <Button
          onClick={onLogout}
          className="bg-white text-green-700 hover:bg-green-50"
        >
          Cerrar Sesión
        </Button>
      </div>
    </header>
  )
}
