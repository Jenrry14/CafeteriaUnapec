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

interface Proveedor {
  id: number
  nombreComercial: string
  estado: boolean
}

interface Articulo {
  id: number
  descripcion: string
  marcaId: number
  marcaNombre: string
  costo: number
  proveedorId: number
  proveedorNombre: string
  existencia: number
  estado: boolean
}

export default function ArticulosPage() {
  const router = useRouter()
  const [articulosList, setArticulosList] = useState<Articulo[]>([])
  const [filteredArticulos, setFilteredArticulos] = useState<Articulo[]>([])
  const [marcasList, setMarcasList] = useState<Marca[]>([])
  const [proveedoresList, setProveedoresList] = useState<Proveedor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  // Estados para modal de crear/editar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentArticulo, setCurrentArticulo] = useState<Articulo | null>(null)
  const [descripcion, setDescripcion] = useState('')
  const [marcaId, setMarcaId] = useState<number | ''>('')
  const [costo, setCosto] = useState('')
  const [proveedorId, setProveedorId] = useState<number | ''>('')
  const [existencia, setExistencia] = useState('')
  const [modalError, setModalError] = useState('')
  const [modalLoading, setModalLoading] = useState(false)

  // Estados para modal de confirmación de estado
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [articuloToToggle, setArticuloToToggle] = useState<Articulo | null>(null)

  // Estados para modal de actualizar stock
  const [isStockModalOpen, setIsStockModalOpen] = useState(false)
  const [articuloToUpdateStock, setArticuloToUpdateStock] = useState<Articulo | null>(null)
  const [stockCantidad, setStockCantidad] = useState('')
  const [stockOperacion, setStockOperacion] = useState<'aumentar' | 'disminuir'>('aumentar')
  const [stockLoading, setStockLoading] = useState(false)
  const [stockError, setStockError] = useState('')

  useEffect(() => {
    checkAuth()
    fetchMarcas()
    fetchProveedores()
    fetchArticulos()
  }, [])

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredArticulos(articulosList)
    } else {
      const filtered = articulosList.filter((a) =>
        a.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredArticulos(filtered)
    }
  }, [searchTerm, articulosList])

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
      const response = await fetch('/api/marcas')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener marcas')
      }

      const marcasActivas = data.filter((m: Marca) => m.estado)
      setMarcasList(marcasActivas)
    } catch (err: any) {
      console.error('Error al cargar marcas:', err.message)
    }
  }

  const fetchProveedores = async () => {
    try {
      const response = await fetch('/api/proveedores')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener proveedores')
      }

      const proveedoresActivos = data.filter((p: Proveedor) => p.estado)
      setProveedoresList(proveedoresActivos)
    } catch (err: any) {
      console.error('Error al cargar proveedores:', err.message)
    }
  }

  const fetchArticulos = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/articulos')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener artículos')
      }

      setArticulosList(data)
      setFilteredArticulos(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setModalMode('create')
    setCurrentArticulo(null)
    setDescripcion('')
    setMarcaId('')
    setCosto('')
    setProveedorId('')
    setExistencia('')
    setModalError('')
    setIsModalOpen(true)
  }

  const openEditModal = (articulo: Articulo) => {
    setModalMode('edit')
    setCurrentArticulo(articulo)
    setDescripcion(articulo.descripcion)
    setMarcaId(articulo.marcaId)
    setCosto(articulo.costo.toString())
    setProveedorId(articulo.proveedorId)
    setExistencia(articulo.existencia.toString())
    setModalError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const url = modalMode === 'create'
        ? '/api/articulos'
        : `/api/articulos/${currentArticulo?.id}`

      const method = modalMode === 'create' ? 'POST' : 'PUT'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          descripcion,
          marcaId,
          costo: parseFloat(costo),
          proveedorId,
          existencia: parseInt(existencia),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al guardar artículo')
      }

      setIsModalOpen(false)
      fetchArticulos()
    } catch (err: any) {
      setModalError(err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const openToggleModal = (articulo: Articulo) => {
    setArticuloToToggle(articulo)
    setIsConfirmModalOpen(true)
  }

  const handleToggleEstado = async () => {
    if (!articuloToToggle) return

    try {
      const response = await fetch(`/api/articulos/${articuloToToggle.id}`, {
        method: 'PATCH',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al cambiar estado')
      }

      setIsConfirmModalOpen(false)
      setArticuloToToggle(null)
      fetchArticulos()
    } catch (err: any) {
      alert(err.message)
    }
  }

  const openStockModal = (articulo: Articulo) => {
    setArticuloToUpdateStock(articulo)
    setStockCantidad('')
    setStockOperacion('aumentar')
    setStockError('')
    setIsStockModalOpen(true)
  }

  const handleUpdateStock = async () => {
    if (!articuloToUpdateStock) return

    setStockError('')
    setStockLoading(true)

    try {
      const cantidad = parseInt(stockCantidad)
      if (isNaN(cantidad) || cantidad <= 0) {
        throw new Error('La cantidad debe ser un número mayor a 0')
      }

      const response = await fetch(`/api/articulos/${articuloToUpdateStock.id}?action=inventario`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cantidad: cantidad,
          operacion: stockOperacion,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar stock')
      }

      setIsStockModalOpen(false)
      setArticuloToUpdateStock(null)
      fetchArticulos()
    } catch (err: any) {
      setStockError(err.message)
    } finally {
      setStockLoading(false)
    }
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
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Gestión de Artículos</h1>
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
              Nuevo Artículo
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
                  placeholder="Buscar por descripción..."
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
            <CardTitle style={{ color: '#3E1C00' }}>Listado de Artículos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 cafe-table-header">
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>ID</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Descripción</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Marca</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Costo</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Proveedor</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Existencia</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Estado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredArticulos.map((articulo) => (
                    <tr
                      key={articulo.id}
                      className={`border-b border-gray-800 ${
                        articulo.existencia === 0 ? 'bg-red-950 bg-opacity-30' : ''
                      }`}
                    >
                      <td className="p-4" style={{ color: '#3E1C00' }}>{articulo.id}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{articulo.descripcion}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{articulo.marcaNombre}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{formatCurrency(articulo.costo)}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{articulo.proveedorNombre}</td>
                      <td className="p-4">
                        <span
                          className={`font-semibold ${
                            articulo.existencia === 0
                              ? 'text-red-400'
                              : 'text-gray-200'
                          }`}
                        >
                          {articulo.existencia}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={articulo.estado ? 'cafe-badge-active' : 'cafe-badge-inactive'}
                        >
                          {articulo.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            onClick={() => openEditModal(articulo)}
                            size="sm"
                            className="cafe-btn-primary"
                          >
                            Editar
                          </Button>
                          <Button
                            onClick={() => openStockModal(articulo)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            Actualizar Stock
                          </Button>
                          <Button
                            onClick={() => openToggleModal(articulo)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            {articulo.estado ? 'Dar Baja' : 'Dar Alta'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredArticulos.length === 0 && (
                <p className="text-center py-8" style={{ color: '#8B5E3C' }}>
                  {searchTerm ? 'No se encontraron artículos' : 'No hay artículos registrados'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal Crear/Editar */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader style={{ backgroundColor: '#3E1C00', padding: '1rem', borderRadius: '8px 8px 0 0' }}>
            <DialogTitle className="text-white">
              {modalMode === 'create' ? 'Nuevo Artículo' : 'Editar Artículo'}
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
                  placeholder="Ingrese la descripción del artículo"
                />
              </div>

              <div>
                <Label htmlFor="marca" className="text-gray-200">
                  Marca
                </Label>
                <select
                  id="marca"
                  value={marcaId}
                  onChange={(e) => setMarcaId(Number(e.target.value))}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione una marca</option>
                  {marcasList.map((marca) => (
                    <option key={marca.id} value={marca.id}>
                      {marca.descripcion}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="costo" className="text-gray-200">
                  Costo
                </Label>
                <Input
                  id="costo"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={costo}
                  onChange={(e) => setCosto(e.target.value)}
                  required
                  className="cafe-input"
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label htmlFor="proveedor" className="text-gray-200">
                  Proveedor
                </Label>
                <select
                  id="proveedor"
                  value={proveedorId}
                  onChange={(e) => setProveedorId(Number(e.target.value))}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione un proveedor</option>
                  {proveedoresList.map((proveedor) => (
                    <option key={proveedor.id} value={proveedor.id}>
                      {proveedor.nombreComercial}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="existencia" className="text-gray-200">
                  Existencia
                </Label>
                <Input
                  id="existencia"
                  type="number"
                  min="0"
                  value={existencia}
                  onChange={(e) => setExistencia(e.target.value)}
                  required
                  className="cafe-input"
                  placeholder="0"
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

      {/* Modal Actualizar Stock */}
      <Dialog open={isStockModalOpen} onOpenChange={setIsStockModalOpen}>
        <DialogContent>
          <DialogHeader style={{ backgroundColor: '#3E1C00', padding: '1rem', borderRadius: '8px 8px 0 0' }}>
            <DialogTitle className="text-white">Actualizar Stock</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-gray-300">
              Artículo: <strong>{articuloToUpdateStock?.descripcion}</strong>
            </p>
            <p className="text-gray-300">
              Existencia actual: <strong>{articuloToUpdateStock?.existencia}</strong>
            </p>

            <div>
              <Label htmlFor="stockOperacion" className="text-gray-200">
                Operación
              </Label>
              <select
                id="stockOperacion"
                value={stockOperacion}
                onChange={(e) => setStockOperacion(e.target.value as 'aumentar' | 'disminuir')}
                className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
              >
                <option value="aumentar">Aumentar</option>
                <option value="disminuir">Disminuir</option>
              </select>
            </div>

            <div>
              <Label htmlFor="stockCantidad" className="text-gray-200">
                Cantidad
              </Label>
              <Input
                id="stockCantidad"
                type="number"
                min="1"
                value={stockCantidad}
                onChange={(e) => setStockCantidad(e.target.value)}
                className="cafe-input"
                placeholder="0"
              />
            </div>

            {stockError && (
              <div className="text-red-500 text-sm bg-red-950 border border-red-800 rounded-md p-3">
                {stockError}
              </div>
            )}
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setIsStockModalOpen(false)}
              style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpdateStock}
              disabled={stockLoading}
              className="cafe-btn-primary"
            >
              {stockLoading ? 'Actualizando...' : 'Actualizar'}
            </Button>
          </DialogFooter>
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
            {articuloToToggle?.estado ? 'dar de baja' : 'dar de alta'} el artículo{' '}
            <strong>{articuloToToggle?.descripcion}</strong>?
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
