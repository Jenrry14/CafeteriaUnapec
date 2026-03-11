'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

interface User {
  nombre: string
  email: string
  rol: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userData))
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('user')
    router.push('/login')
  }

  if (!user) return null

  const modules = [
    { icon: '🏫', title: 'Campus', description: 'Gestión de campus universitarios', route: '/admin/campus' },
    { icon: '👥', title: 'Tipos de Usuarios', description: 'Administrar roles y permisos', route: '/admin/tipos-usuarios' },
    { icon: '🏷️', title: 'Marcas', description: 'Catálogo de marcas de productos', route: '/admin/marcas' },
    { icon: '🚚', title: 'Proveedores', description: 'Gestión de proveedores', route: '/admin/proveedores' },
    { icon: '🍽️', title: 'Cafeterías', description: 'Administrar cafeterías', route: '/admin/cafeterias' },
    { icon: '👤', title: 'Usuarios', description: 'Gestión de usuarios del sistema', route: '/admin/usuarios-cafeteria' },
    { icon: '👨‍💼', title: 'Empleados', description: 'Personal de las cafeterías', route: '/admin/empleados' },
    { icon: '🛒', title: 'Artículos', description: 'Inventario de productos', route: '/admin/articulos' },
    { icon: '🧾', title: 'Facturación', description: 'Registro de ventas', route: '/admin/facturacion' },
    { icon: '📊', title: 'Reportes', description: 'Análisis y estadísticas', route: '/admin/reportes' },
  ]

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FDF6EC' }}>
      {/* Header */}
      <div className="w-full" style={{ background: 'linear-gradient(135deg, #3E1C00 0%, #6B4226 100%)', padding: '2rem 0' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span style={{ fontSize: '2.5rem' }}>☕</span>
              <h1 className="text-3xl font-bold text-white">ApecEats</h1>
            </div>
            <Button onClick={handleLogout} variant="outline" style={{ backgroundColor: 'white', color: '#3E1C00' }}>
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="cafe-card mb-8">
          <h2 className="text-2xl font-bold mb-2" style={{ color: '#3E1C00' }}>
            Bienvenido, {user.nombre}
          </h2>
          <p style={{ color: '#8B5E3C' }}>
            Sistema de Gestión de Cafetería UNAPEC - {user.rol}
          </p>
        </div>

        {/* Module Grid */}
        {user.rol === 'ADMIN' && (
          <>
            <h3 className="text-xl font-semibold mb-4" style={{ color: '#3E1C00' }}>
              Módulos de Administración
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modules.map((module) => (
                <div
                  key={module.route}
                  onClick={() => router.push(module.route)}
                  className="cafe-card cursor-pointer transition-all hover:scale-105"
                  style={{ minHeight: '140px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
                >
                  <div className="text-center">
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{module.icon}</div>
                    <h3 className="text-lg font-bold mb-1" style={{ color: '#3E1C00' }}>
                      {module.title}
                    </h3>
                    <p className="text-sm" style={{ color: '#8B5E3C' }}>
                      {module.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="mt-16 py-6 text-center" style={{ borderTop: '1px solid #D4A574' }}>
        <p style={{ color: '#8B5E3C', fontSize: '0.875rem' }}>ApecEats © 2026</p>
      </div>
    </div>
  )
}
