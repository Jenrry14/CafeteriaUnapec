using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MarcasController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly string _connectionString;

    public MarcasController(IConfiguration configuration)
    {
        _configuration = configuration;
        _connectionString = _configuration.GetConnectionString("DefaultConnection") ?? "";
    }

    // GET: api/marcas
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Descripcion, Estado FROM Marcas ORDER BY Descripcion";
            var marcas = await connection.QueryAsync<Marca>(query);
            return Ok(marcas);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al obtener marcas: {ex.Message}" });
        }
    }

    // GET: api/marcas/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = "SELECT Id, Descripcion, Estado FROM Marcas WHERE Id = @Id";
            var marca = await connection.QueryFirstOrDefaultAsync<Marca>(query, new { Id = id });

            if (marca == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(marca);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al obtener marca: {ex.Message}" });
        }
    }

    // POST: api/marcas
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] MarcaCreateDto marcaDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"INSERT INTO Marcas (Descripcion, Estado)
                         VALUES (@Descripcion, 1);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new { marcaDto.Descripcion });

            var marca = new Marca
            {
                Id = id,
                Descripcion = marcaDto.Descripcion,
                Estado = true
            };

            return Ok(marca);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al crear marca: {ex.Message}" });
        }
    }

    // PUT: api/marcas/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] MarcaUpdateDto marcaDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si existe
            var existsQuery = "SELECT COUNT(1) FROM Marcas WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(existsQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Actualizar
            var updateQuery = "UPDATE Marcas SET Descripcion = @Descripcion WHERE Id = @Id";
            await connection.ExecuteAsync(updateQuery, new { Id = id, marcaDto.Descripcion });

            // Obtener el registro actualizado
            var getQuery = "SELECT Id, Descripcion, Estado FROM Marcas WHERE Id = @Id";
            var marca = await connection.QueryFirstAsync<Marca>(getQuery, new { Id = id });

            return Ok(marca);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al actualizar marca: {ex.Message}" });
        }
    }

    // PATCH: api/marcas/{id}/estado
    [HttpPatch("{id}/estado")]
    public async Task<IActionResult> ChangeStatus(int id)
    {
        try
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si existe y obtener estado actual
            var getQuery = "SELECT Id, Descripcion, Estado FROM Marcas WHERE Id = @Id";
            var marca = await connection.QueryFirstOrDefaultAsync<Marca>(getQuery, new { Id = id });

            if (marca == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Cambiar estado
            var newEstado = !marca.Estado;
            var updateQuery = "UPDATE Marcas SET Estado = @Estado WHERE Id = @Id";
            await connection.ExecuteAsync(updateQuery, new { Id = id, Estado = newEstado });

            marca.Estado = newEstado;
            return Ok(marca);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Error al cambiar estado: {ex.Message}" });
        }
    }
}
