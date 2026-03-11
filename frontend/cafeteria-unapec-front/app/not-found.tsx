import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FDF6EC' }}>
      <div className="cafe-card max-w-md w-full mx-4">
        <div className="text-center">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>404</div>
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#3E1C00' }}>
            Página no encontrada
          </h2>
          <p className="mb-6" style={{ color: '#8B5E3C' }}>
            Lo sentimos, la página que buscas no existe.
          </p>
          <Link href="/dashboard">
            <Button className="cafe-btn-primary">
              Volver al Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
