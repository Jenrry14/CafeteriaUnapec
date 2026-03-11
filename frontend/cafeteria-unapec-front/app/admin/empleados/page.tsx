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

interface Empleado {
  id: number
  nombre: string
  cedula: string
  tandaLabor: string
  porcientoComision: number
  fechaIngreso: string
  estado: boolean
}

export default function EmpleadosPage() {
  const router = useRouter()
  const [empleadosList, setEmpleadosList] = useState<Empleado[]>([])
  const [filteredEmpleados, setFilteredEmpleados] = useState<Empleado[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  // Estados para modal de crear/editar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentEmpleado, setCurrentEmpleado] = useState<Empleado | null>(null)
  const [nombre, setNombre] = useState('')
  const [cedula, setCedula] = useState('')
  const [tandaLabor, setTandaLabor] = useState('')
  const [porcientoComision, setPorcientoComision] = useState('')
  const [modalError, setModalError] = useState('')
  const [modalLoading, setModalLoading] = useState(false)

  // Estados para modal de confirmación
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [empleadoToToggle, setEmpleadoToToggle] = useState<Empleado | null>(null)

  useEffect(() => {
    checkAuth()
    fetchEmpleados()
  }, [])

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredEmpleados(empleadosList)
    } else {
      const filtered = empleadosList.filter(
        (e) =>
          e.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.cedula.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredEmpleados(filtered)
    }
  }, [searchTerm, empleadosList])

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

  const fetchEmpleados = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/empleados')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener empleados')
      }

      setEmpleadosList(data)
      setFilteredEmpleados(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setModalMode('create')
    setCurrentEmpleado(null)
    setNombre('')
    setCedula('')
    setTandaLabor('')
    setPorcientoComision('')
    setModalError('')
    setIsModalOpen(true)
  }

  const openEditModal = (empleado: Empleado) => {
    setModalMode('edit')
    setCurrentEmpleado(empleado)
    setNombre(empleado.nombre)
    setCedula(empleado.cedula)
    setTandaLabor(empleado.tandaLabor)
    setPorcientoComision(empleado.porcientoComision.toString())
    setModalError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const url = modalMode === 'create'
        ? '/api/empleados'
        : `/api/empleados/${currentEmpleado?.id}`

      const method = modalMode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          cedula,
          tandaLabor,
          porcientoComision: parseFloat(porcientoComision),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar empleado')
      }

      setIsModalOpen(false)
      fetchEmpleados()
    } catch (err: any) {
      setModalError(err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const openToggleModal = (empleado: Empleado) => {
    setEmpleadoToToggle(empleado)
    setIsConfirmModalOpen(true)
  }

  const handleToggleEstado = async () => {
    if (!empleadoToToggle) return

    try {
      const response = await fetch(`/api/empleados/${empleadoToToggle.id}`, {
        method: 'PATCH',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al cambiar estado')
      }

      setIsConfirmModalOpen(false)
      setEmpleadoToToggle(null)
      fetchEmpleados()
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
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Gestión de Empleados</h1>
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
              Nuevo Empleado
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
            <CardTitle style={{ color: '#3E1C00' }}>Listado de Empleados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 cafe-table-header">
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>ID</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Nombre</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Cédula</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Tanda Labor</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>% Comisión</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Fecha Ingreso</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Estado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmpleados.map((empleado) => (
                    <tr key={empleado.id} className="border-b border-gray-800 cafe-table-row">
                      <td className="p-4" style={{ color: '#3E1C00' }}>{empleado.id}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{empleado.nombre}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{empleado.cedula}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{empleado.tandaLabor}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{empleado.porcientoComision}%</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{formatDate(empleado.fechaIngreso)}</td>
                      <td className="p-4">
                        <span
                          className={empleado.estado ? 'cafe-badge-active' : 'cafe-badge-inactive'}
                        >
                          {empleado.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => openEditModal(empleado)}
                            size="sm"
                            className="cafe-btn-primary"
                          >
                            Editar
                          </Button>
                          <Button
                            onClick={() => openToggleModal(empleado)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            {empleado.estado ? 'Dar Baja' : 'Dar Alta'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredEmpleados.length === 0 && (
                <p className="text-center py-8" style={{ color: '#8B5E3C' }}>
                  {searchTerm ? 'No se encontraron empleados' : 'No hay empleados registrados'}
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
              {modalMode === 'create' ? 'Nuevo Empleado' : 'Editar Empleado'}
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
                <Label htmlFor="tandaLabor" className="text-gray-200">
                  Tanda de Labor
                </Label>
                <select
                  id="tandaLabor"
                  value={tandaLabor}
                  onChange={(e) => setTandaLabor(e.target.value)}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione una tanda</option>
                  <option value="Matutina">Matutina</option>
                  <option value="Vespertina">Vespertina</option>
                  <option value="Nocturna">Nocturna</option>
                </select>
              </div>

              <div>
                <Label htmlFor="porcientoComision" className="text-gray-200">
                  Porciento de Comisión (%)
                </Label>
                <Input
                  id="porcientoComision"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={porcientoComision}
                  onChange={(e) => setPorcientoComision(e.target.value)}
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
            {empleadoToToggle?.estado ? 'dar de baja' : 'dar de alta'} al empleado{' '}
            <strong>{empleadoToToggle?.nombre}</strong>?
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
