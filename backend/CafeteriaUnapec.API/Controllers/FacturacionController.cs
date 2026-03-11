using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;
using System.Data;

namespace CafeteriaUnapec.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FacturacionController : ControllerBase
    {
        private readonly string _connectionString;

        public FacturacionController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                 f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                 e.Nombre as EmpleadoNombre,
                                 a.Descripcion as ArticuloDescripcion,
                                 u.Nombre as UsuarioCafeteriaNombre
                          FROM Facturacion f
                          INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                          INNER JOIN Articulos a ON f.ArticuloId = a.Id
                          INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                          ORDER BY f.FechaVenta DESC";
            var facturas = await connection.QueryAsync<Facturacion>(query);
            return Ok(facturas);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                 f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                 e.Nombre as EmpleadoNombre,
                                 a.Descripcion as ArticuloDescripcion,
                                 u.Nombre as UsuarioCafeteriaNombre
                          FROM Facturacion f
                          INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                          INNER JOIN Articulos a ON f.ArticuloId = a.Id
                          INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                          WHERE f.Id = @Id";
            var factura = await connection.QueryFirstOrDefaultAsync<Facturacion>(query, new { Id = id });

            if (factura == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(factura);
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar(
            [FromQuery] string? numfactura,
            [FromQuery] int? usuarioid,
            [FromQuery] DateTime? fechainicio,
            [FromQuery] DateTime? fechafin)
        {
            using var connection = new SqlConnection(_connectionString);

            if (!string.IsNullOrEmpty(numfactura))
            {
                var query = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                     f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                     e.Nombre as EmpleadoNombre,
                                     a.Descripcion as ArticuloDescripcion,
                                     u.Nombre as UsuarioCafeteriaNombre
                              FROM Facturacion f
                              INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                              INNER JOIN Articulos a ON f.ArticuloId = a.Id
                              INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                              WHERE f.NumFactura LIKE @NumFactura";
                var facturas = await connection.QueryAsync<Facturacion>(query, new { NumFactura = $"%{numfactura}%" });
                return Ok(facturas);
            }
            else if (usuarioid.HasValue)
            {
                var query = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                     f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                     e.Nombre as EmpleadoNombre,
                                     a.Descripcion as ArticuloDescripcion,
                                     u.Nombre as UsuarioCafeteriaNombre
                              FROM Facturacion f
                              INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                              INNER JOIN Articulos a ON f.ArticuloId = a.Id
                              INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                              WHERE f.UsuarioCafeteriaId = @UsuarioId";
                var facturas = await connection.QueryAsync<Facturacion>(query, new { UsuarioId = usuarioid });
                return Ok(facturas);
            }
            else if (fechainicio.HasValue && fechafin.HasValue)
            {
                var query = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                     f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                     e.Nombre as EmpleadoNombre,
                                     a.Descripcion as ArticuloDescripcion,
                                     u.Nombre as UsuarioCafeteriaNombre
                              FROM Facturacion f
                              INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                              INNER JOIN Articulos a ON f.ArticuloId = a.Id
                              INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                              WHERE CAST(f.FechaVenta AS DATE) BETWEEN @FechaInicio AND @FechaFin
                              ORDER BY f.FechaVenta DESC";
                var facturas = await connection.QueryAsync<Facturacion>(query, new
                {
                    FechaInicio = fechainicio.Value.Date,
                    FechaFin = fechafin.Value.Date
                });
                return Ok(facturas);
            }

            return BadRequest(new { message = "Debe proporcionar al menos un parámetro de búsqueda (numfactura, usuarioid, o fechainicio con fechafin)" });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Facturacion factura)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Abrir conexión para usar transacción
            await connection.OpenAsync();
            using var transaction = connection.BeginTransaction();

            try
            {
                // Verificar que el número de factura no exista
                var checkNumFacturaQuery = "SELECT COUNT(1) FROM Facturacion WHERE NumFactura = @NumFactura";
                var numFacturaExists = await connection.ExecuteScalarAsync<bool>(
                    checkNumFacturaQuery,
                    new { NumFactura = factura.NumFactura },
                    transaction);

                if (numFacturaExists)
                {
                    return Conflict(new { message = "El número de factura ya está registrado" });
                }

                // Verificar que el empleado exista y esté activo
                var checkEmpleadoQuery = "SELECT COUNT(1) FROM Empleados WHERE Id = @EmpleadoId AND Estado = 1";
                var empleadoExists = await connection.ExecuteScalarAsync<bool>(
                    checkEmpleadoQuery,
                    new { EmpleadoId = factura.EmpleadoId },
                    transaction);

                if (!empleadoExists)
                {
                    return BadRequest(new { message = "El empleado seleccionado no existe o está inactivo" });
                }

                // Verificar que el usuario de cafetería exista y esté activo
                var checkUsuarioQuery = "SELECT COUNT(1) FROM UsuariosCafeteria WHERE Id = @UsuarioId AND Estado = 1";
                var usuarioExists = await connection.ExecuteScalarAsync<bool>(
                    checkUsuarioQuery,
                    new { UsuarioId = factura.UsuarioCafeteriaId },
                    transaction);

                if (!usuarioExists)
                {
                    return BadRequest(new { message = "El usuario de cafetería seleccionado no existe o está inactivo" });
                }

                // Verificar que el artículo exista, esté activo y tenga suficiente existencia
                var checkArticuloQuery = "SELECT Existencia, Estado FROM Articulos WHERE Id = @ArticuloId";
                var articulo = await connection.QueryFirstOrDefaultAsync<dynamic>(
                    checkArticuloQuery,
                    new { ArticuloId = factura.ArticuloId },
                    transaction);

                if (articulo == null)
                {
                    return BadRequest(new { message = "El artículo seleccionado no existe" });
                }

                if (!articulo.Estado)
                {
                    return BadRequest(new { message = "El artículo seleccionado está inactivo" });
                }

                if (articulo.Existencia < factura.UnidadesVendidas)
                {
                    return UnprocessableEntity(new { message = "Existencia insuficiente para realizar la venta" });
                }

                // Reducir existencia del artículo
                var updateExistenciaQuery = @"UPDATE Articulos
                                             SET Existencia = Existencia - @UnidadesVendidas
                                             WHERE Id = @ArticuloId";
                await connection.ExecuteAsync(
                    updateExistenciaQuery,
                    new { ArticuloId = factura.ArticuloId, UnidadesVendidas = factura.UnidadesVendidas },
                    transaction);

                // Insertar la venta
                var insertQuery = @"INSERT INTO Facturacion (NumFactura, EmpleadoId, ArticuloId, UsuarioCafeteriaId,
                                                            FechaVenta, MontoArticulo, UnidadesVendidas, Comentario, Estado)
                                   VALUES (@NumFactura, @EmpleadoId, @ArticuloId, @UsuarioCafeteriaId,
                                          @FechaVenta, @MontoArticulo, @UnidadesVendidas, @Comentario, @Estado);
                                   SELECT CAST(SCOPE_IDENTITY() as int)";

                var id = await connection.QuerySingleAsync<int>(insertQuery, new
                {
                    NumFactura = factura.NumFactura,
                    EmpleadoId = factura.EmpleadoId,
                    ArticuloId = factura.ArticuloId,
                    UsuarioCafeteriaId = factura.UsuarioCafeteriaId,
                    FechaVenta = DateTime.Now,
                    MontoArticulo = factura.MontoArticulo,
                    UnidadesVendidas = factura.UnidadesVendidas,
                    Comentario = factura.Comentario,
                    Estado = true
                }, transaction);

                // Commit de la transacción
                transaction.Commit();

                // Obtener la factura completa
                var getQuery = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                        f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                        e.Nombre as EmpleadoNombre,
                                        a.Descripcion as ArticuloDescripcion,
                                        u.Nombre as UsuarioCafeteriaNombre
                                 FROM Facturacion f
                                 INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                                 INNER JOIN Articulos a ON f.ArticuloId = a.Id
                                 INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                                 WHERE f.Id = @Id";
                var facturaCreada = await connection.QueryFirstAsync<Facturacion>(getQuery, new { Id = id });

                return Ok(facturaCreada);
            }
            catch (Exception ex)
            {
                transaction.Rollback();
                return StatusCode(500, new { message = "Error al procesar la venta: " + ex.Message });
            }
        }

        [HttpPatch("{id}/anular")]
        public async Task<IActionResult> AnularVenta(int id, [FromBody] AnulacionRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Motivo))
            {
                return BadRequest(new { message = "El motivo de anulación es requerido" });
            }

            using var connection = new SqlConnection(_connectionString);

            // Abrir conexión para usar transacción
            await connection.OpenAsync();
            using var transaction = connection.BeginTransaction();

            try
            {
                // Obtener la factura
                var getFacturaQuery = @"SELECT Id, NumFactura, EmpleadoId, ArticuloId, UsuarioCafeteriaId,
                                              FechaVenta, MontoArticulo, UnidadesVendidas, Comentario, Estado
                                       FROM Facturacion WHERE Id = @Id";
                var factura = await connection.QueryFirstOrDefaultAsync<Facturacion>(
                    getFacturaQuery,
                    new { Id = id },
                    transaction);

                if (factura == null)
                {
                    return NotFound(new { message = "Registro no encontrado" });
                }

                if (!factura.Estado)
                {
                    return BadRequest(new { message = "La venta ya está anulada" });
                }

                // Restaurar existencia del artículo
                var updateExistenciaQuery = @"UPDATE Articulos
                                             SET Existencia = Existencia + @UnidadesVendidas
                                             WHERE Id = @ArticuloId";
                await connection.ExecuteAsync(
                    updateExistenciaQuery,
                    new { ArticuloId = factura.ArticuloId, UnidadesVendidas = factura.UnidadesVendidas },
                    transaction);

                // Anular la venta (cambiar estado y agregar motivo al comentario)
                var nuevoComentario = $"[ANULADA - {request.Motivo}] {factura.Comentario}";
                var anularQuery = @"UPDATE Facturacion
                                   SET Estado = 0,
                                       Comentario = @Comentario
                                   WHERE Id = @Id";
                await connection.ExecuteAsync(
                    anularQuery,
                    new { Id = id, Comentario = nuevoComentario },
                    transaction);

                // Commit de la transacción
                transaction.Commit();

                // Obtener la factura actualizada
                var getQuery = @"SELECT f.Id, f.NumFactura, f.EmpleadoId, f.ArticuloId, f.UsuarioCafeteriaId,
                                        f.FechaVenta, f.MontoArticulo, f.UnidadesVendidas, f.Comentario, f.Estado,
                                        e.Nombre as EmpleadoNombre,
                                        a.Descripcion as ArticuloDescripcion,
                                        u.Nombre as UsuarioCafeteriaNombre
                                 FROM Facturacion f
                                 INNER JOIN Empleados e ON f.EmpleadoId = e.Id
                                 INNER JOIN Articulos a ON f.ArticuloId = a.Id
                                 INNER JOIN UsuariosCafeteria u ON f.UsuarioCafeteriaId = u.Id
                                 WHERE f.Id = @Id";
                var facturaAnulada = await connection.QueryFirstAsync<Facturacion>(getQuery, new { Id = id });

                return Ok(facturaAnulada);
            }
            catch (Exception ex)
            {
                transaction.Rollback();
                return StatusCode(500, new { message = "Error al anular la venta: " + ex.Message });
            }
        }
    }

    // DTO para solicitud de anulación
    public class AnulacionRequest
    {
        public string Motivo { get; set; } = string.Empty;
    }
}
