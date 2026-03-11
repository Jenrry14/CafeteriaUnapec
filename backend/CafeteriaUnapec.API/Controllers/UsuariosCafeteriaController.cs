using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsuariosCafeteriaController : ControllerBase
    {
        private readonly string _connectionString;

        public UsuariosCafeteriaController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT uc.Id, uc.Nombre, uc.Cedula, uc.TipoUsuarioId, uc.LimiteCredito,
                                 uc.FechaRegistro, uc.Estado,
                                 tu.Descripcion as TipoUsuarioDescripcion
                          FROM UsuariosCafeteria uc
                          INNER JOIN TiposUsuarios tu ON uc.TipoUsuarioId = tu.Id
                          ORDER BY uc.Nombre";
            var usuarios = await connection.QueryAsync<UsuarioCafeteria>(query);
            return Ok(usuarios);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT uc.Id, uc.Nombre, uc.Cedula, uc.TipoUsuarioId, uc.LimiteCredito,
                                 uc.FechaRegistro, uc.Estado,
                                 tu.Descripcion as TipoUsuarioDescripcion
                          FROM UsuariosCafeteria uc
                          INNER JOIN TiposUsuarios tu ON uc.TipoUsuarioId = tu.Id
                          WHERE uc.Id = @Id";
            var usuario = await connection.QueryFirstOrDefaultAsync<UsuarioCafeteria>(query, new { Id = id });

            if (usuario == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(usuario);
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar([FromQuery] string? nombre, [FromQuery] string? cedula)
        {
            using var connection = new SqlConnection(_connectionString);

            if (!string.IsNullOrEmpty(nombre))
            {
                var query = @"SELECT uc.Id, uc.Nombre, uc.Cedula, uc.TipoUsuarioId, uc.LimiteCredito,
                                     uc.FechaRegistro, uc.Estado,
                                     tu.Descripcion as TipoUsuarioDescripcion
                              FROM UsuariosCafeteria uc
                              INNER JOIN TiposUsuarios tu ON uc.TipoUsuarioId = tu.Id
                              WHERE uc.Nombre LIKE @Nombre";
                var usuarios = await connection.QueryAsync<UsuarioCafeteria>(query, new { Nombre = $"%{nombre}%" });
                return Ok(usuarios);
            }
            else if (!string.IsNullOrEmpty(cedula))
            {
                var query = @"SELECT uc.Id, uc.Nombre, uc.Cedula, uc.TipoUsuarioId, uc.LimiteCredito,
                                     uc.FechaRegistro, uc.Estado,
                                     tu.Descripcion as TipoUsuarioDescripcion
                              FROM UsuariosCafeteria uc
                              INNER JOIN TiposUsuarios tu ON uc.TipoUsuarioId = tu.Id
                              WHERE uc.Cedula LIKE @Cedula";
                var usuarios = await connection.QueryAsync<UsuarioCafeteria>(query, new { Cedula = $"%{cedula}%" });
                return Ok(usuarios);
            }

            return BadRequest(new { message = "Debe proporcionar un parámetro de búsqueda (nombre o cedula)" });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] UsuarioCafeteria usuario)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si la cédula ya existe
            var checkQuery = "SELECT COUNT(1) FROM UsuariosCafeteria WHERE Cedula = @Cedula";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Cedula = usuario.Cedula });

            if (exists)
            {
                return Conflict(new { message = "La cédula ya está registrada" });
            }

            // Verificar si el tipo de usuario existe
            var checkTipoQuery = "SELECT COUNT(1) FROM TiposUsuarios WHERE Id = @TipoUsuarioId";
            var tipoExists = await connection.ExecuteScalarAsync<bool>(checkTipoQuery, new { TipoUsuarioId = usuario.TipoUsuarioId });

            if (!tipoExists)
            {
                return BadRequest(new { message = "El tipo de usuario especificado no existe" });
            }

            var query = @"INSERT INTO UsuariosCafeteria (Nombre, Cedula, TipoUsuarioId, LimiteCredito, FechaRegistro, Estado)
                         VALUES (@Nombre, @Cedula, @TipoUsuarioId, @LimiteCredito, @FechaRegistro, @Estado);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new
            {
                Nombre = usuario.Nombre,
                Cedula = usuario.Cedula,
                TipoUsuarioId = usuario.TipoUsuarioId,
                LimiteCredito = usuario.LimiteCredito,
                FechaRegistro = DateTime.Now,
                Estado = true
            });

            usuario.Id = id;
            usuario.FechaRegistro = DateTime.Now;
            usuario.Estado = true;

            // Obtener el nombre del tipo de usuario
            var getTipoQuery = "SELECT Descripcion FROM TiposUsuarios WHERE Id = @TipoUsuarioId";
            usuario.TipoUsuarioDescripcion = await connection.QuerySingleAsync<string>(getTipoQuery, new { TipoUsuarioId = usuario.TipoUsuarioId });

            return Ok(usuario);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UsuarioCafeteria usuario)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si el usuario existe
            var checkQuery = "SELECT COUNT(1) FROM UsuariosCafeteria WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Verificar si el tipo de usuario existe
            var checkTipoQuery = "SELECT COUNT(1) FROM TiposUsuarios WHERE Id = @TipoUsuarioId";
            var tipoExists = await connection.ExecuteScalarAsync<bool>(checkTipoQuery, new { TipoUsuarioId = usuario.TipoUsuarioId });

            if (!tipoExists)
            {
                return BadRequest(new { message = "El tipo de usuario especificado no existe" });
            }

            // Actualizar sin modificar la cédula
            var query = @"UPDATE UsuariosCafeteria
                         SET Nombre = @Nombre,
                             TipoUsuarioId = @TipoUsuarioId,
                             LimiteCredito = @LimiteCredito
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new
            {
                Id = id,
                Nombre = usuario.Nombre,
                TipoUsuarioId = usuario.TipoUsuarioId,
                LimiteCredito = usuario.LimiteCredito
            });

            // Obtener el usuario actualizado con el nombre del tipo de usuario
            var getQuery = @"SELECT uc.Id, uc.Nombre, uc.Cedula, uc.TipoUsuarioId, uc.LimiteCredito,
                                    uc.FechaRegistro, uc.Estado,
                                    tu.Descripcion as TipoUsuarioDescripcion
                             FROM UsuariosCafeteria uc
                             INNER JOIN TiposUsuarios tu ON uc.TipoUsuarioId = tu.Id
                             WHERE uc.Id = @Id";
            var usuarioActualizado = await connection.QueryFirstAsync<UsuarioCafeteria>(getQuery, new { Id = id });

            return Ok(usuarioActualizado);
        }

        [HttpPatch("{id}/estado")]
        public async Task<IActionResult> ToggleEstado(int id)
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si el usuario existe
            var checkQuery = "SELECT COUNT(1) FROM UsuariosCafeteria WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            var query = @"UPDATE UsuariosCafeteria
                         SET Estado = CASE WHEN Estado = 1 THEN 0 ELSE 1 END
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new { Id = id });

            // Obtener el usuario actualizado con el nombre del tipo de usuario
            var getQuery = @"SELECT uc.Id, uc.Nombre, uc.Cedula, uc.TipoUsuarioId, uc.LimiteCredito,
                                    uc.FechaRegistro, uc.Estado,
                                    tu.Descripcion as TipoUsuarioDescripcion
                             FROM UsuariosCafeteria uc
                             INNER JOIN TiposUsuarios tu ON uc.TipoUsuarioId = tu.Id
                             WHERE uc.Id = @Id";
            var usuario = await connection.QueryFirstAsync<UsuarioCafeteria>(getQuery, new { Id = id });

            return Ok(usuario);
        }
    }
}
