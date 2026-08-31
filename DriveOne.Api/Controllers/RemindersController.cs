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
    public class RemindersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public RemindersController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("vehicle/{vehicleId}")]
        public async Task<IActionResult> GetByVehicle(int vehicleId)
        {
            var reminders = await _context.Reminders
                .Where(r => r.VehicleId == vehicleId && !r.IsCompleted)
                .ToListAsync();
            return Ok(reminders);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Reminder reminder)
        {
            _context.Reminders.Add(reminder);
            await _context.SaveChangesAsync();
            return Ok(reminder);
        }

        [HttpPut("{id}/complete")]
        public async Task<IActionResult> Complete(int id)
        {
            var reminder = await _context.Reminders.FindAsync(id);
            if (reminder == null) return NotFound();

            reminder.IsCompleted = true;
            await _context.SaveChangesAsync();
            return Ok(new { message = "Recordatorio completado" });
        }
    }
}