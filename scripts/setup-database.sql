-- Crear tabla de usuarios con roles
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT CHECK (role IN ('citizen', 'admin', 'staff')) DEFAULT 'citizen',
  phone TEXT,
  document_number TEXT,
  business_name TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de tipos de negocio
CREATE TABLE IF NOT EXISTS business_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  risk_level TEXT CHECK (risk_level IN ('bajo', 'medio', 'alto', 'muy_alto')) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de solicitudes
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_type_id UUID NOT NULL REFERENCES business_types(id),
  status TEXT CHECK (status IN ('draft', 'submitted', 'in_review', 'approved', 'rejected')) DEFAULT 'draft',
  reference_number TEXT UNIQUE,
  business_name TEXT NOT NULL,
  business_address TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  notes TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  submitted_at TIMESTAMP,
  reviewed_at TIMESTAMP,
  reviewed_by UUID REFERENCES users(id),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de documentos
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER,
  file_url TEXT,
  status TEXT CHECK (status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
  notes TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP,
  verified_by UUID REFERENCES users(id)
);

-- Crear tabla de actividad/historial
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  performed_by UUID NOT NULL REFERENCES users(id),
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_documents_application_id ON documents(application_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_application_id ON activity_log(application_id);

-- Habilitar RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_types ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para users
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'admin');

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Políticas RLS para applications
CREATE POLICY "Users can view their own applications" ON applications
  FOR SELECT USING (user_id = auth.uid() OR 
    (SELECT role FROM users WHERE id = auth.uid()) IN ('admin', 'staff'));

CREATE POLICY "Users can create applications" ON applications
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own draft applications" ON applications
  FOR UPDATE USING (user_id = auth.uid() AND status = 'draft');

CREATE POLICY "Staff can update applications" ON applications
  FOR UPDATE USING ((SELECT role FROM users WHERE id = auth.uid()) IN ('admin', 'staff'));

-- Políticas RLS para documents
CREATE POLICY "Users can view their own documents" ON documents
  FOR SELECT USING (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    ) OR (SELECT role FROM users WHERE id = auth.uid()) IN ('admin', 'staff')
  );

CREATE POLICY "Users can upload documents" ON documents
  FOR INSERT WITH CHECK (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    )
  );

-- Políticas RLS para activity_log
CREATE POLICY "Users can view activity of their applications" ON activity_log
  FOR SELECT USING (
    application_id IN (
      SELECT id FROM applications WHERE user_id = auth.uid()
    ) OR (SELECT role FROM users WHERE id = auth.uid()) IN ('admin', 'staff')
  );

CREATE POLICY "Staff can insert activity logs" ON activity_log
  FOR INSERT WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) IN ('admin', 'staff'));

-- Políticas RLS para business_types
CREATE POLICY "Everyone can view business types" ON business_types
  FOR SELECT USING (true);

-- Insertar tipos de negocio comunes
INSERT INTO business_types (name, description, risk_level) VALUES
  ('Tienda de abarrotes', 'Comercio de productos de consumo diario', 'bajo'),
  ('Restaurante', 'Servicio de comidas al público', 'alto'),
  ('Farmacia', 'Venta de medicamentos y productos farmacéuticos', 'medio'),
  ('Clínica', 'Servicio de salud privado', 'muy_alto'),
  ('Taller de reparación', 'Servicios de reparación automotriz o general', 'alto'),
  ('Oficina profesional', 'Consultorio o asesoría profesional', 'bajo'),
  ('Almacén', 'Depósito o almacenamiento de productos', 'medio'),
  ('Sala de juegos', 'Local con máquinas recreativas', 'alto')
ON CONFLICT DO NOTHING;
