using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;

namespace CafeteriaUnapec.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReportesController : ControllerBase
    {
        private readonly string _connectionString;

        public ReportesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        [HttpGet("ventas")]
        public async Task<IActionResult> ReporteVentas(
            [FromQuery] DateTime? fechainicio,
            [FromQuery] DateTime? fechafin,
            [FromQuery] int? cafeteriaid,
            [FromQuery] int? empleadoid,
            [FromQuery] int? articuloid)
        {
            // Validar fechas requeridas
            if (!fechainicio.HasValue || !fechafin.HasValue)
            {
                return BadRequest(new { message = "Las fechas de inicio y fin son requeridas" });
            }

            if (fechainicio.Value > fechafin.Value)
            {
                return BadRequest(new { message = "La fecha de inicio no puede ser mayor que la fecha fin" });
            }

            using var connection = new SqlConnection(_connectionString);

            // Construir query dinámicamente según filtros
            var query = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                 f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                 e.Nombre as EmpleadoNombre,
                                 a.Descripcion as ArticuloDescripcion,
                                 u.Nombre as UsuarioCafeteriaNombre
                          FROM Facturacion f
                          INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                          INNER JOIN Articulos a ON f.ArticuloId = a.Id
                          INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                          WHERE f.Estado = 1
                          AND CAST(f.FechaVenta AS DATE) BETWEEN @FechaInicio AND @FechaFin";

            var parameters = new DynamicParameters();
            parameters.Add("FechaInicio", fechainicio.Value.Date);
            parameters.Add("FechaFin", fechafin.Value.Date);

            if (empleadoid.HasValue)
            {
                query += " AND f.EmpleadoId = @EmpleadoId";
                parameters.Add("EmpleadoId", empleadoid.Value);
            }

            if (articuloid.HasValue)
            {
                query += " AND f.ArticuloId = @ArticuloId";
                parameters.Add("ArticuloId", articuloid.Value);
            }

            query += " ORDER BY f.FechaVenta DESC";

            var ventas = await connection.QueryAsync(query, parameters);

            // Calcular totales
            var totalVentas = ventas.Count();
            var totalUnidades = ventas.Sum(v => (int)v.UnidadesVendidas);
            var montoTotal = ventas.Sum(v => (decimal)v.MontoArticulo * (int)v.UnidadesVendidas);

            return Ok(new
            {
                ventas,
                totales = new
                {
                    totalVentas,
                    totalUnidades,
                    montoTotal
                }
            });
        }

        [HttpGet("inventario")]
        public async Task<IActionResult> ReporteInventario(
            [FromQuery] int? marcaid,
            [FromQuery] int? proveedorid)
        {
            using var connection = new SqlConnection(_connectionString);

            var query = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.ProveedorId, a.Costo, a.Existencia,
                                 m.Descripcion as MarcaNombre,
                                 p.NombreComercial as ProveedorNombre,
                                 (a.Costo * a.Existencia) as ValorTotal
                          FROM Articulos a
                          INNER JOIN Marcas m ON a.MarcaId = m.Id
                          INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                          WHERE a.Estado = 1";

            var parameters = new DynamicParameters();

            if (marcaid.HasValue)
            {
                query += " AND a.MarcaId = @MarcaId";
                parameters.Add("MarcaId", marcaid.Value);
            }

            if (proveedorid.HasValue)
            {
                query += " AND a.ProveedorId = @ProveedorId";
                parameters.Add("ProveedorId", proveedorid.Value);
            }

            query += " ORDER BY a.Descripcion";

            var articulos = await connection.QueryAsync(query, parameters);

            // Calcular totales
            var totalArticulos = articulos.Count();
            var valorTotalInventario = articulos.Sum(a => (decimal)a.ValorTotal);

            return Ok(new
            {
                articulos,
                totales = new
                {
                    totalArticulos,
                    valorTotalInventario
                }
            });
        }

        [HttpGet("comisiones")]
        public async Task<IActionResult> ReporteComisiones(
            [FromQuery] DateTime? fechainicio,
            [FromQuery] DateTime? fechafin,
            [FromQuery] int? empleadoid)
        {
            // Validar fechas requeridas
            if (!fechainicio.HasValue || !fechafin.HasValue)
            {
                return BadRequest(new { message = "Las fechas de inicio y fin son requeridas" });
            }

            if (fechainicio.Value > fechafin.Value)
            {
                return BadRequest(new { message = "La fecha de inicio no puede ser mayor que la fecha fin" });
            }

            using var connection = new SqlConnection(_connectionString);

            var query = @"SELECT e.Id, e.Nombre, e.Cedula, e.TandaLabor, e.PorcientoComision,
                                 COUNT(f.Id) as TotalVentas,
                                 SUM(f.MontoArticulo * f.UnidadesVendidas) as MontoTotalVendido,
                                 (SUM(f.MontoArticulo * f.UnidadesVendidas) * e.PorcientoComision / 100) as ComisionAPagar
                          FROM Empleados e
                          LEFT JOIN Facturacion f ON e.Id = f.EmpleadoId
                              AND f.Estado = 1
                              AND CAST(f.FechaVenta AS DATE) BETWEEN @FechaInicio AND @FechaFin
                          WHERE e.Estado = 1";

            var parameters = new DynamicParameters();
            parameters.Add("FechaInicio", fechainicio.Value.Date);
            parameters.Add("FechaFin", fechafin.Value.Date);

            if (empleadoid.HasValue)
            {
                query += " AND e.Id = @EmpleadoId";
                parameters.Add("EmpleadoId", empleadoid.Value);
            }

            query += @" GROUP BY e.Id, e.Nombre, e.Cedula, e.TandaLabor, e.PorcientoComision
                       HAVING COUNT(f.Id) > 0
                       ORDER BY MontoTotalVendido DESC";

            var comisiones = await connection.QueryAsync(query, parameters);

            // Calcular totales
            var totalEmpleados = comisiones.Count();
            var totalComisiones = comisiones.Sum(c => (decimal)(c.ComisionAPagar ?? 0));

            return Ok(new
            {
                comisiones,
                totales = new
                {
                    totalEmpleados,
                    totalComisiones
                }
            });
        }
    }
}
