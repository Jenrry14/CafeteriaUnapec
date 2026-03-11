'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface Empleado {
  id: number
  nombre: string
}

interface Articulo {
  id: number
  descripcion: string
}

interface Marca {
  id: number
  descripcion: string
}

interface Proveedor {
  id: number
  nombreComercial: string
}

interface Venta {
  Id: number
  NumFactura: string
  EmpleadoNombre: string
  ArticuloDescripcion: string
  UsuarioCafeteriaNombre: string
  FechaVenta: string
  MontoArticulo: number
  UnidadesVendidas: number
}

interface ArticuloInventario {
  Id: number
  Descripcion: string
  MarcaNombre: string
  ProveedorNombre: string
  Costo: number
  Existencia: number
  ValorTotal: number
}

interface ComisionEmpleado {
  Id: number
  Nombre: string
  Cedula: string
  TandaLabor: string
  PorcientoComision: number
  TotalVentas: number
  MontoTotalVendido: number
  ComisionAPagar: number
}

export default function ReportesPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('ventas')

  // Filtros Reporte de Ventas
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [empleadoId, setEmpleadoId] = useState('ALL')
  const [articuloId, setArticuloId] = useState('ALL')

  // Filtros Reporte de Inventario
  const [marcaId, setMarcaId] = useState('ALL')
  const [proveedorId, setProveedorId] = useState('ALL')

  // Filtros Reporte de Comisiones
  const [fechaInicioComision, setFechaInicioComision] = useState('')
  const [fechaFinComision, setFechaFinComision] = useState('')
  const [empleadoIdComision, setEmpleadoIdComision] = useState('ALL')

  // Datos para dropdowns
  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [articulos, setArticulos] = useState<Articulo[]>([])
  const [marcas, setMarcas] = useState<Marca[]>([])
  const [proveedores, setProveedores] = useState<Proveedor[]>([])

  // Resultados de reportes
  const [ventas, setVentas] = useState<Venta[]>([])
  const [totalesVentas, setTotalesVentas] = useState({ totalVentas: 0, totalUnidades: 0, montoTotal: 0 })

  const [inventario, setInventario] = useState<ArticuloInventario[]>([])
  const [totalesInventario, setTotalesInventario] = useState({ totalArticulos: 0, valorTotalInventario: 0 })

  const [comisiones, setComisiones] = useState<ComisionEmpleado[]>([])
  const [totalesComisiones, setTotalesComisiones] = useState({ totalEmpleados: 0, totalComisiones: 0 })

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    cargarDatosDropdowns()
  }, [])

  const cargarDatosDropdowns = async () => {
    try {
      // Cargar empleados activos
      const respEmpleados = await fetch('/api/empleados')
      const dataEmpleados = await respEmpleados.json()
      setEmpleados(dataEmpleados.filter((e: any) => e.estado))

      // Cargar artículos activos
      const respArticulos = await fetch('/api/articulos')
      const dataArticulos = await respArticulos.json()
      setArticulos(dataArticulos.filter((a: any) => a.estado))

      // Cargar marcas activas
      const respMarcas = await fetch('/api/marcas')
      const dataMarcas = await respMarcas.json()
      setMarcas(dataMarcas.filter((m: any) => m.estado))

      // Cargar proveedores activos
      const respProveedores = await fetch('/api/proveedores')
      const dataProveedores = await respProveedores.json()
      setProveedores(dataProveedores.filter((p: any) => p.estado))
    } catch (error) {
      console.error('Error al cargar datos:', error)
    }
  }

  const generarReporteVentas = async () => {
    if (!fechaInicio || !fechaFin) {
      alert('Las fechas de inicio y fin son requeridas')
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams({
        fechainicio: fechaInicio,
        fechafin: fechaFin,
      })
      if (empleadoId && empleadoId !== 'ALL') params.append('empleadoid', empleadoId)
      if (articuloId && articuloId !== 'ALL') params.append('articuloid', articuloId)

      const response = await fetch(`/api/reportes/ventas?${params.toString()}`)
      const data = await response.json()

      if (response.ok) {
        setVentas(data.ventas)
        setTotalesVentas(data.totales)
      } else {
        alert(data.message || 'Error al generar reporte')
      }
    } catch (error) {
      alert('Error de conexión con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const generarReporteInventario = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (marcaId && marcaId !== 'ALL') params.append('marcaid', marcaId)
      if (proveedorId && proveedorId !== 'ALL') params.append('proveedorid', proveedorId)

      const url = params.toString()
        ? `/api/reportes/inventario?${params.toString()}`
        : '/api/reportes/inventario'

      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setInventario(data.articulos)
        setTotalesInventario(data.totales)
      } else {
        alert(data.message || 'Error al generar reporte')
      }
    } catch (error) {
      alert('Error de conexión con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const generarReporteComisiones = async () => {
    if (!fechaInicioComision || !fechaFinComision) {
      alert('Las fechas de inicio y fin son requeridas')
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams({
        fechainicio: fechaInicioComision,
        fechafin: fechaFinComision,
      })
      if (empleadoIdComision && empleadoIdComision !== 'ALL') params.append('empleadoid', empleadoIdComision)

      const response = await fetch(`/api/reportes/comisiones?${params.toString()}`)
      const data = await response.json()

      if (response.ok) {
        setComisiones(data.comisiones)
        setTotalesComisiones(data.totales)
      } else {
        alert(data.message || 'Error al generar reporte')
      }
    } catch (error) {
      alert('Error de conexión con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const exportarVentasPDF = () => {
    const doc = new jsPDF()

    // Título
    doc.setFontSize(18)
    doc.setTextColor(62, 28, 0) // café oscuro
    doc.text('Reporte de Ventas', 14, 20)

    // Información del filtro
    doc.setFontSize(10)
    doc.setTextColor(100, 100, 100)
    doc.text(`Período: ${fechaInicio} al ${fechaFin}`, 14, 28)

    // Tabla
    autoTable(doc, {
      startY: 35,
      head: [['Factura', 'Empleado', 'Artículo', 'Fecha', 'Monto', 'Unidades', 'Total']],
      body: ventas.map(v => [
        v.NumFactura,
        v.EmpleadoNombre,
        v.ArticuloDescripcion,
        new Date(v.FechaVenta).toLocaleDateString(),
        `$${v.MontoArticulo.toFixed(2)}`,
        v.UnidadesVendidas,
        `$${(v.MontoArticulo * v.UnidadesVendidas).toFixed(2)}`
      ]),
      headStyles: { fillColor: [139, 94, 60] }, // café medio
      alternateRowStyles: { fillColor: [253, 246, 236] }, // crema
      styles: { fontSize: 8 }
    })

    // Totales
    const finalY = (doc as any).lastAutoTable.finalY || 35
    doc.setFontSize(12)
    doc.setTextColor(62, 28, 0)
    doc.text(`Total Ventas: ${totalesVentas.totalVentas}`, 14, finalY + 10)
    doc.text(`Total Unidades: ${totalesVentas.totalUnidades}`, 14, finalY + 18)
    doc.text(`Monto Total: $${totalesVentas.montoTotal.toFixed(2)}`, 14, finalY + 26)

    doc.save(`reporte-ventas-${fechaInicio}-${fechaFin}.pdf`)
  }

  const exportarInventarioPDF = () => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.setTextColor(62, 28, 0)
    doc.text('Reporte de Inventario', 14, 20)

    autoTable(doc, {
      startY: 30,
      head: [['Artículo', 'Marca', 'Proveedor', 'Costo', 'Existencia', 'Valor Total']],
      body: inventario.map(a => [
        a.Descripcion,
        a.MarcaNombre,
        a.ProveedorNombre,
        `$${a.Costo.toFixed(2)}`,
        a.Existencia,
        `$${a.ValorTotal.toFixed(2)}`
      ]),
      headStyles: { fillColor: [139, 94, 60] },
      alternateRowStyles: { fillColor: [253, 246, 236] },
      styles: { fontSize: 8 }
    })

    const finalY = (doc as any).lastAutoTable.finalY || 30
    doc.setFontSize(12)
    doc.setTextColor(62, 28, 0)
    doc.text(`Total Artículos: ${totalesInventario.totalArticulos}`, 14, finalY + 10)
    doc.text(`Valor Total Inventario: $${totalesInventario.valorTotalInventario.toFixed(2)}`, 14, finalY + 18)

    doc.save('reporte-inventario.pdf')
  }

  const exportarComisionesPDF = () => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.setTextColor(62, 28, 0)
    doc.text('Reporte de Comisiones', 14, 20)

    doc.setFontSize(10)
    doc.setTextColor(100, 100, 100)
    doc.text(`Período: ${fechaInicioComision} al ${fechaFinComision}`, 14, 28)

    autoTable(doc, {
      startY: 35,
      head: [['Empleado', 'Cédula', 'Tanda', '% Comisión', 'Ventas', 'Monto Vendido', 'Comisión']],
      body: comisiones.map(c => [
        c.Nombre,
        c.Cedula,
        c.TandaLabor,
        `${c.PorcientoComision}%`,
        c.TotalVentas,
        `$${c.MontoTotalVendido.toFixed(2)}`,
        `$${c.ComisionAPagar.toFixed(2)}`
      ]),
      headStyles: { fillColor: [139, 94, 60] },
      alternateRowStyles: { fillColor: [253, 246, 236] },
      styles: { fontSize: 8 }
    })

    const finalY = (doc as any).lastAutoTable.finalY || 35
    doc.setFontSize(12)
    doc.setTextColor(62, 28, 0)
    doc.text(`Total Empleados: ${totalesComisiones.totalEmpleados}`, 14, finalY + 10)
    doc.text(`Total Comisiones: $${totalesComisiones.totalComisiones.toFixed(2)}`, 14, finalY + 18)

    doc.save(`reporte-comisiones-${fechaInicioComision}-${fechaFinComision}.pdf`)
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FDF6EC', padding: '2rem' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold" style={{ color: '#3E1C00' }}>Módulo de Reportes</h1>
          <Button
            onClick={() => router.push('/dashboard')}
            variant="outline"
            style={{ borderColor: '#D4A574', color: '#3E1C00' }}
            className="hover:bg-gray-100"
          >
            Volver al Dashboard
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-3 mb-6" style={{ backgroundColor: '#FAF0E6', padding: '0.5rem', borderRadius: '8px' }}>
            <TabsTrigger
              value="ventas"
              className="flex-1 data-[state=active]:bg-[#3E1C00] data-[state=active]:text-white data-[state=inactive]:text-[#3E1C00]"
              style={{ borderRadius: '6px', padding: '0.75rem', fontWeight: '500' }}
            >
              Reporte de Ventas
            </TabsTrigger>
            <TabsTrigger
              value="inventario"
              className="flex-1 data-[state=active]:bg-[#3E1C00] data-[state=active]:text-white data-[state=inactive]:text-[#3E1C00]"
              style={{ borderRadius: '6px', padding: '0.75rem', fontWeight: '500' }}
            >
              Reporte de Inventario
            </TabsTrigger>
            <TabsTrigger
              value="comisiones"
              className="flex-1 data-[state=active]:bg-[#3E1C00] data-[state=active]:text-white data-[state=inactive]:text-[#3E1C00]"
              style={{ borderRadius: '6px', padding: '0.75rem', fontWeight: '500' }}
            >
              Reporte de Comisiones
            </TabsTrigger>
          </TabsList>

        {/* TAB: REPORTE DE VENTAS */}
        <TabsContent value="ventas">
          <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #D4A574', boxShadow: '0 2px 8px rgba(62, 28, 0, 0.1)', padding: '2rem' }}>
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#3E1C00' }}>Reporte de Ventas</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <Label htmlFor="fechaInicio" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Fecha Inicio *
                </Label>
                <Input
                  id="fechaInicio"
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}
                />
              </div>
              <div>
                <Label htmlFor="fechaFin" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Fecha Fin *
                </Label>
                <Input
                  id="fechaFin"
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}
                />
              </div>
              <div>
                <Label htmlFor="empleadoVenta" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Empleado (Opcional)
                </Label>
                <Select value={empleadoId} onValueChange={setEmpleadoId}>
                  <SelectTrigger style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos</SelectItem>
                    {empleados.map(emp => (
                      <SelectItem key={emp.id} value={emp.id.toString()}>
                        {emp.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="articuloVenta" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Artículo (Opcional)
                </Label>
                <Select value={articuloId} onValueChange={setArticuloId}>
                  <SelectTrigger style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos</SelectItem>
                    {articulos.map(art => (
                      <SelectItem key={art.id} value={art.id.toString()}>
                        {art.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-center mb-6">
              <Button onClick={generarReporteVentas} disabled={loading} className="cafe-btn-primary">
                {loading ? 'Generando...' : 'Generar Reporte'}
              </Button>
            </div>

            {ventas.length > 0 && (
              <>
                <div className="flex justify-end mb-4">
                  <Button
                    onClick={exportarVentasPDF}
                    variant="outline"
                    style={{ borderColor: '#D4A574', color: '#3E1C00' }}
                    className="hover:bg-gray-100"
                  >
                    Exportar PDF
                  </Button>
                </div>

                <div className="rounded-md overflow-auto" style={{ border: '1px solid #D4A574' }}>
                  <Table>
                    <TableHeader style={{ backgroundColor: '#8B5E3C' }}>
                      <TableRow>
                        <TableHead className="text-white">Factura</TableHead>
                        <TableHead className="text-white">Empleado</TableHead>
                        <TableHead className="text-white">Artículo</TableHead>
                        <TableHead className="text-white">Usuario</TableHead>
                        <TableHead className="text-white">Fecha</TableHead>
                        <TableHead className="text-white">Monto</TableHead>
                        <TableHead className="text-white">Unidades</TableHead>
                        <TableHead className="text-white">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ventas.map((venta, idx) => (
                        <TableRow key={venta.Id} style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF0E6' }}>
                          <TableCell>{venta.NumFactura}</TableCell>
                          <TableCell>{venta.EmpleadoNombre}</TableCell>
                          <TableCell>{venta.ArticuloDescripcion}</TableCell>
                          <TableCell>{venta.UsuarioCafeteriaNombre}</TableCell>
                          <TableCell>{new Date(venta.FechaVenta).toLocaleDateString()}</TableCell>
                          <TableCell>${venta.MontoArticulo.toFixed(2)}</TableCell>
                          <TableCell>{venta.UnidadesVendidas}</TableCell>
                          <TableCell>${(venta.MontoArticulo * venta.UnidadesVendidas).toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-6 p-6 rounded-lg" style={{ backgroundColor: '#FAF0E6', border: '2px solid #D4A574' }}>
                  <h3 className="text-lg font-bold mb-4" style={{ color: '#3E1C00' }}>Resumen</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm" style={{ color: '#8B5E3C' }}>Total de Ventas</p>
                      <p className="text-2xl font-bold" style={{ color: '#E07B39' }}>{totalesVentas.totalVentas}</p>
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: '#8B5E3C' }}>Total Unidades</p>
                      <p className="text-2xl font-bold" style={{ color: '#E07B39' }}>{totalesVentas.totalUnidades}</p>
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: '#8B5E3C' }}>Monto Total</p>
                      <p className="text-2xl font-bold" style={{ color: '#E07B39' }}>${totalesVentas.montoTotal.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </TabsContent>

        {/* TAB: REPORTE DE INVENTARIO */}
        <TabsContent value="inventario">
          <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #D4A574', boxShadow: '0 2px 8px rgba(62, 28, 0, 0.1)', padding: '2rem' }}>
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#3E1C00' }}>Reporte de Inventario</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <Label htmlFor="marcaInventario" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Marca (Opcional)
                </Label>
                <Select value={marcaId} onValueChange={setMarcaId}>
                  <SelectTrigger style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}>
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todas</SelectItem>
                    {marcas.map(marca => (
                      <SelectItem key={marca.id} value={marca.id.toString()}>
                        {marca.descripcion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="proveedorInventario" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Proveedor (Opcional)
                </Label>
                <Select value={proveedorId} onValueChange={setProveedorId}>
                  <SelectTrigger style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos</SelectItem>
                    {proveedores.map(prov => (
                      <SelectItem key={prov.id} value={prov.id.toString()}>
                        {prov.nombreComercial}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-center mb-6">
              <Button onClick={generarReporteInventario} disabled={loading} className="cafe-btn-primary">
                {loading ? 'Generando...' : 'Generar Reporte'}
              </Button>
            </div>

            {inventario.length > 0 && (
              <>
                <div className="flex justify-end mb-4">
                  <Button
                    onClick={exportarInventarioPDF}
                    variant="outline"
                    style={{ borderColor: '#D4A574', color: '#3E1C00' }}
                    className="hover:bg-gray-100"
                  >
                    Exportar PDF
                  </Button>
                </div>

                <div className="rounded-md overflow-auto" style={{ border: '1px solid #D4A574' }}>
                  <Table>
                    <TableHeader style={{ backgroundColor: '#8B5E3C' }}>
                      <TableRow>
                        <TableHead className="text-white">Artículo</TableHead>
                        <TableHead className="text-white">Marca</TableHead>
                        <TableHead className="text-white">Proveedor</TableHead>
                        <TableHead className="text-white">Costo</TableHead>
                        <TableHead className="text-white">Existencia</TableHead>
                        <TableHead className="text-white">Valor Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inventario.map((art, idx) => (
                        <TableRow key={art.Id} style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF0E6' }}>
                          <TableCell>{art.Descripcion}</TableCell>
                          <TableCell>{art.MarcaNombre}</TableCell>
                          <TableCell>{art.ProveedorNombre}</TableCell>
                          <TableCell>${art.Costo.toFixed(2)}</TableCell>
                          <TableCell>{art.Existencia}</TableCell>
                          <TableCell>${art.ValorTotal.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-6 p-6 rounded-lg" style={{ backgroundColor: '#FAF0E6', border: '2px solid #D4A574' }}>
                  <h3 className="text-lg font-bold mb-4" style={{ color: '#3E1C00' }}>Resumen</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm" style={{ color: '#8B5E3C' }}>Total Artículos</p>
                      <p className="text-2xl font-bold" style={{ color: '#E07B39' }}>{totalesInventario.totalArticulos}</p>
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: '#8B5E3C' }}>Valor Total del Inventario</p>
                      <p className="text-2xl font-bold" style={{ color: '#E07B39' }}>${totalesInventario.valorTotalInventario.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </TabsContent>

        {/* TAB: REPORTE DE COMISIONES */}
        <TabsContent value="comisiones">
          <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #D4A574', boxShadow: '0 2px 8px rgba(62, 28, 0, 0.1)', padding: '2rem' }}>
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#3E1C00' }}>Reporte de Comisiones</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <Label htmlFor="fechaInicioComision" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Fecha Inicio *
                </Label>
                <Input
                  id="fechaInicioComision"
                  type="date"
                  value={fechaInicioComision}
                  onChange={(e) => setFechaInicioComision(e.target.value)}
                  style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}
                />
              </div>
              <div>
                <Label htmlFor="fechaFinComision" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Fecha Fin *
                </Label>
                <Input
                  id="fechaFinComision"
                  type="date"
                  value={fechaFinComision}
                  onChange={(e) => setFechaFinComision(e.target.value)}
                  style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}
                />
              </div>
              <div>
                <Label htmlFor="empleadoComision" style={{ color: '#3E1C00', fontWeight: '500', marginBottom: '0.5rem', display: 'block' }}>
                  Empleado (Opcional)
                </Label>
                <Select value={empleadoIdComision} onValueChange={setEmpleadoIdComision}>
                  <SelectTrigger style={{ border: '1px solid #D4A574', backgroundColor: 'white', borderRadius: '6px', padding: '8px' }}>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos</SelectItem>
                    {empleados.map(emp => (
                      <SelectItem key={emp.id} value={emp.id.toString()}>
                        {emp.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-center mb-6">
              <Button onClick={generarReporteComisiones} disabled={loading} className="cafe-btn-primary">
                {loading ? 'Generando...' : 'Generar Reporte'}
              </Button>
            </div>

            {comisiones.length > 0 && (
              <>
                <div className="flex justify-end mb-4">
                  <Button
                    onClick={exportarComisionesPDF}
                    variant="outline"
                    style={{ borderColor: '#D4A574', color: '#3E1C00' }}
                    className="hover:bg-gray-100"
                  >
                    Exportar PDF
                  </Button>
                </div>

                <div className="rounded-md overflow-auto" style={{ border: '1px solid #D4A574' }}>
                  <Table>
                    <TableHeader style={{ backgroundColor: '#8B5E3C' }}>
                      <TableRow>
                        <TableHead className="text-white">Empleado</TableHead>
                        <TableHead className="text-white">Cédula</TableHead>
                        <TableHead className="text-white">Tanda Labor</TableHead>
                        <TableHead className="text-white">% Comisión</TableHead>
                        <TableHead className="text-white">Total Ventas</TableHead>
                        <TableHead className="text-white">Monto Vendido</TableHead>
                        <TableHead className="text-white">Comisión a Pagar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {comisiones.map((comision, idx) => (
                        <TableRow key={comision.Id} style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF0E6' }}>
                          <TableCell>{comision.Nombre}</TableCell>
                          <TableCell>{comision.Cedula}</TableCell>
                          <TableCell>{comision.TandaLabor}</TableCell>
                          <TableCell>{comision.PorcientoComision}%</TableCell>
                          <TableCell>{comision.TotalVentas}</TableCell>
                          <TableCell>${comision.MontoTotalVendido.toFixed(2)}</TableCell>
                          <TableCell>${comision.ComisionAPagar.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-6 p-6 rounded-lg" style={{ backgroundColor: '#FAF0E6', border: '2px solid #D4A574' }}>
                  <h3 className="text-lg font-bold mb-4" style={{ color: '#3E1C00' }}>Resumen</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm" style={{ color: '#8B5E3C' }}>Total Empleados con Ventas</p>
                      <p className="text-2xl font-bold" style={{ color: '#E07B39' }}>{totalesComisiones.totalEmpleados}</p>
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: '#8B5E3C' }}>Total Comisiones a Pagar</p>
                      <p className="text-2xl font-bold" style={{ color: '#E07B39' }}>${totalesComisiones.totalComisiones.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}
