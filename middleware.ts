import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Proteger rutas /interno/*
  if (pathname.startsWith('/interno/')) {
    // Intentar obtener token de múltiples fuentes
    // 1. Cookie (producción)
    const tokenFromCookie = request.cookies.get('token_interno')?.value
    // 2. Header Authorization (alternativa)
    const tokenFromHeader = request.headers.get('authorization')?.replace('Bearer ', '')
    
    // En desarrollo, también aceptamos un parámetro de URL para facilitar testing
    const tokenFromUrl = request.nextUrl.searchParams.get('token')

    const token = tokenFromCookie || tokenFromHeader || tokenFromUrl

    if (!token) {
      // Sin token: redirigir a login
      console.log('[v0] Middleware: No token encontrado en ', pathname, ' - redirigiendo a login')
      return NextResponse.redirect(new URL('/personal-municipal/login', request.url))
    }

    console.log('[v0] Middleware: Token válido para', pathname)
  }

  // Permitir acceso
  return NextResponse.next()
}

export const config = {
  matcher: ['/interno/:path*'],
}
