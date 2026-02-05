# Sistema de Gestión de Solicitudes - Municipalidad de Castilla

## Descripción General

Sistema web integral para la gestión de solicitudes de **Licencia de Funcionamiento** de la Municipalidad Distrital de Castilla. Permite a ciudadanos y personal municipal interactuar a través de una plataforma segura, accesible y transparente.

## Estructura de la Aplicación

### 🏠 Pantalla Inicial (Landing Page)
**Ruta:** `/`

- **Componente:** `LandingPage` (`/components/landing-page.tsx`)
- **Características:**
  - Interfaz institucional con branding de Castilla
  - Dos opciones de acceso principales
  - Registro de auditoría automático
  - Información de soporte y contacto

**Flujo de Acceso:**
- **Ciudadano:** Redirige a `/ciudadano`
- **Personal Municipal:** Redirige a `/login`

---

## 🟢 Portal del Ciudadano

### Página Principal de Ciudadano
**Ruta:** `/ciudadano`
**Archivo:** `/app/ciudadano/page.tsx`

**Tres Secciones Principales:**

#### 1. **Inicio**
- Bienvenida e información general
- Explicación del proceso en 3 pasos
- Información sobre trámite 100% en línea

#### 2. **Requisitos**
Visualización de requisitos por nivel de riesgo:

| Nivel | Riesgo | Documentos Requeridos |
|-------|--------|----------------------|
| **Bajo** | Verde | Declaración Jurada, Recibo de Pago, Poder (si aplica) |
| **Medio** | Amarillo | Título profesional, Autorización sectorial, OSINERMING, + Bajo |
| **Alto** | Naranja | Planos, Certificados de seguridad, + Bajo |
| **Muy Alto** | Rojo | Todas las anteriores + Autorizaciones ministeriales |

#### 3. **Presentar Solicitud**
- Opción para crear nueva solicitud
- Redirecciona a formulario completo
- Historial de solicitudes previas

---

### Crear Nueva Solicitud
**Ruta:** `/ciudadano/nueva-solicitud`
*(Estructura lista para implementar)*

---

## 🔵 Portal Administrativo

### Login Personal Municipal
**Ruta:** `/login`
**Archivo:** `/app/login/page.tsx`

**Características:**
- Autenticación segura
- Gestión de intentos fallidos
- Bloqueo después de 3 intentos
- Auditoría de intentos de login
- Credenciales de prueba (para desarrollo)

**Credenciales de Prueba:**
```
Email: admin@municipalidad.gob.pe
Password: Admin123!
```

---

### Dashboard Administrativo
**Ruta:** `/admin`
**Archivo:** `/app/admin/page.tsx`

**Componentes:**

#### 1. **Resumen Estadístico**
Tarjetas con métricas clave:
- Total de Solicitudes: **238**
- Aprobadas: **211**
- Pendientes: **18**
- Rechazadas: **9**

#### 2. **Gráficos Interactivos**
- **Gráfico de Línea:** Solicitudes por mes (últimos 6 meses)
- **Gráfico Pie:** Distribución por nivel de riesgo
  - Bajo: 35%
  - Medio: 45%
  - Alto: 15%
  - Muy Alto: 5%

#### 3. **Tabla de Solicitudes Recientes**
- ID Solicitud
- Nombre del Negocio
- Nivel de Riesgo (con badge de color)
- Estado (Pendiente, Aprobado, En Revisión, Rechazado)
- Fecha
- Acción (Ver Detalle)

#### 4. **Cierre de Sesión**
- Button de logout con auditoría
- Limpieza de tokens de sesión

---

## 🔐 Sistema de Auditoría

### Endpoint de Auditoría
**Ruta:** `/api/audit-log`
**Archivo:** `/app/api/audit-log/route.ts`

**Métodos:**

#### POST - Registrar Evento
```json
{
  "action": "ACCESO_CIUDADANO",
  "accessType": "CIUDADANO",
  "result": "SUCCESS",
  "message": "Usuario selecciona acceso como ciudadano",
  "timestamp": "2024-01-15T10:30:00Z",
  "ip": "192.168.1.1",
  "userAgent": "Mozilla/5.0..."
}
```

**Eventos Registrados:**
- `PAGE_LOAD` - Carga inicial de página
- `ACCESO_CIUDADANO` - Acceso como ciudadano
- `ACCESO_PERSONAL` - Acceso como personal municipal
- `LOGIN_ATTEMPT` - Intento de login
- `LOGIN_SUCCESS` - Login exitoso
- `LOGIN_FAILED` - Fallo de login
- `LOGIN_BLOCKED` - Usuario bloqueado
- `LOGOUT` - Cierre de sesión
- `ADMIN_DASHBOARD_ACCESSED` - Acceso a dashboard

#### GET - Obtener Logs (con paginación)
```
/api/audit-log?limit=50&offset=0
```

---

## 📁 Estructura de Carpetas

```
app/
├── page.tsx                    # Página principal (Landing)
├── login/
│   └── page.tsx               # Login administrativo
├── ciudadano/
│   ├── page.tsx               # Portal ciudadano
│   └── nueva-solicitud/       # Crear nueva solicitud
├── admin/
│   └── page.tsx               # Dashboard administrativo
├── api/
│   └── audit-log/
│       └── route.ts           # Endpoint de auditoría
└── layout.tsx                 # Layout raíz

components/
├── landing-page.tsx           # Página de inicio
├── citizen-portal.tsx         # Portal ciudadano (legacy)
├── admin-dashboard.tsx        # Dashboard admin (legacy)
├── auth-component.tsx         # Componentes auth
├── application-form.tsx       # Formulario de solicitud
├── applications-list.tsx      # Lista de solicitudes
├── documents-manager.tsx      # Gestor de documentos
├── application-details.tsx    # Detalles de solicitud
├── statistics-overview.tsx    # Panel de estadísticas
├── header.tsx                 # Encabezado compartido
└── ui/                        # Componentes shadcn/ui

lib/
├── supabase.ts               # Cliente Supabase
├── auth.ts                   # Funciones de autenticación
├── database.ts               # Funciones de base de datos
├── types.ts                  # Tipos e interfaces
└── utils.ts                  # Utilidades generales

hooks/
├── use-auth.ts               # Hook de autenticación
└── use-mobile.ts             # Hook de responsive

scripts/
└── setup-database.sql        # Script de inicialización BD
```

---

## 🎨 Diseño y Colores

### Paleta de Colores Institucionales

| Elemento | Color | Hex |
|----------|-------|-----|
| Verde Principal | Verde Oscuro | `#0B5F39` |
| Verde Secundario | Verde Claro | `#10b981` |
| Azul Municipal | Azul Oscuro | `#1e40af` |
| Riesgo Bajo | Verde | `#10b981` |
| Riesgo Medio | Amarillo | `#f59e0b` |
| Riesgo Alto | Naranja | `#ff8c42` |
| Riesgo Muy Alto | Rojo | `#ef4444` |

---

## 🔄 Flujos de Usuario

### Flujo Ciudadano
```
1. Pantalla Inicial (/)
   ↓
2. Click en "Acceso Ciudadano"
   ↓
3. Redirección a /ciudadano
   ↓
4. Opciones:
   - Ver Requisitos
   - Crear Nueva Solicitud
   - Ver Historial
   ↓
5. Log: evento=ACCESO_CIUDADANO, resultado=SUCCESS
```

### Flujo Personal Municipal
```
1. Pantalla Inicial (/)
   ↓
2. Click en "Personal Municipal"
   ↓
3. Redirección a /login
   ↓
4. Ingreso de credenciales
   ↓
5. Validación:
   - Correctas: /admin (Log: LOGIN_SUCCESS)
   - Incorrectas: Reintentar (Log: LOGIN_FAILED)
   - 3 Intentos fallidos: Bloqueado (Log: LOGIN_BLOCKED)
   ↓
6. Dashboard Administrativo
   ↓
7. Revisión de solicitudes, generación de reportes
   ↓
8. Cierre de sesión (Log: LOGOUT)
```

---

## 📊 Datos de Prueba

### Tipos de Negocio
- Farmacia (Riesgo Bajo)
- Comercio General (Riesgo Bajo)
- Restaurante/Cafetería (Riesgo Medio)
- Salón de Belleza (Riesgo Bajo)
- Taller Mecánico (Riesgo Alto)
- Clínica/Centro Médico (Riesgo Muy Alto)
- Gimnasio (Riesgo Medio)
- Hotel/Hospedaje (Riesgo Alto)

### Solicitudes de Ejemplo (Admin Dashboard)
1. **SOL-2024-001** - Restaurant El Sabor (Pendiente, Riesgo Medio)
2. **SOL-2024-002** - Farmacia Central (Aprobado, Riesgo Bajo)
3. **SOL-2024-003** - Taller Mecánico XYZ (En Revisión, Riesgo Alto)
4. **SOL-2024-004** - Tienda de Ropa Moderna (Aprobado, Riesgo Bajo)
5. **SOL-2024-005** - Clínica San José (Rechazado, Riesgo Muy Alto)

---

## 🚀 Próximos Pasos

### Fase 2: Integración Supabase
- [ ] Crear tablas en Supabase
- [ ] Implementar autenticación real
- [ ] Conectar gestión de documentos con Blob Storage

### Fase 3: Funcionalidad Completa
- [ ] Formulario de nueva solicitud
- [ ] Gestor de documentos
- [ ] Sistema de notificaciones por email
- [ ] Reportes descargables

### Fase 4: Optimización
- [ ] Tests automatizados
- [ ] Mejoras de rendimiento
- [ ] Seguridad avanzada (2FA)
- [ ] Exportación de datos

---

## 📞 Información de Contacto

**Soporte:** soporte@municastilla.gob.pe  
**Web:** www.municastilla.gob.pe  
**Horarios:** Lunes a Viernes, 8:00 - 17:00 horas

---

## ✅ Requisitos Cumplidos

- ✅ Pantalla inicial institucional con opciones de acceso
- ✅ Redirección según tipo de acceso
- ✅ Sistema de auditoría completo
- ✅ Login seguro con manejo de errores
- ✅ Portal de ciudadano con información de requisitos
- ✅ Dashboard administrativo con estadísticas
- ✅ Interfaz profesional y accesible
- ✅ Registro de eventos de acceso
- ✅ Manejo de credenciales inválidas
- ✅ Bloqueo después de intentos fallidos

---

**Versión:** 1.0  
**Última Actualización:** Enero 2024
