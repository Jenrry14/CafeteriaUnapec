using System.ComponentModel.DataAnnotations;

namespace CafeteriaUnapec.API.Models
{
    public class Proveedor
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "El nombre comercial es requerido")]
        [StringLength(150, ErrorMessage = "El nombre comercial no puede exceder 150 caracteres")]
        public string NombreComercial { get; set; } = string.Empty;

        [Required(ErrorMessage = "El RNC es requerido")]
        [StringLength(20, ErrorMessage = "El RNC no puede exceder 20 caracteres")]
        public string RNC { get; set; } = string.Empty;

        public DateTime FechaRegistro { get; set; } = DateTime.Now;

        public bool Estado { get; set; } = true;
    }
}
