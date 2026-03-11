using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ArticulosController : ControllerBase
    {
        private readonly string _connectionString;

        public ArticulosController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.Costo, a.ProveedorId, a.Existencia, a.Estado,
                                 m.Descripcion as MarcaNombre, p.NombreComercial as ProveedorNombre
                          FROM Articulos a
                          INNER JOIN Marcas m ON a.MarcaId = m.Id
                          INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                          ORDER BY a.Descripcion";
            var articulos = await connection.QueryAsync<Articulo>(query);
            return Ok(articulos);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.Costo, a.ProveedorId, a.Existencia, a.Estado,
                                 m.Descripcion as MarcaNombre, p.NombreComercial as ProveedorNombre
                          FROM Articulos a
                          INNER JOIN Marcas m ON a.MarcaId = m.Id
                          INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                          WHERE a.Id = @Id";
            var articulo = await connection.QueryFirstOrDefaultAsync<Articulo>(query, new { Id = id });

            if (articulo == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(articulo);
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar([FromQuery] string? descripcion)
        {
            if (string.IsNullOrEmpty(descripcion))
            {
                return BadRequest(new { message = "Debe proporcionar una descripción para buscar" });
            }

            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.Costo, a.ProveedorId, a.Existencia, a.Estado,
                                 m.Descripcion as MarcaNombre, p.NombreComercial as ProveedorNombre
                          FROM Articulos a
                          INNER JOIN Marcas m ON a.MarcaId = m.Id
                          INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                          WHERE a.Descripcion LIKE @Descripcion";
            var articulos = await connection.QueryAsync<Articulo>(query, new { Descripcion = $"%{descripcion}%" });
            return Ok(articulos);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Articulo articulo)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar que la marca exista y esté activa
            var checkMarcaQuery = "SELECT COUNT(1) FROM Marcas WHERE Id = @MarcaId AND Estado = 1";
            var marcaExists = await connection.ExecuteScalarAsync<bool>(checkMarcaQuery, new { MarcaId = articulo.MarcaId });
            if (!marcaExists)
            {
                return BadRequest(new { message = "La marca seleccionada no existe o está inactiva" });
            }

            // Verificar que el proveedor exista y esté activo
            var checkProveedorQuery = "SELECT COUNT(1) FROM Proveedores WHERE Id = @ProveedorId AND Estado = 1";
            var proveedorExists = await connection.ExecuteScalarAsync<bool>(checkProveedorQuery, new { ProveedorId = articulo.ProveedorId });
            if (!proveedorExists)
            {
                return BadRequest(new { message = "El proveedor seleccionado no existe o está inactivo" });
            }

            var query = @"INSERT INTO Articulos (Descripcion, MarcaId, Costo, ProveedorId, Existencia, Estado)
                         VALUES (@Descripcion, @MarcaId, @Costo, @ProveedorId, @Existencia, @Estado);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new
            {
                Descripcion = articulo.Descripcion,
                MarcaId = articulo.MarcaId,
                Costo = articulo.Costo,
                ProveedorId = articulo.ProveedorId,
                Existencia = articulo.Existencia,
                Estado = true
            });

            articulo.Id = id;
            articulo.Estado = true;

            // Obtener el artículo con los datos de marca y proveedor
            var getQuery = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.Costo, a.ProveedorId, a.Existencia, a.Estado,
                                    m.Descripcion as MarcaNombre, p.NombreComercial as ProveedorNombre
                             FROM Articulos a
                             INNER JOIN Marcas m ON a.MarcaId = m.Id
                             INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                             WHERE a.Id = @Id";
            var articuloCreado = await connection.QueryFirstAsync<Articulo>(getQuery, new { Id = id });

            return Ok(articuloCreado);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Articulo articulo)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si el artículo existe
            var checkQuery = "SELECT COUNT(1) FROM Articulos WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });
            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Verificar que la marca exista y esté activa
            var checkMarcaQuery = "SELECT COUNT(1) FROM Marcas WHERE Id = @MarcaId AND Estado = 1";
            var marcaExists = await connection.ExecuteScalarAsync<bool>(checkMarcaQuery, new { MarcaId = articulo.MarcaId });
            if (!marcaExists)
            {
                return BadRequest(new { message = "La marca seleccionada no existe o está inactiva" });
            }

            // Verificar que el proveedor exista y esté activo
            var checkProveedorQuery = "SELECT COUNT(1) FROM Proveedores WHERE Id = @ProveedorId AND Estado = 1";
            var proveedorExists = await connection.ExecuteScalarAsync<bool>(checkProveedorQuery, new { ProveedorId = articulo.ProveedorId });
            if (!proveedorExists)
            {
                return BadRequest(new { message = "El proveedor seleccionado no existe o está inactivo" });
            }

            var query = @"UPDATE Articulos
                         SET Descripcion = @Descripcion,
                             MarcaId = @MarcaId,
                             Costo = @Costo,
                             ProveedorId = @ProveedorId,
                             Existencia = @Existencia
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new
            {
                Id = id,
                Descripcion = articulo.Descripcion,
                MarcaId = articulo.MarcaId,
                Costo = articulo.Costo,
                ProveedorId = articulo.ProveedorId,
                Existencia = articulo.Existencia
            });

            // Obtener el artículo actualizado
            var getQuery = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.Costo, a.ProveedorId, a.Existencia, a.Estado,
                                    m.Descripcion as MarcaNombre, p.NombreComercial as ProveedorNombre
                             FROM Articulos a
                             INNER JOIN Marcas m ON a.MarcaId = m.Id
                             INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                             WHERE a.Id = @Id";
            var articuloActualizado = await connection.QueryFirstAsync<Articulo>(getQuery, new { Id = id });

            return Ok(articuloActualizado);
        }

        [HttpPatch("{id}/inventario")]
        public async Task<IActionResult> UpdateInventario(int id, [FromBody] InventarioUpdate update)
        {
            if (update.Cantidad <= 0)
            {
                return BadRequest(new { message = "La cantidad debe ser mayor a 0" });
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si el artículo existe
            var checkQuery = "SELECT Existencia FROM Articulos WHERE Id = @Id";
            var existenciaActual = await connection.QueryFirstOrDefaultAsync<int?>(checkQuery, new { Id = id });
            if (existenciaActual == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            int nuevaExistencia;
            if (update.Operacion.ToLower() == "aumentar")
            {
                nuevaExistencia = existenciaActual.Value + update.Cantidad;
            }
            else if (update.Operacion.ToLower() == "disminuir")
            {
                nuevaExistencia = existenciaActual.Value - update.Cantidad;
                if (nuevaExistencia < 0)
                {
                    return BadRequest(new { message = "La cantidad a disminuir excede la existencia actual" });
                }
            }
            else
            {
                return BadRequest(new { message = "La operación debe ser 'aumentar' o 'disminuir'" });
            }

            var updateQuery = "UPDATE Articulos SET Existencia = @Existencia WHERE Id = @Id";
            await connection.ExecuteAsync(updateQuery, new { Id = id, Existencia = nuevaExistencia });

            // Obtener el artículo actualizado
            var getQuery = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.Costo, a.ProveedorId, a.Existencia, a.Estado,
                                    m.Descripcion as MarcaNombre, p.NombreComercial as ProveedorNombre
                             FROM Articulos a
                             INNER JOIN Marcas m ON a.MarcaId = m.Id
                             INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                             WHERE a.Id = @Id";
            var articulo = await connection.QueryFirstAsync<Articulo>(getQuery, new { Id = id });

            return Ok(articulo);
        }

        [HttpPatch("{id}/estado")]
        public async Task<IActionResult> ToggleEstado(int id)
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si el artículo existe
            var checkQuery = "SELECT COUNT(1) FROM Articulos WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });
            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            var query = @"UPDATE Articulos
                         SET Estado = CASE WHEN Estado = 1 THEN 0 ELSE 1 END
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new { Id = id });

            // Obtener el artículo actualizado
            var getQuery = @"SELECT a.Id, a.Descripcion, a.MarcaId, a.Costo, a.ProveedorId, a.Existencia, a.Estado,
                                    m.Descripcion as MarcaNombre, p.NombreComercial as ProveedorNombre
                             FROM Articulos a
                             INNER JOIN Marcas m ON a.MarcaId = m.Id
                             INNER JOIN Proveedores p ON a.ProveedorId = p.Id
                             WHERE a.Id = @Id";
            var articulo = await connection.QueryFirstAsync<Articulo>(getQuery, new { Id = id });

            return Ok(articulo);
        }
    }

    // DTO para actualización de inventario
    public class InventarioUpdate
    {
        public int Cantidad { get; set; }
        public string Operacion { get; set; } = string.Empty; // "aumentar" o "disminuir"
    }
}
