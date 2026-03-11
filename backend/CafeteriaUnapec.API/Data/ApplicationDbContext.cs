using Microsoft.EntityFrameworkCore;
using CafeteriaUnapec.API.Models;

namespace CafeteriaUnapec.API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Usuario> Usuarios { get; set; }
    public DbSet<Rol> Roles { get; set; }
}
