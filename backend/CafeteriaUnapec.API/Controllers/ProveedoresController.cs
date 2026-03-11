using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProveedoresController : ControllerBase
    {
        private readonly string _connectionString;

        public ProveedoresController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, NombreComercial, RNC, FechaRegistro, Estado FROM Proveedores ORDER BY NombreComercial";
            var proveedores = await connection.QueryAsync<Proveedor>(query);
            return Ok(proveedores);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, NombreComercial, RNC, FechaRegistro, Estado FROM Proveedores WHERE Id = @Id";
            var proveedor = await connection.QueryFirstOrDefaultAsync<Proveedor>(query, new { Id = id });

            if (proveedor == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(proveedor);
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar([FromQuery] string? rnc, [FromQuery] string? nombre)
        {
            using var connection = new SqlConnection(_connectionString);

            if (!string.IsNullOrEmpty(rnc))
            {
                var query = "SELECT Id, NombreComercial, RNC, FechaRegistro, Estado FROM Proveedores WHERE RNC LIKE @RNC";
                var proveedores = await connection.QueryAsync<Proveedor>(query, new { RNC = $"%{rnc}%" });
                return Ok(proveedores);
            }
            else if (!string.IsNullOrEmpty(nombre))
            {
                var query = "SELECT Id, NombreComercial, RNC, FechaRegistro, Estado FROM Proveedores WHERE NombreComercial LIKE @Nombre";
                var proveedores = await connection.QueryAsync<Proveedor>(query, new { Nombre = $"%{nombre}%" });
                return Ok(proveedores);
            }

            return BadRequest(new { message = "Debe proporcionar un parámetro de búsqueda (rnc o nombre)" });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Proveedor proveedor)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si el RNC ya existe
            var checkQuery = "SELECT COUNT(1) FROM Proveedores WHERE RNC = @RNC";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { RNC = proveedor.RNC });

            if (exists)
            {
                return Conflict(new { message = "El RNC ya está registrado" });
            }

            var query = @"INSERT INTO Proveedores (NombreComercial, RNC, FechaRegistro, Estado)
                         VALUES (@NombreComercial, @RNC, @FechaRegistro, @Estado);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new
            {
                NombreComercial = proveedor.NombreComercial,
                RNC = proveedor.RNC,
                FechaRegistro = DateTime.Now,
                Estado = true
            });

            proveedor.Id = id;
            proveedor.FechaRegistro = DateTime.Now;
            proveedor.Estado = true;

            return Ok(proveedor);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Proveedor proveedor)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si el proveedor existe
            var checkQuery = "SELECT COUNT(1) FROM Proveedores WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Actualizar solo NombreComercial (no se permite cambiar RNC)
            var query = @"UPDATE Proveedores
                         SET NombreComercial = @NombreComercial
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new
            {
                Id = id,
                NombreComercial = proveedor.NombreComercial
            });

            // Obtener el proveedor actualizado
            var getQuery = "SELECT Id, NombreComercial, RNC, FechaRegistro, Estado FROM Proveedores WHERE Id = @Id";
            var proveedorActualizado = await connection.QueryFirstAsync<Proveedor>(getQuery, new { Id = id });

            return Ok(proveedorActualizado);
        }

        [HttpPatch("{id}/estado")]
        public async Task<IActionResult> ToggleEstado(int id)
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si el proveedor existe
            var checkQuery = "SELECT COUNT(1) FROM Proveedores WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            var query = @"UPDATE Proveedores
                         SET Estado = CASE WHEN Estado = 1 THEN 0 ELSE 1 END
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new { Id = id });

            // Obtener el proveedor actualizado
            var getQuery = "SELECT Id, NombreComercial, RNC, FechaRegistro, Estado FROM Proveedores WHERE Id = @Id";
            var proveedor = await connection.QueryFirstAsync<Proveedor>(getQuery, new { Id = id });

            return Ok(proveedor);
        }
    }
}
