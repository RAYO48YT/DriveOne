using System.ComponentModel.DataAnnotations;

namespace DriveOne.Api.Models;

public class VehicleDocument
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }

    [Required]
    [StringLength(50)]
    public string DocumentType { get; set; } = string.Empty; // Ej: Seguro, Marbete, Inspección

    [StringLength(100)]
    public string Provider { get; set; } = string.Empty; // Ej: Seguros Universal

    public DateTime ExpirationDate { get; set; }

    public decimal Cost { get; set; }

    public string DocumentUrl { get; set; } = string.Empty; // Foto o copia digital
}