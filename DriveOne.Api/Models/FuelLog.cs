using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DriveOne.Api.Models;

public class FuelLog
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }

    public int Mileage { get; set; } // Odometer actual

    [Column(TypeName = "decimal(18,2)")]
    public decimal Gallons { get; set; } // Galones echados

    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalCost { get; set; } // Monto pagado

    public DateTime FuelDate { get; set; } = DateTime.UtcNow;
}