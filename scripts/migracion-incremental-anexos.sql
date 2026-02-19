-- Migración Incremental: Extensión de la tabla expedientes
-- PARTE 1: Agregar columnas a tabla expedientes (sin eliminar datos)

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

-- PARTE 2: Crear tabla anexo4_seguridad
CREATE TABLE IF NOT EXISTS anexo4_seguridad (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  numero_expediente VARCHAR(20) NOT NULL,
  instalaciones_electricas BOOLEAN DEFAULT false,
  tiene_extintores BOOLEAN DEFAULT false,
  tiene_senalizacion BOOLEAN DEFAULT false,
  tiene_luces_emergencia BOOLEAN DEFAULT false,
  sistema_puesta_tierra BOOLEAN DEFAULT false,
  observaciones TEXT,
  validado_por UUID REFERENCES users(id),
  fecha_validacion TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by VARCHAR(255) DEFAULT 'sistema',
  updated_by VARCHAR(255) DEFAULT 'sistema'
);

-- PARTE 3: Crear tabla riesgo_matriz
CREATE TABLE IF NOT EXISTS riesgo_matriz (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funcion VARCHAR(100) NOT NULL,
  condicion VARCHAR(255) NOT NULL UNIQUE,
  riesgo_incendio VARCHAR(20),
  riesgo_colapso VARCHAR(20),
  riesgo_final VARCHAR(20),
  descripcion TEXT,
  activa BOOLEAN DEFAULT true,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- PARTE 4: Crear índices
CREATE INDEX IF NOT EXISTS idx_anexo4_expediente_id ON anexo4_seguridad(expediente_id);
CREATE INDEX IF NOT EXISTS idx_anexo4_numero_expediente ON anexo4_seguridad(numero_expediente);
CREATE INDEX IF NOT EXISTS idx_riesgo_matriz_condicion ON riesgo_matriz(condicion);
CREATE INDEX IF NOT EXISTS idx_riesgo_matriz_funcion ON riesgo_matriz(funcion);

-- PARTE 5: Insertar reglas de evaluación de riesgos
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
ON CONFLICT (condicion) DO NOTHING;
