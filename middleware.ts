import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Proteger rutas /interno/*
  if (pathname.startsWith('/interno/')) {
    // Intentar obtener token de la cookie (en producción) o header
    const token = request.cookies.get('token_interno')?.value

    if (!token) {
      // Sin token: redirigir a login
      return NextResponse.redirect(new URL('/personal-municipal/login', request.url))
    }
  }

  // Permitir acceso
  return NextResponse.next()
}

export const config = {
  matcher: ['/interno/:path*'],
}
