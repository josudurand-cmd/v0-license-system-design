# Guía de Uso del Sistema Unificado

## Para el Ciudadano

### 1. Registrar Nueva Solicitud
- URL: `/ciudadano/solicitud/nuevo`
- Flujo: Paso 1 → Paso 5
- El motor de requisitos genera automáticamente los documentos obligatorios según:
  - Área del establecimiento
  - Aforo
  - Pisos
  - Sótano / Centro Comercial / GLP / Inflamables
  - Giro de la actividad
  - Actividades de salud
  - Autorización sectorial
- **Canal de ingreso:** Automáticamente "web"

### 2. Consultar Expediente
- URL: `/ciudadano/consultar-expediente`
- Búsqueda por número de expediente o DNI
- Visualiza:
  - Estado del expediente
  - Documentos adjuntados
  - Requisitos exigibles
  - Historial de movimientos

## Para el Administrador/Personal Municipal

### 1. Registrar Solicitud por Ventanilla
- URL: `/interno/registro-solicitud`
- Flujo: Exactamente igual al ciudadano (Paso 1 → Paso 5)
- Reutiliza:
  - Los mismos componentes (Paso1-Paso5)
  - El mismo motor de requisitos
  - El mismo motor de cálculo de riesgo
- **Única diferencia:** Canal de ingreso = "ventanilla"
- **Automático:** Al enviar, expediente pasa a estado "en_revision"

### 2. Buscar Expedientes
- URL: `/interno/buscar-expediente`
- Filtros disponibles:
  - Número de expediente
  - DNI/RUC del solicitante
  - Estado (ingresado, en_revision, observado, subsanado, aprobado, archivado, rechazado)
  - Fecha (desde/hasta)
  - Tipo de procedimiento (licencia, ITSE)
  - Nivel de riesgo (bajo, medio, alto, muy_alto)
  - Canal de ingreso (web, ventanilla)
- Visualización:
  - Tabla con resultados paginados
  - Click en expediente → Ver detalles completos
  - Exportar a CSV

### 3. Ver Detalles de Expediente
- Acceso: Click en fila de buscador
- Tabs:
  - **Información:** Datos del titular, establecimiento, riesgo, ITSE
  - **Documentos:** Lista de archivos adjuntados con estado
  - **Requisitos:** Lista de requisitos obligatorios/opcionales
  - **Trazabilidad:** Historial completo de cambios (fecha, usuario, acción, observaciones)
- Acciones disponibles:
  - Agregar Observación (si está en "en_revision")
  - Cambiar Estado (con validaciones)

### 4. Cambio de Estados del Expediente

Workflow permitido:
```
ingresado 
    ↓
en_revision (admin auto-cambia aquí al registrar ventanilla)
    ├→ observado (si hay problemas)
    │    ↓
    │  subsanado (ciudadano subsana)
    │    ↓
    │  en_revision (revisión de subsanación)
    │    ├→ observado (si sigue con problemas)
    │    └→ aprobado (si todo ok)
    │
    └→ aprobado (sin observaciones)
         ↓
      archivado (final)
```

Estados NO permitidos:
- No se puede cambiar estado si faltan documentos obligatorios
- No se puede cambiar riesgo después de "ingresado"
- No se puede rechazar sin observaciones

## Validaciones Profesionales

### Documentos Obligatorios
- Sistema calcula cuáles son obligatorios según el motor de requisitos
- No se permite enviar sin 100% de documentos obligatorios
- Advertencia visual en Paso 5

### Riesgo
- Calculado automáticamente según:
  - Puntaje por área
  - Puntaje por aforo
  - Puntaje por pisos
  - Agravantes (sótano, galería, GLP, inflamables, etc.)
  - Actividades especiales (salud, farmacia, gasolinera, etc.)
- Determinación de ITSE (si requiere o no, y modalidad)
- Solo editable en estado "ingresado"

### Número de Expediente
- Generado automáticamente
- Formato: YYYY-NNNNN (ej: 2024-00001)
- Único e inmutable
- Se genera al crear el expediente

### Trazabilidad
Cada operación registra:
- Fecha y hora exacta
- Usuario (nombre)
- Tipo de usuario (ciudadano, interno, sistema)
- Acción realizada
- Descripción en lenguaje claro
- Observaciones (si aplica)
- Documentos revisados (si aplica)

## Mensajes Legales

### En Paso 4 (Datos de Actividad)
"La clasificación preliminar de riesgo que se muestra arriba es sujeta a validación posterior por parte de la autoridad municipal competente, conforme a evaluación técnica oficial. Esta determinación automática es una guía preliminar solamente y no constituye resolución administrativa definitiva."

### En Paso 5 (Documentos)
"Los requisitos exigibles mostrados arriba se generan automáticamente conforme la normativa vigente y los datos ingresados en esta solicitud. Cualquier cambio en los datos del establecimiento generará una nueva lista de requisitos automáticamente."

## Almacenamiento Temporal

El sistema actual usa localStorage para demostración:
```javascript
// Expedientes guardados en:
localStorage.setItem('expedientes', JSON.stringify(expedientes))

// Leer expedientes:
const expedientes = JSON.parse(localStorage.getItem('expedientes') || '[]')
```

**Nota:** En producción, esto debe conectarse a base de datos.

## Flujo de Ejemplo: Ciudadano Web

1. Ciudadano accede `/ciudadano/solicitud/nuevo`
2. Completa Paso 1: Tipo de procedimiento (Licencia), Quién presenta (Titular)
3. Completa Paso 2: Datos personales (DNI, nombres, etc.)
4. Completa Paso 3: Datos establecimiento (dirección, 500m², 100 aforo, 2 pisos, SIN sótano, SIN galería, SIN GLP)
   - Motor calcula: Puntaje bajo → Riesgo "BAJO"
5. Completa Paso 4: Giro (Comercio), NO salud, NO autorización sectorial
   - Motor confirma: Riesgo "BAJO"
   - Requisitos: [Solicitud DJ, DNI, Recibo, Certificado extintores, Certificado puesta tierra]
6. Completa Paso 5: 
   - Adjunta 5 documentos (automáticamente se requieren esos 5)
   - Acepta declaración jurada
   - Envía
7. Se crea expediente:
   - numeroExpediente: "2024-00001"
   - canalIngreso: "web"
   - estado: "ingresado"
   - requisitosDinamicos: [5 requisitos generados]
8. Ciudadano recibe número y puede consultar estado
9. Admin lo ve automáticamente en bandeja web (si busca canal=web)

## Flujo de Ejemplo: Administrador Ventanilla

1. Admin accede `/interno/registro-solicitud`
2. Mismos pasos que ciudadano (Paso 1 → Paso 5)
3. Mismas validaciones del motor
4. Al enviar:
   - Se crea expediente con canalIngreso: "ventanilla"
   - Estado: "en_revision" (admin ya revisó documentos presencialmente)
   - Se registra movimiento: "Solicitud registrada por ventanilla"
   - Se guarda en localStorage
5. Admin accede `/interno/buscar-expediente`
6. Busca con filtro canalIngreso="ventanilla"
7. Ve expedientes registrados por ventanilla
8. Click en uno → Ve detalles completos
9. Puede cambiar estado, agregar observaciones
10. Cada acción se registra en trazabilidad con timestamp

## Troubleshooting

### "No aparecen expedientes en búsqueda"
- Verificar que los expedientes se hayan guardado en localStorage
- Abrir DevTools → Application → Local Storage → Buscar "expedientes"

### "No me deja cambiar estado"
- Verificar que estén todos los documentos obligatorios adjuntados
- Verificar que el estado nuevo sea válido (ver workflow)
- Ver advertencias en detalle-expediente

### "El riesgo no se puede cambiar"
- Normal: solo es editable en estado "ingresado"
- Si ya está en otro estado, crear un nuevo expediente

## Próximos Pasos (Integración Producción)

1. Reemplazar localStorage con API/Base de datos
2. Implementar autenticación real
3. Conectar a sistemas municipales (RENIEC, SUNAT)
4. Integrar generación de PDF con firma digital
5. Implementar notificaciones por email
6. Crear panel de estadísticas más avanzado
