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

interface Campus {
  id: number
  descripcion: string
  estado: boolean
}

interface Cafeteria {
  id: number
  descripcion: string
  campusId: number
  campusDescripcion: string
  encargado: string
  estado: boolean
}

export default function CafeteriasPage() {
  const router = useRouter()
  const [cafeteriasList, setCafeteriasList] = useState<Cafeteria[]>([])
  const [filteredCafeterias, setFilteredCafeterias] = useState<Cafeteria[]>([])
  const [campusList, setCampusList] = useState<Campus[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCampusFilter, setSelectedCampusFilter] = useState<number | ''>('')

  // Estados para modal de crear/editar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentCafeteria, setCurrentCafeteria] = useState<Cafeteria | null>(null)
  const [descripcion, setDescripcion] = useState('')
  const [campusId, setCampusId] = useState<number | ''>('')
  const [encargado, setEncargado] = useState('')
  const [modalError, setModalError] = useState('')
  const [modalLoading, setModalLoading] = useState(false)

  // Estados para modal de confirmación
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [cafeteriaToToggle, setCafeteriaToToggle] = useState<Cafeteria | null>(null)

  useEffect(() => {
    checkAuth()
    fetchCampus()
    fetchCafeterias()
  }, [])

  useEffect(() => {
    if (selectedCampusFilter === '') {
      setFilteredCafeterias(cafeteriasList)
    } else {
      const filtered = cafeteriasList.filter((c) => c.campusId === selectedCampusFilter)
      setFilteredCafeterias(filtered)
    }
  }, [selectedCampusFilter, cafeteriasList])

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

  const fetchCampus = async () => {
    try {
      const response = await fetch('/api/campus')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener campus')
      }

      // Filtrar solo campus activos
      const campusActivos = data.filter((c: Campus) => c.estado)
      setCampusList(campusActivos)
    } catch (err: any) {
      console.error('Error al cargar campus:', err.message)
    }
  }

  const fetchCafeterias = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/cafeterias')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener cafeterías')
      }

      setCafeteriasList(data)
      setFilteredCafeterias(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setModalMode('create')
    setCurrentCafeteria(null)
    setDescripcion('')
    setCampusId('')
    setEncargado('')
    setModalError('')
    setIsModalOpen(true)
  }

  const openEditModal = (cafeteria: Cafeteria) => {
    setModalMode('edit')
    setCurrentCafeteria(cafeteria)
    setDescripcion(cafeteria.descripcion)
    setCampusId(cafeteria.campusId)
    setEncargado(cafeteria.encargado)
    setModalError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const url = modalMode === 'create'
        ? '/api/cafeterias'
        : `/api/cafeterias/${currentCafeteria?.id}`

      const method = modalMode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ descripcion, campusId, encargado }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar cafetería')
      }

      setIsModalOpen(false)
      fetchCafeterias()
    } catch (err: any) {
      setModalError(err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const openToggleModal = (cafeteria: Cafeteria) => {
    setCafeteriaToToggle(cafeteria)
    setIsConfirmModalOpen(true)
  }

  const handleToggleEstado = async () => {
    if (!cafeteriaToToggle) return

    try {
      const response = await fetch(`/api/cafeterias/${cafeteriaToToggle.id}`, {
        method: 'PATCH',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al cambiar estado')
      }

      setIsConfirmModalOpen(false)
      setCafeteriaToToggle(null)
      fetchCafeterias()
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
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Gestión de Cafeterías</h1>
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
              Nueva Cafetería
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
              <div className="w-64">
                <Label htmlFor="campusFilter" className="text-gray-200 mb-2 block">
                  Filtrar por Campus
                </Label>
                <select
                  id="campusFilter"
                  value={selectedCampusFilter}
                  onChange={(e) => setSelectedCampusFilter(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Todos los campus</option>
                  {campusList.map((campus) => (
                    <option key={campus.id} value={campus.id}>
                      {campus.descripcion}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardHeader>
            <CardTitle style={{ color: '#3E1C00' }}>Listado de Cafeterías</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 cafe-table-header">
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>ID</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Descripción</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Campus</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Encargado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Estado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCafeterias.map((cafeteria) => (
                    <tr key={cafeteria.id} className="border-b border-gray-800 cafe-table-row">
                      <td className="p-4" style={{ color: '#3E1C00' }}>{cafeteria.id}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{cafeteria.descripcion}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{cafeteria.campusDescripcion}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{cafeteria.encargado}</td>
                      <td className="p-4">
                        <span
                          className={cafeteria.estado ? 'cafe-badge-active' : 'cafe-badge-inactive'}
                        >
                          {cafeteria.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => openEditModal(cafeteria)}
                            size="sm"
                            className="cafe-btn-primary"
                          >
                            Editar
                          </Button>
                          <Button
                            onClick={() => openToggleModal(cafeteria)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            {cafeteria.estado ? 'Dar Baja' : 'Dar Alta'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredCafeterias.length === 0 && (
                <p className="text-center py-8" style={{ color: '#8B5E3C' }}>
                  {selectedCampusFilter ? 'No hay cafeterías en este campus' : 'No hay cafeterías registradas'}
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
              {modalMode === 'create' ? 'Nueva Cafetería' : 'Editar Cafetería'}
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
                  maxLength={150}
                  className="cafe-input"
                  placeholder="Ingrese la descripción"
                />
              </div>

              <div>
                <Label htmlFor="campus" className="text-gray-200">
                  Campus
                </Label>
                <select
                  id="campus"
                  value={campusId}
                  onChange={(e) => setCampusId(Number(e.target.value))}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione un campus</option>
                  {campusList.map((campus) => (
                    <option key={campus.id} value={campus.id}>
                      {campus.descripcion}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="encargado" className="text-gray-200">
                  Encargado
                </Label>
                <Input
                  id="encargado"
                  value={encargado}
                  onChange={(e) => setEncargado(e.target.value)}
                  required
                  maxLength={100}
                  className="cafe-input"
                  placeholder="Ingrese el nombre del encargado"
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
            {cafeteriaToToggle?.estado ? 'dar de baja' : 'dar de alta'} la cafetería{' '}
            <strong>{cafeteriaToToggle?.descripcion}</strong>?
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
