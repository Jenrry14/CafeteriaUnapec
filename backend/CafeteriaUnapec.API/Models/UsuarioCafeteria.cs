using System.ComponentModel.DataAnnotations;

namespace CafeteriaUnapec.API.Models
{
    public class UsuarioCafeteria
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "El nombre es requerido")]
        [StringLength(150, ErrorMessage = "El nombre no puede exceder 150 caracteres")]
        public string Nombre { get; set; } = string.Empty;

        [Required(ErrorMessage = "La cédula es requerida")]
        [StringLength(20, ErrorMessage = "La cédula no puede exceder 20 caracteres")]
        public string Cedula { get; set; } = string.Empty;

        [Required(ErrorMessage = "El tipo de usuario es requerido")]
        public int TipoUsuarioId { get; set; }

        [Required(ErrorMessage = "El límite de crédito es requerido")]
        [Range(0.01, double.MaxValue, ErrorMessage = "El límite de crédito debe ser un valor positivo")]
        public decimal LimiteCredito { get; set; }

        public DateTime FechaRegistro { get; set; } = DateTime.Now;

        public bool Estado { get; set; } = true;

        // Propiedad adicional para el nombre del tipo de usuario (no se mapea a la BD)
        public string? TipoUsuarioDescripcion { get; set; }
    }
}
