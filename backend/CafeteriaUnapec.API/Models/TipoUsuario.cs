using System.ComponentModel.DataAnnotations;

namespace CafeteriaUnapec.API.Models;

public class TipoUsuario
{
    public int Id { get; set; }

    [Required(ErrorMessage = "La descripción es requerida")]
    [StringLength(100, ErrorMessage = "La descripción no puede exceder 100 caracteres")]
    public string Descripcion { get; set; } = string.Empty;

    public bool Estado { get; set; } = true;
}

public class TipoUsuarioCreateDto
{
    [Required(ErrorMessage = "La descripción es requerida")]
    [StringLength(100, ErrorMessage = "La descripción no puede exceder 100 caracteres")]
    public string Descripcion { get; set; } = string.Empty;
}

public class TipoUsuarioUpdateDto
{
    [Required(ErrorMessage = "La descripción es requerida")]
    [StringLength(100, ErrorMessage = "La descripción no puede exceder 100 caracteres")]
    public string Descripcion { get; set; } = string.Empty;
}
