'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

interface TipoUsuario {
  id: number
  descripcion: string
  estado: boolean
}

interface UsuarioCafeteria {
  id: number
  nombre: string
  cedula: string
  tipoUsuarioId: number
  tipoUsuarioDescripcion: string
  limiteCredito: number
  fechaRegistro: string
  estado: boolean
}

export default function UsuariosCafeteriaPage() {
  const router = useRouter()
  const [usuariosList, setUsuariosList] = useState<UsuarioCafeteria[]>([])
  const [filteredUsuarios, setFilteredUsuarios] = useState<UsuarioCafeteria[]>([])
  const [tiposUsuarioList, setTiposUsuarioList] = useState<TipoUsuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  // Estados para modal de crear/editar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentUsuario, setCurrentUsuario] = useState<UsuarioCafeteria | null>(null)
  const [nombre, setNombre] = useState('')
  const [cedula, setCedula] = useState('')
  const [tipoUsuarioId, setTipoUsuarioId] = useState<number | ''>('')
  const [limiteCredito, setLimiteCredito] = useState('')
  const [modalError, setModalError] = useState('')
  const [modalLoading, setModalLoading] = useState(false)

  // Estados para modal de confirmación
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [usuarioToToggle, setUsuarioToToggle] = useState<UsuarioCafeteria | null>(null)

  useEffect(() => {
    checkAuth()
    fetchTiposUsuario()
    fetchUsuarios()
  }, [])

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredUsuarios(usuariosList)
    } else {
      const filtered = usuariosList.filter(
        (u) =>
          u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.cedula.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredUsuarios(filtered)
    }
  }, [searchTerm, usuariosList])

  const checkAuth = () => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }

    const user = JSON.parse(userData)
    if (user.rol !== 'ADMIN') {
      router.push('/dashboard')
      return
    }
  }

  const fetchTiposUsuario = async () => {
    try {
      const response = await fetch('/api/tipos-usuarios')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener tipos de usuarios')
      }

      // Filtrar solo tipos de usuarios activos
      const tiposActivos = data.filter((t: TipoUsuario) => t.estado)
      setTiposUsuarioList(tiposActivos)
    } catch (err: any) {
      console.error('Error al cargar tipos de usuarios:', err.message)
    }
  }

  const fetchUsuarios = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/usuarios-cafeteria')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener usuarios')
      }

      setUsuariosList(data)
      setFilteredUsuarios(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setModalMode('create')
    setCurrentUsuario(null)
    setNombre('')
    setCedula('')
    setTipoUsuarioId('')
    setLimiteCredito('')
    setModalError('')
    setIsModalOpen(true)
  }

  const openEditModal = (usuario: UsuarioCafeteria) => {
    setModalMode('edit')
    setCurrentUsuario(usuario)
    setNombre(usuario.nombre)
    setCedula(usuario.cedula)
    setTipoUsuarioId(usuario.tipoUsuarioId)
    setLimiteCredito(usuario.limiteCredito.toString())
    setModalError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const url = modalMode === 'create'
        ? '/api/usuarios-cafeteria'
        : `/api/usuarios-cafeteria/${currentUsuario?.id}`

      const method = modalMode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          cedula,
          tipoUsuarioId,
          limiteCredito: parseFloat(limiteCredito),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar usuario')
      }

      setIsModalOpen(false)
      fetchUsuarios()
    } catch (err: any) {
      setModalError(err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const openToggleModal = (usuario: UsuarioCafeteria) => {
    setUsuarioToToggle(usuario)
    setIsConfirmModalOpen(true)
  }

  const handleToggleEstado = async () => {
    if (!usuarioToToggle) return

    try {
      const response = await fetch(`/api/usuarios-cafeteria/${usuarioToToggle.id}`, {
        method: 'PATCH',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al cambiar estado')
      }

      setIsConfirmModalOpen(false)
      setUsuarioToToggle(null)
      fetchUsuarios()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-DO')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-DO', {
      style: 'currency',
      currency: 'DOP',
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <p style={{ color: '#3E1C00' }}>Cargando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Gestión de Usuarios de Cafetería</h1>
          <div className="flex gap-4">
            <Button
              onClick={() => router.push('/dashboard')}
              variant="outline"
              style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
            >
              Volver al Dashboard
            </Button>
            <Button
              onClick={openCreateModal}
              className="cafe-btn-primary"
            >
              Nuevo Usuario
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-950 border border-red-800 rounded-md text-red-500">
            {error}
          </div>
        )}

        <Card className="cafe-card mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Buscar por nombre o cédula..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="cafe-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardHeader>
            <CardTitle style={{ color: '#3E1C00' }}>Listado de Usuarios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 cafe-table-header">
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>ID</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Nombre</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Cédula</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Tipo Usuario</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Límite Crédito</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Fecha Registro</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Estado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsuarios.map((usuario) => (
                    <tr key={usuario.id} className="border-b border-gray-800 cafe-table-row">
                      <td className="p-4" style={{ color: '#3E1C00' }}>{usuario.id}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{usuario.nombre}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{usuario.cedula}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{usuario.tipoUsuarioDescripcion}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{formatCurrency(usuario.limiteCredito)}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{formatDate(usuario.fechaRegistro)}</td>
                      <td className="p-4">
                        <span
                          className={usuario.estado ? 'cafe-badge-active' : 'cafe-badge-inactive'}
                        >
                          {usuario.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => openEditModal(usuario)}
                            size="sm"
                            className="cafe-btn-primary"
                          >
                            Editar
                          </Button>
                          <Button
                            onClick={() => openToggleModal(usuario)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            {usuario.estado ? 'Dar Baja' : 'Dar Alta'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsuarios.length === 0 && (
                <p className="text-center py-8" style={{ color: '#8B5E3C' }}>
                  {searchTerm ? 'No se encontraron usuarios' : 'No hay usuarios registrados'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal Crear/Editar */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader style={{ backgroundColor: '#3E1C00', padding: '1rem', borderRadius: '8px 8px 0 0' }}>
            <DialogTitle className="text-white">
              {modalMode === 'create' ? 'Nuevo Usuario' : 'Editar Usuario'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="nombre" className="text-gray-200">
                  Nombre
                </Label>
                <Input
                  id="nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  maxLength={150}
                  className="cafe-input"
                  placeholder="Ingrese el nombre completo"
                />
              </div>

              <div>
                <Label htmlFor="cedula" className="text-gray-200">
                  Cédula
                </Label>
                <Input
                  id="cedula"
                  value={cedula}
                  onChange={(e) => setCedula(e.target.value)}
                  required
                  maxLength={20}
                  disabled={modalMode === 'edit'}
                  className="cafe-input disabled:opacity-50"
                  placeholder="Ingrese la cédula"
                />
                {modalMode === 'edit' && (
                  <p className="text-xs text-gray-400 mt-1">La cédula no puede ser modificada</p>
                )}
              </div>

              <div>
                <Label htmlFor="tipoUsuario" className="text-gray-200">
                  Tipo de Usuario
                </Label>
                <select
                  id="tipoUsuario"
                  value={tipoUsuarioId}
                  onChange={(e) => setTipoUsuarioId(Number(e.target.value))}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione un tipo de usuario</option>
                  {tiposUsuarioList.map((tipo) => (
                    <option key={tipo.id} value={tipo.id}>
                      {tipo.descripcion}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="limiteCredito" className="text-gray-200">
                  Límite de Crédito
                </Label>
                <Input
                  id="limiteCredito"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={limiteCredito}
                  onChange={(e) => setLimiteCredito(e.target.value)}
                  required
                  className="cafe-input"
                  placeholder="0.00"
                />
              </div>

              {modalError && (
                <div className="text-red-500 text-sm bg-red-950 border border-red-800 rounded-md p-3">
                  {modalError}
                </div>
              )}
            </div>

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={modalLoading}
                className="cafe-btn-primary"
              >
                {modalLoading ? 'Guardando...' : 'Guardar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Confirmación */}
      <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
        <DialogContent>
          <DialogHeader style={{ backgroundColor: '#3E1C00', padding: '1rem', borderRadius: '8px 8px 0 0' }}>
            <DialogTitle className="text-white">Confirmar Acción</DialogTitle>
          </DialogHeader>

          <p className="text-gray-300">
            ¿Está seguro que desea{' '}
            {usuarioToToggle?.estado ? 'dar de baja' : 'dar de alta'} al usuario{' '}
            <strong>{usuarioToToggle?.nombre}</strong>?
          </p>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setIsConfirmModalOpen(false)}
              style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleToggleEstado}
              className="cafe-btn-primary"
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
