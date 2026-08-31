using System.ComponentModel.DataAnnotations;

namespace DriveOne.Api.Models;

public class Transfer
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }

    [Required]
    public int SellerId { get; set; } // Usuario que vende/transfiere

    public int? BuyerId { get; set; } // Usuario que acepta (se llena al aceptar)

    [Required]
    [StringLength(50)]
    public string TransferCode { get; set; } = Guid.NewGuid().ToString().Substring(0, 8).ToUpper(); // Código único ej: A1B2C3D4

    [StringLength(20)]
    public string Status { get; set; } = "Pending"; // Pending, Accepted, Cancelled

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
}