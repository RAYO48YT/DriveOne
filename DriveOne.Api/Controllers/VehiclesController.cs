using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DriveOne.Api.Data;
using DriveOne.Api.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace DriveOne.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class VehiclesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public VehiclesController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (claim == null) return 0;
            return int.Parse(claim.Value);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            var vehicles = await _context.Vehicles.Where(v => v.UserId == userId).ToListAsync();
            return Ok(vehicles);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Vehicle vehicle)
        {
            try
            {
                var userId = GetUserId();
                if (userId == 0) return Unauthorized("Usuario no identificado");

                vehicle.UserId = userId;
                vehicle.Vin ??= string.Empty;
                vehicle.Color ??= string.Empty;
                vehicle.LicensePlate ??= string.Empty;
                vehicle.ImageUrl ??= string.Empty;
                vehicle.Status ??= "Available";
                vehicle.CreatedAt = DateTime.UtcNow;

                _context.Vehicles.Add(vehicle);
                await _context.SaveChangesAsync();

                return Ok(vehicle);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error al guardar: {ex.Message}");
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Vehicle updatedVehicle)
        {
            var userId = GetUserId();
            var vehicle = await _context.Vehicles.FirstOrDefaultAsync(v => v.Id == id && v.UserId == userId);
            if (vehicle == null) return NotFound();

            vehicle.Make = updatedVehicle.Make;
            vehicle.Model = updatedVehicle.Model;
            vehicle.Year = updatedVehicle.Year;
            vehicle.Color = updatedVehicle.Color ?? string.Empty;
            vehicle.LicensePlate = updatedVehicle.LicensePlate ?? string.Empty;
            vehicle.ImageUrl = updatedVehicle.ImageUrl ?? string.Empty;

            await _context.SaveChangesAsync();
            return Ok(vehicle);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var vehicle = await _context.Vehicles.FirstOrDefaultAsync(v => v.Id == id && v.UserId == userId);
            if (vehicle == null) return NotFound();

            _context.Vehicles.Remove(vehicle);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Vehículo eliminado" });
        }
    }
}