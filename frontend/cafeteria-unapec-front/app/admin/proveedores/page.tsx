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

interface Proveedor {
  id: number
  nombreComercial: string
  rnc: string
  fechaRegistro: string
  estado: boolean
}

export default function ProveedoresPage() {
  const router = useRouter()
  const [proveedoresList, setProveedoresList] = useState<Proveedor[]>([])
  const [filteredProveedores, setFilteredProveedores] = useState<Proveedor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  // Estados para modal de crear/editar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentProveedor, setCurrentProveedor] = useState<Proveedor | null>(null)
  const [nombreComercial, setNombreComercial] = useState('')
  const [rnc, setRnc] = useState('')
  const [modalError, setModalError] = useState('')
  const [modalLoading, setModalLoading] = useState(false)

  // Estados para modal de confirmación
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [proveedorToToggle, setProveedorToToggle] = useState<Proveedor | null>(null)

  useEffect(() => {
    checkAuth()
    fetchProveedores()
  }, [])

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProveedores(proveedoresList)
    } else {
      const filtered = proveedoresList.filter(
        (p) =>
          p.nombreComercial.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.rnc.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredProveedores(filtered)
    }
  }, [searchTerm, proveedoresList])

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

  const fetchProveedores = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/proveedores')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener proveedores')
      }

      setProveedoresList(data)
      setFilteredProveedores(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setModalMode('create')
    setCurrentProveedor(null)
    setNombreComercial('')
    setRnc('')
    setModalError('')
    setIsModalOpen(true)
  }

  const openEditModal = (proveedor: Proveedor) => {
    setModalMode('edit')
    setCurrentProveedor(proveedor)
    setNombreComercial(proveedor.nombreComercial)
    setRnc(proveedor.rnc)
    setModalError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const url = modalMode === 'create'
        ? '/api/proveedores'
        : `/api/proveedores/${currentProveedor?.id}`

      const method = modalMode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombreComercial, rnc }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar proveedor')
      }

      setIsModalOpen(false)
      fetchProveedores()
    } catch (err: any) {
      setModalError(err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const openToggleModal = (proveedor: Proveedor) => {
    setProveedorToToggle(proveedor)
    setIsConfirmModalOpen(true)
  }

  const handleToggleEstado = async () => {
    if (!proveedorToToggle) return

    try {
      const response = await fetch(`/api/proveedores/${proveedorToToggle.id}`, {
        method: 'PATCH',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al cambiar estado')
      }

      setIsConfirmModalOpen(false)
      setProveedorToToggle(null)
      fetchProveedores()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-DO')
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
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Gestión de Proveedores</h1>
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
              Nuevo Proveedor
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
                  placeholder="Buscar por nombre comercial o RNC..."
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
            <CardTitle style={{ color: '#3E1C00' }}>Listado de Proveedores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 cafe-table-header">
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>ID</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Nombre Comercial</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>RNC</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Fecha Registro</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Estado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProveedores.map((proveedor) => (
                    <tr key={proveedor.id} className="border-b border-gray-800 cafe-table-row">
                      <td className="p-4" style={{ color: '#3E1C00' }}>{proveedor.id}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{proveedor.nombreComercial}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{proveedor.rnc}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{formatDate(proveedor.fechaRegistro)}</td>
                      <td className="p-4">
                        <span
                          className={proveedor.estado ? 'cafe-badge-active' : 'cafe-badge-inactive'}
                        >
                          {proveedor.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => openEditModal(proveedor)}
                            size="sm"
                            className="cafe-btn-primary"
                          >
                            Editar
                          </Button>
                          <Button
                            onClick={() => openToggleModal(proveedor)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            {proveedor.estado ? 'Dar Baja' : 'Dar Alta'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProveedores.length === 0 && (
                <p className="text-center py-8" style={{ color: '#8B5E3C' }}>
                  {searchTerm ? 'No se encontraron proveedores' : 'No hay proveedores registrados'}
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
              {modalMode === 'create' ? 'Nuevo Proveedor' : 'Editar Proveedor'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="nombreComercial" className="text-gray-200">
                  Nombre Comercial
                </Label>
                <Input
                  id="nombreComercial"
                  value={nombreComercial}
                  onChange={(e) => setNombreComercial(e.target.value)}
                  required
                  maxLength={150}
                  className="cafe-input"
                  placeholder="Ingrese el nombre comercial"
                />
              </div>

              <div>
                <Label htmlFor="rnc" className="text-gray-200">
                  RNC
                </Label>
                <Input
                  id="rnc"
                  value={rnc}
                  onChange={(e) => setRnc(e.target.value)}
                  required
                  maxLength={20}
                  disabled={modalMode === 'edit'}
                  className="cafe-input disabled:opacity-50"
                  placeholder="Ingrese el RNC"
                />
                {modalMode === 'edit' && (
                  <p className="text-xs text-gray-400 mt-1">El RNC no puede ser modificado</p>
                )}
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
            {proveedorToToggle?.estado ? 'dar de baja' : 'dar de alta'} el proveedor{' '}
            <strong>{proveedorToToggle?.nombreComercial}</strong>?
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
