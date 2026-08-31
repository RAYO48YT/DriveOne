using DriveOne.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DriveOne.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<Maintenance> Maintenances { get; set; }
    public DbSet<Transfer> Transfers { get; set; }
    public DbSet<Reminder> Reminders { get; set; }
    public DbSet<VehicleDocument> VehicleDocuments { get; set; }
public DbSet<FuelLog> FuelLogs { get; set; }
}