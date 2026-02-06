/**
 * Función para registrar eventos de auditoría
 * Utilizada por todas las pantallas para registrar acciones del usuario
 */

export async function auditLog(payload: {
  evento: string
  descripcion: string
  detalles?: Record<string, any>
}) {
  try {
    const response = await fetch('/api/audit-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      console.error('[Audit] Error registering event:', response.statusText)
    }
  } catch (error) {
    console.error('[Audit] Network error:', error)
  }
}

/**
 * Exporta la función para uso directo en componentes
 */
export default auditLog
