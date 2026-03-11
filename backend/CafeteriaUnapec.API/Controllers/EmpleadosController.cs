using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmpleadosController : ControllerBase
    {
        private readonly string _connectionString;

        public EmpleadosController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Nombre, Cedula, TandaLabor, PorcientoComision, FechaIngreso, Estado FROM Empleados ORDER BY Nombre";
            var empleados = await connection.QueryAsync<Empleado>(query);
            return Ok(empleados);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Nombre, Cedula, TandaLabor, PorcientoComision, FechaIngreso, Estado FROM Empleados WHERE Id = @Id";
            var empleado = await connection.QueryFirstOrDefaultAsync<Empleado>(query, new { Id = id });

            if (empleado == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(empleado);
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar([FromQuery] string? nombre, [FromQuery] string? cedula)
        {
            using var connection = new SqlConnection(_connectionString);

            if (!string.IsNullOrEmpty(nombre))
            {
                var query = "SELECT Id, Nombre, Cedula, TandaLabor, PorcientoComision, FechaIngreso, Estado FROM Empleados WHERE Nombre LIKE @Nombre";
                var empleados = await connection.QueryAsync<Empleado>(query, new { Nombre = $"%{nombre}%" });
                return Ok(empleados);
            }
            else if (!string.IsNullOrEmpty(cedula))
            {
                var query = "SELECT Id, Nombre, Cedula, TandaLabor, PorcientoComision, FechaIngreso, Estado FROM Empleados WHERE Cedula LIKE @Cedula";
                var empleados = await connection.QueryAsync<Empleado>(query, new { Cedula = $"%{cedula}%" });
                return Ok(empleados);
            }

            return BadRequest(new { message = "Debe proporcionar un parámetro de búsqueda (nombre o cedula)" });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Empleado empleado)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si la cédula ya existe
            var checkQuery = "SELECT COUNT(1) FROM Empleados WHERE Cedula = @Cedula";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Cedula = empleado.Cedula });

            if (exists)
            {
                return Conflict(new { message = "La cédula ya está registrada" });
            }

            var query = @"INSERT INTO Empleados (Nombre, Cedula, TandaLabor, PorcientoComision, FechaIngreso, Estado)
                         VALUES (@Nombre, @Cedula, @TandaLabor, @PorcientoComision, @FechaIngreso, @Estado);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new
            {
                Nombre = empleado.Nombre,
                Cedula = empleado.Cedula,
                TandaLabor = empleado.TandaLabor,
                PorcientoComision = empleado.PorcientoComision,
                FechaIngreso = DateTime.Now,
                Estado = true
            });

            empleado.Id = id;
            empleado.FechaIngreso = DateTime.Now;
            empleado.Estado = true;

            return Ok(empleado);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Empleado empleado)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si el empleado existe
            var checkQuery = "SELECT COUNT(1) FROM Empleados WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Actualizar sin modificar la cédula
            var query = @"UPDATE Empleados
                         SET Nombre = @Nombre,
                             TandaLabor = @TandaLabor,
                             PorcientoComision = @PorcientoComision
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new
            {
                Id = id,
                Nombre = empleado.Nombre,
                TandaLabor = empleado.TandaLabor,
                PorcientoComision = empleado.PorcientoComision
            });

            // Obtener el empleado actualizado
            var getQuery = "SELECT Id, Nombre, Cedula, TandaLabor, PorcientoComision, FechaIngreso, Estado FROM Empleados WHERE Id = @Id";
            var empleadoActualizado = await connection.QueryFirstAsync<Empleado>(getQuery, new { Id = id });

            return Ok(empleadoActualizado);
        }

        [HttpPatch("{id}/estado")]
        public async Task<IActionResult> ToggleEstado(int id)
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si el empleado existe
            var checkQuery = "SELECT COUNT(1) FROM Empleados WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            var query = @"UPDATE Empleados
                         SET Estado = CASE WHEN Estado = 1 THEN 0 ELSE 1 END
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new { Id = id });

            // Obtener el empleado actualizado
            var getQuery = "SELECT Id, Nombre, Cedula, TandaLabor, PorcientoComision, FechaIngreso, Estado FROM Empleados WHERE Id = @Id";
            var empleado = await connection.QueryFirstAsync<Empleado>(getQuery, new { Id = id });

            return Ok(empleado);
        }
    }
}
