-- Tabla de Expedientes - Sistema de Licencias de Funcionamiento
-- Esta tabla almacena todos los expedientes del sistema municipal

CREATE TABLE IF NOT EXISTS expedientes (
  -- Identificadores
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_expediente VARCHAR(20) NOT NULL UNIQUE,
  
  -- Canal y tipo de trámite
  canal_ingreso VARCHAR(20) NOT NULL CHECK (canal_ingreso IN ('web', 'ventanilla')), -- WEB o VENTANILLA
  tipo_procedimiento VARCHAR(50) NOT NULL CHECK (tipo_procedimiento IN ('licencia_funcionamiento', 'itse')),
  
  -- Estado y clasificación
  estado VARCHAR(50) NOT NULL DEFAULT 'ingresado' CHECK (estado IN ('ingresado', 'en_revision', 'observado', 'aprobado', 'archivado', 'rechazado', 'subsanacion_pendiente')),
  nivel_riesgo VARCHAR(20) NOT NULL DEFAULT 'bajo' CHECK (nivel_riesgo IN ('bajo', 'medio', 'alto', 'muy_alto')),
  requiere_itse BOOLEAN DEFAULT FALSE,
  
  -- ITSE Modalidad (NUEVO)
  modalidad_itse VARCHAR(20) CHECK (modalidad_itse IN ('tipo_a', 'tipo_b', 'tipo_c')),
  modalidad_itse_calculada BOOLEAN DEFAULT TRUE, -- True = automática, False = manual
  modalidad_itse_cambio_por UUID REFERENCES users(id), -- Usuario que cambió la modalidad
  modalidad_itse_cambio_fecha TIMESTAMP, -- Fecha del cambio
  modalidad_itse_razon_cambio TEXT, -- Razón del cambio manual
  modalidad_itse_valor_anterior VARCHAR(20), -- Valor anterior para auditoría
  
  -- Datos del formulario (JSON completo del wizard)
  datos_completos JSONB NOT NULL,
  
  -- Documentos y requisitos
  documentos_adjuntados JSONB DEFAULT '[]'::jsonb, -- Array de documentos
  requisitos_dinamicos JSONB DEFAULT '[]'::jsonb, -- Array de requisitos generados
  
  -- Historial y cambios
  movimientos JSONB DEFAULT '[]'::jsonb, -- Array de EventoHistorial
  numero_subsanaciones INTEGER DEFAULT 0,
  
  -- Usuario que creó/modificó
  usuario_id UUID REFERENCES users(id) ON DELETE SET NULL,
  creado_por VARCHAR(255) NOT NULL DEFAULT 'sistema',
  modificado_por VARCHAR(255) NOT NULL DEFAULT 'sistema',
  
  -- Timestamps
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_presentacion TIMESTAMP,
  fecha_aprobacion TIMESTAMP,
  fecha_rechazo TIMESTAMP,
  
  -- Metadatos
  notas TEXT,
  observaciones TEXT
);

-- Tabla de Auditoría para cambios de modalidad ITSE (para máxima trazabilidad)
CREATE TABLE IF NOT EXISTS expedientes_itse_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  numero_expediente VARCHAR(20) NOT NULL,
  
  -- Cambio registrado
  accion VARCHAR(50) NOT NULL CHECK (accion IN ('CALCULADA', 'MODIFICADA', 'RECALCULADA')),
  valor_anterior VARCHAR(20),
  valor_nuevo VARCHAR(20) NOT NULL,
  razon_cambio TEXT,
  
  -- Usuario que hizo el cambio
  usuario_id UUID REFERENCES users(id),
  usuario_nombre VARCHAR(255),
  rol_usuario VARCHAR(50),
  
  -- Datos críticos que influyeron
  datos_criticos_json JSONB, -- Guardamos los datos que influyeron en el cambio
  
  fecha_cambio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ip_origen VARCHAR(45)
);

-- Tabla de Requisitos Dinámicos por Expediente (para tracking individual)
CREATE TABLE IF NOT EXISTS expedientes_requisitos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  numero_expediente VARCHAR(20) NOT NULL,
  
  requisito_id VARCHAR(100) NOT NULL,
  requisito_nombre TEXT NOT NULL,
  requisito_obligatorio BOOLEAN DEFAULT FALSE,
  requisito_origen VARCHAR(50), -- 'general', 'riesgo', 'actividad', 'salud', 'sectorial', 'itse'
  
  estado VARCHAR(50) DEFAULT 'no_presentado' CHECK (estado IN ('no_presentado', 'presentado', 'rechazado', 'aceptado')),
  documento_id UUID REFERENCES documents(id),
  
  fecha_presentacion TIMESTAMP,
  fecha_verificacion TIMESTAMP,
  verificado_por UUID REFERENCES users(id),
  observaciones_verificacion TEXT,
  
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_expedientes_numero ON expedientes(numero_expediente);
CREATE INDEX IF NOT EXISTS idx_expedientes_estado ON expedientes(estado);
CREATE INDEX IF NOT EXISTS idx_expedientes_canal ON expedientes(canal_ingreso);
CREATE INDEX IF NOT EXISTS idx_expedientes_nivel_riesgo ON expedientes(nivel_riesgo);
CREATE INDEX IF NOT EXISTS idx_expedientes_modalidad_itse ON expedientes(modalidad_itse);
CREATE INDEX IF NOT EXISTS idx_expedientes_usuario ON expedientes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_expedientes_fecha_creacion ON expedientes(fecha_creacion);

CREATE INDEX IF NOT EXISTS idx_itse_audit_expediente ON expedientes_itse_audit(expediente_id);
CREATE INDEX IF NOT EXISTS idx_itse_audit_accion ON expedientes_itse_audit(accion);
CREATE INDEX IF NOT EXISTS idx_itse_audit_fecha ON expedientes_itse_audit(fecha_cambio);

CREATE INDEX IF NOT EXISTS idx_requisitos_expediente ON expedientes_requisitos(expediente_id);
CREATE INDEX IF NOT EXISTS idx_requisitos_estado ON expedientes_requisitos(estado);

-- Habilitar RLS
ALTER TABLE expedientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE expedientes_itse_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE expedientes_requisitos ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
-- Cualquiera puede ver expedientes (pública)
CREATE POLICY "expedientes_select" ON expedientes FOR SELECT USING (true);

-- Solo usuarios autenticados pueden crear
CREATE POLICY "expedientes_insert" ON expedientes FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Cualquiera puede actualizar (en producción: restringir a roles)
CREATE POLICY "expedientes_update" ON expedientes FOR UPDATE USING (true);

-- Auditoría: solo lectura pública
CREATE POLICY "itse_audit_select" ON expedientes_itse_audit FOR SELECT USING (true);
CREATE POLICY "itse_audit_insert" ON expedientes_itse_audit FOR INSERT WITH CHECK (true);

-- Requisitos: solo lectura pública
CREATE POLICY "requisitos_select" ON expedientes_requisitos FOR SELECT USING (true);
CREATE POLICY "requisitos_insert" ON expedientes_requisitos FOR INSERT WITH CHECK (true);
CREATE POLICY "requisitos_update" ON expedientes_requisitos FOR UPDATE USING (true);

-- Trigger para actualizar fecha_modificacion
CREATE OR REPLACE FUNCTION update_expedientes_modified()
RETURNS TRIGGER AS $$
BEGIN
  NEW.fecha_modificacion = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_expedientes_updated
BEFORE UPDATE ON expedientes
FOR EACH ROW
EXECUTE FUNCTION update_expedientes_modified();

-- Trigger para auditar cambios de modalidad ITSE
CREATE OR REPLACE FUNCTION audit_modalidad_itse()
RETURNS TRIGGER AS $$
BEGIN
  -- Solo registrar si cambió la modalidad ITSE
  IF (OLD.modalidad_itse IS DISTINCT FROM NEW.modalidad_itse) THEN
    INSERT INTO expedientes_itse_audit (
      expediente_id,
      numero_expediente,
      accion,
      valor_anterior,
      valor_nuevo,
      razon_cambio,
      usuario_id,
      usuario_nombre,
      rol_usuario,
      datos_criticos_json
    ) VALUES (
      NEW.id,
      NEW.numero_expediente,
      CASE 
        WHEN OLD.modalidad_itse IS NULL THEN 'CALCULADA'
        WHEN NEW.modalidad_itse_calculada = FALSE THEN 'MODIFICADA'
        ELSE 'RECALCULADA'
      END,
      OLD.modalidad_itse,
      NEW.modalidad_itse,
      NEW.modalidad_itse_razon_cambio,
      NEW.modalidad_itse_cambio_por,
      (SELECT full_name FROM users WHERE id = NEW.modalidad_itse_cambio_por LIMIT 1),
      'evaluador', -- Ajustar según rol actual
      NEW.datos_completos
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_modalidad_itse_audit
BEFORE UPDATE ON expedientes
FOR EACH ROW
EXECUTE FUNCTION audit_modalidad_itse();
