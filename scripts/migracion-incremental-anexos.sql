-- Migración Incremental: Extensión de la tabla expedientes
-- Sin eliminar datos ni estructuras existentes
-- Agregando campos para análisis de riesgos y modalidades

-- A) Agregar columnas a tabla expedientes (si no existen)
ALTER TABLE expedientes
ADD COLUMN IF NOT EXISTS modalidad_tramite VARCHAR(50),
ADD COLUMN IF NOT EXISTS tipo_persona VARCHAR(20),
ADD COLUMN IF NOT EXISTS codigo_ciiu VARCHAR(10),
ADD COLUMN IF NOT EXISTS zonificacion VARCHAR(100),
ADD COLUMN IF NOT EXISTS numero_pisos INTEGER,
ADD COLUMN IF NOT EXISTS area_total NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS tiene_sotano BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS usa_glp BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS tiene_caldero BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS usa_explosivos BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS riesgo_incendio VARCHAR(20),
ADD COLUMN IF NOT EXISTS riesgo_colapso VARCHAR(20);

-- B) Crear tabla anexo4_seguridad para datos de seguridad e instalaciones
CREATE TABLE IF NOT EXISTS anexo4_seguridad (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  numero_expediente VARCHAR(20) NOT NULL,
  
  -- Datos de seguridad
  instalaciones_electricas BOOLEAN DEFAULT false,
  tiene_extintores BOOLEAN DEFAULT false,
  tiene_senalizacion BOOLEAN DEFAULT false,
  tiene_luces_emergencia BOOLEAN DEFAULT false,
  sistema_puesta_tierra BOOLEAN DEFAULT false,
  
  -- Documentación
  observaciones TEXT,
  validado_por UUID REFERENCES users(id),
  fecha_validacion TIMESTAMP,
  
  -- Auditoría
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(255) DEFAULT 'sistema',
  updated_by VARCHAR(255) DEFAULT 'sistema'
);

-- C) Crear tabla riesgo_matriz (tabla de reglas para evaluación de riesgos)
CREATE TABLE IF NOT EXISTS riesgo_matriz (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Identificador de la regla
  funcion VARCHAR(100) NOT NULL,
  condicion VARCHAR(255) NOT NULL UNIQUE,
  
  -- Resultados de evaluación
  riesgo_incendio VARCHAR(20),
  riesgo_colapso VARCHAR(20),
  riesgo_final VARCHAR(20),
  
  -- Descripción y propósito
  descripcion TEXT,
  activa BOOLEAN DEFAULT true,
  
  -- Auditoría
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_anexo4_expediente_id ON anexo4_seguridad(expediente_id);
CREATE INDEX IF NOT EXISTS idx_anexo4_numero_expediente ON anexo4_seguridad(numero_expediente);
CREATE INDEX IF NOT EXISTS idx_riesgo_matriz_condicion ON riesgo_matriz(condicion);
CREATE INDEX IF NOT EXISTS idx_riesgo_matriz_funcion ON riesgo_matriz(funcion);

-- Habilitar RLS en nuevas tablas
ALTER TABLE anexo4_seguridad ENABLE ROW LEVEL SECURITY;
ALTER TABLE riesgo_matriz ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para anexo4_seguridad
CREATE POLICY "anexo4_select" ON anexo4_seguridad FOR SELECT USING (true);
CREATE POLICY "anexo4_insert" ON anexo4_seguridad FOR INSERT WITH CHECK (true);
CREATE POLICY "anexo4_update" ON anexo4_seguridad FOR UPDATE USING (true);
CREATE POLICY "anexo4_delete" ON anexo4_seguridad FOR DELETE USING (true);

-- Políticas RLS para riesgo_matriz
CREATE POLICY "riesgo_matriz_select" ON riesgo_matriz FOR SELECT USING (true);
CREATE POLICY "riesgo_matriz_insert" ON riesgo_matriz FOR INSERT WITH CHECK (true);
CREATE POLICY "riesgo_matriz_update" ON riesgo_matriz FOR UPDATE USING (true);
CREATE POLICY "riesgo_matriz_delete" ON riesgo_matriz FOR DELETE USING (true);

-- Insertar reglas de evaluación de riesgos comunes (matriz ejemplo)
-- Estas pueden ser ajustadas según la normativa municipal
INSERT INTO riesgo_matriz (funcion, condicion, riesgo_incendio, riesgo_colapso, riesgo_final, descripcion)
VALUES
  ('EVALUACION_AREA', 'area_total < 100', 'bajo', 'bajo', 'bajo', 'Área pequeña'),
  ('EVALUACION_AREA', 'area_total >= 100 AND area_total < 500', 'medio', 'bajo', 'medio', 'Área mediana'),
  ('EVALUACION_AREA', 'area_total >= 500', 'alto', 'medio', 'alto', 'Área grande'),
  ('EVALUACION_PISOS', 'numero_pisos <= 2', 'bajo', 'bajo', 'bajo', 'Pocas plantas'),
  ('EVALUACION_PISOS', 'numero_pisos > 2 AND numero_pisos <= 5', 'medio', 'medio', 'medio', 'Edificio mediano'),
  ('EVALUACION_PISOS', 'numero_pisos > 5', 'alto', 'alto', 'muy_alto', 'Edificio alto'),
  ('EVALUACION_GLP', 'usa_glp = true', 'muy_alto', 'medio', 'muy_alto', 'Uso de GLP'),
  ('EVALUACION_SOTANO', 'tiene_sotano = true', 'medio', 'alto', 'alto', 'Presencia de sótano'),
  ('EVALUACION_EXPLOSIVOS', 'usa_explosivos = true', 'muy_alto', 'muy_alto', 'muy_alto', 'Uso de explosivos')
ON CONFLICT DO NOTHING;

-- Comentarios en tabla para documentación
COMMENT ON TABLE anexo4_seguridad IS 'Almacena datos de seguridad e instalaciones de establecimientos según Anexo 4 de normativa municipal';
COMMENT ON TABLE riesgo_matriz IS 'Matriz de reglas para evaluación automática de riesgos (incendio, colapso) basado en características del establecimiento';
