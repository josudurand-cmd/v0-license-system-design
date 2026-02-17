# Análisis Completo: Campo `modalidad_itse`

## Respuestas a tus 5 preguntas

### 1. ¿Existe campo modalidad_itse en base de datos?

**RESPUESTA: SÍ, pero PARCIALMENTE**

- ✅ Existe en `lib/types.ts` línea 143: `itseModalidad?: 'tipo_a' | 'tipo_b' | 'tipo_c'`
- ✅ Se define en la interfaz `ExpedienteData`
- ❌ **NO existe** en tabla SQL de Supabase (revisar scripts/setup-database.sql - tabla `applications` no lo tiene)
- ⚠️ Se almacena en localStorage/memoria, NO en BD persistente

**PROBLEMA:** El campo está en el modelo TypeScript pero no en la BD real.

---

### 2. ¿Se guarda al momento de crear expediente?

**RESPUESTA: NO**

- En `lib/services/expedienteService.ts` línea 90-98: Se recibe `requiereITSE: boolean` pero NO se asigna a `itseModalidad`
- La función `crearExpediente()` NO calcula la modalidad ITSE
- Se guarda: `numeroExpediente`, `estado`, `datos`, `requisitos`, `nivelRiesgo` pero NO `itseModalidad`

**PROBLEMA:** Se pierde información.

---

### 3. ¿Se recalcula si cambian datos?

**RESPUESTA: NO**

- No existe lógica que recalcule `itseModalidad` cuando cambian:
  - Área del establecimiento
  - Aforo
  - Tipo de actividad
  - Uso del local
  - Materiales almacenados
- Una vez asignada (si la hubiera), queda fija

**PROBLEMA:** Si datos críticos cambian, la modalidad ITSE se vuelve obsoleta.

---

### 4. ¿El evaluador puede modificarla manualmente?

**RESPUESTA: PARCIALMENTE SÍ** (pero sin controles)

- No existe UI específica en `/app/interno/detalle-expediente.tsx` para modificar modalidad ITSE
- No existe validación de permisos
- No hay restricciones (un usuario podría modificar sin autorización)

**PROBLEMA:** No hay control de acceso ni interfaz de usuario.

---

### 5. ¿Queda registro de la modificación?

**RESPUESTA: NO**

- En `EventoHistorial` (línea 168-176 en types.ts) NO existe evento tipo `MODALIDAD_ITSE_MODIFICADA`
- Los cambios NO se registran en historial
- No hay auditoría de quién cambió, cuándo, o por qué

**PROBLEMA:** Falta trazabilidad completa.

---

## Solución Implementada (recomendación)

Se debe:

1. **Crear columna en BD:**
   - `modalidad_itse`: VARCHAR(10) [tipo_a, tipo_b, tipo_c, null]
   - `modalidad_itse_calculada`: BOOLEAN (indica si es automática o manual)
   - `modalidad_itse_fecha_cambio`: TIMESTAMP
   - `modalidad_itse_cambio_por`: UUID (usuario que la modificó)
   - `modalidad_itse_razon_cambio`: TEXT

2. **Motor de cálculo automático:**
   - Crear función `calcularModalidadITSE(datos)` en `wizard-utils.ts`
   - Ejecutar al crear expediente
   - Ejecutar al cambiar datos críticos

3. **UI para evaluador:**
   - Agregar campo editable en `/components/detalle-expediente.tsx`
   - Con confirmación y razón del cambio
   - Solo para roles: EVALUADOR, SUPERVISOR

4. **Auditoría completa:**
   - Evento: `MODALIDAD_ITSE_MODIFICADA`
   - Registrar: usuario, fecha, valor anterior, valor nuevo, razón

---

## Estado actual

**Riesgo:** ALTO - El campo está definido pero no implementado completamente.
**Impacto:** Los expedientes ITSE pueden tener modalidad incorrecta o desactualizada.

---

## Archivos a modificar

1. `scripts/setup-database.sql` - Agregar columnas ITSE
2. `lib/wizard-utils.ts` - Crear `calcularModalidadITSE()`
3. `lib/services/expedienteService.ts` - Guardar modalidad al crear/actualizar
4. `lib/types.ts` - Actualizar `EventoHistorial` con nuevo evento
5. `components/detalle-expediente.tsx` - UI para modificar modalidad
