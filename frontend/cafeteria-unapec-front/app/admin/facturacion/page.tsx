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
  estado: boolean
}

interface Articulo {
  id: number
  descripcion: string
  costo: number
  existencia: number
  estado: boolean
}

interface UsuarioCafeteria {
  id: number
  nombre: string
  estado: boolean
}

interface Factura {
  id: number
  numFactura: string
  empleadoId: number
  empleadoNombre: string
  articuloId: number
  articuloDescripcion: string
  usuarioCafeteriaId: number
  usuarioCafeteriaNombre: string
  fechaVenta: string
  montoArticulo: number
  unidadesVendidas: number
  comentario: string
  estado: boolean
}

export default function FacturacionPage() {
  const router = useRouter()
  const [facturasList, setFacturasList] = useState<Factura[]>([])
  const [filteredFacturas, setFilteredFacturas] = useState<Factura[]>([])
  const [empleadosList, setEmpleadosList] = useState<Empleado[]>([])
  const [articulosList, setArticulosList] = useState<Articulo[]>([])
  const [usuariosList, setUsuariosList] = useState<UsuarioCafeteria[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filtros
  const [filterNumFactura, setFilterNumFactura] = useState('')
  const [filterUsuarioId, setFilterUsuarioId] = useState<number | ''>('')
  const [filterFechaInicio, setFilterFechaInicio] = useState('')
  const [filterFechaFin, setFilterFechaFin] = useState('')

  // Estados para modal de crear
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [numFactura, setNumFactura] = useState('')
  const [empleadoId, setEmpleadoId] = useState<number | ''>('')
  const [articuloId, setArticuloId] = useState<number | ''>('')
  const [usuarioCafeteriaId, setUsuarioCafeteriaId] = useState<number | ''>('')
  const [montoArticulo, setMontoArticulo] = useState('')
  const [unidadesVendidas, setUnidadesVendidas] = useState('')
  const [comentario, setComentario] = useState('')
  const [modalError, setModalError] = useState('')
  const [modalLoading, setModalLoading] = useState(false)

  // Estados para modal de detalle
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [facturaDetalle, setFacturaDetalle] = useState<Factura | null>(null)

  // Estados para modal de anulación
  const [isAnularModalOpen, setIsAnularModalOpen] = useState(false)
  const [facturaToAnular, setFacturaToAnular] = useState<Factura | null>(null)
  const [motivoAnulacion, setMotivoAnulacion] = useState('')
  const [anularLoading, setAnularLoading] = useState(false)
  const [anularError, setAnularError] = useState('')

  useEffect(() => {
    checkAuth()
    fetchEmpleados()
    fetchArticulos()
    fetchUsuarios()
    fetchFacturas()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [filterNumFactura, filterUsuarioId, filterFechaInicio, filterFechaFin, facturasList])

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
      const response = await fetch('/api/empleados')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener empleados')
      }

      const empleadosActivos = data.filter((e: Empleado) => e.estado)
      setEmpleadosList(empleadosActivos)
    } catch (err: any) {
      console.error('Error al cargar empleados:', err.message)
    }
  }

  const fetchArticulos = async () => {
    try {
      const response = await fetch('/api/articulos')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener artículos')
      }

      const articulosActivos = data.filter((a: Articulo) => a.estado)
      setArticulosList(articulosActivos)
    } catch (err: any) {
      console.error('Error al cargar artículos:', err.message)
    }
  }

  const fetchUsuarios = async () => {
    try {
      const response = await fetch('/api/usuarios-cafeteria')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener usuarios')
      }

      const usuariosActivos = data.filter((u: UsuarioCafeteria) => u.estado)
      setUsuariosList(usuariosActivos)
    } catch (err: any) {
      console.error('Error al cargar usuarios:', err.message)
    }
  }

  const fetchFacturas = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/facturacion')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al obtener facturas')
      }

      setFacturasList(data)
      setFilteredFacturas(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...facturasList]

    if (filterNumFactura.trim() !== '') {
      filtered = filtered.filter((f) =>
        f.numFactura.toLowerCase().includes(filterNumFactura.toLowerCase())
      )
    }

    if (filterUsuarioId !== '') {
      filtered = filtered.filter((f) => f.usuarioCafeteriaId === filterUsuarioId)
    }

    if (filterFechaInicio && filterFechaFin) {
      filtered = filtered.filter((f) => {
        const fechaVenta = new Date(f.fechaVenta).toISOString().split('T')[0]
        return fechaVenta >= filterFechaInicio && fechaVenta <= filterFechaFin
      })
    }

    setFilteredFacturas(filtered)
  }

  const clearFilters = () => {
    setFilterNumFactura('')
    setFilterUsuarioId('')
    setFilterFechaInicio('')
    setFilterFechaFin('')
  }

  const generateNumFactura = () => {
    if (facturasList.length === 0) {
      return 'FAC-0001'
    }

    const lastFactura = facturasList[0]
    const lastNum = parseInt(lastFactura.numFactura.split('-')[1] || '0')
    const newNum = lastNum + 1
    return `FAC-${String(newNum).padStart(4, '0')}`
  }

  const openCreateModal = () => {
    setNumFactura(generateNumFactura())
    setEmpleadoId('')
    setArticuloId('')
    setUsuarioCafeteriaId('')
    setMontoArticulo('')
    setUnidadesVendidas('')
    setComentario('')
    setModalError('')
    setIsCreateModalOpen(true)
  }

  const handleArticuloChange = (artId: number) => {
    setArticuloId(artId)
    const articulo = articulosList.find((a) => a.id === artId)
    if (articulo) {
      setMontoArticulo(articulo.costo.toString())
    } else {
      setMontoArticulo('')
    }
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const response = await fetch('/api/facturacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          numFactura,
          empleadoId,
          articuloId,
          usuarioCafeteriaId,
          montoArticulo: parseFloat(montoArticulo),
          unidadesVendidas: parseInt(unidadesVendidas),
          comentario: comentario || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al registrar venta')
      }

      setIsCreateModalOpen(false)
      fetchFacturas()
      fetchArticulos() // Actualizar existencias
    } catch (err: any) {
      setModalError(err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const openDetailModal = (factura: Factura) => {
    setFacturaDetalle(factura)
    setIsDetailModalOpen(true)
  }

  const openAnularModal = (factura: Factura) => {
    setFacturaToAnular(factura)
    setMotivoAnulacion('')
    setAnularError('')
    setIsAnularModalOpen(true)
  }

  const handleAnular = async () => {
    if (!facturaToAnular) return

    setAnularError('')
    setAnularLoading(true)

    try {
      if (!motivoAnulacion.trim()) {
        throw new Error('El motivo de anulación es requerido')
      }

      const response = await fetch(`/api/facturacion/${facturaToAnular.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo: motivoAnulacion }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Error al anular venta')
      }

      setIsAnularModalOpen(false)
      setFacturaToAnular(null)
      fetchFacturas()
      fetchArticulos() // Actualizar existencias
    } catch (err: any) {
      setAnularError(err.message)
    } finally {
      setAnularLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-DO', {
      style: 'currency',
      currency: 'DOP',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-DO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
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
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Gestión de Facturación</h1>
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
              Nueva Venta
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-950 border border-red-800 rounded-md text-red-500">
            {error}
          </div>
        )}

        <Card className="cafe-card mb-6">
          <CardHeader>
            <CardTitle style={{ color: '#3E1C00' }}>Filtros de Búsqueda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="filterNumFactura" className="text-gray-300">
                  No. Factura
                </Label>
                <Input
                  id="filterNumFactura"
                  placeholder="Buscar por factura..."
                  value={filterNumFactura}
                  onChange={(e) => setFilterNumFactura(e.target.value)}
                  className="cafe-input"
                />
              </div>
              <div>
                <Label htmlFor="filterUsuario" className="text-gray-300">
                  Usuario
                </Label>
                <select
                  id="filterUsuario"
                  value={filterUsuarioId}
                  onChange={(e) => setFilterUsuarioId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Todos</option>
                  {usuariosList.map((usuario) => (
                    <option key={usuario.id} value={usuario.id}>
                      {usuario.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="filterFechaInicio" className="text-gray-300">
                  Fecha Inicio
                </Label>
                <Input
                  id="filterFechaInicio"
                  type="date"
                  value={filterFechaInicio}
                  onChange={(e) => setFilterFechaInicio(e.target.value)}
                  className="cafe-input"
                />
              </div>
              <div>
                <Label htmlFor="filterFechaFin" className="text-gray-300">
                  Fecha Fin
                </Label>
                <Input
                  id="filterFechaFin"
                  type="date"
                  value={filterFechaFin}
                  onChange={(e) => setFilterFechaFin(e.target.value)}
                  className="cafe-input"
                />
              </div>
            </div>
            <div className="mt-4">
              <Button
                onClick={clearFilters}
                variant="outline"
                style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
              >
                Limpiar Filtros
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="cafe-card">
          <CardHeader>
            <CardTitle style={{ color: '#3E1C00' }}>Listado de Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 cafe-table-header">
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>No. Factura</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Empleado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Artículo</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Usuario</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Fecha Venta</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Monto</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Unidades</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Estado</th>
                    <th className="text-left p-4" style={{ color: '#FFFFFF' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFacturas.map((factura) => (
                    <tr
                      key={factura.id}
                      className={`border-b border-gray-800 ${
                        !factura.estado ? 'bg-gray-800 opacity-70' : ''
                      }`}
                    >
                      <td className="p-4" style={{ color: '#3E1C00' }}>{factura.numFactura}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{factura.empleadoNombre}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{factura.articuloDescripcion}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{factura.usuarioCafeteriaNombre}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{formatDate(factura.fechaVenta)}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{formatCurrency(factura.montoArticulo)}</td>
                      <td className="p-4" style={{ color: '#3E1C00' }}>{factura.unidadesVendidas}</td>
                      <td className="p-4">
                        <span
                          className={factura.estado ? 'cafe-badge-active' : 'cafe-badge-inactive'}
                        >
                          {factura.estado ? 'Activa' : 'Anulada'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            onClick={() => openDetailModal(factura)}
                            size="sm"
                            variant="outline"
                            style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
                          >
                            Ver Detalle
                          </Button>
                          {factura.estado && (
                            <Button
                              onClick={() => openAnularModal(factura)}
                              size="sm"
                              variant="outline"
                              className="bg-red-900 border-red-800 text-white hover:bg-red-800"
                            >
                              Anular
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredFacturas.length === 0 && (
                <p className="text-center py-8" style={{ color: '#8B5E3C' }}>
                  {filterNumFactura || filterUsuarioId || filterFechaInicio
                    ? 'No se encontraron ventas con los filtros aplicados'
                    : 'No hay ventas registradas'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal Crear Venta */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader style={{ backgroundColor: '#3E1C00', padding: '1rem', borderRadius: '8px 8px 0 0' }}>
            <DialogTitle className="text-white">Nueva Venta</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="numFactura" className="text-gray-200">
                  No. Factura
                </Label>
                <Input
                  id="numFactura"
                  value={numFactura}
                  disabled
                  className="cafe-input opacity-75"
                />
              </div>

              <div>
                <Label htmlFor="empleado" className="text-gray-200">
                  Empleado
                </Label>
                <select
                  id="empleado"
                  value={empleadoId}
                  onChange={(e) => setEmpleadoId(Number(e.target.value))}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione un empleado</option>
                  {empleadosList.map((empleado) => (
                    <option key={empleado.id} value={empleado.id}>
                      {empleado.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="articulo" className="text-gray-200">
                  Artículo
                </Label>
                <select
                  id="articulo"
                  value={articuloId}
                  onChange={(e) => handleArticuloChange(Number(e.target.value))}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione un artículo</option>
                  {articulosList.map((articulo) => (
                    <option key={articulo.id} value={articulo.id}>
                      {articulo.descripcion} (Stock: {articulo.existencia})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="usuario" className="text-gray-200">
                  Usuario Cafetería
                </Label>
                <select
                  id="usuario"
                  value={usuarioCafeteriaId}
                  onChange={(e) => setUsuarioCafeteriaId(Number(e.target.value))}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 text-white rounded-md"
                >
                  <option value="">Seleccione un usuario</option>
                  {usuariosList.map((usuario) => (
                    <option key={usuario.id} value={usuario.id}>
                      {usuario.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="monto" className="text-gray-200">
                  Monto
                </Label>
                <Input
                  id="monto"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={montoArticulo}
                  onChange={(e) => setMontoArticulo(e.target.value)}
                  required
                  className="cafe-input"
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label htmlFor="unidades" className="text-gray-200">
                  Unidades
                </Label>
                <Input
                  id="unidades"
                  type="number"
                  min="1"
                  value={unidadesVendidas}
                  onChange={(e) => setUnidadesVendidas(e.target.value)}
                  required
                  className="cafe-input"
                  placeholder="1"
                />
              </div>

              <div>
                <Label htmlFor="comentario" className="text-gray-200">
                  Comentario (Opcional)
                </Label>
                <Input
                  id="comentario"
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  maxLength={255}
                  className="cafe-input"
                  placeholder="Ingrese un comentario"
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
                onClick={() => setIsCreateModalOpen(false)}
                style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={modalLoading}
                className="cafe-btn-primary"
              >
                {modalLoading ? 'Registrando...' : 'Registrar Venta'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Detalle */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader style={{ backgroundColor: '#3E1C00', padding: '1rem', borderRadius: '8px 8px 0 0' }}>
            <DialogTitle className="text-white">Detalle de Venta</DialogTitle>
          </DialogHeader>

          {facturaDetalle && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">No. Factura</p>
                  <p className="text-lg font-semibold text-white">{facturaDetalle.numFactura}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Estado</p>
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      facturaDetalle.estado
                        ? 'bg-green-900 text-green-300'
                        : 'bg-red-900 text-red-300'
                    }`}
                  >
                    {facturaDetalle.estado ? 'Activa' : 'Anulada'}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-400">Empleado</p>
                <p className="text-lg font-semibold text-white">{facturaDetalle.empleadoNombre}</p>
              </div>

              <div>
                <p className="text-sm text-gray-400">Artículo</p>
                <p className="text-lg font-semibold text-white">{facturaDetalle.articuloDescripcion}</p>
              </div>

              <div>
                <p className="text-sm text-gray-400">Usuario</p>
                <p className="text-lg font-semibold text-white">{facturaDetalle.usuarioCafeteriaNombre}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Fecha Venta</p>
                  <p className="text-lg font-semibold text-white">{formatDate(facturaDetalle.fechaVenta)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Monto</p>
                  <p className="text-lg font-semibold text-white">{formatCurrency(facturaDetalle.montoArticulo)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Unidades Vendidas</p>
                  <p className="text-lg font-semibold text-white">{facturaDetalle.unidadesVendidas}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total</p>
                  <p className="text-lg font-semibold text-white">
                    {formatCurrency(facturaDetalle.montoArticulo * facturaDetalle.unidadesVendidas)}
                  </p>
                </div>
              </div>

              {facturaDetalle.comentario && (
                <div>
                  <p className="text-sm text-gray-400">Comentario</p>
                  <p className="text-white">{facturaDetalle.comentario}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="mt-6">
            <Button
              onClick={() => setIsDetailModalOpen(false)}
              className="cafe-btn-primary"
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Anular */}
      <Dialog open={isAnularModalOpen} onOpenChange={setIsAnularModalOpen}>
        <DialogContent>
          <DialogHeader style={{ backgroundColor: '#3E1C00', padding: '1rem', borderRadius: '8px 8px 0 0' }}>
            <DialogTitle className="text-white">Anular Venta</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-gray-300">
              ¿Está seguro que desea anular la venta{' '}
              <strong>{facturaToAnular?.numFactura}</strong>?
            </p>

            <div>
              <Label htmlFor="motivoAnulacion" className="text-gray-200">
                Motivo de Anulación
              </Label>
              <Input
                id="motivoAnulacion"
                value={motivoAnulacion}
                onChange={(e) => setMotivoAnulacion(e.target.value)}
                required
                className="cafe-input"
                placeholder="Ingrese el motivo de la anulación"
              />
            </div>

            {anularError && (
              <div className="text-red-500 text-sm bg-red-950 border border-red-800 rounded-md p-3">
                {anularError}
              </div>
            )}
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setIsAnularModalOpen(false)}
              style={{ borderColor: '#D4A574', color: '#3E1C00' }} className="hover:bg-gray-100"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAnular}
              disabled={anularLoading}
              style={{ backgroundColor: '#dc2626' }}
              className="text-white"
            >
              {anularLoading ? 'Anulando...' : 'Anular Venta'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
