# FLUJO DEL SISTEMA - 2 ROLES (REGISTRADOR + ADMINISTRADOR)

## ACTORES

### 1. CIUDADANO (Sin Login)
- Acceso público a portal
- Puede registrar solicitudes
- Puede consultar expedientes propios
- NO requiere autenticación

### 2. REGISTRADOR (Personal Municipal)
- **Rol:** REGISTRADOR
- **Login:** Correo Institucional + Contraseña
- **Función:** Registra solicitudes por ventanilla
- **Acceso:** Dashboard → Registrar Nueva Solicitud
- **Puede:** 
  - Ver formulario idéntico al ciudadano
  - Registrar solicitud directamente en estado "en_revision"
  - Ver sus registros

### 3. ADMINISTRADOR (Personal Municipal)
- **Rol:** ADMINISTRADOR
- **Login:** Correo Institucional + Contraseña
- **Función:** Evalúa y aprueba expedientes
- **Acceso:** Dashboard → Bandeja de Evaluación
- **Puede:**
  - Revisar expedientes en revisión
  - Modificar modalidad ITSE (con auditoría)
  - Aprobar expedientes
  - Emitir documentos
  - Ver historial completo

---

## FLUJO COMPLETO

### FASE 1: REGISTRO (CIUDADANO O REGISTRADOR)

```
┌─────────────────────────────────────────────┐
│         INICIO DEL SISTEMA                  │
│  /app/page.tsx (Landing Page)               │
└─────────────────────────────────────────────┘
              ↓
        ┌─────────────────────────────────┐
        │ Soy Ciudadano                   │
        │ ↓                               │
        │ /app/ciudadano/page.tsx         │
        │ (sin login requerido)           │
        │                                 │
        │ Registrar Nueva Solicitud       │
        │ ↓                               │
        │ /app/ciudadano/solicitud/nuevo  │
        └─────────────────────────────────┘
              ↓
        ┌─────────────────────────────────┐
        │ Soy Personal Municipal          │
        │ ↓                               │
        │ /app/personal-municipal/login   │
        │ (requiere autenticación)        │
        │                                 │
        │ Usuario: email                  │
        │ Contraseña: ***                 │
        │                                 │
        │ ✓ Rol: REGISTRADOR              │
        │ ✓ Rol: ADMINISTRADOR            │
        │                                 │
        │ Ir a Dashboard                  │
        │ ↓                               │
        │ /app/interno/dashboard          │
        │ ↓                               │
        │ Registrar Nueva Solicitud       │
        │ ↓                               │
        │ /app/interno/registro-solicitud │
        └─────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│      WIZARD FORM (5 PASOS)                  │
│                                             │
│ Mismo flujo para CIUDADANO y REGISTRADOR    │
│                                             │
│ PASO 1: Tipo de trámite + Quién presenta   │
│ PASO 2: Datos Titular + Solicitante        │
│ PASO 3: Datos Establecimiento              │
│         - Dirección                        │
│         - Área, Aforo, Pisos               │
│         - GLP, Sótano, Galería             │
│ PASO 4: Giro/Actividad Principal           │
│ PASO 5: Documentos + Declaraciones         │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│      MOTOR DE REQUISITOS (Automático)       │
│                                             │
│ ✓ Calcula Nivel de Riesgo                  │
│ ✓ Determina si requiere ITSE                │
│ ✓ Calcula Modalidad ITSE                   │
│ ✓ Genera Requisitos Dinámicos              │
│ ✓ Asigna SLA según canal:                  │
│   - WEB: 8 días                            │
│   - VENTANILLA: 3 días                     │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│      EXPEDIENTE CREADO                      │
│                                             │
│ CIUDADANO:                                  │
│ ├─ Número Expediente: EXP-2024-000001      │
│ ├─ Estado: INGRESADO                       │
│ ├─ Canal: WEB                              │
│ ├─ _metadata.usuario: [vacío]              │
│ └─ Espera a bandeja de evaluación          │
│                                             │
│ REGISTRADOR:                                │
│ ├─ Número Expediente: EXP-2024-000002      │
│ ├─ Estado: EN_REVISION (directo)           │
│ ├─ Canal: VENTANILLA                       │
│ ├─ _metadata.usuario: "Juan Pérez"         │
│ └─ Pasa a bandeja de evaluación             │
└─────────────────────────────────────────────┘
              ↓
         CONFIRMACIÓN
         └─ Número de expediente
         └─ Descargar constancia PDF
         └─ Volver a inicio
```

---

### FASE 2: EVALUACIÓN (ADMINISTRADOR)

```
┌─────────────────────────────────────┐
│  ADMINISTRADOR Login                │
│  /app/personal-municipal/login      │
│  ↓                                  │
│  Dashboard                          │
│  /app/interno/dashboard             │
│  ↓                                  │
│  Bandeja de Evaluación              │
│  /app/interno/bandeja-evaluacion    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│   LISTA DE EXPEDIENTES A EVALUAR            │
│                                             │
│ Estado: EN_REVISION                        │
│                                             │
│ [EXP-2024-000001]  - 5 días restantes      │
│   CIUDADANO (WEB) - Área: 250 m²          │
│   Riesgo: MEDIO - Requiere ITSE: SI        │
│                                             │
│ [EXP-2024-000002] - 2 días restantes       │
│   REGISTRADOR (VENTANILLA) - Área: 80 m²   │
│   Riesgo: BAJO - Requiere ITSE: NO         │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│   DETALLES EXPEDIENTE A EVALUAR             │
│   /app/interno/expediente/evaluacion        │
│                                             │
│ ✓ Datos completos del establecimiento      │
│ ✓ Documentos adjuntados                    │
│ ✓ Requisitos dinámicos (obligatorios)      │
│ ✓ Nivel de riesgo CALCULADO                │
│ ✓ Modalidad ITSE (si aplica)               │
│   - Valor calculado                        │
│   - OPCIÓN: Modificar manualmente          │
│ ✓ Anexo 4 (Seguridad/Instalaciones)        │
│   - Instalaciones eléctricas               │
│   - Extintores                             │
│   - Señalización                           │
│   - Luces de emergencia                    │
│   - Puntaje de seguridad                   │
│ ✓ Matriz de Riesgos                        │
│   - Riesgo incendio                        │
│   - Riesgo colapso                         │
│   - Recomendaciones                        │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│    ACCIONES DEL ADMINISTRADOR               │
│                                             │
│ 1. MODIFICAR MODALIDAD ITSE (si aplica)     │
│    ├─ Cambiar tipo_a → tipo_b              │
│    ├─ Requiere RAZÓN                       │
│    └─ SE AUDITA (registro completo)        │
│                                             │
│ 2. APROBAR EXPEDIENTE                      │
│    ├─ Genera documento oficial             │
│    ├─ Estado: APROBADO                     │
│    └─ Notifica a ciudadano                 │
│                                             │
│ 3. OBSERVAR (solicita cambios)             │
│    ├─ Especifica observaciones             │
│    ├─ Estado: OBSERVADO                    │
│    ├─ Ciudadano puede subsanar             │
│    └─ Vuelve a evaluación                  │
│                                             │
│ 4. DENEGAR EXPEDIENTE                      │
│    ├─ Proporciona razón                    │
│    ├─ Estado: DENEGADO                     │
│    └─ Notifica a ciudadano                 │
└─────────────────────────────────────────────┘
```

---

## RESPONSABILIDADES POR ROL

### CIUDADANO
- ✓ Accede sin login
- ✓ Completa formulario (5 pasos)
- ✓ Adjunta documentos
- ✓ Recibe número de expediente
- ✓ Puede consultar estado
- ✓ Recibe notificaciones de cambios

### REGISTRADOR (Personal Municipal)
- ✓ Login con usuario/contraseña
- ✓ Accede a Dashboard
- ✓ Registra solicitudes por ventanilla
- ✓ Completa mismo formulario que ciudadano
- ✓ Sus registros pasan directamente a revisión
- ✓ SLA más corto (3 días)
- ✓ Puede ver histórico de sus registros

### ADMINISTRADOR (Personal Municipal)
- ✓ Login con usuario/contraseña
- ✓ Accede a Dashboard
- ✓ Ve bandeja de evaluación
- ✓ Revisa todos los expedientes (web + ventanilla)
- ✓ Modifica modalidad ITSE si es necesario (con auditoría)
- ✓ Puede APROBAR, OBSERVAR o DENEGAR
- ✓ Emite documentos oficiales
- ✓ Ve historial completo y auditoria

---

## DIFERENCIAS CLAVE

| Aspecto | CIUDADANO | REGISTRADOR | ADMINISTRADOR |
|---------|-----------|------------|---------------|
| **Login** | No requiere | Sí | Sí |
| **Registra solicitudes** | Sí | Sí | No |
| **Canal** | WEB | VENTANILLA | - |
| **Estado inicial** | INGRESADO | EN_REVISION | - |
| **SLA** | 8 días | 3 días | - |
| **Evalúa expedientes** | No | No | Sí |
| **Modifica ITSE** | No | No | Sí (auditado) |
| **Aprueba/Deniega** | No | No | Sí |

---

## FLUJO DE DATOS

```
CIUDADANO completa formulario
           ↓
Datos enviados a Motor de Requisitos
           ↓
Se calcula: Riesgo, ITSE, Requisitos
           ↓
Se crea Expediente (estado: INGRESADO, canal: WEB)
           ↓
ADMINISTRADOR revisa en Bandeja
           ↓
ADMINISTRADOR puede:
  ├─ Modificar Modalidad ITSE (auditado)
  ├─ Revisar Anexo 4
  ├─ Revisar Matriz de Riesgos
  └─ APROBAR → Documento emitido
     ├─ Ciudadano notificado
     └─ Expediente: APROBADO

---

REGISTRADOR completa formulario
           ↓
Datos enviados a Motor de Requisitos
           ↓
Se calcula: Riesgo, ITSE, Requisitos
           ↓
Se crea Expediente (estado: EN_REVISION, canal: VENTANILLA)
           ↓
ADMINISTRADOR revisa en Bandeja (SLA: 3 días)
           ↓
(Mismo flujo que ciudadano)
```

---

## BASE DE DATOS - ROLES

```sql
-- usuarios_internos tabla
CREATE TABLE usuarios_internos (
  id UUID PRIMARY KEY,
  usuario_nombre VARCHAR UNIQUE,
  nombres VARCHAR,
  email VARCHAR UNIQUE,
  contrasena_hash VARCHAR,
  rol VARCHAR CHECK (rol IN ('REGISTRADOR', 'ADMINISTRADOR')),
  departamento VARCHAR,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Expedientes
CREATE TABLE expedientes (
  numero_expediente VARCHAR PRIMARY KEY,
  canal_ingreso VARCHAR CHECK (canal_ingreso IN ('web', 'ventanilla')),
  creado_por VARCHAR, -- para VENTANILLA: usuario_nombre del REGISTRADOR
  estado VARCHAR,
  nivel_riesgo VARCHAR,
  modalidad_itse VARCHAR,
  ...
);
```

---

## SERVICIOS PRINCIPALES

```
expedienteService.ts
├─ crearExpediente(datos, canal, usuario)
│   └─ Si canal = "ventanilla": estado = EN_REVISION
│   └─ Si canal = "web": estado = INGRESADO

itseModalidadService.ts
├─ calcularModalidadITSE(datosFormulario)
├─ validarCambioModalidadITSE(actual, nueva, rol, razon)
│   └─ Solo permite ADMINISTRADOR

riesgoMatrizService.ts
├─ evaluarRiesgoIncendio(datos)
├─ evaluarRiesgoColapso(datos)
└─ generarRecomendaciones(riesgos)

anexo4Service.ts
├─ crearAnexo4(datos)
├─ validarAnexo4()
└─ calcularPuntajeSeguridad()

ciiumService.ts
├─ obtenerCatalogoCIIU()
└─ obtenerRequisitosITSE(codigo_ciiu)
```

---

## AUDITORÍA

### Todas las acciones registran:
- **Quién:** Usuario (nombre + rol)
- **Cuándo:** Timestamp exacto
- **Qué:** Acción realizada
- **Por qué:** Razón del cambio (si aplica)

### Cambios auditados especialmente:
- ✓ Modificación Modalidad ITSE
- ✓ Cambio de estado de expediente
- ✓ Aprobación/Denegación
- ✓ Emisión de documentos
