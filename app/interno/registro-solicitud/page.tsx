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

      // Redirigir a bandeja después de 2 segundos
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
              Utiliza el mismo flujo que el ciudadano. Canal ingreso: VENTANILLA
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

  const handleUpdateForm = (pasoKey: string, data: any) => {
    setFormData(prev => ({
      ...prev,
      [pasoKey]: data,
    }))
  }

  const irAPaso = (nuevoPaso: number) => {
    if (nuevoPaso >= 1 && nuevoPaso <= 5) {
      setPaso(nuevoPaso)
      setError('')
    }
  }

  const validarPasoActual = (): boolean => {
    const validaciones: Record<number, () => boolean> = {
      1: () => formData.paso1.tipoProcedimiento !== '' && formData.paso1.quienPresenta !== '',
      2: () => formData.paso2.titular.numero !== '' && formData.paso2.titular.nombres !== '',
      3: () => formData.paso3.direccion !== '' && formData.paso3.area !== '',
      4: () => formData.paso4.giroActividad !== '',
      5: () => formData.paso5.documentos.length > 0 && formData.paso5.declaracionJuradaAceptada,
    }

    if (!validaciones[paso]?.()) {
      setError('Por favor completa todos los campos requeridos en este paso')
      return false
    }

    return true
  }

  const handleEnviar = async () => {
    if (!validarPasoActual()) return

    setEnviando(true)
    setError('')

    try {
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

      // Crear número de expediente
      const numeroExpediente = generarNumeroExpediente()

      // Crear expediente con canal "ventanilla"
      const expediente = crearExpediente(
        formData,
        numeroExpediente,
        'ventanilla',
        riesgoCalculado.nivelRiesgo,
        riesgoCalculado.requiereITSE,
        requisitosMotor
      )

      // Cambiar estado a en_revision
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

      // Limpiar formulario
      setFormData({
        paso1: { tipoProcedimiento: '', quienPresenta: '' },
        paso2: {
          titular: { tipoDoc: '', numero: '', nombres: '', telefono: '', correo: '', domicilio: '' },
          solicitante: { tipoDoc: '', numero: '', nombres: '', celular: '', correo: '', relacion: '' },
        },
        paso3: {
          direccion: '', referencia: '', area: '', aforo: '', noPisos: '',
          usoLocal: '', tieneSotano: '', estaDentroGaleria: '', almacenaMateriales: '', utilizaGLP: ''
        },
        paso4: {
          giroActividad: '', actividadesSecundarias: [],
          relacionadoSalud: false, requiereAutorizacionSectorial: false, otrosFlags: {}
        },
        paso5: { documentos: [], declaracionJuradaAceptada: false, declaracionSeguridadAceptada: false },
        _metadata: { canalIngreso: 'ventanilla' },
      })

      setPaso(1)
      setExito(`✓ Solicitud registrada exitosamente. Número de expediente: ${numeroExpediente}`)

      // Redirigir a bandeja después de 2 segundos
      setTimeout(() => {
        router.push('/interno/bandeja')
      }, 2000)
    } catch (err: any) {
      setError(`Error al registrar solicitud: ${err.message || 'Error desconocido'}`)
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) {
    return <div className="flex justify-center items-center min-h-screen">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Registro de Solicitud por Ventanilla</h1>
          <p className="text-gray-600 mt-2">
            Personal: {usuario?.nombres || 'Desconocido'} | Rol: {usuario?.rol}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Formulario de Solicitud (Paso {paso}/5)</CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              Utiliza el mismo flujo que el ciudadano. Canal ingreso: VENTANILLA
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Indicador de pasos */}
            <div className="flex gap-2 mb-6">
              {[1, 2, 3, 4, 5].map(p => (
                <button
                  key={p}
                  onClick={() => irAPaso(p)}
                  className={`w-10 h-10 rounded-full font-bold transition-colors ${
                    p === paso
                      ? 'bg-blue-600 text-white'
                      : p < paso
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-300 text-gray-700'
                  }`}
                >
                  {p < paso ? <CheckCircle className="w-5 h-5" /> : p}
                </button>
              ))}
            </div>

            {exito && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-green-900">{exito}</p>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-red-900">{error}</p>
              </div>
            )}

            {paso === 1 && <Paso1 data={formData.paso1} onUpdate={d => handleUpdateForm('paso1', d)} />}
            {paso === 2 && <Paso2 data={formData.paso2} onUpdate={d => handleUpdateForm('paso2', d)} />}
            {paso === 3 && <Paso3 data={formData.paso3} onUpdate={d => handleUpdateForm('paso3', d)} />}
            {paso === 4 && <Paso4 data={formData.paso4} onUpdate={d => handleUpdateForm('paso4', d)} />}
            {paso === 5 && (
              <Paso5
                data={formData.paso5}
                onUpdate={d => handleUpdateForm('paso5', d)}
                formData={formData}
              />
            )}

            <div className="flex gap-3 justify-between pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => irAPaso(paso - 1)}
                disabled={paso === 1}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Anterior
              </Button>

              {paso < 5 ? (
                <Button
                  onClick={() => {
                    if (validarPasoActual()) {
                      irAPaso(paso + 1)
                    }
                  }}
                >
                  Siguiente
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleEnviar}
                  disabled={enviando}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {enviando ? 'Registrando...' : 'Registrar Solicitud'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>Nota:</strong> El canal de ingreso se establece automáticamente como "VENTANILLA". 
            Al enviar, la solicitud pasa directamente a "En Revisión".
          </p>
        </div>
      </div>
    </div>
  )
}
