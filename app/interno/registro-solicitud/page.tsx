'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react'
import type { UsuarioInterno, WizardFormData } from '@/lib/types'
import { calcularNivelRiesgo, generarNumeroExpediente } from '@/lib/wizard-utils'
import { generarRequisitos, ExpedienteInput } from '@/lib/services/requisitosEngine'
import { crearExpediente, cambiarEstadoExpediente } from '@/lib/services/expedienteService'
import Paso1 from '@/components/wizard-paso1'
import Paso2 from '@/components/wizard-paso2'
import Paso3 from '@/components/wizard-paso3'
import Paso4 from '@/components/wizard-paso4'
import Paso5 from '@/components/wizard-paso5'

export default function RegistroSolicitudPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<UsuarioInterno | null>(null)
  const [cargando, setCargando] = useState(true)
  const [paso, setPaso] = useState(1)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const [formData, setFormData] = useState<WizardFormData>({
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
    // Usar la misma validación que ciudadano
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

      // Crear expediente con canal "ventanilla" (INDICACIÓN 1)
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

  const indicadorPasos = (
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
  )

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
            {indicadorPasos}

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
            Al enviar, la solicitud pasa directamente a "En Revisión" (INDICACIÓN 1).
          </p>
        </div>
      </div>
    </div>
  )
}
      almacenaMateriales: '',
      utilizaGLP: '',
    },
    paso4: {
      giroActividad: '',
      actividadesSecundarias: [],
      relacionadoSalud: false,
      requiereAutorizacionSectorial: false,
      otrosFlags: {},
    },
    paso5: {
      documentos: [],
      declaracionJuradaAceptada: false,
      declaracionSeguridadAceptada: false, // ARQ-008: Segunda declaración si requiere ITSE
    },
  })

  useEffect(() => {
    const tokenInterno = sessionStorage.getItem('token_interno')
    const usuarioInterno = sessionStorage.getItem('usuario_interno')

    if (!tokenInterno || !usuarioInterno) {
      router.push('/personal-municipal/login')
      return
    }

    try {
      const usuarioData = JSON.parse(usuarioInterno) as UsuarioInterno
      setUsuario(usuarioData)
      setCargando(false)

      console.log('[v0] Auditoria: REGISTRO_SOLICITUD_VENTANILLA_ABIERTO', {
        usuario: usuarioData.usuarioNombre,
        timestamp: new Date(),
      })
    } catch {
      router.push('/personal-municipal/login')
    }
  }, [router])

  const validarPaso = (): boolean => {
    if (paso === 1) {
      return !!(formData.paso1.tipoProcedimiento && formData.paso1.quienPresenta)
    }
    if (paso === 2) {
      // Validar datos del titular (siempre obligatorio)
      const titularValido =
      formData.paso2.titular.tipoDoc &&
      formData.paso2.titular.numero &&
      formData.paso2.titular.nombres &&
      formData.paso2.titular.domicilio &&
      formData.paso2.titular.telefono &&
      formData.paso2.titular.correo

      // Si quienPresenta !== 'titular', también se requieren datos del representante/apoderado
      if (formData.paso1.quienPresenta !== 'titular') {
        const solicitanteValido =
          formData.paso2.solicitante.tipoDoc && formData.paso2.solicitante.numero && formData.paso2.solicitante.nombres

        return titularValido && solicitanteValido
      }

      return titularValido
    }
    if (paso === 3) {
      return !!(formData.paso3.direccion && 
                formData.paso3.area && 
                formData.paso3.noPisos && 
                formData.paso3.tieneSotano !== '' && 
                formData.paso3.estaDentroGaleria !== '' && 
                formData.paso3.almacenaMateriales !== '' && 
                formData.paso3.utilizaGLP !== '')
    }
    if (paso === 4) {
      return !!formData.paso4.giroActividad
    }
    if (paso === 5) {
      // ARQ-008: Ambas declaraciones son obligatorias
      const requiereITSE = formData.paso3.area && formData.paso3.noPisos ? (() => {
        const nivelRiesgo = calcularNivelRiesgo({
          areaMts2: Number(formData.paso3.area),
          numeroPisos: Number(formData.paso3.noPisos),
          tieneGLP: formData.paso4.otrosFlags?.tieneGLP || false,
          tieneCaldero: formData.paso4.otrosFlags?.tieneCaldero || false,
          tieneUsuariosNoAutosuficientes: formData.paso4.otrosFlags?.tieneUsuarios || false,
        })
        const requisito = determinarRequisitoITSE(nivelRiesgo)
        return requisito.requiereItsePreviaoObl
      })() : false

      // Declaración jurada general siempre obligatoria
      if (!formData.paso5.declaracionJuradaAceptada) return false
      
      // Si requiere ITSE, también requiere declaración de condiciones de seguridad
      if (requiereITSE && !formData.paso5.declaracionSeguridadAceptada) return false

      return true
    }
    return true
  }

  const handleSiguiente = () => {
    if (validarPaso()) {
      if (paso < 5) {
        setPaso(paso + 1)
      }
    }
  }

  const handleAnterior = () => {
    if (paso > 1) {
      setPaso(paso - 1)
    }
  }

  const handleConfirmar = async () => {
    if (!validarPaso()) {
      setError('Debe aceptar la declaración jurada para continuar')
      return
    }

    setCreando(true)
    setError('')

    try {
      const response = await fetch('/api/solicitud/crear-ventanilla', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formData,
          usuarioId: usuario?.id,
        }),
      })

      if (response.ok) {
        const data = await response.json()

        console.log('[v0] Auditoria: SOLICITUD_VENTANILLA_CREADA', {
          usuario: usuario?.usuarioNombre,
          numeroExpediente: data.numeroExpediente,
          timestamp: new Date(),
        })

        router.push(`/interno/expediente?id=${data.expedienteId}`)
      } else {
        setError('Error al crear la solicitud. Intenta nuevamente.')
      }
    } catch (err) {
      console.error('Error:', err)
      setError('Error al crear la solicitud')
    } finally {
      setCreando(false)
    }
  }

  if (cargando || !usuario) return null

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Encabezado */}
      <header className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => router.push('/interno/dashboard')} variant="ghost" className="text-white hover:bg-green-500">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Registrar Nueva Solicitud</h1>
                <p className="text-green-100 text-sm">Canal: Ventanilla (Presencial)</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-green-100">Paso {paso} de 5</p>
              <p className="text-xs text-green-200">({usuario.usuarioNombre})</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progreso */}
        <div className="mb-8">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(p => (
              <div key={p} className="flex-1">
                <div className={`h-2 rounded-full transition-colors ${p <= paso ? 'bg-green-600' : 'bg-gray-200'}`} />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs font-semibold text-gray-600">
            <span>Trámite</span>
            <span>Titular</span>
            <span>Establecimiento</span>
            <span>Actividad</span>
            <span>Documentos</span>
          </div>
        </div>

        {error && (
          <Card className="border-0 shadow-md mb-6 bg-red-50 border-l-4 border-red-600">
            <CardContent className="p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Paso 1: Identificación del trámite */}
        {paso === 1 && (
          <Card className="border-0 shadow-md bg-white">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">Paso 1: Identificación del Trámite</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Tipo de procedimiento</label>
                <div className="space-y-2">
                  {['licencia_funcionamiento', 'itse', 'licencia_itse'].map(tipo => (
                    <label key={tipo} className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="tipoProcedimiento"
                        value={tipo}
                        checked={formData.paso1.tipoProcedimiento === (tipo as any)}
                        onChange={e =>
                          setFormData(prev => ({
                            ...prev,
                            paso1: { ...prev.paso1, tipoProcedimiento: e.target.value as any },
                          }))
                        }
                      />
                      <span className="font-medium text-gray-900">
                        {tipo === 'licencia_funcionamiento' ? 'Licencia de Funcionamiento' : tipo === 'itse' ? 'ITSE' : 'Licencia + ITSE'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">¿Quién presenta?</label>
                <div className="space-y-2">
                  {['titular', 'representante', 'apoderado'].map(tipo => (
                    <label key={tipo} className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="quienPresenta"
                        value={tipo}
                        checked={formData.paso1.quienPresenta === (tipo as any)}
                        onChange={e =>
                          setFormData(prev => ({
                            ...prev,
                            paso1: { ...prev.paso1, quienPresenta: e.target.value as any },
                          }))
                        }
                      />
                      <span className="font-medium text-gray-900 capitalize">{tipo}</span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Paso 2: Datos del Titular y del Representante/Apoderado */}
        {paso === 2 && (
          <Card className="border-0 shadow-md bg-white">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">
                Paso 2: Datos {formData.paso1.quienPresenta === 'titular' ? 'del Titular' : 'del Titular y del Representante/Apoderado'}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* SIEMPRE: Sección 1 - Datos del Titular */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4 text-lg">Datos del Titular</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de documento</label>
                    <select
                      value={formData.paso2.titular.tipoDoc}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          paso2: {
                            ...prev.paso2,
                            titular: { ...prev.paso2.titular, tipoDoc: e.target.value as any },
                          },
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                    >
                      <option value="">Selecciona...</option>
                      <option value="DNI">DNI</option>
                      <option value="CE">Carné de Extranjería</option>
                      <option value="RUC">RUC</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">N° Documento</label>
                    <Input
                      value={formData.paso2.titular.numero}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          paso2: { ...prev.paso2, titular: { ...prev.paso2.titular, numero: e.target.value } },
                        }))
                      }
                      placeholder="12345678"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nombres y Apellidos</label>
                  <Input
                    value={formData.paso2.titular.nombres}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        paso2: { ...prev.paso2, titular: { ...prev.paso2.titular, nombres: e.target.value } },
                      }))
                    }
                    placeholder="Ej: Juan Pérez García"
                  />
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Domicilio del Titular *</label>
                  <Input
                    value={formData.paso2.titular.domicilio}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        paso2: { ...prev.paso2, titular: { ...prev.paso2.titular, domicilio: e.target.value } },
                      }))
                    }
                    placeholder="Ej.: Av. Grau 123, Castilla"
                    maxLength={150}
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.paso2.titular.domicilio.length}/150 caracteres</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono</label>
                    <Input
                      value={formData.paso2.titular.telefono}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          paso2: { ...prev.paso2, titular: { ...prev.paso2.titular, telefono: e.target.value } },
                        }))
                      }
                      placeholder="987654321"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Correo</label>
                    <Input
                      type="email"
                      value={formData.paso2.titular.correo}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          paso2: { ...prev.paso2, titular: { ...prev.paso2.titular, correo: e.target.value } },
                        }))
                      }
                      placeholder="juan@example.com"
                    />
                  </div>
                </div>
              </div>

              {/* CONDICIONAL: Sección 2 - Datos del Representante Legal o Apoderado */}
              {formData.paso1.quienPresenta && formData.paso1.quienPresenta !== 'titular' && (
                <div className="border-t pt-6 bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-gray-900 mb-4 text-lg">
                    Datos del {formData.paso1.quienPresenta === 'representante' ? 'Representante Legal' : 'Apoderado'}
                  </h3>
                  <p className="text-sm text-blue-900 mb-4">
                    Como el {formData.paso1.quienPresenta === 'representante' ? 'representante legal' : 'apoderado'} es quien presenta la solicitud, completa sus datos a continuación.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de documento</label>
                      <select
                        value={formData.paso2.solicitante.tipoDoc}
                        onChange={e =>
                          setFormData(prev => ({
                            ...prev,
                            paso2: {
                              ...prev.paso2,
                              solicitante: { ...prev.paso2.solicitante, tipoDoc: e.target.value as any },
                            },
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                      >
                        <option value="">Selecciona...</option>
                        <option value="DNI">DNI</option>
                        <option value="CE">Carné de Extranjería</option>
                        <option value="RUC">RUC</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">N° Documento</label>
                      <Input
                        value={formData.paso2.solicitante.numero}
                        onChange={e =>
                          setFormData(prev => ({
                            ...prev,
                            paso2: {
                              ...prev.paso2,
                              solicitante: { ...prev.paso2.solicitante, numero: e.target.value },
                            },
                          }))
                        }
                        placeholder="12345678"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Nombres Completos</label>
                    <Input
                      value={formData.paso2.solicitante.nombres}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          paso2: {
                            ...prev.paso2,
                            solicitante: { ...prev.paso2.solicitante, nombres: e.target.value },
                          },
                        }))
                      }
                      placeholder="Ej: María García López"
                    />
                  </div>
                  
                  {/* Campo de relación pre-llenado y deshabilitado */}
                  <div className="mt-4 p-3 bg-white rounded border border-green-300">
                    <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Relación con el Titular</p>
                    <p className="text-lg font-bold text-green-700">
                      {formData.paso1.quienPresenta === 'representante' ? 'Representante Legal' : 'Apoderado'}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Pre-llenado automáticamente según tu selección en el Paso 1. Presiona "Continuar" para proceder.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Paso 3: Datos del Establecimiento */}
        {paso === 3 && (
          <Card className="border-0 shadow-md bg-white">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">Paso 3: Datos del Establecimiento</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Dirección</label>
                <Input
                  value={formData.paso3.direccion}
                  onChange={e => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, direccion: e.target.value } }))}
                  placeholder="Av. Principal 123, Lima"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Referencia</label>
                <Input
                  value={formData.paso3.referencia}
                  onChange={e => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, referencia: e.target.value } }))}
                  placeholder="Cerca de..."
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Área (m²)</label>
                  <Input
                    type="number"
                    value={formData.paso3.area}
                    onChange={e => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, area: e.target.value as any } }))}
                    placeholder="150"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Aforo</label>
                  <Input
                    type="number"
                    value={formData.paso3.aforo}
                    onChange={e => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, aforo: e.target.value as any } }))}
                    placeholder="50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nº Pisos</label>
                  <Input
                    type="number"
                    value={formData.paso3.noPisos}
                    onChange={e => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, noPisos: e.target.value as any } }))}
                    placeholder="2"
                  />
                </div>
              </div>

              {/* Campos booleanos - Características del establecimiento */}
              <div className="border-t pt-4 mt-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Características del Establecimiento</h3>

                {/* ¿Cuenta con sótano? */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">¿Cuenta con sótano? *</label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="tieneSotano"
                        value="true"
                        checked={formData.paso3.tieneSotano === true}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, tieneSotano: true } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Sí</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="tieneSotano"
                        value="false"
                        checked={formData.paso3.tieneSotano === false}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, tieneSotano: false } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">No</span>
                    </label>
                  </div>
                </div>

                {/* ¿Se encuentra dentro de galería o centro comercial? */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">¿Se encuentra dentro de galería o centro comercial? *</label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="estaDentroGaleria"
                        value="true"
                        checked={formData.paso3.estaDentroGaleria === true}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, estaDentroGaleria: true } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Sí</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="estaDentroGaleria"
                        value="false"
                        checked={formData.paso3.estaDentroGaleria === false}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, estaDentroGaleria: false } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">No</span>
                    </label>
                  </div>
                </div>

                {/* ¿Almacena materiales inflamables? */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">¿Almacena materiales inflamables? *</label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="almacenaMateriales"
                        value="true"
                        checked={formData.paso3.almacenaMateriales === true}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, almacenaMateriales: true } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Sí</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="almacenaMateriales"
                        value="false"
                        checked={formData.paso3.almacenaMateriales === false}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, almacenaMateriales: false } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">No</span>
                    </label>
                  </div>
                </div>

                {/* ¿Utiliza balón de gas o sistema GLP? */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">¿Utiliza balón de gas o sistema GLP? *</label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="utilizaGLP"
                        value="true"
                        checked={formData.paso3.utilizaGLP === true}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, utilizaGLP: true } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Sí</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="utilizaGLP"
                        value="false"
                        checked={formData.paso3.utilizaGLP === false}
                        onChange={() => setFormData(prev => ({ ...prev, paso3: { ...prev.paso3, utilizaGLP: false } }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">No</span>
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Paso 4: Actividad y Giro */}
        {paso === 4 && (
          <Card className="border-0 shadow-md bg-white">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">Paso 4: Actividad y Giro Comercial</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Giro Principal de Actividad</label>
                <Input
                  value={formData.paso4.giroActividad}
                  onChange={e => setFormData(prev => ({ ...prev, paso4: { ...prev.paso4, giroActividad: e.target.value } }))}
                  placeholder="Ej: Restaurante, Farmacia, Salón de belleza"
                />
              </div>
              <div>
                <label className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={formData.paso4.relacionadoSalud}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        paso4: { ...prev.paso4, relacionadoSalud: e.target.checked },
                      }))
                    }
                  />
                  <span className="font-medium text-gray-900">¿Está relacionado con salud?</span>
                </label>
              </div>
              <div>
                <label className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={formData.paso4.requiereAutorizacionSectorial}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        paso4: { ...prev.paso4, requiereAutorizacionSectorial: e.target.checked },
                      }))
                    }
                  />
                  <span className="font-medium text-gray-900">¿Requiere autorización sectorial?</span>
                </label>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Información ITSE Automática (ARQ-003) - Se muestra después de paso 4 */}
        {paso >= 4 && formData.paso3.area && formData.paso3.noPisos && (
          (() => {
            const nivelRiesgo = calcularNivelRiesgo({
              areaMts2: Number(formData.paso3.area),
              numeroPisos: Number(formData.paso3.noPisos),
              tieneGLP: formData.paso4.otrosFlags?.tieneGLP || false,
              tieneCaldero: formData.paso4.otrosFlags?.tieneCaldero || false,
              tieneUsuariosNoAutosuficientes: formData.paso4.otrosFlags?.tieneUsuarios || false,
            })
            const requisitoITSE = determinarRequisitoITSE(nivelRiesgo)

            return (
              <div>
                <Card
                  className={`border-0 shadow-md border-l-4 ${requisitoITSE.requiereItsePreviaoObl ? 'bg-red-50 border-red-600' : requisitoITSE.requiere === 'ITSE_POSTERIOR' ? 'bg-yellow-50 border-yellow-600' : 'bg-green-50 border-green-600'}`}
                >
                  <CardHeader className="pb-3 border-b">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{requisitoITSE.icono}</span>
                      <CardTitle className="text-lg">{requisitoITSE.titulo}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3">
                    <p className="text-sm text-gray-900">{requisitoITSE.mensaje}</p>

                    {requisitoITSE.tieneAdvertencia && requisitoITSE.advertencia && (
                      <div className="p-3 bg-white rounded border-l-4 border-red-600 flex gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm font-semibold text-red-900">{requisitoITSE.advertencia}</p>
                      </div>
                    )}

                    <div className="p-3 bg-white rounded text-xs text-gray-600">
                      <p>
                        <strong>Nivel de riesgo calculado:</strong> {nivelRiesgo}
                      </p>
                      <p className="mt-1">
                        <strong>Área:</strong> {formData.paso3.area} m² | <strong>Pisos:</strong> {formData.paso3.noPisos}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* UX-002: Información Transparente sobre Plazos - Solo si requiere ITSE previa */}
                {requisitoITSE.requiereItsePreviaoObl && (
                  <Card className="border-0 shadow-md bg-blue-50 border-l-4 border-blue-600 mt-4">
                    <CardHeader className="pb-3 border-b">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-600" />
                        <CardTitle className="text-lg text-blue-900">Sobre el tiempo de su trámite</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-3">
                      <p className="text-sm text-blue-900 leading-relaxed">
                        Debido a que su establecimiento requiere una inspección técnica previa (ITSE), la licencia será emitida una vez que la inspección obtenga resultado favorable.
                      </p>
                      <p className="text-sm text-blue-900 leading-relaxed">
                        Será notificado oportunamente sobre el resultado.
                      </p>
                      <div className="p-3 bg-white/60 rounded text-xs text-blue-800">
                        <p>
                          💡 Esto es parte del proceso de protección de la seguridad en edificaciones. No es un paso adicional, sino una verificación que se realiza en paralelo.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )
          })()
        )}

        {/* Paso 5: Confirmación */}
        {paso === 5 && (
          <Card className="border-0 shadow-md bg-white">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">Paso 5: Confirmación y Envío</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900 font-semibold mb-2">Resumen de la solicitud:</p>
                <div className="text-sm text-blue-800 space-y-1 ml-4 list-disc">
                  <li>Trámite: {formData.paso1.tipoProcedimiento}</li>
                  <li>Titular: {formData.paso2.titular.nombres}</li>
                  <li>Dirección: {formData.paso3.direccion}</li>
                  <li>Giro: {formData.paso4.giroActividad}</li>
                  <li>Canal: Ventanilla (Presencial)</li>
                </div>
              </div>

              {/* ARQ-008: Declaración Jurada */}
              <div className="space-y-4 pt-4 border-t border-gray-200">
                <h3 className="font-semibold text-gray-900">Declaraciones Juradas</h3>
                
                {/* Primera declaración: Información */}
                <label className="flex items-start gap-3 p-4 border-2 border-gray-200 rounded cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="checkbox"
                    checked={formData.paso5.declaracionJuradaAceptada}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        paso5: { ...prev.paso5, declaracionJuradaAceptada: e.target.checked },
                      }))
                    }
                    className="mt-1 flex-shrink-0"
                  />
                  <span className="text-sm text-gray-900">
                    <span className="font-semibold">Declaración Jurada:</span> Declaro bajo juramento que la información proporcionada es veraz y correcta. Asimismo, entiendo que deberé proporcionar información adicional si es requerida.
                  </span>
                </label>

                {/* Segunda declaración: Condiciones de Seguridad (si aplica ITSE) */}
                {(() => {
                  if (!formData.paso3.area || !formData.paso3.noPisos) return null
                  const nivelRiesgo = calcularNivelRiesgo({
                    areaMts2: Number(formData.paso3.area),
                    numeroPisos: Number(formData.paso3.noPisos),
                    tieneGLP: formData.paso4.otrosFlags?.tieneGLP || false,
                    tieneCaldero: formData.paso4.otrosFlags?.tieneCaldero || false,
                    tieneUsuariosNoAutosuficientes: formData.paso4.otrosFlags?.tieneUsuarios || false,
                  })
                  const requisito = determinarRequisitoITSE(nivelRiesgo)
                  
                  if (!requisito.requiereItsePreviaoObl) return null

                  return (
                    <label className="flex items-start gap-3 p-4 border-2 border-red-200 rounded cursor-pointer hover:bg-red-50 transition bg-red-50">
                      <input
                        type="checkbox"
                        checked={formData.paso5.declaracionSeguridadAceptada}
                        onChange={e =>
                          setFormData(prev => ({
                            ...prev,
                            paso5: { ...prev.paso5, declaracionSeguridadAceptada: e.target.checked },
                          }))
                        }
                        className="mt-1 flex-shrink-0"
                      />
                      <span className="text-sm text-gray-900">
                        <span className="font-semibold">Declaración de Condiciones de Seguridad:</span> Declaro que el establecimiento cumple con las condiciones básicas de seguridad en edificaciones.
                      </span>
                    </label>
                  )
                })()}
              </div>

              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <p className="text-sm font-semibold text-green-900 mb-2">Al confirmar:</p>
                <ul className="text-sm text-green-800 space-y-1 ml-4 list-disc">
                  <li>Se generará automáticamente el número de expediente</li>
                  <li>El estado será: INGRESADO</li>
                  <li>Aparecerá en la bandeja de ingreso para evaluación</li>
                  <li>Podrás ver el detalle completo del expediente</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Botones de navegación */}
        <div className="flex gap-3 justify-between mt-8">
          <Button
            onClick={handleAnterior}
            variant="outline"
            disabled={paso === 1 || creando}
            className="px-6 bg-transparent"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Anterior
          </Button>

          {paso < 5 ? (
            <Button onClick={handleSiguiente} disabled={!validarPaso() || creando} className="px-8 bg-green-600 hover:bg-green-700 text-white">
              Siguiente
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleConfirmar}
              disabled={!validarPaso() || creando}
              className="px-8 bg-green-600 hover:bg-green-700 text-white gap-2"
            >
              <Check className="w-4 h-4" />
              {creando ? 'Creando solicitud...' : 'Confirmar y Crear'}
            </Button>
          )}
        </div>
      </div>
    </main>
  )
}
