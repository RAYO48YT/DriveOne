using System.ComponentModel.DataAnnotations;

namespace DriveOne.Api.Models
{
    public class Reminder
    {
        public int Id { get; set; }

        [Required]
        public int VehicleId { get; set; }

        [Required]
        public string ServiceType { get; set; } = string.Empty;

        public int TargetMileage { get; set; } // Millaje para el próximo servicio

        public bool IsCompleted { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}