'use client'

import React from "react"

import { useState } from 'react'
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface LoginInternoFormProps {
  onLogin: (usuario: string, password: string) => Promise<void>
  loading?: boolean
  error?: string
}

export default function LoginInternoForm({ onLogin, loading = false, error = '' }: LoginInternoFormProps) {
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [recordarme, setRecordarme] = useState(false)
  const [erroresUI, setErroresUI] = useState<{ usuario?: string; password?: string }>({})

  // Validación en tiempo real
  const validarUsuario = (valor: string): boolean => {
    const usuarioTrimmed = valor.trim()
    if (usuarioTrimmed.length === 0) return false
    if (usuarioTrimmed.length < 3) return false
    if (usuarioTrimmed.length > 100) return false
    // Si es email, validar formato
    if (usuarioTrimmed.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(usuarioTrimmed)
    }
    return true
  }

  const validarPassword = (valor: string): boolean => {
    if (valor.length === 0) return false
    if (valor.length < 8) return false
    if (valor.length > 64) return false
    return true
  }

  const handleUsuarioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value
    setUsuario(valor)
    if (valor.trim().length > 0 && !validarUsuario(valor)) {
      setErroresUI((prev) => ({
        ...prev,
        usuario: 'Usuario debe tener al menos 3 caracteres (o ser email válido)',
      }))
    } else {
      setErroresUI((prev) => {
        const { usuario, ...rest } = prev
        return rest
      })
    }
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = e.target.value
    setPassword(valor)
    if (valor.length > 0 && valor.length < 8) {
      setErroresUI((prev) => ({
        ...prev,
        password: 'Contraseña debe tener al menos 8 caracteres',
      }))
    } else if (valor.length > 64) {
      setErroresUI((prev) => ({
        ...prev,
        password: 'Contraseña no puede exceder 64 caracteres',
      }))
    } else {
      setErroresUI((prev) => {
        const { password, ...rest } = prev
        return rest
      })
    }
  }

  const camposValidos = validarUsuario(usuario) && validarPassword(password)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!camposValidos) {
      setErroresUI({})
      return
    }

    console.log('[v0] Login intento:', {
      usuario: usuario.trim(),
      usuarioTrimmed: usuario.trim().toLowerCase(),
      password,
      passwordLength: password.length,
    })

    try {
      await onLogin(usuario.trim().toLowerCase(), password)
    } catch (err) {
      console.error('[v0] Error en login:', err)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && camposValidos && !loading) {
      handleSubmit(e as any)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6">
      {/* Error general */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-900 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Campo Usuario */}
      <div>
        <label htmlFor="usuario" className="block text-sm font-medium text-gray-700 mb-2">
          Usuario o Correo Institucional
        </label>
        <input
          id="usuario"
          type="text"
          value={usuario}
          onChange={handleUsuarioChange}
          onKeyPress={handleKeyPress}
          placeholder="ej. jperez o jperez@municastilla.gob.pe"
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition ${
            erroresUI.usuario ? 'border-red-500 bg-red-50' : 'border-gray-300'
          }`}
          disabled={loading}
          autoFocus
        />
        {erroresUI.usuario && (
          <p className="mt-1 text-xs text-red-600">{erroresUI.usuario}</p>
        )}
      </div>

      {/* Campo Contraseña */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          Contraseña
        </label>
        <div className="relative">
          <input
            id="password"
            type={mostrarPassword ? 'text' : 'password'}
            value={password}
            onChange={handlePasswordChange}
            onKeyPress={handleKeyPress}
            placeholder="••••••••"
            className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition ${
              erroresUI.password ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setMostrarPassword(!mostrarPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            {mostrarPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {erroresUI.password && (
          <p className="mt-1 text-xs text-red-600">{erroresUI.password}</p>
        )}
      </div>

      {/* Recordarme (opcional) */}
      <div className="flex items-center">
        <input
          id="recordarme"
          type="checkbox"
          checked={recordarme}
          onChange={(e) => setRecordarme(e.target.checked)}
          disabled={loading}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
        <label htmlFor="recordarme" className="ml-2 text-sm text-gray-700 cursor-pointer">
          Recordarme en este dispositivo
        </label>
      </div>

      {/* Botón Ingresar */}
      <Button
        type="submit"
        disabled={!camposValidos || loading}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <LogIn className="w-5 h-5" />
        {loading ? 'Verificando...' : 'Ingresar'}
      </Button>

      {/* Ayuda */}
      <div className="pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600 text-center mb-3">
          ¿Problemas para acceder?
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          className="w-full text-green-700 border-green-300 hover:bg-green-50 bg-transparent"
        >
          Recuperar Contraseña
        </Button>
      </div>
    </form>
  )
}
