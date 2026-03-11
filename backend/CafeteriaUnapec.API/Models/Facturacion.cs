using System.ComponentModel.DataAnnotations;

namespace CafeteriaUnapec.API.Models
{
    public class Facturacion
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "El número de factura es requerido")]
        [StringLength(20, ErrorMessage = "El número de factura no puede exceder 20 caracteres")]
        public string NumFactura { get; set; } = string.Empty;

        [Required(ErrorMessage = "El empleado es requerido")]
        public int EmpleadoId { get; set; }

        [Required(ErrorMessage = "El artículo es requerido")]
        public int ArticuloId { get; set; }

        [Required(ErrorMessage = "El usuario de cafetería es requerido")]
        public int UsuarioCafeteriaId { get; set; }

        public DateTime FechaVenta { get; set; } = DateTime.Now;

        [Required(ErrorMessage = "El monto del artículo es requerido")]
        [Range(0.01, double.MaxValue, ErrorMessage = "El monto debe ser mayor a 0")]
        public decimal MontoArticulo { get; set; }

        [Required(ErrorMessage = "Las unidades vendidas son requeridas")]
        [Range(1, int.MaxValue, ErrorMessage = "Las unidades vendidas deben ser mayor a 0")]
        public int UnidadesVendidas { get; set; }

        [StringLength(255, ErrorMessage = "El comentario no puede exceder 255 caracteres")]
        public string? Comentario { get; set; }

        public bool Estado { get; set; } = true;

        // Propiedades de navegación para consultas (no mapeadas en DB)
        public string? EmpleadoNombre { get; set; }
        public string? ArticuloDescripcion { get; set; }
        public string? UsuarioCafeteriaNombre { get; set; }
    }
}
