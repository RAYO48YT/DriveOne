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
    public class VehicleDocumentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public VehicleDocumentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("vehicle/{vehicleId}")]
        public async Task<IActionResult> GetByVehicle(int vehicleId)
        {
            var docs = await _context.VehicleDocuments
                .Where(d => d.VehicleId == vehicleId)
                .OrderBy(d => d.ExpirationDate)
                .ToListAsync();
            return Ok(docs);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] VehicleDocument doc)
        {
            _context.VehicleDocuments.Add(doc);
            await _context.SaveChangesAsync();
            return Ok(doc);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var doc = await _context.VehicleDocuments.FindAsync(id);
            if (doc == null) return NotFound();

            _context.VehicleDocuments.Remove(doc);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Documento eliminado" });
        }
    }
}