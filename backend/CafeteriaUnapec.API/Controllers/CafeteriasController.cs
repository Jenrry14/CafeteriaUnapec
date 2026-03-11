using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CafeteriasController : ControllerBase
    {
        private readonly string _connectionString;

        public CafeteriasController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT c.Id, c.Descripcion, c.CampusId, c.Encargado, c.Estado,
                                 ca.Descripcion as CampusDescripcion
                          FROM Cafeterias c
                          INNER JOIN Campus ca ON c.CampusId = ca.Id
                          ORDER BY c.Descripcion";
            var cafeterias = await connection.QueryAsync<Cafeteria>(query);
            return Ok(cafeterias);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT c.Id, c.Descripcion, c.CampusId, c.Encargado, c.Estado,
                                 ca.Descripcion as CampusDescripcion
                          FROM Cafeterias c
                          INNER JOIN Campus ca ON c.CampusId = ca.Id
                          WHERE c.Id = @Id";
            var cafeteria = await connection.QueryFirstOrDefaultAsync<Cafeteria>(query, new { Id = id });

            if (cafeteria == null)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            return Ok(cafeteria);
        }

        [HttpGet("porcampus/{campusId}")]
        public async Task<IActionResult> GetByCampus(int campusId)
        {
            using var connection = new SqlConnection(_connectionString);
            var query = @"SELECT c.Id, c.Descripcion, c.CampusId, c.Encargado, c.Estado,
                                 ca.Descripcion as CampusDescripcion
                          FROM Cafeterias c
                          INNER JOIN Campus ca ON c.CampusId = ca.Id
                          WHERE c.CampusId = @CampusId
                          ORDER BY c.Descripcion";
            var cafeterias = await connection.QueryAsync<Cafeteria>(query, new { CampusId = campusId });
            return Ok(cafeterias);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Cafeteria cafeteria)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si el campus existe
            var checkCampusQuery = "SELECT COUNT(1) FROM Campus WHERE Id = @CampusId";
            var campusExists = await connection.ExecuteScalarAsync<bool>(checkCampusQuery, new { CampusId = cafeteria.CampusId });

            if (!campusExists)
            {
                return BadRequest(new { message = "El campus especificado no existe" });
            }

            var query = @"INSERT INTO Cafeterias (Descripcion, CampusId, Encargado, Estado)
                         VALUES (@Descripcion, @CampusId, @Encargado, @Estado);
                         SELECT CAST(SCOPE_IDENTITY() as int)";

            var id = await connection.QuerySingleAsync<int>(query, new
            {
                Descripcion = cafeteria.Descripcion,
                CampusId = cafeteria.CampusId,
                Encargado = cafeteria.Encargado,
                Estado = true
            });

            cafeteria.Id = id;
            cafeteria.Estado = true;

            // Obtener el nombre del campus
            var getCampusQuery = "SELECT Descripcion FROM Campus WHERE Id = @CampusId";
            cafeteria.CampusDescripcion = await connection.QuerySingleAsync<string>(getCampusQuery, new { CampusId = cafeteria.CampusId });

            return Ok(cafeteria);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Cafeteria cafeteria)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            using var connection = new SqlConnection(_connectionString);

            // Verificar si la cafetería existe
            var checkQuery = "SELECT COUNT(1) FROM Cafeterias WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            // Verificar si el campus existe
            var checkCampusQuery = "SELECT COUNT(1) FROM Campus WHERE Id = @CampusId";
            var campusExists = await connection.ExecuteScalarAsync<bool>(checkCampusQuery, new { CampusId = cafeteria.CampusId });

            if (!campusExists)
            {
                return BadRequest(new { message = "El campus especificado no existe" });
            }

            var query = @"UPDATE Cafeterias
                         SET Descripcion = @Descripcion,
                             CampusId = @CampusId,
                             Encargado = @Encargado
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new
            {
                Id = id,
                Descripcion = cafeteria.Descripcion,
                CampusId = cafeteria.CampusId,
                Encargado = cafeteria.Encargado
            });

            // Obtener la cafetería actualizada con el nombre del campus
            var getQuery = @"SELECT c.Id, c.Descripcion, c.CampusId, c.Encargado, c.Estado,
                                    ca.Descripcion as CampusDescripcion
                             FROM Cafeterias c
                             INNER JOIN Campus ca ON c.CampusId = ca.Id
                             WHERE c.Id = @Id";
            var cafeteriaActualizada = await connection.QueryFirstAsync<Cafeteria>(getQuery, new { Id = id });

            return Ok(cafeteriaActualizada);
        }

        [HttpPatch("{id}/estado")]
        public async Task<IActionResult> ToggleEstado(int id)
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si la cafetería existe
            var checkQuery = "SELECT COUNT(1) FROM Cafeterias WHERE Id = @Id";
            var exists = await connection.ExecuteScalarAsync<bool>(checkQuery, new { Id = id });

            if (!exists)
            {
                return NotFound(new { message = "Registro no encontrado" });
            }

            var query = @"UPDATE Cafeterias
                         SET Estado = CASE WHEN Estado = 1 THEN 0 ELSE 1 END
                         WHERE Id = @Id";

            await connection.ExecuteAsync(query, new { Id = id });

            // Obtener la cafetería actualizada con el nombre del campus
            var getQuery = @"SELECT c.Id, c.Descripcion, c.CampusId, c.Encargado, c.Estado,
                                    ca.Descripcion as CampusDescripcion
                             FROM Cafeterias c
                             INNER JOIN Campus ca ON c.CampusId = ca.Id
                             WHERE c.Id = @Id";
            var cafeteria = await connection.QueryFirstAsync<Cafeteria>(getQuery, new { Id = id });

            return Ok(cafeteria);
        }
    }
}
