using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DriveOne.Api.Models;

public class Maintenance
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }

    [Required]
    [StringLength(100)]
    public string ServiceType { get; set; } = string.Empty; // Ej: Cambio de aceite, Frenos

    [StringLength(50)]
    public string Category { get; set; } = "Preventivo"; // Preventivo, Correctivo, Modificación, Seguro/Papeleo

    [StringLength(255)]
    public string Description { get; set; } = string.Empty;

    public int Mileage { get; set; } // Kilometraje al momento del servicio

    [Column(TypeName = "decimal(18,2)")]
    public decimal Cost { get; set; }

    [StringLength(100)]
    public string WorkshopName { get; set; } = string.Empty; // Taller

    public string ReceiptUrl { get; set; } = string.Empty; // Foto de la factura/recibo

    public DateTime ServiceDate { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}