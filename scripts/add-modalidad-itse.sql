-- Migration: Agregar columnas de trazabilidad para modalidad ITSE
-- Fecha: 2026-02-17
-- Descripción: Agregar campos para calcular, modificar y auditar la modalidad ITSE

-- Agregar columnas a tabla expedientes (si existe)
ALTER TABLE expedientes ADD COLUMN IF NOT EXISTS modalidad_itse VARCHAR(20) CHECK (modalidad_itse IN ('tipo_a', 'tipo_b', 'tipo_c'));
ALTER TABLE expedientes ADD COLUMN IF NOT EXISTS modalidad_itse_calculada BOOLEAN DEFAULT TRUE;
ALTER TABLE expedientes ADD COLUMN IF NOT EXISTS modalidad_itse_fecha_calculo TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE expedientes ADD COLUMN IF NOT EXISTS modalidad_itse_fecha_cambio TIMESTAMP;
ALTER TABLE expedientes ADD COLUMN IF NOT EXISTS modalidad_itse_cambio_por UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE expedientes ADD COLUMN IF NOT EXISTS modalidad_itse_razon_cambio TEXT;
ALTER TABLE expedientes ADD COLUMN IF NOT EXISTS modalidad_itse_valor_anterior VARCHAR(20);

-- Si la tabla se llama applications (como en setup-database.sql)
ALTER TABLE applications ADD COLUMN IF NOT EXISTS modalidad_itse VARCHAR(20) CHECK (modalidad_itse IN ('tipo_a', 'tipo_b', 'tipo_c'));
ALTER TABLE applications ADD COLUMN IF NOT EXISTS modalidad_itse_calculada BOOLEAN DEFAULT TRUE;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS modalidad_itse_fecha_calculo TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS modalidad_itse_fecha_cambio TIMESTAMP;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS modalidad_itse_cambio_por UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS modalidad_itse_razon_cambio TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS modalidad_itse_valor_anterior VARCHAR(20);

-- Crear índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_applications_modalidad_itse ON applications(modalidad_itse);
CREATE INDEX IF NOT EXISTS idx_applications_modalidad_itse_cambio_por ON applications(modalidad_itse_cambio_por);

-- Registrar cambios de modalidad en activity_log
CREATE OR REPLACE FUNCTION log_modalidad_itse_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.modalidad_itse IS DISTINCT FROM OLD.modalidad_itse THEN
    INSERT INTO activity_log (application_id, action, performed_by, details)
    VALUES (
      NEW.id,
      'MODALIDAD_ITSE_MODIFICADA',
      COALESCE(NEW.modalidad_itse_cambio_por, (SELECT id FROM users LIMIT 1)),
      jsonb_build_object(
        'valor_anterior', OLD.modalidad_itse,
        'valor_nuevo', NEW.modalidad_itse,
        'calculada', NEW.modalidad_itse_calculada,
        'razon', NEW.modalidad_itse_razon_cambio
      )::text
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Asociar trigger a la tabla
DROP TRIGGER IF NOT EXISTS trg_log_modalidad_itse ON applications;
CREATE TRIGGER trg_log_modalidad_itse
AFTER UPDATE OF modalidad_itse ON applications
FOR EACH ROW
EXECUTE FUNCTION log_modalidad_itse_change();
