using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CampusController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly string _connectionString;

    public CampusController(IConfiguration configuration)
    {
        _configuration = configuration;
        _connectionString = _configuration.GetConnectionString("DefaultConnection") ?? "";
    }

    // GET: api/campus
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Descripcion, Estado FROM Campus ORDER BY Descripcion";
            var campus = await connection.QueryAsync<Campus>(query);
            return Ok(campus);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al obtener campus: {ex.Message}" });
        }
    }

    // GET: api/campus/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Descripcion, Estado FROM Campus WHERE Id = @Id";
            var campus = await connection.QueryFirstOrDefaultAsync<Campus>(query, new { Id = id });

            if (campus == null)
            {
                return NotFound(new { message = "Campus no encontrado" });
            }

            return Ok(campus);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al obtener campus: {ex.Message}" });
        }
    }

    // POST: api/campus
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CampusCreateDto campusDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"INSERT INTO Campus (Descripcion, Estado)
                         VALUES (@Descripcion, 1);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new { campusDto.Descripcion });

            var campus = new Campus
            {
                Id = id,
                Descripcion = campusDto.Descripcion,
                Estado = true
            };

            return Ok(campus);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al crear campus: {ex.Message}" });
        }
    }

    // PUT: api/campus/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] CampusUpdateDto campusDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si existe
            var existsQuery = "SELECT COUNT(1) FROM Campus WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(existsQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Campus no encontrado" });
            }

            // Actualizar
            var updateQuery = "UPDATE Campus SET Descripcion = @Descripcion WHERE Id = @Id";
            await connection.ExecuteAsync(updateQuery, new { Id = id, campusDto.Descripcion });

            // Obtener el campus actualizado
            var getQuery = "SELECT Id, Descripcion, Estado FROM Campus WHERE Id = @Id";
            var campus = await connection.QueryFirstAsync<Campus>(getQuery, new { Id = id });

            return Ok(campus);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al actualizar campus: {ex.Message}" });
        }
    }

    // PATCH: api/campus/{id}/estado
    [HttpPatch("{id}/estado")]
    public async Task<IActionResult> ChangeStatus(int id)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si existe y obtener estado actual
            var getQuery = "SELECT Id, Descripcion, Estado FROM Campus WHERE Id = @Id";
            var campus = await connection.QueryFirstOrDefaultAsync<Campus>(getQuery, new { Id = id });

            if (campus == null)
            {
                return NotFound(new { message = "Campus no encontrado" });
            }

            // Cambiar estado
            var newEstado = !campus.Estado;
            var updateQuery = "UPDATE Campus SET Estado = @Estado WHERE Id = @Id";
            await connection.ExecuteAsync(updateQuery, new { Id = id, Estado = newEstado });

            campus.Estado = newEstado;
            return Ok(campus);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al cambiar estado: {ex.Message}" });
        }
    }
}
