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

interface Marca {
  id: number
  descripcion: string
  estado: boolean
}

export default function MarcasPage() {
  const router = useRouter()
  const [marcasList, setMarcasList] = useState<Marca[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Estados para modal de crear/editar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentMarca, setCurrentMarca] = useState<Marca | null>(null)
  const [descripcion, setDescripcion] = useState('')
  const [modalError, setModalError] = useState('')
  const [modalLoading, setModalLoading] = useState(false)

  // Estados para modal de confirmación
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [marcaToToggle, setMarcaToToggle] = useState<Marca | null>(null)

  useEffect(() => {
    checkAuth()
    fetchMarcas()
  }, [])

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

  const fetchMarcas = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/marcas')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener marcas')
      }

      setMarcasList(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setModalMode('create')
    setCurrentMarca(null)
    setDescripcion('')
    setModalError('')
    setIsModalOpen(true)
  }

  const openEditModal = (marca: Marca) => {
    setModalMode('edit')
    setCurrentMarca(marca)
    setDescripcion(marca.descripcion)
    setModalError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const url = modalMode === 'create'
        ? '/api/marcas'
        : `/api/marcas/${currentMarca?.id}`

      const method = modalMode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ descripcion }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar marca')
      }

      setIsModalOpen(false)
      fetchMarcas()
    } catch (err: any) {
      setModalError(err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const openToggleModal = (marca: Marca) => {
    setMarcaToToggle(marca)
    setIsConfirmModalOpen(true)
  }

  const handleToggleEstado = async () => {
    if (!marcaToToggle) return

    try {
      const response = await fetch(`/api/marcas/${marcaToToggle.id}`, {
        method: 'PATCH',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al cambiar estado')
      }

      setIsConfirmModalOpen(false)
      setMarcaToToggle(null)
      fetchMarcas()
    } catch (err: any) {
      alert(err.message)
    }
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
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Gestión de Marcas</h1>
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
              Nueva Marca
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-950 border border-red-800 rounded-md text-red-500">
            {error}
          </div>
        )}

        <Card className="cafe-card">
          <CardHeader>
            <CardTitle style={{ color: '#3E1C00' }}>Listado de Marcas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 cafe-table-header">
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>ID</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Descripción</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Estado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {marcasList.map((marca) => (
                    <tr key={marca.id} className="border-b border-gray-800 cafe-table-row">
                      <td className="p-4" style={{ color: '#3E1C00' }}>{marca.id}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{marca.descripcion}</td>
                      <td className="p-4">
                        <span
                          className={marca.estado ? 'cafe-badge-active' : 'cafe-badge-inactive'}
                        >
                          {marca.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => openEditModal(marca)}
                            size="sm"
                            className="cafe-btn-primary"
                          >
                            Editar
                          </Button>
                          <Button
                            onClick={() => openToggleModal(marca)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            {marca.estado ? 'Dar Baja' : 'Dar Alta'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {marcasList.length === 0 && (
                <p className="text-center py-8" style={{ color: '#8B5E3C' }}>
                  No hay marcas registradas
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
              {modalMode === 'create' ? 'Nueva Marca' : 'Editar Marca'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="descripcion" className="text-gray-200">
                  Descripción
                </Label>
                <Input
                  id="descripcion"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  required
                  maxLength={100}
                  className="cafe-input"
                  placeholder="Ingrese la descripción de la marca"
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
            {marcaToToggle?.estado ? 'dar de baja' : 'dar de alta'} la marca{' '}
            <strong>{marcaToToggle?.descripcion}</strong>?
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
