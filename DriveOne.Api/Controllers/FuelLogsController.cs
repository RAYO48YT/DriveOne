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
    public class FuelLogsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public FuelLogsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("vehicle/{vehicleId}")]
        public async Task<IActionResult> GetByVehicle(int vehicleId)
        {
            var logs = await _context.FuelLogs
                .Where(f => f.VehicleId == vehicleId)
                .OrderByDescending(f => f.FuelDate)
                .ToListAsync();
            return Ok(logs);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] FuelLog log)
        {
            _context.FuelLogs.Add(log);
            await _context.SaveChangesAsync();
            return Ok(log);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var log = await _context.FuelLogs.FindAsync(id);
            if (log == null) return NotFound();

            _context.FuelLogs.Remove(log);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Registro de combustible eliminado" });
        }
    }
}