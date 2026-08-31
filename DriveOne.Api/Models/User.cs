using System.ComponentModel.DataAnnotations;

namespace DriveOne.Api.Models;

public class User
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [StringLength(20)]
    public string Role { get; set; } = "User"; // "User" o "Admin"

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Relación: Un usuario puede tener varios vehículos
    public ICollection<Vehicle> Vehicles { get; set; } = new List<Vehicle>();
}