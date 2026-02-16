'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, CheckCircle } from 'lucide-react'
import type { UsuarioInterno, WizardFormData } from '@/lib/types'
import WizardSolicitud from '@/components/licencias/WizardSolicitud'
import { crearExpediente, cambiarEstadoExpediente } from '@/lib/services/expedienteService'
import { calcularNivelRiesgo } from '@/lib/wizard-utils'
import { generarRequisitos, ExpedienteInput } from '@/lib/services/requisitosEngine'

export default function RegistroSolicitudPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)
  const [exito, setExito] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    // Verificar autenticación del usuario interno
    const token = localStorage.getItem('token_interno')
    if (!token) {
      router.push('/personal-municipal/login')
      return
    }

    const usuarioJson = localStorage.getItem('usuario_interno')
    if (usuarioJson) {
      setUsuario(JSON.parse(usuarioJson))
    }

    setCargando(false)
  }, [router])

  const handleWizardComplete = (numeroExpediente: string, formData?: WizardFormData) => {
    try {
      if (!formData) return

      // Calcular nivel de riesgo
      const riesgoCalculado = calcularNivelRiesgo(
        formData.paso3.area as number,
        formData.paso3.aforo as number,
        formData.paso3.noPisos as number,
        formData.paso3.utilizaGLP === true,
        formData.paso3.almacenaMateriales === true,
        formData.paso3.tieneSotano === true,
        formData.paso3.estaDentroGaleria === true,
        formData.paso4.giroActividad
      )

      // Generar requisitos
      const expedienteInput: ExpedienteInput = {
        tipoTramite: (formData.paso1.tipoProcedimiento as 'licencia_funcionamiento' | 'itse'),
        tipoPersona: formData.paso2.titular.tipoDoc === 'RUC' ? 'juridica' : 'natural',
        presentaComo: (formData.paso1.quienPresenta as 'titular' | 'representante' | 'apoderado'),
        nivelRiesgo: riesgoCalculado.nivelRiesgo,
        flagsActividad: {
          relacionadoSalud: formData.paso4.relacionadoSalud,
          requiereAutorizacionSectorial: formData.paso4.requiereAutorizacionSectorial,
        },
        flagsEstablecimiento: {
          tieneSotano: formData.paso3.tieneSotano === true,
          tieneGaleria: formData.paso3.estaDentroGaleria === true,
        },
      }

      const requisitosMotor = generarRequisitos(expedienteInput)

      // Crear expediente con canal "ventanilla"
      const expediente = crearExpediente(
        formData,
        numeroExpediente,
        'ventanilla',
        riesgoCalculado.nivelRiesgo,
        riesgoCalculado.requiereITSE,
        requisitosMotor
      )

      // Cambiar estado a en_revision (registrador ya revisó)
      const expedienteEnRevision = cambiarEstadoExpediente(
        expediente,
        'en_revision',
        usuario?.usuarioNombre || 'admin',
        'interno',
        `Solicitud registrada por ventanilla por ${usuario?.nombres || 'Personal Municipal'}`
      )

      // Guardar en localStorage (en producción sería BD)
      const expedientes = JSON.parse(localStorage.getItem('expedientes') || '[]')
      expedientes.push(expedienteEnRevision)
      localStorage.setItem('expedientes', JSON.stringify(expedientes))

      setExito(`✓ Solicitud registrada exitosamente. Número de expediente: ${numeroExpediente}`)

      // Redirigir a dashboard después de 2 segundos
      setTimeout(() => {
        router.push('/interno/dashboard')
      }, 2000)
    } catch (err: any) {
      console.error('Error al completar wizard:', err)
      setError(`Error al registrar solicitud: ${err.message}`)
    }
  }

  if (cargando) {
    return <div className="flex justify-center items-center min-h-screen">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Registro de Solicitud - Ventanilla</h1>
          <p className="text-gray-600 mt-2">
            Personal: {usuario?.nombres || 'Desconocido'} | Rol: {usuario?.rol}
          </p>
        </div>

        {exito && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-green-900">{exito}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-900">{error}</p>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Formulario de Solicitud</CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              Utiliza el mismo flujo que el ciudadano. Canal de ingreso: VENTANILLA
            </p>
          </CardHeader>
          <CardContent>
            <WizardSolicitud
              canal="ventanilla"
              usuario={usuario}
              onComplete={handleWizardComplete}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
