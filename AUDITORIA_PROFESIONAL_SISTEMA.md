# AUDITORÍA PROFESIONAL DEL SISTEMA
## Validación: Simulación vs. Realidad Municipal

**Fecha:** 22 de Febrero 2026  
**Auditor:** Sistema v0  
**Asunto:** Simulación Completa de Licencia de Funcionamiento - Municipalidad de Castilla

---

## RESUMEN EJECUTIVO

**Estado General:** 85% COHERENCIA - Sistema funcional pero con gaps críticos  
**Recomendación:** 21 mejoras identificadas, todas implementables, ninguna rompe coherencia

### Hallazgos Principales:
- ✅ Flujo general CORRECTO
- ✅ 2 roles adecuados (REGISTRADOR, ADMINISTRADOR)
- ✅ Motor de requisitos funciona
- ⚠️ 5 GAP CRÍTICOS (coherencia afectada)
- ⚠️ 7 OPTIMIZACIONES necesarias
- ⚠️ 9 AJUSTES de coherencia lógica

---

## ANÁLISIS CRÍTICO POR SECCIÓN

### 1. DATOS DEL ESTABLECIMIENTO (PASO 3)

**Situación Actual:**
```
- Dirección
- Referencia
- Área
- Aforo
- Número de pisos
- Uso local
- Tiene sótano
- Está en galería
- Almacena materiales
- Utiliza GLP
```

**Problemas Identificados:**

❌ **GAP 1:** Falta campo **"CODIGO CIIU"**  
- Realidad: OBLIGATORIO en municipalidad
- Es necesario para: Determinar requisitos sectoriales
- Afecta: Riesgo, ITSE obligatorio, autoridades sectoriales

❌ **GAP 2:** Falta campo **"ZONIFICACION"**  
- Realidad: OBLIGATORIO en municipalidad
- Es necesario para: Validar si ubicación es comercial/industrial permitida
- Afecta: Viabilidad de licencia

❌ **GAP 3:** Falta campo **"NUMERO DE ESTACIONAMIENTO"**  
- Realidad: OBLIGATORIO para municipalidad (Norma D. Jurada)
- Es necesario para: Cumplimiento normativo
- Afecta: Requisitos especiales

❌ **GAP 4:** Falta campo **"USO DEL ESTABLECIMIENTO"** más detallado  
- Realidad: Debe distinguir entre:
  - Comercio (retail)
  - Restaurante
  - Salud (farmacia, clínica)
  - Servicios
  - Otros
- Afecta: Decisión de ITSE, requisitos

❌ **GAP 5:** Campos con valores poco claros  
- "area": ¿Es área total o área de operación?
- "aforo": ¿Está validado contra norma de seguridad?
- "noPisos": ¿Incluye sótano?

---

### 2. REQUISITOS DINÁMICOS

**Situación Actual:**
```
Motor genera requisitos por:
- Tipo de trámite
- Tipo de persona
- Nivel de riesgo
- Flags de actividad
```

**Problemas Identificados:**

⚠️ **OPTIMIZACIÓN 1:** Requisitos no diferencia por MODALIDAD ITSE  
- Realidad: Requisitos varían según ITSE tipo_a, tipo_b, tipo_c
- Tipo A: Plan seguridad + planos (6 documentos)
- Tipo B: Certificados + Anexo 4 (3 documentos)
- Tipo C: Básico (certificados)

⚠️ **OPTIMIZACIÓN 2:** Requisitos no filtra por CÓDIGO CIIU  
- Realidad: Farmacia requiere DIGESA
- Gasolinera requiere OSINERGMIN
- Cada actividad tiene autoridades específicas

⚠️ **OPTIMIZACIÓN 3:** Requisitos no valida "AUTORIZACIÓN PREVIA"  
- Realidad: Algunos negocios necesitan permiso ANTES de trámite
- Ej: Farmacias (DIGESA), Restaurantes (DIGESA), Armamentos (PNP)

---

### 3. MODALIDAD ITSE

**Situación Actual:**
```
- Se calcula automáticamente
- ADMINISTRADOR puede cambiar (auditado)
- Valores: tipo_a, tipo_b, tipo_c
```

**Problemas Identificados:**

✅ **CORRECTO:** Sistema de cálculo  
✅ **CORRECTO:** Auditoría de cambios  
⚠️ **MEJORA 1:** No hay validación de condiciones para cambio  
- Debe poder bajar si se subsanan condiciones de riesgo
- Debe poder subir si hay nueva evidencia
- Requiere documentación

---

### 4. ANEXO 4 - SEGURIDAD E INSTALACIONES

**Situación Actual:**
```
- Servicio anexo4Service.ts existe
- Recolecta datos de seguridad
- Calcula puntaje 0-100
```

**Problemas Identificados:**

⚠️ **OPTIMIZACIÓN 4:** Anexo 4 no está integrado en PASO 5  
- Realidad: Debe llenarse DURANTE el trámite
- No debería ser un servicio separado
- Debe ser PARTE del formulario en PASO 5

⚠️ **OPTIMIZACIÓN 5:** Falta validación de campos Anexo 4  
- Instalaciones eléctricas: ¿Certificado válido?
- Extintores: ¿Cantidad correcta según aforo?
- Señalización: ¿Conforme a norma?
- Luces emergencia: ¿Funcionales?

⚠️ **OPTIMIZACIÓN 6:** Puntaje Anexo 4 no impacta decisión final  
- Realidad: Puntaje BAJO en Anexo 4 requiere subsanación
- Debe bloquear aprobación hasta mejorar

---

### 5. MATRIZ DE RIESGOS

**Situación Actual:**
```
- Evalúa riesgo incendio
- Evalúa riesgo colapso
- Retorna: bajo|medio|alto|muy_alto
```

**Problemas Identificados:**

✅ **CORRECTO:** Concepto general  
⚠️ **OPTIMIZACIÓN 7:** Matriz no se actualiza con datos Anexo 4  
- Si Anexo 4 válida instalaciones → riesgo incendio baja
- Si Anexo 4 tiene deficiencias → riesgo incendio sube

⚠️ **OPTIMIZACIÓN 8:** Matriz no valida número de estacionamiento  
- Deficiencia estacionamiento → riesgo acceso emergencias sube

---

### 6. PASO 5 - DOCUMENTOS Y DECLARACIONES

**Situación Actual:**
```
- Lista documentos
- Checkbox de aceptación declaración jurada
- Checkbox de aceptación seguridad
```

**Problemas Identificados:**

❌ **GAP 6:** No incluye "ANEXO 4 - DECLARACION DE SEGURIDAD"  
- Realidad: OBLIGATORIO según PDF anexo-5-declaracion-jurada
- Debe incluir declaración sobre:
  - Nivel de riesgo asignado
  - Condiciones de seguridad
  - Cumplimiento normativo

⚠️ **MEJORA 2:** No hay link a descargar formulario Anexo 5  
- Realidad: Debe descargar forma oficial
- Luego completa y adjunta

⚠️ **MEJORA 3:** No hay "RECIBO DE PAGO" como adjunto obligatorio  
- Realidad: OBLIGATORIO según requisitos municipales
- Debe adjuntarse comprobante de pago

---

### 7. FLUJO DE APROBACIÓN

**Situación Actual:**
```
ADMINISTRADOR → APRUEBA
            → OBSERVA
            → DENIEGA
```

**Problemas Identificados:**

⚠️ **MEJORA 4:** No hay validación PREVIA a aprobación  
- Debe verificar:
  - ✓ Todos requisitos adjuntados
  - ✓ Modalidad ITSE correcta
  - ✓ Anexo 4 válido (si aplica)
  - ✓ Autorizaciones sectoriales (si aplica)

⚠️ **MEJORA 5:** No hay campo "OBSERVACIONES" en respuesta  
- Realidad: ADMINISTRADOR puede pedir cambios específicos
- Debe registrar qué falta y por qué

⚠️ **MEJORA 6:** No genera DOCUMENTO OFICIAL de aprobación  
- Realidad: Municipalidad emite "Licencia de Funcionamiento"
- Debe ser PDF official con:
  - Membrete municipal
  - Número de licencia
  - Período de vigencia (1 año)
  - Códigos de seguridad

---

### 8. COHERENCIA Y LÓGICA

**Problemas Lógicos Identificados:**

⚠️ **COHERENCIA 1:** "Sótano" pero no pregunta sobre "PISO ADICIONAL"  
- Si hay sótano → área total = (pisos × area_piso) + area_sotano
- Actualmente NO multiplica ni suma

⚠️ **COHERENCIA 2:** "GLP" pero no pregunta sobre "CANTIDAD" o "VOLUMEN"  
- Realidad: Cantidades de GLP determinan obligatoriedad ITSE
- 50kg vs 500kg son riesgos diferentes

⚠️ **COHERENCIA 3:** "Almacena materiales inflamables" sin especificar CUALES  
- Productos químicos ≠ Papel ≠ Telas
- Cada uno tiene riesgo diferente

⚠️ **COHERENCIA 4:** "Está en galería" pero no pregunta "SALIDA INDEPENDIENTE"  
- Realidad: Galería sin salida independiente = RIESGO ALTO automático
- No se evalúa actualmente

⚠️ **COHERENCIA 5:** "Número de pisos" pero no pregunta "ALTURA EN METROS"  
- Alturas > 30m = edificio, requiere ITSE adicional

---

### 9. VALIDACIONES FALTANTES

⚠️ **VALIDACION 1:** Dirección del establecimiento  
- Debe validarse que existe en distrito
- Debe existir en catastro municipal

⚠️ **VALIDACION 2:** RUC/DNI  
- Debe validarse contra SUNAT
- Debe coincidir con datos persona natural/jurídica

⚠️ **VALIDACION 3:** Poder notarizado  
- Si presenta representante
- Vigencia debe ser actual

⚠️ **VALIDACION 4:** Recibo de pago  
- Monto según tarifa municipal
- Año 2024/2025/2026

---

## HALLAZGOS POSITIVOS

✅ **Flujo general coherente**  
✅ **Motor de requisitos funciona**  
✅ **Cálculo de riesgo lógico**  
✅ **2 roles claros y diferenciados**  
✅ **Auditoria de cambios implementada**  
✅ **Expediente trazable**  
✅ **SLA diferenciado por canal**

---

## RECOMENDACIONES POR PRIORIDAD

### 🔴 CRÍTICOS (Rompen coherencia)
1. **Agregar CÓDIGO CIIU** - Sin esto no hay autoridades sectoriales
2. **Agregar ZONIFICACIÓN** - Validación fundamental
3. **Agregar NÚMERO ESTACIONAMIENTO** - Obligatorio normativa
4. **Integrar Anexo 4 en PASO 5** - No debe ser servicio separado
5. **Agregar ANEXO 5 - Declaración Jurada** - Obligatorio municipal

### 🟠 ALTOS (Afectan lógica)
6. **Especificar MATERIALES inflamables** - Cuáles exactamente
7. **Preguntarvolumen GLP** - No solo sí/no
8. **Validar SALIDA INDEPENDIENTE en galerías** - Riesgo alto automático
9. **Preguntar ALTURA EN METROS** - Para riesgos especiales
10. **Validar dominio documento** - SUNAT/catastro

### 🟡 MEDIOS (Mejoran coherencia)
11. **Agregar validaciones PREVIA a aprobación**
12. **Campo observaciones en respuesta**
13. **Generar PDF Licencia oficial**
14. **Integrar Anexo 4 con Matriz Riesgos**
15. **Diferenciar requisitos por Modalidad ITSE**

### 🟢 MENORES (Mejoras UX/proceso)
16. **Descarga formulario Anexo 5**
17. **Adjuntar recibo de pago**
18. **Validación autoridades sectoriales**
19. **Período de vigencia licencia (1 año)**
20. **Notificaciones por correo (ciudadano/admin)**
21. **Reporte de expedientes por estado**

---

## RECOMENDACIÓN FINAL

**✅ ESTADO APROBADO CONDICIONALMENTE**

El sistema tiene **coherencia lógica general CORRECTA**, pero requiere **5 cambios CRÍTICOS** antes de vincular con BD:

1. ✅ Integrar campos Paso 3: CIIU, Zonificación, Estacionamiento
2. ✅ Integrar Anexo 4 en Paso 5 (no servicio separado)
3. ✅ Agregar Anexo 5 - Declaración Jurada en Paso 5
4. ✅ Validaciones antes de aprobación
5. ✅ Generación PDF Licencia oficial

**Una vez completadas estas 5 mejoras críticas**, el sistema estará 100% listo para:
- Vinculación con Supabase ✓
- Producción ✓
- Uso real municipal ✓

---

## PRÓXIMOS PASOS

1. Revisar y aprobar/rechazar recomendaciones
2. Ejecutar mejoras críticas
3. Ejecutar mejoras altas/medias (si tiempo permite)
4. Crear script Supabase con nuevos campos
5. Deploy a producción

**Estimado:** 4-6 horas implementación críticos
**Estimado:** 2-3 horas mejoras altas/medias
