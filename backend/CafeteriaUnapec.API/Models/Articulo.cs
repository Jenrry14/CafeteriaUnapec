using System.ComponentModel.DataAnnotations;

namespace CafeteriaUnapec.API.Models
{
    public class Articulo
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "La descripción es requerida")]
        [StringLength(150, ErrorMessage = "La descripción no puede exceder 150 caracteres")]
        public string Descripcion { get; set; } = string.Empty;

        [Required(ErrorMessage = "La marca es requerida")]
        public int MarcaId { get; set; }

        [Required(ErrorMessage = "El costo es requerido")]
        [Range(0.01, double.MaxValue, ErrorMessage = "El costo debe ser mayor a 0")]
        public decimal Costo { get; set; }

        [Required(ErrorMessage = "El proveedor es requerido")]
        public int ProveedorId { get; set; }

        [Required(ErrorMessage = "La existencia es requerida")]
        [Range(0, int.MaxValue, ErrorMessage = "La existencia debe ser mayor o igual a 0")]
        public int Existencia { get; set; }

        public bool Estado { get; set; } = true;

        // Propiedades de navegación para consultas (no mapeadas en DB)
        public string? MarcaNombre { get; set; }
        public string? ProveedorNombre { get; set; }
    }
}
