# UI-003: Registro de Solicitud (Wizard de 5 Pasos)

## Resumen
Sistema completo de wizard para capturar información de nuevas solicitudes de Licencia de Funcionamiento. Incluye validación progresiva, cálculo dinámico de requisitos, y auditoría completa de todo el proceso.

## Ubicación
- **Ruta**: `/ciudadano/solicitud/nuevo`
- **Componente principal**: `/components/wizard-form.tsx`
- **Componentes paso a paso**: `/components/wizard-paso1.tsx` a `/components/wizard-paso5.tsx`
- **Confirmación**: `/components/confirmacion-registro.tsx`

## Estructura del Wizard

### Paso 1: Identificación del Trámite
**Objetivo**: Determinar tipo de solicitud y persona.

**Campos**:
- Tipo de procedimiento: Licencia de Funcionamiento / ITSE
- Tipo de persona: Persona Natural / Persona Jurídica
- Quién presenta: Titular / Representante / Apoderado

**Salida**:
- Marca: `canal_ingreso = WEB`
- Marca: `creado_por_tipo = ADMINISTRADO`

---

### Paso 2: Datos del Titular y Solicitante
**Objetivo**: Capturar información de contacto y representación.

**Campos Titular**:
- Tipo de documento (DNI/CE/RUC)
- Número de documento
- Nombres o razón social
- Teléfono
- Correo electrónico

**Campos Solicitante** (si es distinto):
- Tipo de documento
- Número
- Nombres
- Relación (representante/apoderado)

**Validaciones**:
- Al menos un medio de contacto obligatorio (correo o teléfono)
- Titular ≠ Solicitante permitido

---

### Paso 3: Datos del Establecimiento
**Objetivo**: Capturar ubicación y características que afectan requisitos e ITSE.

**Campos**:
- Dirección completa (obligatorio)
- Referencia (opcional)
- Área del local en m² (obligatorio, > 0)
- Aforo (número de personas)
- Número de pisos
- Área total
- Uso del local (Comercial/Industrial/Residencial/Mixto)

**Validaciones**:
- Área > 0
- Dirección no vacía

---

### Paso 4: Actividad/Giro y Condiciones
**Objetivo**: Determinar requisitos, nivel de riesgo ITSE y procedimiento TUPA.

**Campos**:
- Giro/actividad principal (selecciona del catálogo)
- Actividades secundarias (checkboxes múltiples)
- ¿Relacionado a salud? (sí/no)
- ¿Requiere autorización sectorial? (sí/no)

**Cálculo Dinámico**:
- Al seleccionar/cambiar giro → se recalculan requisitos en tiempo real
- Se determina `nivel_riesgo_itse` automáticamente
- Se generan listas de requisitos (generales, especiales, ITSE)

**Preview**: Muestra requisitos calculados antes de avanzar

---

### Paso 5: Documentos y Envío
**Objetivo**: Validar y recopilar documentación, y permitir envío.

**Componentes**:

1. **Checklist Dinámico**: Todos los requisitos calculados en Paso 4 aparecen aquí
2. **Carga de Archivos**:
   - Tipos permitidos: PDF, JPG, PNG, DOC, DOCX
   - Límite: 10 MB por archivo
   - Soporte para múltiples archivos por requisito
   - Validación con mensaje claro si hay error
3. **Declaración Jurada**: Checkbox obligatorio de aceptación
4. **Resumen**: Muestra
   - Total de requisitos
   - Documentos adjuntados
   - Pendientes
   - Estado de declaración jurada
5. **Botón Enviar**: Solo habilitado cuando:
   - Todos los requisitos obligatorios están adjuntos
   - Declaración jurada aceptada

---

## Funcionalidades Principales

### Validación por Paso
- Cada paso se valida antes de permitir continuar
- Mensajes de error claros y específicos
- Se previene avance si hay datos incompletos

### Guardado de Borrador
- Botón "Guardar Borrador" en cada paso
- Guarda automáticamente en `localStorage`
- Permite retomar más tarde (mismo navegador)
- Evento de auditoría: `REGISTRO_SOLICITUD_BORRADOR_GUARDADO`

### Cálculo Dinámico de Requisitos
- Función `calcularRequisitos()` en `lib/wizard-utils.ts`
- Recalcula cuando cambias Paso 3 o Paso 4
- Determina nivel de riesgo según giro y área
- Genera listas de requisitos (generales, especiales, ITSE)

### Auditoría Completa
**Eventos registrados**:
- `REGISTRO_SOLICITUD_INICIO`: Al cargar el wizard
- `REGISTRO_SOLICITUD_PASO_COMPLETADO`: Al completar cada paso
- `REGISTRO_SOLICITUD_BORRADOR_GUARDADO`: Al guardar borrador
- `DOCUMENTO_ADJUNTADO`: Cuando se carga un archivo
- `REGISTRO_SOLICITUD_ENVIADO`: Al enviar la solicitud final

**Datos registrados**: timestamp, IP, sesión, acción, detalles

### Generación de Expediente
**Al enviar**:
- Se genera `numero_expediente` único: `EXP-{YYYY}-{MM}-{ALEATORIO}`
- Se asigna estado: `PRESENTADO`
- Se registra `fecha_presentacion` y `hora_presentacion`
- Se genera `constancia_presentacion` (PDF/descargable)

---

## Archivos Creados

### Utilidades
- `/lib/types.ts` → **Actualizado** con tipos del wizard (WizardFormData, RequisitosDinamicos, ExpedienteData)
- `/lib/wizard-utils.ts` → Funciones de validación, cálculo de requisitos, generación de números, validación de archivos

### Componentes
- `/components/wizard-form.tsx` → Componente principal (manejo de estado, navegación, botones)
- `/components/wizard-paso1.tsx` → Paso 1: Identificación
- `/components/wizard-paso2.tsx` → Paso 2: Datos personales
- `/components/wizard-paso3.tsx` → Paso 3: Establecimiento
- `/components/wizard-paso4.tsx` → Paso 4: Actividad (con cálculo dinámico)
- `/components/wizard-paso5.tsx` → Paso 5: Documentos
- `/components/confirmacion-registro.tsx` → Pantalla de confirmación post-envío

### Páginas
- `/app/ciudadano/solicitud/nuevo/page.tsx` → **Actualizada** para usar WizardForm

---

## Flujo de Uso

1. Usuario hace clic en "Iniciar Trámite" desde portal
2. Accede a `/ciudadano/solicitud/nuevo`
3. Ve barra de progreso + Paso 1
4. Completa cada paso con validación
5. Puede guardar borrador en cualquier momento
6. Al completar Paso 5 y adjuntar documentos:
   - Acepta declaración jurada
   - Hace clic en "Enviar Solicitud"
7. Sistema:
   - Valida requisi tos vs. documentos
   - Genera número de expediente
   - Registra auditoría
   - Muestra confirmación con número
8. Usuario puede descargar constancia o consultar estado

---

## Criterios de Aceptación (QA)

- ✅ Se puede avanzar paso a paso con validación
- ✅ Se puede guardar borrador y retomar
- ✅ Requisitos se generan dinámicamente según Paso 3/4
- ✅ No permite enviar sin requisitos obligatorios adjuntos
- ✅ No permite enviar sin aceptar declaración jurada
- ✅ Al enviar genera número de expediente + constancia
- ✅ Guarda trazabilidad completa (auditoría + adjuntos)
- ✅ Validación de archivos (tamaño, tipo)
- ✅ Barra de progreso actualiza correctamente
- ✅ Mensajes de error claros en cada paso

---

## Próximas Integraciones

1. **Base de datos**: Guardar expedientes en Supabase
2. **API**: Endpoint para crear expediente
3. **File storage**: Guardar documentos en Vercel Blob
4. **Email**: Notificaciones al usuario
5. **PDF generation**: Generar constancia automáticamente
