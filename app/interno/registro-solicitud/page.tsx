'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import type { UsuarioInterno, WizardFormData } from '@/lib/types'
import WizardSolicitud from '@/components/licencias/WizardSolicitud'
import ConfirmacionRegistro from '@/components/confirmacion-registro'

export default function RegistroSolicitudPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)
  const [numeroExpediente, setNumeroExpediente] = useState<string | null>(null)
  const [formData, setFormData] = useState<WizardFormData | null>(null)
  const [tiempoCreacion, setTiempoCreacion] = useState<string>('')

  useEffect(() => {
    // Verificar autenticación del usuario interno usando sessionStorage (mismo que login)
    const token = sessionStorage.getItem('token_interno')
    if (!token) {
      router.push('/personal-municipal/login')
      return
    }

    const usuarioJson = sessionStorage.getItem('usuario_interno')
    if (usuarioJson) {
      setUsuario(JSON.parse(usuarioJson))
    }

    setCargando(false)
  }, [router])

  const handleWizardComplete = (numero: string, data?: WizardFormData) => {
    setNumeroExpediente(numero)
    if (data) setFormData(data)
    setTiempoCreacion(new Date().toLocaleString('es-PE'))
  }

  if (cargando) {
    return <div className="flex justify-center items-center min-h-screen">Cargando...</div>
  }

  // Mostrar confirmación si existe numero_expediente
  if (numeroExpediente) {
    return (
      <ConfirmacionRegistro
        numeroExpediente={numeroExpediente}
        formData={formData || undefined}
        tiempoCreacion={tiempoCreacion}
        canal="ventanilla"
        usuario={usuario || undefined}
      />
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header - Mismo diseño que ciudadano */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/municipalidad-castilla-logo.jpg"
              alt="Municipalidad de Castilla"
              className="w-16 h-16 rounded-full shadow-md"
            />
            <div>
              <p className="text-sm text-green-100">Municipalidad Distrital de Castilla</p>
              <h1 className="text-3xl font-bold">Registrar Solicitud - Ventanilla</h1>
              <p className="text-green-100 text-sm mt-1">
                {usuario?.nombres && `Personal: ${usuario.nombres} | `}
                Rol: {usuario?.rol || 'Registrador'}
              </p>
            </div>
            <button
              onClick={() => router.back()}
              className="ml-auto p-2 hover:bg-green-600 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Wizard - Mismo componente que ciudadano */}
      <WizardSolicitud 
        canal="ventanilla" 
        usuario={usuario}
        onComplete={handleWizardComplete} 
      />
    </main>
  )
}
