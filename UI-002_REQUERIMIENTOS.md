# UI-002: Portal del Administrado
## Requerimientos Implementados

### 1. Propósito de la Pantalla
Esta pantalla permite al administrado (persona natural/jurídica o su representante) realizar tres acciones principales:
- **Iniciar un trámite nuevo** (ingreso por canal WEB)
- **Consultar el estado y etapas** de un expediente registrado
- **Descargar un documento emitido** con QR verificable

### 2. Componentes Visibles (UI)

#### A. Encabezado Institucional
- Logo y nombre de la Municipalidad Distrital de Castilla
- Botón "Volver" que retorna a la pantalla de inicio
- Subtítulo descriptivo

#### B. Acciones Principales (3 Tarjetas)
Cada tarjeta es claramente diferenciada y accesible:

1. **Iniciar Trámite** (Verde)
   - Texto: "Crea una solicitud nueva de Licencia de Funcionamiento"
   - Botón: "Iniciar"
   - Redirige a: Pantalla de Registro de Solicitud

2. **Consultar Expediente** (Azul)
   - Texto: "Consulta el estado y etapas de tu expediente"
   - Botón: "Consultar"
   - Redirige a: Pantalla de Consulta de Expediente

3. **Descargar Documento** (Amarillo/Dorado)
   - Texto: "Descarga documento emitido con QR verificable"
   - Botón: "Descargar"
   - Redirige a: Pantalla de Descarga de Documento

#### C. Bloque Informativo de Requisitos (Orientación)
**Requisitos Generales** (siempre visibles)
- Solicitud con carácter de Declaración Jurada
- RUC, DNI o carnet de extranjería
- Recibo de pago correspondiente

**Requisitos Especiales** (según corresponda)
- Para servicios relacionados con salud
- Para estacionamientos
- Para actividades con autorizaciones sectoriales
- Conformidad OSINERMING

**Requisitos ITSE por Nivel de Riesgo**
- Riesgo Bajo o Medio
- Riesgo Alto o Muy Alto

**Nota importante:** Los requisitos mostrados son una guía orientativa. La lista exacta se confirmará durante el registro.

### 3. Flujos de Navegación

#### Opción 1: Iniciar Trámite
```
UI-002 → Click "Iniciar" → UI-003 (Registro de Solicitud)
         └─ Registro automático: canal_ingreso=WEB, creado_por_tipo=ADMINISTRADO
```

#### Opción 2: Consultar Expediente
```
UI-002 → Click "Consultar" → UI-004 (Consulta de Expediente)
         └─ Permite buscar por DNI/RUC + código de expediente
```

#### Opción 3: Descargar Documento
```
UI-002 → Click "Descargar" → UI-005 (Descarga de Documento)
         └─ Solo permite si estado_documento = "emitido"
         └─ Incluye QR verificable
```

### 4. Reglas de Negocio (RB-02-xx)

| ID | Regla | Descripción |
|----|-------|-------------|
| RB-02-01 | Canal WEB | Si el administrado inicia un trámite desde este portal, el expediente se marca como ingresado por WEB |
| RB-02-02 | Origen de Creación | Debe quedar registrado que fue creado por Administrado (usuario externo) |
| RB-02-03 | Sin Acciones Internas | El administrado no puede cambiar estados internos. Solo puede iniciar/consultar/descargar |
| RB-02-04 | Descarga Controlada | Solo se permite descarga si el documento está en estado "emitido" |
| RB-02-05 | QR Obligatorio | Todo documento descargable incluye QR de verificación |
| RB-02-06 | Requisitos Informativos | Los requisitos mostrados son orientación. La validación ocurre durante el registro |

### 5. Datos de Entrada/Salida

**Entrada:**
- Selección de acción: {Iniciar Trámite, Consultar Expediente, Descargar Documento}

**Salida (según acción):**
- Navegación a pantalla correspondiente
- Registro de evento de auditoría
- Información de contexto para la siguiente pantalla

### 6. Auditoría y Trazabilidad

Eventos registrados automáticamente:

| Evento | Descripción | Datos Registrados |
|--------|-------------|------------------|
| PORTAL_ADMINISTRADO_VER | Acceso a la pantalla | Fecha/hora, IP, navegador |
| PORTAL_ADMINISTRADO_INICIAR_TRAMITE | Click en "Iniciar" | Fecha/hora, sesión |
| PORTAL_ADMINISTRADO_CONSULTAR | Click en "Consultar" | Fecha/hora, sesión |
| PORTAL_ADMINISTRADO_DESCARGAR | Click en "Descargar" | Fecha/hora, sesión |

### 7. Criterios de Aceptación (Verificables)

- ✅ **CA-02-01:** Al ingresar al portal, se muestran 3 acciones principales claramente diferenciadas
- ✅ **CA-02-02:** "Iniciar Trámite" redirige a la pantalla de Registro de Solicitud
- ✅ **CA-02-03:** "Consultar Expediente" redirige a la pantalla de Consulta y permite buscar por datos válidos
- ✅ **CA-02-04:** "Descargar Documento" solo permite descarga si el documento está emitido
- ✅ **CA-02-05:** Todo documento descargado contiene QR verificable
- ✅ **CA-02-06:** Todas las acciones quedan registradas en auditoría

### 8. Pantallas Relacionadas

**Pantalla anterior:**
- Landing Page (selección de Vecino/Personal Municipal)

**Pantallas siguientes:**
- UI-003: Registro de Solicitud
- UI-004: Consulta de Expediente
- UI-005: Descarga de Documento

**Pantallas de apoyo:**
- Verificación de QR (validar autenticidad de documentos)

### 9. Notas de Implementación

- La pantalla NO contiene identificadores técnicos (CTA-01, CTA-02, UI-002) visibles al usuario
- Los requisitos mostrados son informativos y orientativos
- La validación formal ocurre durante el registro y revisión interna
- El nivel de riesgo se determina durante el trámite administrativo
- Todos los eventos quedan registrados en la base de datos de auditoría
