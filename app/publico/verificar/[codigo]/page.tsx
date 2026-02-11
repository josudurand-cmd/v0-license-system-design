'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function VerificarPage({ params }: { params: { codigo: string } }) {
  const router = useRouter()

  useEffect(() => {
    if (params.codigo) {
      router.push(`/publico/verificar-documento?codigo=${encodeURIComponent(params.codigo)}`)
    }
  }, [params.codigo, router])

  return null
}
