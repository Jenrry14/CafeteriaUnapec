using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TiposUsuariosController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly string _connectionString;

    public TiposUsuariosController(IConfiguration configuration)
    {
        _configuration = configuration;
        _connectionString = _configuration.GetConnectionString("DefaultConnection") ?? "";
    }

    // GET: api/tiposusuarios
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Descripcion, Estado FROM TiposUsuarios ORDER BY Descripcion";
            var tiposUsuarios = await connection.QueryAsync<TipoUsuario>(query);
            return Ok(tiposUsuarios);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al obtener tipos de usuarios: {ex.Message}" });
        }
    }

    // GET: api/tiposusuarios/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Descripcion, Estado FROM TiposUsuarios WHERE Id = @Id";
            var tipoUsuario = await connection.QueryFirstOrDefaultAsync<TipoUsuario>(query, new { Id = id });

            if (tipoUsuario == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(tipoUsuario);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al obtener tipo de usuario: {ex.Message}" });
        }
    }

    // POST: api/tiposusuarios
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] TipoUsuarioCreateDto tipoUsuarioDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"INSERT INTO TiposUsuarios (Descripcion, Estado)
                         VALUES (@Descripcion, 1);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new { tipoUsuarioDto.Descripcion });

            var tipoUsuario = new TipoUsuario
            {
                Id = id,
                Descripcion = tipoUsuarioDto.Descripcion,
                Estado = true
            };

            return Ok(tipoUsuario);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al crear tipo de usuario: {ex.Message}" });
        }
    }

    // PUT: api/tiposusuarios/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] TipoUsuarioUpdateDto tipoUsuarioDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si existe
            var existsQuery = "SELECT COUNT(1) FROM TiposUsuarios WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(existsQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Actualizar
            var updateQuery = "UPDATE TiposUsuarios SET Descripcion = @Descripcion WHERE Id = @Id";
            await connection.ExecuteAsync(updateQuery, new { Id = id, tipoUsuarioDto.Descripcion });

            // Obtener el registro actualizado
            var getQuery = "SELECT Id, Descripcion, Estado FROM TiposUsuarios WHERE Id = @Id";
            var tipoUsuario = await connection.QueryFirstAsync<TipoUsuario>(getQuery, new { Id = id });

            return Ok(tipoUsuario);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al actualizar tipo de usuario: {ex.Message}" });
        }
    }

    // PATCH: api/tiposusuarios/{id}/estado
    [HttpPatch("{id}/estado")]
    public async Task<IActionResult> ChangeStatus(int id)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si existe y obtener estado actual
            var getQuery = "SELECT Id, Descripcion, Estado FROM TiposUsuarios WHERE Id = @Id";
            var tipoUsuario = await connection.QueryFirstOrDefaultAsync<TipoUsuario>(getQuery, new { Id = id });

            if (tipoUsuario == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Cambiar estado
            var newEstado = !tipoUsuario.Estado;
            var updateQuery = "UPDATE TiposUsuarios SET Estado = @Estado WHERE Id = @Id";
            await connection.ExecuteAsync(updateQuery, new { Id = id, Estado = newEstado });

            tipoUsuario.Estado = newEstado;
            return Ok(tipoUsuario);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al cambiar estado: {ex.Message}" });
        }
    }
}
