# Unificación del Wizard entre Ciudadano y Administrador

## Objetivo
Crear un único flujo de wizard reutilizable entre el módulo de ciudadano y el módulo administrativo, eliminando duplicación de código y lógica.

## Arquitectura Implementada

### 1. Componente Unificado: WizardSolicitud
**Ubicación:** `/components/licencias/WizardSolicitud.tsx`

Wrapper que encapsula `WizardForm` y gestiona el flujo según el canal:
- **canal="web"**: Ciudadano registra desde portal web
- **canal="ventanilla"**: Personal municipal registra en municipalidad

```typescript
<WizardSolicitud 
  canal="web"
  onComplete={handleComplete}
/>
```

### 2. WizardForm (Componente Base)
**Ubicación:** `/components/wizard-form.tsx`

Componente reutilizable que contiene toda la lógica del wizard:
- Estados para 5 pasos
- Validación paso a paso
- Cálculo automático de riesgo
- Generación de requisitos dinámicos
- Integración con motor de requisitos

**Props actualizados:**
```typescript
interface WizardFormProps {
  onComplete?: (numeroExpediente: string, formData?: WizardFormData) => void
  canal?: 'web' | 'ventanilla'
  usuario?: any
}
```

### 3. Uso en Ciudadano
**Ubicación:** `/app/ciudadano/solicitud/nuevo/page.tsx`

```typescript
<WizardSolicitud 
  canal="web" 
  onComplete={handleWizardComplete}
/>
```

**Comportamiento:**
- `canalIngreso` = "WEB" en `_metadata`
- Expediente se registra con canal WEB
- SLA y métricas se calculan según canal

### 4. Uso en Administrador
**Ubicación:** `/app/interno/registro-solicitud/page.tsx`

```typescript
<WizardSolicitud
  canal="ventanilla"
  usuario={usuario}
  onComplete={handleWizardComplete}
/>
```

**Comportamiento:**
- `canalIngreso` = "VENTANILLA" en `_metadata`
- Expediente se registra con canal VENTANILLA
- Se asigna automáticamente usuario responsable
- Pasa a estado "en_revision" directamente
- SLA y métricas se calculan según canal

## Motor de Requisitos Reutilizado

El motor de requisitos dinámicos (`/lib/services/requisitosEngine.ts`) se invoca automáticamente:
1. Calcula nivel de riesgo
2. Genera requisitos según tipo de trámite, persona, representación
3. Diferencia requisitos obligatorios vs opcionales
4. Se recalcula en tiempo real si cambian datos

**No hay duplicación:** Mismo motor para ambos canales.

## Metadata de Control

**Estructura en `WizardFormData._metadata`:**
```typescript
_metadata?: {
  canalIngreso?: 'web' | 'ventanilla'  // Canal de ingreso
  numeroExpediente?: string              // Generado al enviar
  usuario?: string                       // Usuario responsable (admin)
}
```

**Impacto en:**
- Métricas y dashboards
- SLA (diferentes para web vs ventanilla)
- Reportes
- Trazabilidad

## Flujo Unificado

```
┌─────────────────────────────────────────────────────────────┐
│                     WizardSolicitud                          │
│  (Wrapper que maneja canal web/ventanilla)                  │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                      WizardForm                              │
│  (Lógica principal compartida)                              │
│  - 5 Pasos                                                   │
│  - Motor de requisitos                                       │
│  - Cálculo de riesgo                                         │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              Motor de Requisitos Centralizado                │
│  (Mismo para web y ventanilla)                              │
│  /lib/services/requisitosEngine.ts                          │
└─────────────────────────────────────────────────────────────┘
```

## Eliminación de Duplicación

### Antes (Duplicado)
- `wizard-form.tsx` (ciudadano)
- `registro-solicitud/page.tsx` (admin) - copiaba toda la lógica

### Después (Unificado)
- `wizard-form.tsx` (lógica compartida)
- `WizardSolicitud.tsx` (wrapper para pasar parámetros)
- Usado en ambos: ciudadano y admin

## Integración con Dashboard

El botón "Registrar Nueva Solicitud" en `/app/interno/dashboard/page.tsx`:
- Apunta a `/interno/registro-solicitud` ✓
- Pasa canal="ventanilla" automáticamente ✓
- Conserva datos del usuario responsable ✓

## Validaciones

**En ambos canales:**
- Documentos obligatorios según nivel de riesgo
- Declaración Jurada
- Datos completos del establecimiento
- Requisitos dinámicos generados automáticamente

**Diferencia:** Admin puede registrar por ventanilla sin confirmación de email.

## Testing

Para verificar la unificación:

1. **Ciudadano (WEB):**
   - Accede a `/ciudadano/solicitud/nuevo`
   - Verifica que `_metadata.canalIngreso = "WEB"`

2. **Admin (VENTANILLA):**
   - Accede a `/interno/registro-solicitud`
   - Verifica que `_metadata.canalIngreso = "VENTANILLA"`
   - Verifica que usuario queda registrado

3. **Motor de Requisitos:**
   - Mismo flujo en ambos
   - Mismas validaciones
   - Mismo cálculo de riesgo

## Archivos Modificados

- `/components/wizard-form.tsx` - Agregados props canal y usuario
- `/components/licencias/WizardSolicitud.tsx` - Creado (nuevo)
- `/app/ciudadano/solicitud/nuevo/page.tsx` - Usa WizardSolicitud
- `/app/interno/registro-solicitud/page.tsx` - Usa WizardSolicitud (refactorizado)
- `/lib/types.ts` - _metadata en WizardFormData (ya existía)

## Beneficios

✓ **DRY:** Sin duplicación de lógica
✓ **Mantenimiento:** Cambios únicos en wizard-form.tsx
✓ **Coherencia:** Mismo flujo en ambos canales
✓ **Trazabilidad:** Canal registrado en metadata
✓ **Escalabilidad:** Fácil agregar nuevos canales
✓ **SLA:** Diferenciado por canal automáticamente
