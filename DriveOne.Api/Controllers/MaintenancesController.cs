using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DriveOne.Api.Data;
using DriveOne.Api.Models;
using Microsoft.AspNetCore.Authorization;

namespace DriveOne.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MaintenancesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public MaintenancesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("vehicle/{vehicleId}")]
        public async Task<IActionResult> GetByVehicle(int vehicleId)
        {
            var maintenances = await _context.Maintenances
                .Where(m => m.VehicleId == vehicleId)
                .OrderByDescending(m => m.ServiceDate)
                .ToListAsync();
            return Ok(maintenances);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Maintenance maintenance)
        {
            _context.Maintenances.Add(maintenance);
            await _context.SaveChangesAsync();
            return Ok(maintenance);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Maintenance updated)
        {
            var maintenance = await _context.Maintenances.FindAsync(id);
            if (maintenance == null) return NotFound();

            maintenance.ServiceType = updated.ServiceType;
            maintenance.Category = updated.Category;
            maintenance.Description = updated.Description;
            maintenance.Mileage = updated.Mileage;
            maintenance.Cost = updated.Cost;
            maintenance.WorkshopName = updated.WorkshopName;
            maintenance.ReceiptUrl = updated.ReceiptUrl;

            await _context.SaveChangesAsync();
            return Ok(maintenance);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var maintenance = await _context.Maintenances.FindAsync(id);
            if (maintenance == null) return NotFound();

            _context.Maintenances.Remove(maintenance);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Mantenimiento eliminado correctamente" });
        }
    }
}