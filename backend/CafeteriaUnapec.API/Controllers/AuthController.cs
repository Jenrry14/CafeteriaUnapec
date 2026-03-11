using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CafeteriaUnapec.API.Data;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AuthController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        // Buscar el usuario por email e incluir el rol
        var usuario = await _context.Usuarios
            .Include(u => u.Rol)
            .FirstOrDefaultAsync(u => u.Email == request.Email);

        // Si el usuario no existe
        if (usuario == null)
        {
            return NotFound(new { message = "Usuario no encontrado" });
        }

        // Validar la contraseña (en texto plano)
        if (usuario.PasswordHash != request.Password)
        {
            return Unauthorized(new { message = "Contraseña incorrecta" });
        }

        // Login exitoso
        return Ok(new
        {
            nombre = usuario.Nombre,
            email = usuario.Email,
            rol = usuario.Rol?.Nombre ?? "Sin rol"
        });
    }
}

public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
