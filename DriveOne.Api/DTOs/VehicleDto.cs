using System.ComponentModel.DataAnnotations;

namespace DriveOne.Api.DTOs;

public class CreateVehicleDto
{
    [Required]
    public string Make { get; set; } = string.Empty;

    [Required]
    public string Model { get; set; } = string.Empty;

    public int Year { get; set; }
    public string Color { get; set; } = string.Empty;
    public string Vin { get; set; } = string.Empty;
    public string LicensePlate { get; set; } = string.Empty;
    public decimal Price { get; set; }
}