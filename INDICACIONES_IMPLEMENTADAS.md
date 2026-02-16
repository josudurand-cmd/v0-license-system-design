/**
 * ============================================================================
 * IMPLEMENTACIÓN DE LAS 5 INDICACIONES PARA MÓDULO ADMIN
 * ============================================================================
 * 
 * INDICACIÓN 1: Unificación de Flujo
 * ─────────────────────────────────────
 * ✓ El módulo "Registrar Nueva Solicitud" del administrador utiliza EXACTAMENTE 
 *   el mismo flujo y motor de reglas del módulo ciudadano.
 * ✓ Reutiliza los mismos componentes: Paso1, Paso2, Paso3, Paso4, Paso5
 * ✓ Reutiliza el motor de requisitos: generarRequisitos() desde requisitosEngine
 * ✓ Reutiliza cálculo de riesgo: calcularNivelRiesgo() desde wizard-utils
 * ✓ ÚNICA DIFERENCIA: canal_ingreso se establece automáticamente a "ventanilla"
 * 
 * Archivos:
 * - /app/interno/registro-solicitud/page.tsx - Admin form reutiliza Paso1-5
 * - /lib/types.ts - Agregado _metadata con canalIngreso para tracking
 * 
 * ─────────────────────────────────────────────────────────────────────────────
 * 
 * INDICACIÓN 2: Modelo Único de Expediente
 * ──────────────────────────────────────────
 * ✓ Centralización en ExpedienteData (heredado de tipos existentes)
 * ✓ Estructura unificada:
 *   - numeroExpediente: ID único
 *   - canalIngreso: 'web' | 'ventanilla' (INDICACIÓN 1)
 *   - datosCompletos: WizardFormData (datos del procedimiento)
 *   - documentosAdjuntados: array de documentos
 *   - requisitosDinamicos: requisitos generados automáticamente
 *   - estado: 'ingresado', 'en_revision', 'observado', 'subsanado', 'aprobado', 'archivado', 'rechazado'
 *   - movimientos: historial de cambios con trazabilidad
 * 
 * ✓ Servicio centralizado: /lib/services/expedienteService.ts
 *   - crearExpediente()
 *   - cambiarEstadoExpediente()
 *   - agregarObservacionExpediente()
 *   - adjuntarDocumento()
 *   - validarExpedienteParaEnvio()
 *   - obtenerTrazabilidad()
 *   - validarCambioRiesgo()
 *   - calcularPlazoSubsanacion()
 * 
 * ✓ Todas las pantallas leen/escriben en el mismo objeto ExpedienteData
 * 
 * Archivos:
 * - /lib/services/expedienteService.ts - Servicio centralizado
 * 
 * ─────────────────────────────────────────────────────────────────────────────
 * 
 * INDICACIÓN 3: Motor Automático de Requisitos
 * ──────────────────────────────────────────────
 * ✓ Ya implementado en requisitosEngine.ts (creado en iteración anterior)
 * ✓ Función: generarRequisitos(expedienteInput)
 * ✓ Evaluación automática de:
 *   - Área del establecimiento
 *   - Aforo (capacidad de personas)
 *   - Pisos
 *   - Condiciones especiales (sótano, galería, GLP, inflamables)
 * ✓ Determinación automática de nivel de riesgo
 * ✓ Determinación automática de modalidad ITSE (tipo_a, tipo_b, tipo_c)
 * ✓ Generación automática de lista de documentos obligatorios por origen:
 *   - 'general': requisitos siempre (solicitud, documento, recibo)
 *   - 'riesgo': basado en nivel (bajo/medio/alto/muy_alto)
 *   - 'representacion': si hay representante o apoderado
 *   - 'actividad': basado en giro (restaurante, farmacia, gasolinera)
 *   - 'salud': si está relacionado con actividades de salud
 *   - 'sectorial': si requiere autorización sectorial
 *   - 'itse': si es procedimiento ITSE
 * ✓ Mensaje legal: "Clasificación preliminar sujeta a validación municipal"
 *   - Mostrado en Paso4 y Paso5
 * 
 * Archivos:
 * - /lib/services/requisitosEngine.ts - Motor implementado
 * - /components/wizard-paso4.tsx - Legal disclaimer en Paso4
 * - /components/wizard-paso5.tsx - Legal disclaimer en Paso5
 * 
 * ─────────────────────────────────────────────────────────────────────────────
 * 
 * INDICACIÓN 4: Sincronización de Buscador
 * ──────────────────────────────────────────
 * ✓ Módulo "Buscar Expediente" del administrador simula la misma lógica del ciudadano
 * ✓ Funcionalidades:
 *   - Filtrado por estado (ingresado, en_revision, observado, subsanado, aprobado, archivado, rechazado)
 *   - Filtrado por fecha (desde/hasta)
 *   - Filtrado por tipo de procedimiento (licencia_funcionamiento, itse)
 *   - Filtrado por nivel de riesgo (bajo, medio, alto, muy_alto)
 *   - Filtrado por canal de ingreso (web, ventanilla)
 *   - Búsqueda por número de expediente
 *   - Búsqueda por DNI/RUC del solicitante
 * ✓ Visualización completa de expediente:
 *   - Información del titular
 *   - Datos del establecimiento
 *   - Clasificación de riesgo
 *   - Documentos adjuntados
 *   - Requisitos
 *   - Estado actual
 * ✓ Trazabilidad de cambios:
 *   - Historial completo de movimientos (crear, cambiar estado, observar, etc.)
 *   - Por cada evento: fecha, hora, usuario, tipo usuario, descripción, observaciones
 * ✓ Estadísticas en dashboard:
 *   - Total de expedientes
 *   - Pendientes de revisión
 *   - Observados
 *   - Requieren ITSE
 * ✓ Exportación a CSV
 * 
 * Archivos:
 * - /lib/services/busquedaExpedienteService.ts - Servicio de búsqueda
 * - /components/buscador-expedientes.tsx - Componente con filtros
 * - /components/detalle-expediente.tsx - Visualización de expediente completo
 * - /app/interno/buscar-expediente/page.tsx - Página admin para búsqueda
 * 
 * ─────────────────────────────────────────────────────────────────────────────
 * 
 * INDICACIÓN 5: Validaciones Profesionales
 * ──────────────────────────────────────────
 * ✓ No permitir enviar sin todos los documentos obligatorios:
 *   - Se valida contra requisitos.filter(r => r.obligatorio)
 *   - Bloqueo en handleSubmit de wizard-form.tsx y admin form
 *   - Validación visual en Paso5
 * 
 * ✓ No permitir modificar riesgo manualmente:
 *   - Función validarCambioRiesgo() retorna true solo si estado === 'ingresado'
 *   - UI muestra advertencia si no se puede cambiar
 *   - Nivel de riesgo calculado automáticamente por motor
 * 
 * ✓ Generar número de expediente automático:
 *   - Función generarNumeroExpediente() en wizard-utils.ts
 *   - Formato: YYYY-NNNNN (ej: 2024-00001)
 *   - Único e inmutable
 * 
 * ✓ Registrar fecha y hora de cada movimiento:
 *   - MovimientoExpediente contiene:
 *     - id: único
 *     - fecha: timestamp completo (Date)
 *     - estado: del expediente en ese momento
 *     - usuario: quién realizó la acción
 *     - tipoUsuario: 'ciudadano', 'interno', 'sistema'
 *     - accion: tipo de operación
 *     - descripcion: texto legible
 *     - observaciones: detalles adicionales
 *     - documentosRevisados: qué documentos fueron revisados
 * 
 * ✓ Simular estados reales con workflow:
 *   - 'ingresado': Solicitud creada/registrada (inicial)
 *   - 'en_revision': Personal municipal está revisando (admin auto-cambia aquí)
 *   - 'observado': Se encontraron observaciones/rechazos
 *   - 'subsanado': Ciudadano subsanó observaciones
 *   - 'aprobado': Aprobado por personal municipal
 *   - 'archivado': Expediente archivado (final)
 *   - 'rechazado': Rechazado definitivamente (final)
 * 
 * ✓ Controles en componentes:
 *   - detalle-expediente.tsx: Validaciones visuales, solo cambiar estado si es válido
 *   - Plazo de subsanación: Calcula 10 días desde observación
 *   - Advertencias profesionales cuando faltan documentos
 * 
 * Archivos:
 * - /lib/services/expedienteService.ts - Funciones de validación
 * - /components/detalle-expediente.tsx - UI con validaciones
 * - /app/interno/registro-solicitud/page.tsx - Validación en admin
 * - /components/wizard-form.tsx - Validación en ciudadano
 * 
 * ─────────────────────────────────────────────────────────────────────────────
 * 
 * RESUMEN DE FLUJO UNIFICADO
 * ──────────────────────────────
 * 
 * CIUDADANO:
 * 1. Accede a /ciudadano/solicitud/nuevo
 * 2. Completa Paso 1-5 (los mismos componentes)
 * 3. Motor calcula riesgo → Genera requisitos automáticamente
 * 4. Adjunta documentos según requisitos motor
 * 5. Envía solicitud → Se crea ExpedienteData con canal='web'
 * 6. Expediente nace en estado 'ingresado'
 * 7. Puede buscar en /ciudadano/consultar-expediente
 * 
 * ADMINISTRADOR - Registrar:
 * 1. Accede a /interno/registro-solicitud
 * 2. REUTILIZA mismo Paso 1-5 (componentes idénticos)
 * 3. REUTILIZA motor de riesgo y requisitos (funciones idénticas)
 * 4. Registra la solicitud en ventanilla (persona física presente)
 * 5. Envía solicitud → Se crea ExpedienteData con canal='ventanilla'
 * 6. Expediente nace en estado 'en_revision' (admin ya la revisó presencialmente)
 * 7. Historial registra movimiento de creación
 * 
 * ADMINISTRADOR - Buscar:
 * 1. Accede a /interno/buscar-expediente
 * 2. Busca con filtros (estado, fecha, tipo, riesgo, canal)
 * 3. Visualiza expediente completo (datos, documentos, requisitos)
 * 4. VE TRAZABILIDAD completa de cambios
 * 5. Puede ver historial de movimientos por cada acción
 * 6. Exporta a CSV si es necesario
 * 
 * VALIDACIONES APLICADAS EN TODO LADO:
 * - No se envía sin documentos obligatorios
 * - Riesgo no puede cambiar manualmente
 * - Cada acción queda registrada con fecha/hora/usuario
 * - Estados siguen workflow municipal real
 * 
 * ─────────────────────────────────────────────────────────────────────────────
 * 
 * ARCHIVOS CREADOS/MODIFICADOS
 * 
 * CREADOS:
 * ✓ /lib/services/expedienteService.ts - Modelo y servicios de expediente
 * ✓ /lib/services/busquedaExpedienteService.ts - Búsqueda y filtros
 * ✓ /components/buscador-expedientes.tsx - UI para buscar
 * ✓ /components/detalle-expediente.tsx - UI para ver detalles con trazabilidad
 * ✓ /app/interno/buscar-expediente/page.tsx - Página de búsqueda admin
 * 
 * MODIFICADOS:
 * ✓ /lib/types.ts - Agregado _metadata a WizardFormData
 * ✓ /app/interno/registro-solicitud/page.tsx - Refactored a usar wizard + motor centralizado
 * ✓ /components/wizard-paso4.tsx - Agregado legal disclaimer
 * ✓ /components/wizard-paso5.tsx - Integración con motor (iteración anterior)
 * 
 * ─────────────────────────────────────────────────────────────────────────────
 */
