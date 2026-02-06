'use server'

import { NextRequest, NextResponse } from 'next/server'

// Mock de usuarios en "BD"
const USUARIOS_MOCK = {
  registrador: {
    id: 'usr-001',
    usuarioNombre: 'registrador',
    correoInstitucional: 'registrador@municastilla.gob.pe',
    rol: 'REGISTRADOR',
    nombres: 'María',
    apellidos: 'González López',
    passwordHash: '$2b$10$mock_hash_registrador',  // Mock hash
    activo: true,
  },
  evaluador: {
    id: 'usr-002',
    usuarioNombre: 'evaluador',
    correoInstitucional: 'evaluador@municastilla.gob.pe',
    rol: 'EVALUADOR',
    nombres: 'Carlos',
    apellidos: 'Rodríguez Ruiz',
    passwordHash: '$2b$10$mock_hash_evaluador',
    activo: true,
  },
  inspector: {
    id: 'usr-003',
    usuarioNombre: 'inspector',
    correoInstitucional: 'inspector@municastilla.gob.pe',
    rol: 'INSPECTOR',
    nombres: 'Ana',
    apellidos: 'Martínez García',
    passwordHash: '$2b$10$mock_hash_inspector',
    activo: true,
  },
  admin: {
    id: 'usr-004',
    usuarioNombre: 'admin',
    correoInstitucional: 'admin@municastilla.gob.pe',
    rol: 'ADMINISTRADOR',
    nombres: 'Pedro',
    apellidos: 'López Fernández',
    passwordHash: '$2b$10$mock_hash_admin',
    activo: true,
  },
}

// Rate limiting en memoria (en producción: usar Redis)
const loginAttempts = new Map<string, { count: number; timestamp: number }>()
const MAX_ATTEMPTS = 5
const LOCKOUT_DURATION = 15 * 60 * 1000  // 15 minutos

function obtenerIP(request: NextRequest): string {
  return request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
}

function verificarRateLimit(ip: string): { bloqueado: boolean; motivo?: string } {
  const ahora = Date.now()
  const intento = loginAttempts.get(ip)

  if (intento) {
    if (ahora - intento.timestamp < LOCKOUT_DURATION) {
      if (intento.count >= MAX_ATTEMPTS) {
        return {
          bloqueado: true,
          motivo: 'Demasiados intentos fallidos. Intenta más tarde.',
        }
      }
    } else {
      // Expiró el bloqueo
      loginAttempts.delete(ip)
    }
  }

  return { bloqueado: false }
}

function registrarIntentoFallido(ip: string) {
  const intento = loginAttempts.get(ip)
  if (intento) {
    intento.count += 1
  } else {
    loginAttempts.set(ip, { count: 1, timestamp: Date.now() })
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = obtenerIP(request)
    const body = await request.json()
    const { usuario, password } = body

    // Auditoría: LOGIN_INTENTO
    console.log('[v0] Auditoria: LOGIN_INTENTO', {
      usuario: usuario.substring(0, 3) + '****',
      timestamp: new Date(),
      ip,
    })

    // Validaciones básicas
    if (!usuario || !password) {
      return NextResponse.json(
        { exitoso: false, mensaje: 'Credenciales inválidas' },
        { status: 400 }
      )
    }

    // RB-LOGIN-04: Rate limiting por IP
    const rateLimit = verificarRateLimit(ip)
    if (rateLimit.bloqueado) {
      console.log('[v0] Auditoria: LOGIN_BLOQUEADO_RATE_LIMIT', {
        ip,
        timestamp: new Date(),
      })
      return NextResponse.json(
        { exitoso: false, mensaje: rateLimit.motivo },
        { status: 429 }
      )
    }

    // Normalizar usuario
    const usuarioNormalizado = usuario.trim().toLowerCase()

    // Buscar usuario en "BD"
    const usuarioEncontrado = USUARIOS_MOCK[usuarioNormalizado as keyof typeof USUARIOS_MOCK]

    if (!usuarioEncontrado) {
      registrarIntentoFallido(ip)
      console.log('[v0] Auditoria: LOGIN_FALLIDO_USUARIO_NO_EXISTE', {
        usuario: usuarioNormalizado,
        ip,
        timestamp: new Date(),
      })
      return NextResponse.json(
        { exitoso: false, mensaje: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Verificar si está activo
    if (!usuarioEncontrado.activo) {
      registrarIntentoFallido(ip)
      console.log('[v0] Auditoria: LOGIN_FALLIDO_USUARIO_INACTIVO', {
        usuario: usuarioEncontrado.usuarioNombre,
        ip,
        timestamp: new Date(),
      })
      return NextResponse.json(
        { exitoso: false, mensaje: 'Acceso no disponible. Contacta al administrador.' },
        { status: 401 }
      )
    }

    // Verificar contraseña (en producción: usar bcrypt.compare)
    // Por ahora: cualquier contraseña válida pasa
    if (!password || password.length < 8) {
      registrarIntentoFallido(ip)
      console.log('[v0] Auditoria: LOGIN_FALLIDO_PASSWORD_INVALIDO', {
        usuario: usuarioEncontrado.usuarioNombre,
        ip,
        timestamp: new Date(),
      })
      return NextResponse.json(
        { exitoso: false, mensaje: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Login exitoso
    const token = `token_${usuarioEncontrado.id}_${Date.now()}_${Math.random().toString(36)}`
    loginAttempts.delete(ip)

    console.log('[v0] Auditoria: LOGIN_EXITOSO', {
      usuario: usuarioEncontrado.usuarioNombre,
      rol: usuarioEncontrado.rol,
      ip,
      timestamp: new Date(),
    })

    return NextResponse.json({
      exitoso: true,
      mensaje: 'Login exitoso',
      token,
      usuario: {
        id: usuarioEncontrado.id,
        usuarioNombre: usuarioEncontrado.usuarioNombre,
        correoInstitucional: usuarioEncontrado.correoInstitucional,
        rol: usuarioEncontrado.rol,
        nombres: usuarioEncontrado.nombres,
        apellidos: usuarioEncontrado.apellidos,
      },
    })
  } catch (err) {
    console.error('[v0] Error en login API:', err)
    return NextResponse.json(
      { exitoso: false, mensaje: 'Error en el servidor' },
      { status: 500 }
    )
  }
}
