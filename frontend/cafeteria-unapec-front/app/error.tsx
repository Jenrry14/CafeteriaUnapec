'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FDF6EC' }}>
      <div className="cafe-card max-w-md w-full mx-4">
        <div className="text-center">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#3E1C00' }}>
            Algo salió mal
          </h2>
          <p className="mb-6" style={{ color: '#8B5E3C' }}>
            Ha ocurrido un error inesperado. Por favor, intenta de nuevo.
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              onClick={reset}
              className="cafe-btn-primary"
            >
              Intentar de nuevo
            </Button>
            <Button
              onClick={() => window.location.href = '/dashboard'}
              variant="outline"
              style={{ borderColor: '#D4A574', color: '#3E1C00' }}
              className="hover:bg-gray-100"
            >
              Ir al Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
