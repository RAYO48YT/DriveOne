using System.ComponentModel.DataAnnotations;

namespace DriveOne.Api.DTOs;

public class CreateTransferDto
{
    [Required]
    public int VehicleId { get; set; }
}

public class AcceptTransferDto
{
    [Required]
    public string TransferCode { get; set; } = string.Empty;
}