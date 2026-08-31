using System.ComponentModel.DataAnnotations;

namespace DriveOne.Api.DTOs;

public class CreateMaintenanceDto
{
    [Required]
    public int VehicleId { get; set; }

    [Required]
    public string ServiceType { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;
    public int Mileage { get; set; }
    public decimal Cost { get; set; }
    public string WorkshopName { get; set; } = string.Empty;
    public DateTime ServiceDate { get; set; } = DateTime.UtcNow;
}