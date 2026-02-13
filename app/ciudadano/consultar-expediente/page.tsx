'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import ConsultaForm from '@/components/consulta-form'
import ConsultaResultado from '@/components/consulta-resultado'
import { ExpedienteData } from '@/lib/types'

export default function ConsultarExpedientePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [expediente, setExpediente] = useState<ExpedienteData | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string>('')
  const [noEncontrado, setNoEncontrado] = useState(false)
  const [intentosFallidos, setIntentosFallidos] = useState(0)

  // Precargar numero_expediente desde URL (RB-CONS-05)
  useEffect(() => {
    const codigo = searchParams.get('codigo')
    if (codigo) {
      console.log('[v0] Precargar expediente desde URL:', codigo)
      // Setear estado precar­gado (opcional - depende de backend)
    }
  }, [searchParams])

  const handleBuscar = async (tipoDoc: string, numeroDoc: string, numeroExpediente: string) => {
    setCargando(true)
    setError('')
    setNoEncontrado(false)

    try {
      // Auditoría: CONSULTA_INTENTO
      console.log('[v0] Auditoria: CONSULTA_INTENTO', {
        tipoDoc,
        numeroDoc: numeroDoc.slice(0, 4) + '****', // Enmascarar
        numeroExpediente,
        timestamp: new Date(),
        ip: 'obtener-de-servidor',
      })

      // Simular búsqueda (en producción, ir al backend)
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Mock de expediente encontrado (90% de probabilidad)
      if (Math.random() < 0.9) {
        const mockExpediente: ExpedienteData = {
          id: 'exp-001',
          numeroExpediente,
          estado: ['PRESENTADO', 'EN_REVISION', 'OBSERVADO', 'APROBADO', 'EMITIDO'][Math.floor(Math.random() * 5)] as any,
          etapa: 'Evaluación interna',
          canalIngreso: 'WEB',
          creadoPorTipo: 'ADMINISTRADO',
          datos: {
            paso1: {
              tipoProcedimiento: 'licencia_funcionamiento',
              quienPresenta: 'titular',
            },
            paso2: {
              titular: {
                tipoDoc,
                numero: numeroDoc,
                nombres: 'Juan Pérez García',
                telefono: '987654321',
                correo: 'juan@example.com',
                domicilio: 'Av. Principal 123, Castilla',
              },
              solicitante: {
                tipoDoc: '',
                numero: '',
                nombres: '',
                celular: '',
                correo: '',
                relacion: '',
              },
            },
            paso3: {
              direccion: 'Av. Principal 123, Castilla',
              referencia: 'Frente al mercado',
              area: 50,
              aforo: 30,
              noPisos: 1,
              usoLocal: 'Comercio minorista',
              tieneSotano: false,
              estaDentroGaleria: false,
              almacenaMateriales: false,
              utilizaGLP: false,
            },
            paso4: {
              giroActividad: 'Comercio General',
              actividadesSecundarias: [],
              relacionadoSalud: false,
              requiereAutorizacionSectorial: false,
              otrosFlags: {},
            },
            paso5: {
              documentos: [],
              declaracionJuradaAceptada: true,
            },
          },
          requisitos: {
            generales: ['Documento de identidad', 'Comprobante de domicilio'],
            especiales: [],
            itse: [],
            proceduraTupaId: 'TUPA-001',
            nivelRiesgoITSE: 'bajo',
          },
          fechaPresentacion: new Date().toLocaleDateString('es-PE'),
          horaPresentacion: new Date().toLocaleTimeString('es-PE'),
          observaciones: [
            {
              id: 'obs-001',
              tipo: 'DOCUMENTO_RECHAZADO',
              titulo: 'Documento de identidad rechazado',
              descripcion: 'La copia del documento no es legible. Favor reenviar en mejor calidad.',
              accionRequerida: 'REEMPLAZAR',
              plazoResolucion: '5 días hábiles',
              fechaRegistro: new Date().toISOString(),
              estado: 'PENDIENTE',
            },
          ],
          historialEventos: [
            {
              id: 'evt-001',
              evento: 'PRESENTADO',
              descripcion: 'Solicitud presentada vía WEB',
              etapa: 'Ingreso',
              timestamp: new Date().toISOString(),
            },
            {
              id: 'evt-002',
              evento: 'EN_REVISION',
              descripcion: 'Solicitud en revisión interna',
              etapa: 'Evaluación',
              timestamp: new Date().toISOString(),
            },
          ],
          documentoEmitido:
            Math.random() < 0.3
              ? {
                  id: 'doc-001',
                  tipo: 'LICENCIA_FUNCIONAMIENTO',
                  numeroDocumento: 'LF-2024-000001',
                  fechaEmision: new Date().toISOString(),
                  codigoVerificacion: 'VER-ABC123XYZ',
                  url: '#',
                }
              : undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        setExpediente(mockExpediente)
        setIntentosFallidos(0)

        // Auditoría: CONSULTA_EXITOSA
        console.log('[v0] Auditoria: CONSULTA_EXITOSA', {
          numeroExpediente,
          estado: mockExpediente.estado,
          timestamp: new Date(),
        })
      } else {
        // No encontrado
        setNoEncontrado(true)
        setIntentosFallidos((prev) => prev + 1)

        // A2: Exceso de intentos
        if (intentosFallidos >= 4) {
          setError('Demasiados intentos. Intenta más tarde.')
        } else {
          setError('')
        }

        // Auditoría: CONSULTA_NO_ENCONTRADA
        console.log('[v0] Auditoria: CONSULTA_NO_ENCONTRADA', {
          numeroExpediente,
          intentos: intentosFallidos + 1,
          timestamp: new Date(),
        })
      }
    } catch (err) {
      // A3: Servicio caído
      setError('Servicio no disponible. Intenta más tarde.')
      console.error('[v0] Error en búsqueda:', err)
    } finally {
      setCargando(false)
    }
  }

  const handleSubsanar = () => {
    if (expediente) {
      console.log('[v0] Auditoria: CLICK_SUBSANAR', {
        numeroExpediente: expediente.numeroExpediente,
        timestamp: new Date(),
      })
      router.push(`/ciudadano/subsanar-expediente?codigo=${expediente.numeroExpediente}`)
    }
  }

  const handleDescargar = () => {
    if (expediente) {
      console.log('[v0] Auditoria: CLICK_DESCARGAR', {
        numeroExpediente: expediente.numeroExpediente,
        documentoId: expediente.documentoEmitido?.id,
        timestamp: new Date(),
      })
      // En producción: descargar documento
      alert('Descargando documento: ' + expediente.documentoEmitido?.numeroDocumento)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/municipalidad-castilla-logo.jpg"
              alt="Municipalidad de Castilla"
              className="w-16 h-16 rounded-full shadow-md"
            />
            <div className="flex-1">
              <p className="text-sm text-green-100">Municipalidad Distrital de Castilla</p>
              <h1 className="text-3xl font-bold">Consultar tu Expediente</h1>
              <p className="text-green-100 text-sm mt-1">
                Verifica el estado de tu solicitud de Licencia de Funcionamiento
              </p>
            </div>
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-green-600 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Formulario de búsqueda */}
        <ConsultaForm onBuscar={handleBuscar} cargando={cargando} error={error} />

        {/* No encontrado */}
        {noEncontrado && !cargando && (
          <div className="mt-6 p-6 bg-white rounded-lg shadow-lg border-l-4 border-red-500">
            <div className="flex gap-4">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-red-900 mb-2">No se encontró expediente</p>
                <p className="text-sm text-red-800 mb-4">
                  No se encontró un expediente con los datos ingresados. Verifica que el número de expediente y documento
                  sean correctos.
                </p>
                <p className="text-xs text-red-700">
                  Si aún tienes problemas, revisa el correo/celular usado al registrar o contacta con la municipalidad.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Resultado */}
        {expediente && !cargando && (
          <div className="mt-6">
            <ConsultaResultado expediente={expediente} onSubsanar={handleSubsanar} onDescargar={handleDescargar} />
          </div>
        )}

        {/* Cargando */}
        {cargando && (
          <div className="mt-6 p-8 text-center">
            <div className="inline-flex flex-col items-center">
              <div className="animate-spin mb-4">
                <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full"></div>
              </div>
              <p className="text-gray-700 font-medium">Buscando tu expediente...</p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
