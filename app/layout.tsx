import React from "react"
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import './globals.css'

const _geist = Geist({ subsets: ['latin'] })
const _geistMono = Geist_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Sistema de Gestión de Solicitudes - Municipalidad de Castilla',
  description: 'Plataforma para gestionar solicitudes de licencia de funcionamiento de la Municipalidad Distrital de Castilla',
  generator: 'v0.app',
  icons: {
    icon: '/images/municipalidad-castilla-logo.jpg',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
