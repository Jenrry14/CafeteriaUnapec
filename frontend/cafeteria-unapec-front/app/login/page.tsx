'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Error al iniciar sesión')
        setLoading(false)
        return
      }

      // Guardar datos del usuario en localStorage
      localStorage.setItem('user', JSON.stringify(data))

      // Redirigir al dashboard
      router.push('/dashboard')
    } catch (err) {
      setError('Error de conexión con el servidor')
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #3E1C00 0%, #6B4226 100%)'
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
          padding: '32px',
          maxWidth: '420px',
          width: '100%'
        }}
      >
        {/* Header del Card */}
        <div className="text-center mb-8">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>☕</div>
          <h1 className="font-bold mb-2" style={{ fontSize: '2rem', color: '#3E1C00' }}>
            ApecEats
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#6B4226' }}>
            Sistema de Cafetería UNAPEC
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="email"
              style={{ color: '#3E1C00', fontWeight: '500', display: 'block' }}
            >
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                border: '1px solid #D4A574',
                backgroundColor: 'white',
                color: '#3E1C00',
                borderRadius: '6px'
              }}
              className="focus:border-[#E07B39] focus:outline-none"
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="password"
              style={{ color: '#3E1C00', fontWeight: '500', display: 'block' }}
            >
              Contraseña
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                border: '1px solid #D4A574',
                backgroundColor: 'white',
                color: '#3E1C00',
                borderRadius: '6px'
              }}
              className="focus:border-[#E07B39] focus:outline-none"
            />
          </div>
          {error && (
            <div
              style={{
                backgroundColor: '#f8d7da',
                border: '1px solid #f5c6cb',
                color: '#721c24',
                borderRadius: '6px',
                padding: '10px',
                fontSize: '0.875rem'
              }}
            >
              {error}
            </div>
          )}
          <Button
            type="submit"
            className="w-full hover:opacity-90 transition-opacity"
            style={{
              backgroundColor: '#E07B39',
              color: 'white',
              borderRadius: '6px',
              fontWeight: '600'
            }}
            disabled={loading}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#C4632A'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#E07B39'}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </Button>
        </form>
      </div>
    </div>
  )
}
