using System.ComponentModel.DataAnnotations;

namespace CafeteriaUnapec.API.Models
{
    public class Empleado
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "El nombre es requerido")]
        [StringLength(150, ErrorMessage = "El nombre no puede exceder 150 caracteres")]
        public string Nombre { get; set; } = string.Empty;

        [Required(ErrorMessage = "La cédula es requerida")]
        [StringLength(20, ErrorMessage = "La cédula no puede exceder 20 caracteres")]
        public string Cedula { get; set; } = string.Empty;

        [Required(ErrorMessage = "La tanda de labor es requerida")]
        [RegularExpression("^(Matutina|Vespertina|Nocturna)$", ErrorMessage = "La tanda de labor debe ser: Matutina, Vespertina o Nocturna")]
        public string TandaLabor { get; set; } = string.Empty;

        [Required(ErrorMessage = "El porciento de comisión es requerido")]
        [Range(0, 100, ErrorMessage = "El porciento de comisión debe estar entre 0 y 100")]
        public decimal PorcientoComision { get; set; }

        public DateTime FechaIngreso { get; set; } = DateTime.Now;

        public bool Estado { get; set; } = true;
    }
}
