'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AdministradoPage() {
  const router = useRouter()

  useEffect(() => {
    // Redireccionar al portal ciudadano
    router.push('/ciudadano')
  }, [router])

  return null
}
