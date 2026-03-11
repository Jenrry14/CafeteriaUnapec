using System.ComponentModel.DataAnnotations;

namespace CafeteriaUnapec.API.Models
{
    public class Cafeteria
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "La descripción es requerida")]
        [StringLength(150, ErrorMessage = "La descripción no puede exceder 150 caracteres")]
        public string Descripcion { get; set; } = string.Empty;

        [Required(ErrorMessage = "El campus es requerido")]
        public int CampusId { get; set; }

        [Required(ErrorMessage = "El encargado es requerido")]
        [StringLength(100, ErrorMessage = "El encargado no puede exceder 100 caracteres")]
        public string Encargado { get; set; } = string.Empty;

        public bool Estado { get; set; } = true;

        // Propiedad adicional para el nombre del campus (no se mapea a la BD)
        public string? CampusDescripcion { get; set; }
    }
}
