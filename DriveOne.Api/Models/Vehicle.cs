using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DriveOne.Api.Models;

public class Vehicle
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(50)]
    public string Make { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string Model { get; set; } = string.Empty;

    public int Year { get; set; }

    [StringLength(30)]
    public string Color { get; set; } = string.Empty;

    [StringLength(17)]
    public string Vin { get; set; } = string.Empty;

    [StringLength(15)]
    public string LicensePlate { get; set; } = string.Empty;

    public string ImageUrl { get; set; } = string.Empty; // Foto del vehículo

    [Column(TypeName = "decimal(18,2)")]
    public decimal Price { get; set; }

    [StringLength(20)]
    public string Status { get; set; } = "Available";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Relación con el usuario (propietario)
    public int UserId { get; set; }
    public User? Owner { get; set; }
}